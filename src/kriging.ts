import type {
  AncientCohort,
  ColorRampId,
  ContourSegment,
  G25Vector,
  GeoBounds,
  GranularityMode,
  KrigingAnchor,
  KrigingGridResult,
  MapEpoch,
  MapRegionId,
  ModernPopulation,
} from './types.js';
import { ANCIENT_COHORTS, MODERN_POPULATIONS } from './datasets.js';
import { cohortMatchesEpoch, euclideanDistance } from './solver.js';
import { indexPolygons, isPointOnLand, MAP_REGION_BOUNDS, polygonsForRegion } from './worldGeo.js';

/**
 * Pure-TypeScript Ordinary Kriging (G. Matheron, 1963) and Marching Squares
 * contour engine for instant client-side genetic distance heatmaps (< 120 ms).
 */

/** Maximum deduplicated anchor count solved by the (N+1)x(N+1) Kriging linear system. */
export const MAX_KRIGING_ANCHORS = 180 as const;

const KRIGING_COARSENING_CELL_DEGS: readonly number[] = [
  0.04, 0.15, 0.35, 0.7, 1.25, 2.0, 3.0, 4.5, 6.5, 9.0, 12.0, 16.0, 22.0, 30.0,
];

interface VariogramParams {
  readonly nugget: number;
  readonly sill: number;
  readonly range: number;
}

/** Equirectangular metric distance scaled by mid-latitude cosine so longitude degrees match latitude. */
function geoDistance(lon1: number, lat1: number, lon2: number, lat2: number, cosMidLat: number): number {
  const dx = (lon1 - lon2) * cosMidLat;
  const dy = lat1 - lat2;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Spherical variogram gamma(h) = nugget + sill * (1.5*(h/r) - 0.5*(h/r)^3) for h < r. */
function sphericalVariogram(h: number, params: VariogramParams): number {
  if (h <= 0) return 0;
  if (h >= params.range) return params.nugget + params.sill;
  const u = h / params.range;
  return params.nugget + params.sill * (1.5 * u - 0.5 * u * u * u);
}

/** Estimate stable spherical variogram parameters from anchor pairwise distances and values. */
function estimateVariogram(
  anchors: readonly { readonly distance: number }[],
  cosMidLat: number,
  bounds: GeoBounds,
): VariogramParams {
  const n = anchors.length;
  let mean = 0;
  for (let i = 0; i < n; i++) mean += anchors[i].distance;
  mean /= Math.max(1, n);

  let variance = 0;
  for (let i = 0; i < n; i++) {
    const dv = anchors[i].distance - mean;
    variance += dv * dv;
  }
  variance = variance / Math.max(1, n - 1);

  const spanLon = (bounds.maxLon - bounds.minLon) * cosMidLat;
  const spanLat = bounds.maxLat - bounds.minLat;
  const diag = Math.sqrt(spanLon * spanLon + spanLat * spanLat);

  const sill = Math.max(variance, 1e-6);
  const nugget = sill * 0.04;
  const range = Math.max(6, diag * 0.52);
  return { nugget, sill, range };
}

/**
 * Solve linear system A * x = b via Gaussian elimination with partial pivoting.
 * Operates on dense row-major Float64Array of size m x m.
 */
function solveLinearSystem(a: Float64Array, b: Float64Array, m: number): Float64Array {
  const mat = new Float64Array(a);
  const rhs = new Float64Array(b);

  for (let col = 0; col < m; col++) {
    let pivotRow = col;
    let pivotAbs = Math.abs(mat[col * m + col]);
    for (let r = col + 1; r < m; r++) {
      const val = Math.abs(mat[r * m + col]);
      if (val > pivotAbs) {
        pivotAbs = val;
        pivotRow = r;
      }
    }

    if (pivotAbs < 1e-14) {
      mat[col * m + col] += 1e-10;
    } else if (pivotRow !== col) {
      for (let c = col; c < m; c++) {
        const tmp = mat[col * m + c];
        mat[col * m + c] = mat[pivotRow * m + c];
        mat[pivotRow * m + c] = tmp;
      }
      const tmpB = rhs[col];
      rhs[col] = rhs[pivotRow];
      rhs[pivotRow] = tmpB;
    }

    const diag = mat[col * m + col];
    for (let r = col + 1; r < m; r++) {
      const factor = mat[r * m + col] / diag;
      if (factor === 0) continue;
      mat[r * m + col] = 0;
      for (let c = col + 1; c < m; c++) {
        mat[r * m + c] -= factor * mat[col * m + c];
      }
      rhs[r] -= factor * rhs[col];
    }
  }

  const x = new Float64Array(m);
  for (let r = m - 1; r >= 0; r--) {
    let sum = rhs[r];
    for (let c = r + 1; c < m; c++) sum -= mat[r * m + c] * x[c];
    x[r] = sum / mat[r * m + r];
  }
  return x;
}

/** Extract clean Marching Squares contour line segments over land cells at step intervals. */
function extractContours(
  values: Float32Array,
  landMask: Uint8Array,
  cols: number,
  rows: number,
  maxScale: number,
  stepOverride?: number,
): { readonly segments: ContourSegment[]; readonly step: number } {
  const safeScale = Number.isFinite(maxScale) && maxScale > 0 ? maxScale : 0.1;
  const minStep = safeScale / 100;
  const step =
    typeof stepOverride === 'number' && Number.isFinite(stepOverride) && stepOverride > 0
      ? Math.max(minStep, stepOverride)
      : safeScale <= 0.08
        ? 0.01
        : safeScale <= 0.16
          ? 0.015
          : safeScale <= 0.22
            ? 0.02
            : 0.03;
  const levels: number[] = [];
  for (let lv = step; lv < safeScale - 1e-9 && levels.length < 100; lv += step) {
    levels.push(Number(lv.toFixed(4)));
  }

  const segments: ContourSegment[] = [];
  const interp = (a: number, b: number, level: number): number => {
    const d = b - a;
    if (Math.abs(d) < 1e-12) return 0.5;
    return Math.max(0, Math.min(1, (level - a) / d));
  };

  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const i00 = r * cols + c;
      const i10 = i00 + 1;
      const i11 = (r + 1) * cols + c + 1;
      const i01 = (r + 1) * cols + c;
      if (!landMask[i00] || !landMask[i10] || !landMask[i11] || !landMask[i01]) continue;

      const v00 = values[i00];
      const v10 = values[i10];
      const v11 = values[i11];
      const v01 = values[i01];
      const cellMin = Math.min(v00, v10, v11, v01);
      const cellMax = Math.max(v00, v10, v11, v01);

      for (let li = 0; li < levels.length; li++) {
        const level = levels[li];
        if (level < cellMin || level > cellMax) continue;

        const pts: [number, number][] = [];
        // Top edge (00 -> 10)
        if ((v00 < level) !== (v10 < level)) pts.push([c + interp(v00, v10, level), r]);
        // Right edge (10 -> 11)
        if ((v10 < level) !== (v11 < level)) pts.push([c + 1, r + interp(v10, v11, level)]);
        // Bottom edge (01 -> 11)
        if ((v01 < level) !== (v11 < level)) pts.push([c + interp(v01, v11, level), r + 1]);
        // Left edge (00 -> 01)
        if ((v00 < level) !== (v01 < level)) pts.push([c, r + interp(v00, v01, level)]);

        if (pts.length === 2) {
          segments.push({
            level,
            x1: pts[0][0] / (cols - 1),
            y1: pts[0][1] / (rows - 1),
            x2: pts[1][0] / (cols - 1),
            y2: pts[1][1] / (rows - 1),
          });
        } else if (pts.length === 4) {
          segments.push(
            {
              level,
              x1: pts[0][0] / (cols - 1),
              y1: pts[0][1] / (rows - 1),
              x2: pts[1][0] / (cols - 1),
              y2: pts[1][1] / (rows - 1),
            },
            {
              level,
              x1: pts[2][0] / (cols - 1),
              y1: pts[2][1] / (rows - 1),
              x2: pts[3][0] / (cols - 1),
              y2: pts[3][1] / (rows - 1),
            },
          );
        }
      }
    }
  }

  return { segments, step };
}

/**
 * Compute an instant Ordinary Kriging genetic distance grid for a target G25 vector.
 * Uses dual-kriging form z*(x) = sum_i alpha_i * C(x, x_i) + mu, which solves the
 * (N+1)x(N+1) system ONCE and evaluates every land cell in O(N) time.
 */
function nowMs(): number {
  const perf = (globalThis as { readonly performance?: { readonly now?: () => number } }).performance;
  return typeof perf?.now === 'function' ? perf.now() : Date.now();
}

/**
 * Deduplicate coincident geographic anchors (e.g. multiple cohorts from one cemetery)
 * by averaging their scalar values so the Ordinary Kriging covariance matrix stays well-conditioned.
 * When deduplicated buckets exceed `MAX_KRIGING_ANCHORS` (180), progressively coarsens the
 * spatial bin size so the (N+1)x(N+1) linear solve remains <= 181x181 and completes in <100 ms.
 * For N <= 180 anchors, cellDeg = 0.04 runs unchanged for bit-for-bit v1.4.0 compatibility.
 */
function deduplicateScalarAnchors(
  points: readonly { readonly lon: number; readonly lat: number; readonly value: number }[],
): {
  readonly anchors: { readonly lon: number; readonly lat: number; readonly distance: number }[];
  readonly cellDeg: number;
} {
  const valid: { readonly lon: number; readonly lat: number; readonly value: number }[] = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    if (Number.isFinite(p.lon) && Number.isFinite(p.lat) && Number.isFinite(p.value)) {
      valid.push(p);
    }
  }
  if (valid.length === 0) {
    return { anchors: [], cellDeg: 0.04 };
  }

  let chosenBuckets = new Map<string, { lonSum: number; latSum: number; valSum: number; count: number }>();
  let chosenCellDeg = 0.04;

  for (let stepIdx = 0; stepIdx < KRIGING_COARSENING_CELL_DEGS.length; stepIdx++) {
    const cellDeg = KRIGING_COARSENING_CELL_DEGS[stepIdx];
    const buckets = new Map<string, { lonSum: number; latSum: number; valSum: number; count: number }>();
    const useExactQuarterTenth = cellDeg === 0.04;

    for (let i = 0; i < valid.length; i++) {
      const p = valid[i];
      const key = useExactQuarterTenth
        ? `${Math.round(p.lon * 25)},${Math.round(p.lat * 25)}`
        : `${Math.round(p.lon / cellDeg)},${Math.round(p.lat / cellDeg)}`;
      const prev = buckets.get(key);
      if (prev) {
        prev.lonSum += p.lon;
        prev.latSum += p.lat;
        prev.valSum += p.value;
        prev.count += 1;
      } else {
        buckets.set(key, { lonSum: p.lon, latSum: p.lat, valSum: p.value, count: 1 });
      }
    }

    chosenBuckets = buckets;
    chosenCellDeg = cellDeg;
    if (buckets.size <= MAX_KRIGING_ANCHORS) break;
  }

  const out: { readonly lon: number; readonly lat: number; readonly distance: number }[] = [];
  for (const b of chosenBuckets.values()) {
    out.push({
      lon: b.lonSum / b.count,
      lat: b.latSum / b.count,
      distance: b.valSum / b.count,
    });
  }

  if (out.length > MAX_KRIGING_ANCHORS) {
    const stride = out.length / MAX_KRIGING_ANCHORS;
    const capped: { readonly lon: number; readonly lat: number; readonly distance: number }[] = [];
    for (let i = 0; i < MAX_KRIGING_ANCHORS; i++) {
      capped.push(out[Math.floor(i * stride)]);
    }
    return { anchors: capped, cellDeg: chosenCellDeg };
  }

  return { anchors: out, cellDeg: chosenCellDeg };
}

/**
 * In-memory zero-maintenance caches for Natural Earth land masks and solved scalar Kriging grids.
 * Automatically resets on reload/version change so zero precomputed static files ever go stale.
 */
const LAND_MASK_CACHE = new Map<string, Uint8Array>();
const SCALAR_KRIGING_LRU = new Map<
  string,
  {
    readonly region: MapRegionId;
    readonly bounds: GeoBounds;
    readonly cols: number;
    readonly rows: number;
    readonly values: Float32Array;
    readonly landMask: Uint8Array;
    readonly minVal: number;
    readonly maxVal: number;
    readonly contours: readonly ContourSegment[];
    readonly contourStep: number;
  }
>();
const MAX_KRIGING_LRU = 32;

/** Clear runtime Kriging & land-mask caches (useful in tests or memory-constrained runs). */
export function clearKrigingCache(): void {
  LAND_MASK_CACHE.clear();
  SCALAR_KRIGING_LRU.clear();
}

function getCachedLandMask(region: MapRegionId, cols: number, rows: number, bounds: GeoBounds): Uint8Array {
  const key = `${region}:${cols}x${rows}`;
  const hit = LAND_MASK_CACHE.get(key);
  if (hit) return hit;
  const landMask = new Uint8Array(cols * rows);
  const indexedPolys = indexPolygons(polygonsForRegion(region));
  for (let r = 0; r < rows; r++) {
    const lat = bounds.maxLat - (r / (rows - 1)) * (bounds.maxLat - bounds.minLat);
    for (let c = 0; c < cols; c++) {
      const lon = bounds.minLon + (c / (cols - 1)) * (bounds.maxLon - bounds.minLon);
      landMask[r * cols + c] = isPointOnLand(lon, lat, indexedPolys) ? 1 : 0;
    }
  }
  if (LAND_MASK_CACHE.size >= 16) {
    const first = LAND_MASK_CACHE.keys().next().value;
    if (first !== undefined) LAND_MASK_CACHE.delete(first);
  }
  LAND_MASK_CACHE.set(key, landMask);
  return landMask;
}

function buildExactScalarKrigingKey(
  anchors: readonly { readonly lon: number; readonly lat: number; readonly distance: number }[],
  rawAnchorCount: number,
  cellDeg: number,
  region: MapRegionId,
  cols: number,
  rows: number,
  maxScale: number,
  clampMax: number,
  stepOverride: number | undefined,
): string {
  const parts: string[] = [
    `${region}|${cols}x${rows}|${maxScale}|${clampMax}|${stepOverride ?? 'auto'}|raw=${rawAnchorCount}|cell=${cellDeg}|n=${anchors.length}`,
  ];
  for (let i = 0; i < anchors.length; i++) {
    const a = anchors[i];
    parts.push(`${a.lon},${a.lat},${a.distance}`);
  }
  return parts.join(';');
}

function cloneKrigingGridResult(entry: {
  readonly region: MapRegionId;
  readonly bounds: GeoBounds;
  readonly cols: number;
  readonly rows: number;
  readonly values: Float32Array;
  readonly landMask: Uint8Array;
  readonly minVal: number;
  readonly maxVal: number;
  readonly contours: readonly ContourSegment[];
  readonly contourStep: number;
}) {
  return {
    region: entry.region,
    bounds: entry.bounds,
    cols: entry.cols,
    rows: entry.rows,
    values: entry.values.slice(),
    landMask: entry.landMask.slice(),
    minVal: entry.minVal,
    maxVal: entry.maxVal,
    contours: entry.contours,
    contourStep: entry.contourStep,
  };
}

/**
 * Shared dual Ordinary Kriging grid solver for any positive scalar field (genetic distance
 * or Y-DNA clade frequency) over Natural Earth 1:50m land-masked coastlines.
 */
export function solveScalarKrigingGrid(
  scalarAnchors: readonly { readonly lon: number; readonly lat: number; readonly value: number }[],
  region: MapRegionId,
  options: {
    readonly maxScale?: number;
    readonly clampMax?: number;
    readonly gridSize?: { readonly cols: number; readonly rows: number };
    readonly contourStepOverride?: number;
  } = {},
): {
  readonly region: MapRegionId;
  readonly bounds: GeoBounds;
  readonly cols: number;
  readonly rows: number;
  readonly values: Float32Array;
  readonly landMask: Uint8Array;
  readonly minVal: number;
  readonly maxVal: number;
  readonly contours: readonly ContourSegment[];
  readonly contourStep: number;
} {
  const safeRegion: MapRegionId = Object.hasOwn(MAP_REGION_BOUNDS, region) ? region : 'europe';
  const bounds = MAP_REGION_BOUNDS[safeRegion];
  const { cols, rows } = options.gridSize ?? { cols: 168, rows: 108 };
  const maxScale = options.maxScale ?? 0.1;
  const clampMax = options.clampMax ?? Number.POSITIVE_INFINITY;

  const { anchors, cellDeg } = deduplicateScalarAnchors(scalarAnchors);
  const n = anchors.length;
  const landMask = getCachedLandMask(safeRegion, cols, rows, bounds);

  if (n === 0) {
    const values = new Float32Array(cols * rows);
    values.fill(Number.NaN);
    const fallbackStep =
      typeof options.contourStepOverride === 'number' &&
      Number.isFinite(options.contourStepOverride) &&
      options.contourStepOverride > 0
        ? Math.max(maxScale / 100, options.contourStepOverride)
        : maxScale / 10;
    return {
      region: safeRegion,
      bounds,
      cols,
      rows,
      values,
      landMask: landMask.slice(),
      minVal: 0,
      maxVal: 0,
      contours: [],
      contourStep: fallbackStep,
    };
  }

  const lruKey = buildExactScalarKrigingKey(
    anchors,
    scalarAnchors.length,
    cellDeg,
    safeRegion,
    cols,
    rows,
    maxScale,
    clampMax,
    options.contourStepOverride,
  );
  const cached = SCALAR_KRIGING_LRU.get(lruKey);
  if (cached) {
    // Refresh recency and return defensive TypedArray copies so caller mutations never poison cache
    SCALAR_KRIGING_LRU.delete(lruKey);
    SCALAR_KRIGING_LRU.set(lruKey, cached);
    return cloneKrigingGridResult(cached);
  }

  const values = new Float32Array(cols * rows);
  const midLatRad = (((bounds.minLat + bounds.maxLat) * 0.5) * Math.PI) / 180;
  const cosMidLat = Math.max(0.35, Math.cos(midLatRad));
  const variogram = estimateVariogram(anchors, cosMidLat, bounds);
  const totalSill = variogram.nugget + variogram.sill;

  const m = n + 1;
  const mat = new Float64Array(m * m);
  const rhs = new Float64Array(m);

  for (let i = 0; i < n; i++) {
    rhs[i] = anchors[i].distance;
    mat[i * m + n] = 1;
    mat[n * m + i] = 1;
    for (let j = i; j < n; j++) {
      let cov: number;
      if (i === j) {
        cov = totalSill + variogram.nugget * 0.25;
      } else {
        const h = geoDistance(anchors[i].lon, anchors[i].lat, anchors[j].lon, anchors[j].lat, cosMidLat);
        cov = totalSill - sphericalVariogram(h, variogram);
      }
      mat[i * m + j] = cov;
      mat[j * m + i] = cov;
    }
  }

  const dual = solveLinearSystem(mat, rhs, m);
  const mu = dual[n];

  let minVal = Infinity;
  let maxVal = 0;

  for (let r = 0; r < rows; r++) {
    const lat = bounds.maxLat - (r / (rows - 1)) * (bounds.maxLat - bounds.minLat);
    for (let c = 0; c < cols; c++) {
      const cellIdx = r * cols + c;
      if (!landMask[cellIdx]) {
        values[cellIdx] = Number.NaN;
        continue;
      }
      const lon = bounds.minLon + (c / (cols - 1)) * (bounds.maxLon - bounds.minLon);

      let est = mu;
      for (let i = 0; i < n; i++) {
        const h = geoDistance(lon, lat, anchors[i].lon, anchors[i].lat, cosMidLat);
        const cov = h <= 1e-9 ? totalSill : totalSill - sphericalVariogram(h, variogram);
        est += dual[i] * cov;
      }
      const clamped = Math.min(clampMax, Math.max(0, est));
      values[cellIdx] = clamped;
      if (clamped < minVal) minVal = clamped;
      if (clamped > maxVal) maxVal = clamped;
    }
  }

  if (!Number.isFinite(minVal)) minVal = anchors[0]?.distance ?? 0;
  const { segments: contours, step: contourStep } = extractContours(
    values,
    landMask,
    cols,
    rows,
    maxScale,
    options.contourStepOverride,
  );

  const result = {
    region: safeRegion,
    bounds,
    cols,
    rows,
    values,
    landMask,
    minVal,
    maxVal,
    contours,
    contourStep,
  };
  if (SCALAR_KRIGING_LRU.size >= MAX_KRIGING_LRU) {
    const oldest = SCALAR_KRIGING_LRU.keys().next().value;
    if (oldest !== undefined) SCALAR_KRIGING_LRU.delete(oldest);
  }
  SCALAR_KRIGING_LRU.set(lruKey, result);
  return cloneKrigingGridResult(result);
}

function runDistanceKrigingFromAnchors(
  allAnchors: readonly KrigingAnchor[],
  region: MapRegionId,
  epoch: MapEpoch,
  maxDistanceScale: number,
  gridSize: { readonly cols: number; readonly rows: number },
): KrigingGridResult {
  const t0 = nowMs();
  const safeRegion: MapRegionId = Object.hasOwn(MAP_REGION_BOUNDS, region) ? region : 'europe';
  const bounds = MAP_REGION_BOUNDS[safeRegion];
  const padLon = (bounds.maxLon - bounds.minLon) * 0.18;
  const padLat = (bounds.maxLat - bounds.minLat) * 0.18;

  const selected = allAnchors.filter(
    p =>
      safeRegion === 'world' ||
      (p.lon >= bounds.minLon - padLon &&
        p.lon <= bounds.maxLon + padLon &&
        p.lat >= bounds.minLat - padLat &&
        p.lat <= bounds.maxLat + padLat),
  );
  const active = (selected.length >= 6 ? selected : allAnchors)
    .slice()
    .sort((a, b) => a.distance - b.distance);

  const solved = solveScalarKrigingGrid(
    active.map(a => ({ lon: a.lon, lat: a.lat, value: a.distance })),
    safeRegion,
    { maxScale: maxDistanceScale, gridSize },
  );

  const visibleAnchors = active.filter(
    a =>
      a.lon >= bounds.minLon &&
      a.lon <= bounds.maxLon &&
      a.lat >= bounds.minLat &&
      a.lat <= bounds.maxLat,
  );

  const t1 = nowMs();
  return {
    region: solved.region,
    epoch,
    bounds: solved.bounds,
    cols: solved.cols,
    rows: solved.rows,
    values: solved.values,
    landMask: solved.landMask,
    minDist: solved.minVal,
    maxDist: solved.maxVal,
    anchors: visibleAnchors.length > 0 ? visibleAnchors : active,
    contours: solved.contours,
    contourStep: solved.contourStep,
    elapsedMs: Math.max(1, Math.round(t1 - t0)),
  };
}

export function computeKrigingHeatmap(
  target: G25Vector,
  region: MapRegionId,
  maxDistanceScale = 0.1,
  populations: readonly ModernPopulation[] = MODERN_POPULATIONS,
  gridSize: { readonly cols: number; readonly rows: number } = { cols: 168, rows: 108 },
): KrigingGridResult {
  const allAnchors: KrigingAnchor[] = populations.map(p => ({
    id: p.id,
    display: p.display,
    country: p.country,
    lat: p.lat,
    lon: p.lon,
    distance: euclideanDistance(target, p.coords),
    rawKey: p.rawKey,
    coords: p.coords,
    n: p.n,
    group: p.macroGroup,
  }));
  return runDistanceKrigingFromAnchors(allAnchors, region, 'modern', maxDistanceScale, gridSize);
}

/**
 * Compute an Ordinary Kriging genetic distance heatmap across Modern populations or any
 * historical archaeological epoch (`copper_bronze`, `iron_age`, `migration`, `medieval`),
 * honoring Parent/Subgroup granularity and optional group exclusion filters.
 */
export function computeEpochKrigingHeatmap(
  target: G25Vector,
  epoch: MapEpoch,
  region: MapRegionId,
  maxDistanceScale = 0.1,
  options: {
    readonly granularity?: GranularityMode;
    readonly excludedGroups?: ReadonlySet<string> | readonly string[];
    readonly includePrehistoric?: boolean;
    readonly populations?: readonly ModernPopulation[];
    readonly cohorts?: readonly AncientCohort[];
    readonly extraModern?: readonly ModernPopulation[];
    readonly extraAncient?: readonly AncientCohort[];
    readonly gridSize?: { readonly cols: number; readonly rows: number };
  } = {},
): KrigingGridResult {
  const gridSize = options.gridSize ?? { cols: 168, rows: 108 };
  const excludedSet =
    options.excludedGroups instanceof Set
      ? options.excludedGroups
      : new Set(options.excludedGroups ?? []);

  if (epoch === 'modern') {
    const basePops = options.populations ?? MODERN_POPULATIONS;
    const combinedPops =
      options.extraModern && options.extraModern.length > 0
        ? [...basePops, ...options.extraModern]
        : basePops;
    const pops = combinedPops.filter(p => !excludedSet.has(p.macroGroup));
    return computeKrigingHeatmap(target, region, maxDistanceScale, pops, gridSize);
  }

  const granularity = options.granularity ?? 'parent';
  const baseCohorts = options.cohorts ?? ANCIENT_COHORTS;
  const sourceCohorts =
    options.extraAncient && options.extraAncient.length > 0
      ? [...baseCohorts, ...options.extraAncient]
      : baseCohorts;
  const includePrehistoric = Boolean(options.includePrehistoric);
  const baseEpochCohorts = sourceCohorts.filter(c =>
    cohortMatchesEpoch(c, epoch, includePrehistoric),
  );
  const filtered = baseEpochCohorts.filter(c => {
    const grp = granularity === 'parent' ? c.parentGroup : c.subgroup;
    if (excludedSet.has(grp) || excludedSet.has(c.parentGroup)) return false;
    return true;
  });
  const pool = filtered.length >= 6 ? filtered : baseEpochCohorts;

  const allAnchors: KrigingAnchor[] = pool.map(c => ({
    id: c.id,
    display: c.display,
    country: c.region,
    lat: c.lat,
    lon: c.lon,
    distance: euclideanDistance(target, c.coords),
    rawKey: c.rawKey,
    coords: c.coords,
    n: c.n,
    group: granularity === 'parent' ? c.parentGroup : c.subgroup,
    parentGroup: c.parentGroup,
    subgroup: c.subgroup,
    dateRange: c.dateRange,
    citationId: c.citationId,
    yHaplogroups: c.yHaplogroups,
  }));

  return runDistanceKrigingFromAnchors(allAnchors, region, epoch, maxDistanceScale, gridSize);
}

/** Helper exposed for unit-testing exactness at anchor locations (with zero nugget). */
export function evaluateOrdinaryKrigingAtPoint(
  lon: number,
  lat: number,
  anchors: readonly { readonly lon: number; readonly lat: number; readonly distance: number }[],
): number {
  const n = anchors.length;
  if (n === 0) return 0;
  if (n === 1) return anchors[0].distance;
  const m = n + 1;
  const mat = new Float64Array(m * m);
  const rhs = new Float64Array(m);
  const variogram: VariogramParams = { nugget: 0, sill: 1, range: 25 };

  for (let i = 0; i < n; i++) {
    rhs[i] = anchors[i].distance;
    mat[i * m + n] = 1;
    mat[n * m + i] = 1;
    for (let j = i; j < n; j++) {
      const h = Math.hypot(anchors[i].lon - anchors[j].lon, anchors[i].lat - anchors[j].lat);
      const cov = 1 - sphericalVariogram(h, variogram);
      mat[i * m + j] = cov;
      mat[j * m + i] = cov;
    }
  }
  const dual = solveLinearSystem(mat, rhs, m);
  let est = dual[n];
  for (let i = 0; i < n; i++) {
    const h = Math.hypot(lon - anchors[i].lon, lat - anchors[i].lat);
    est += dual[i] * (1 - sphericalVariogram(h, variogram));
  }
  return est;
}

type RGB = readonly [number, number, number];

const COLOR_STOPS: Readonly<Record<ColorRampId, readonly RGB[]>> = {
  // Closest (0.0) -> Farthest (1.0)
  standard: [
    [185, 28, 28],   // deep red (closest)
    [234, 88, 12],   // burnt orange
    [253, 181, 21],  // California gold
    [134, 214, 165], // pale mint
    [59, 130, 216],  // cobalt blue
    [15, 36, 98],    // deep navy (farthest)
  ],
  bold: [
    [127, 29, 29],
    [220, 38, 38],
    [251, 146, 60],
    [254, 240, 138],
    [37, 99, 235],
    [2, 6, 48],
  ],
  viridis: [
    [253, 231, 37],  // bright yellow (closest)
    [144, 215, 67],
    [53, 183, 121],
    [33, 145, 140],
    [59, 82, 139],
    [68, 1, 84],     // deep purple (farthest)
  ],
};

/** Map normalized genetic distance t in [0, 1] to RGB for the selected color ramp. */
export function sampleHeatmapColor(tRaw: number, ramp: ColorRampId): RGB {
  const t = Math.max(0, Math.min(1, Number.isFinite(tRaw) ? tRaw : 1));
  const stops = Object.hasOwn(COLOR_STOPS, ramp) ? COLOR_STOPS[ramp] : COLOR_STOPS.standard;
  const scaled = t * (stops.length - 1);
  const idx = Math.min(stops.length - 2, Math.floor(scaled));
  const frac = scaled - idx;
  const a = stops[idx];
  const b = stops[idx + 1];
  return [
    Math.round(a[0] + (b[0] - a[0]) * frac),
    Math.round(a[1] + (b[1] - a[1]) * frac),
    Math.round(a[2] + (b[2] - a[2]) * frac),
  ];
}
