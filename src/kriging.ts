import type {
  AncientCohort,
  CoLocatedSibling,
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
  WorldScopeId,
} from './types.js';
import { ANCIENT_COHORTS, MODERN_POPULATIONS } from './datasets.js';
import { cohortMatchesEpoch, euclideanDistance } from './solver.js';
import { indexPolygons, isPointOnLand, MAP_REGION_BOUNDS, polygonsForRegion } from './worldGeo.js';

/**
 * Pure-TypeScript Ordinary Kriging (G. Matheron, 1963) and Marching Squares
 * contour engine with region-adaptive spatial declustering and sample-size-weighted
 * Huber M-estimation for crisp, outlier-resistant client-side heatmaps (< 150 ms).
 */

/** Maximum declustered anchor count solved by the (N+1)x(N+1) Kriging linear system. */
export const MAX_KRIGING_ANCHORS = 180 as const;

/** Default heatmap grid resolution (216 x 136 cells). */
export const DEFAULT_KRIGING_GRID_SIZE = { cols: 216, rows: 136 } as const;

const DECLUSTER_POINT_THRESHOLD = 24;
const HUBER_TUNING_K = 1.345;
const HUBER_MAD_SCALE = 1.4826;
const HUBER_MIN_SCALE = 1e-4;
const HUBER_ITERATIONS = 2;

const PROGRESSIVE_COARSENING_DEGS: readonly number[] = [
  1.4, 2.0, 2.8, 4.0, 5.5, 7.5, 10.0, 14.0, 20.0, 30.0,
];

const UNBOUNDED_COARSENING_DEGS: readonly number[] = [
  0.04, 0.15, 0.35, 0.7, 1.4, 2.0, 2.8, 4.0, 5.5, 7.5, 10.0, 14.0, 20.0, 30.0,
];

export interface ScalarAnchorPoint {
  readonly lon: number;
  readonly lat: number;
  readonly value: number;
  readonly weight?: number;
}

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

/**
 * Estimate stable spherical variogram parameters strictly on declustered anchor centroids.
 * Uses a 0.10 * sill regularized nugget floor on dense real maps (n >= 16) to suppress
 * micro-scale sampling noise while keeping small synthetic grids tightly responsive.
 */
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
  const nugget = sill * (n >= 16 ? 0.1 : 0.04);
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

interface WeightedBucketItem {
  readonly lon: number;
  readonly lat: number;
  readonly value: number;
  readonly weight: number;
}

function weightedMedian(items: readonly { readonly value: number; readonly weight: number }[]): number {
  const sorted = items.slice().sort((a, b) => a.value - b.value);
  let totalW = 0;
  for (let i = 0; i < sorted.length; i++) totalW += sorted[i].weight;
  const half = totalW * 0.5;
  let cum = 0;
  for (let i = 0; i < sorted.length; i++) {
    cum += sorted[i].weight;
    if (cum >= half) {
      if (Math.abs(cum - half) <= 1e-12 && i + 1 < sorted.length) {
        return 0.5 * (sorted[i].value + sorted[i + 1].value);
      }
      return sorted[i].value;
    }
  }
  return sorted[sorted.length - 1].value;
}

/**
 * Sample-size-weighted Huber M-estimator for a spatial cluster bucket:
 * - 1 or 2 points: sample-size-weighted mean
 * - >= 3 points: 2-iteration IRLS Huber M-estimator initialized at the weighted median
 *   with scale s = max(1.4826 * weightedMAD, 1e-4) and tuning constant k = 1.345.
 */
function aggregateBucketValue(items: readonly WeightedBucketItem[]): number {
  const m = items.length;
  if (m === 1) return items[0].value;
  if (m === 2) {
    const wSum = items[0].weight + items[1].weight;
    return (items[0].weight * items[0].value + items[1].weight * items[1].value) / wSum;
  }

  const med = weightedMedian(items);
  const absDevs: { readonly value: number; readonly weight: number }[] = new Array(m);
  for (let i = 0; i < m; i++) {
    absDevs[i] = { value: Math.abs(items[i].value - med), weight: items[i].weight };
  }
  const wMad = weightedMedian(absDevs);
  const scale = Math.max(HUBER_MAD_SCALE * wMad, HUBER_MIN_SCALE);
  const threshold = HUBER_TUNING_K * scale;

  let mu = med;
  for (let iter = 0; iter < HUBER_ITERATIONS; iter++) {
    let num = 0;
    let den = 0;
    for (let i = 0; i < m; i++) {
      const absR = Math.abs(items[i].value - mu);
      const psiFactor = absR <= threshold ? 1 : threshold / absR;
      const effW = items[i].weight * psiFactor;
      num += effW * items[i].value;
      den += effW;
    }
    if (den > 0) mu = num / den;
  }
  return mu;
}

/**
 * Region-adaptive spatial declustering with sample-size-weighted Huber aggregation.
 * - For small sets (<= 24 points), preserves fine 0.04 deg deduplication for exact interpolation.
 * - For dense regional/global maps (> 24 points with bounds), starts at a region-proportional
 *   cell size (~1.0-1.9 deg regionally, 2.6 deg globally) and coarsens through
 *   [1.4, 2.0, 2.8, 4.0, 5.5, 7.5, 10.0] until bucket count <= MAX_KRIGING_ANCHORS (180).
 */
export function deduplicateScalarAnchors(
  points: readonly ScalarAnchorPoint[],
  bounds?: GeoBounds,
): {
  readonly anchors: { readonly lon: number; readonly lat: number; readonly distance: number }[];
  readonly cellDeg: number;
} {
  const valid: WeightedBucketItem[] = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    if (Number.isFinite(p.lon) && Number.isFinite(p.lat) && Number.isFinite(p.value)) {
      const w =
        typeof p.weight === 'number' && Number.isFinite(p.weight) && p.weight > 0 ? p.weight : 1;
      valid.push({ lon: p.lon, lat: p.lat, value: p.value, weight: w });
    }
  }
  if (valid.length === 0) {
    return { anchors: [], cellDeg: 0.04 };
  }

  let candidateCellDegs: readonly number[];
  if (valid.length <= DECLUSTER_POINT_THRESHOLD) {
    candidateCellDegs = [0.04];
  } else if (bounds) {
    const midLatRad = (((bounds.minLat + bounds.maxLat) * 0.5) * Math.PI) / 180;
    const cosMidLat = Math.max(0.35, Math.cos(midLatRad));
    const baseCellDeg = Math.max(
      0.55,
      Math.min(
        2.6,
        Math.hypot((bounds.maxLon - bounds.minLon) * cosMidLat, bounds.maxLat - bounds.minLat) / 48,
      ),
    );
    const steps = [baseCellDeg];
    for (let i = 0; i < PROGRESSIVE_COARSENING_DEGS.length; i++) {
      if (PROGRESSIVE_COARSENING_DEGS[i] > baseCellDeg + 1e-6) {
        steps.push(PROGRESSIVE_COARSENING_DEGS[i]);
      }
    }
    candidateCellDegs = steps;
  } else {
    candidateCellDegs = UNBOUNDED_COARSENING_DEGS;
  }

  let chosenBuckets = new Map<string, WeightedBucketItem[]>();
  let chosenCellDeg = candidateCellDegs[0];

  for (let stepIdx = 0; stepIdx < candidateCellDegs.length; stepIdx++) {
    const cellDeg = candidateCellDegs[stepIdx];
    const buckets = new Map<string, WeightedBucketItem[]>();
    const useExactQuarterTenth = cellDeg === 0.04;

    for (let i = 0; i < valid.length; i++) {
      const p = valid[i];
      const key = useExactQuarterTenth
        ? `${Math.round(p.lon * 25)},${Math.round(p.lat * 25)}`
        : `${Math.round(p.lon / cellDeg)},${Math.round(p.lat / cellDeg)}`;
      const list = buckets.get(key);
      if (list) {
        list.push(p);
      } else {
        buckets.set(key, [p]);
      }
    }

    chosenBuckets = buckets;
    chosenCellDeg = cellDeg;
    if (buckets.size <= MAX_KRIGING_ANCHORS) break;
  }

  const out: { readonly lon: number; readonly lat: number; readonly distance: number }[] = [];
  for (const items of chosenBuckets.values()) {
    let lonSum = 0;
    let latSum = 0;
    let wSum = 0;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      lonSum += it.lon * it.weight;
      latSum += it.lat * it.weight;
      wSum += it.weight;
    }
    out.push({
      lon: lonSum / wSum,
      lat: latSum / wSum,
      distance: aggregateBucketValue(items),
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
    const latFrac = rows > 1 ? r / (rows - 1) : 0;
    const lat = bounds.maxLat - latFrac * (bounds.maxLat - bounds.minLat);
    for (let c = 0; c < cols; c++) {
      const lonFrac = cols > 1 ? c / (cols - 1) : 0;
      const lon = bounds.minLon + lonFrac * (bounds.maxLon - bounds.minLon);
      landMask[r * cols + c] = isPointOnLand(lon, lat, indexedPolys) ? 1 : 0;
    }
  }
  if (LAND_MASK_CACHE.size >= 32) {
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
  worldScope: WorldScopeId | undefined,
  cols: number,
  rows: number,
  maxScale: number,
  clampMax: number,
  stepOverride: number | undefined,
): string {
  const parts: string[] = [
    `${worldScope ?? 'default'}|${region}|${cols}x${rows}|${maxScale}|${clampMax}|${stepOverride ?? 'auto'}|raw=${rawAnchorCount}|cell=${cellDeg}|n=${anchors.length}`,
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
  scalarAnchors: readonly ScalarAnchorPoint[],
  region: MapRegionId,
  options: {
    readonly maxScale?: number;
    readonly clampMax?: number;
    readonly gridSize?: { readonly cols: number; readonly rows: number };
    readonly contourStepOverride?: number;
    readonly worldScope?: WorldScopeId;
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
  const { cols, rows } = options.gridSize ?? DEFAULT_KRIGING_GRID_SIZE;
  const maxScale = options.maxScale ?? 0.1;
  const clampMax = options.clampMax ?? Number.POSITIVE_INFINITY;

  const { anchors, cellDeg } = deduplicateScalarAnchors(scalarAnchors, bounds);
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
    options.worldScope,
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
  const sill = variogram.sill;
  const rangeSq = variogram.range * variogram.range;
  const invRange = 1 / variogram.range;

  let minDeclusteredVal = Infinity;
  let maxDeclusteredVal = -Infinity;
  const anchorLons = new Float64Array(n);
  const anchorLats = new Float64Array(n);

  const m = n + 1;
  const mat = new Float64Array(m * m);
  const rhs = new Float64Array(m);

  for (let i = 0; i < n; i++) {
    const a = anchors[i];
    anchorLons[i] = a.lon;
    anchorLats[i] = a.lat;
    if (a.distance < minDeclusteredVal) minDeclusteredVal = a.distance;
    if (a.distance > maxDeclusteredVal) maxDeclusteredVal = a.distance;
    rhs[i] = a.distance;
    mat[i * m + n] = 1;
    mat[n * m + i] = 1;
    for (let j = i; j < n; j++) {
      let cov: number;
      if (i === j) {
        cov = totalSill + variogram.nugget * 0.25;
      } else {
        const h = geoDistance(a.lon, a.lat, anchors[j].lon, anchors[j].lat, cosMidLat);
        cov = totalSill - sphericalVariogram(h, variogram);
      }
      mat[i * m + j] = cov;
      mat[j * m + i] = cov;
    }
  }

  const lowerClamp = Math.max(0, minDeclusteredVal);
  const upperClamp = Math.min(clampMax, Math.max(lowerClamp, maxDeclusteredVal));

  const dual = solveLinearSystem(mat, rhs, m);
  const mu = dual[n];
  const dySqRow = new Float64Array(n);
  const colLons = new Float64Array(cols);
  const lonSpan = bounds.maxLon - bounds.minLon;
  const latSpan = bounds.maxLat - bounds.minLat;
  const invColsM1 = cols > 1 ? 1 / (cols - 1) : 0;
  const invRowsM1 = rows > 1 ? 1 / (rows - 1) : 0;
  for (let c = 0; c < cols; c++) {
    colLons[c] = bounds.minLon + c * invColsM1 * lonSpan;
  }

  let minVal = Infinity;
  let maxVal = -Infinity;

  for (let r = 0; r < rows; r++) {
    const lat = bounds.maxLat - r * invRowsM1 * latSpan;
    for (let i = 0; i < n; i++) {
      const dy = lat - anchorLats[i];
      dySqRow[i] = dy * dy;
    }
    const rowOffset = r * cols;
    for (let c = 0; c < cols; c++) {
      const cellIdx = rowOffset + c;
      if (!landMask[cellIdx]) {
        values[cellIdx] = Number.NaN;
        continue;
      }
      const lon = colLons[c];

      let est = mu;
      for (let i = 0; i < n; i++) {
        const dx = (lon - anchorLons[i]) * cosMidLat;
        const distSq = dx * dx + dySqRow[i];
        if (distSq >= rangeSq) continue;
        if (distSq <= 1e-18) {
          est += dual[i] * totalSill;
        } else {
          const u = Math.sqrt(distSq) * invRange;
          est += dual[i] * (sill * (1 - 1.5 * u + 0.5 * u * u * u));
        }
      }
      const clamped = Math.min(upperClamp, Math.max(lowerClamp, est));
      values[cellIdx] = clamped;
      if (clamped < minVal) minVal = clamped;
      if (clamped > maxVal) maxVal = clamped;
    }
  }

  if (!Number.isFinite(minVal)) minVal = lowerClamp;
  if (!Number.isFinite(maxVal)) maxVal = upperClamp;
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

export interface CoLocatedAnchorAnnotation {
  readonly isClusterWinner: boolean;
  readonly clusterRank: number;
  readonly coLocatedSiblings?: readonly CoLocatedSibling[];
}

function coLocatedDistanceDeg(lon1: number, lat1: number, lon2: number, lat2: number): number {
  let dLon = Math.abs(lon1 - lon2);
  if (dLon > 180) dLon = 360 - dLon;
  const midLatRad = (((lat1 + lat2) * 0.5) * Math.PI) / 180;
  const cosMidLat = Math.max(0.05, Math.cos(midLatRad));
  const dx = dLon * cosMidLat;
  const dy = lat1 - lat2;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Deterministic Net Greater spatial envelope collapse for co-located anchors.
 * Clusters anchors within `clusterRadiusDeg` (~61 km at 0.55 deg) around the best-scoring
 * anchor first (zero single-linkage chaining), returning one Net Greater winner per cluster
 * in `surfaceAnchors` for Ordinary Kriging plus every anchor annotated with winner status,
 * cluster rank, and co-located siblings in `annotatedAnchors`.
 */
export function collapseCoLocatedAnchors<
  T extends {
    readonly id: string;
    readonly display: string;
    readonly lat: number;
    readonly lon: number;
    readonly n?: number;
  },
>(
  anchors: readonly T[],
  getValue: (a: T) => number,
  mode: 'min' | 'max',
  clusterRadiusDeg = 0.55,
): {
  readonly surfaceAnchors: readonly (T & CoLocatedAnchorAnnotation)[];
  readonly annotatedAnchors: readonly (T & CoLocatedAnchorAnnotation)[];
} {
  const count = anchors.length;
  if (count === 0) {
    return { surfaceAnchors: [], annotatedAnchors: [] };
  }

  const safeRadius =
    typeof clusterRadiusDeg === 'number' && Number.isFinite(clusterRadiusDeg) && clusterRadiusDeg > 0
      ? clusterRadiusDeg
      : 0;

  interface IndexedItem {
    readonly anchor: T;
    readonly value: number;
    readonly n: number;
    readonly validGeo: boolean;
  }

  const items: IndexedItem[] = new Array(count);
  for (let i = 0; i < count; i++) {
    const a = anchors[i];
    const v = getValue(a);
    const nVal = typeof a.n === 'number' && Number.isFinite(a.n) ? a.n : 0;
    items[i] = {
      anchor: a,
      value: Number.isFinite(v) ? v : mode === 'min' ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY,
      n: nVal,
      validGeo: Number.isFinite(a.lat) && Number.isFinite(a.lon),
    };
  }

  items.sort((a, b) => {
    const valDiff = mode === 'min' ? a.value - b.value : b.value - a.value;
    if (Math.abs(valDiff) > 1e-12 && Number.isFinite(valDiff)) return valDiff;
    if (a.value !== b.value) {
      if (mode === 'min') return a.value < b.value ? -1 : 1;
      return a.value > b.value ? -1 : 1;
    }
    if (b.n !== a.n) return b.n - a.n;
    if (a.anchor.id < b.anchor.id) return -1;
    if (a.anchor.id > b.anchor.id) return 1;
    return 0;
  });

  if (safeRadius === 0) {
    const out = items.map(it => ({
      ...it.anchor,
      isClusterWinner: true,
      clusterRank: 0,
    }));
    return { surfaceAnchors: out, annotatedAnchors: out };
  }

  const useGrid = count > 256;
  const grid = useGrid ? new Map<number, number[]>() : null;
  const GRID_OFFSET = 100_000;
  const GRID_STRIDE = 200_003;
  const gridKey = (latCell: number, lonCell: number): number =>
    (latCell + GRID_OFFSET) * GRID_STRIDE + (lonCell + GRID_OFFSET);

  if (grid) {
    for (let i = 0; i < count; i++) {
      const it = items[i];
      if (!it.validGeo) continue;
      const latCell = Math.floor(it.anchor.lat / safeRadius);
      const lonCell = Math.floor(it.anchor.lon / safeRadius);
      const key = gridKey(latCell, lonCell);
      const bucket = grid.get(key);
      if (bucket) bucket.push(i);
      else grid.set(key, [i]);
    }
  }

  const assigned = new Uint8Array(count);
  const annotatedByOrder: (T & CoLocatedAnchorAnnotation)[] = new Array(count);
  const surfaceAnchors: (T & CoLocatedAnchorAnnotation)[] = [];
  const radiusEps = safeRadius + 1e-12;

  for (let i = 0; i < count; i++) {
    if (assigned[i]) continue;
    assigned[i] = 1;
    const seed = items[i];
    const memberIndices: number[] = [i];

    if (seed.validGeo) {
      if (grid) {
        const sLat = seed.anchor.lat;
        const sLon = seed.anchor.lon;
        const latCellCenter = Math.floor(sLat / safeRadius);
        const maxAbsLat = Math.min(90, Math.abs(sLat) + safeRadius);
        const maxDeltaLon = Math.min(180, safeRadius / Math.max(0.05, Math.cos((maxAbsLat * Math.PI) / 180)));
        const lonRanges: [number, number][] = [];
        const loLon = sLon - maxDeltaLon;
        const hiLon = sLon + maxDeltaLon;
        if (loLon < -180) {
          lonRanges.push([Math.floor(-180 / safeRadius), Math.floor(hiLon / safeRadius)]);
          lonRanges.push([Math.floor((loLon + 360) / safeRadius), Math.floor(180 / safeRadius)]);
        } else if (hiLon > 180) {
          lonRanges.push([Math.floor(loLon / safeRadius), Math.floor(180 / safeRadius)]);
          lonRanges.push([Math.floor(-180 / safeRadius), Math.floor((hiLon - 360) / safeRadius)]);
        } else {
          lonRanges.push([Math.floor(loLon / safeRadius), Math.floor(hiLon / safeRadius)]);
        }

        const seenCand = new Set<number>();
        for (let lc = latCellCenter - 1; lc <= latCellCenter + 1; lc++) {
          for (let ri = 0; ri < lonRanges.length; ri++) {
            const [cMin, cMax] = lonRanges[ri];
            for (let xc = cMin; xc <= cMax; xc++) {
              const bucket = grid.get(gridKey(lc, xc));
              if (!bucket) continue;
              for (let bi = 0; bi < bucket.length; bi++) {
                const j = bucket[bi];
                if (j <= i || assigned[j] || seenCand.has(j)) continue;
                seenCand.add(j);
                const cand = items[j];
                if (coLocatedDistanceDeg(sLon, sLat, cand.anchor.lon, cand.anchor.lat) <= radiusEps) {
                  assigned[j] = 1;
                  memberIndices.push(j);
                }
              }
            }
          }
        }
        if (memberIndices.length > 2) {
          memberIndices.sort((a, b) => a - b);
        }
      } else {
        for (let j = i + 1; j < count; j++) {
          if (assigned[j]) continue;
          const cand = items[j];
          if (!cand.validGeo) continue;
          if (coLocatedDistanceDeg(seed.anchor.lon, seed.anchor.lat, cand.anchor.lon, cand.anchor.lat) <= radiusEps) {
            assigned[j] = 1;
            memberIndices.push(j);
          }
        }
      }
    }

    const siblings: readonly CoLocatedSibling[] | undefined =
      memberIndices.length > 1
        ? memberIndices.map(idx => ({
            id: items[idx].anchor.id,
            display: items[idx].anchor.display,
            value: items[idx].value,
          }))
        : undefined;

    for (let rank = 0; rank < memberIndices.length; rank++) {
      const idx = memberIndices[rank];
      const annotated: T & CoLocatedAnchorAnnotation = siblings
        ? {
            ...items[idx].anchor,
            isClusterWinner: rank === 0,
            clusterRank: rank,
            coLocatedSiblings: siblings,
          }
        : {
            ...items[idx].anchor,
            isClusterWinner: true,
            clusterRank: 0,
          };
      annotatedByOrder[idx] = annotated;
      if (rank === 0) surfaceAnchors.push(annotated);
    }
  }

  return {
    surfaceAnchors,
    annotatedAnchors: annotatedByOrder,
  };
}

function runDistanceKrigingFromAnchors(
  allAnchors: readonly KrigingAnchor[],
  region: MapRegionId,
  epoch: MapEpoch,
  maxDistanceScale: number,
  gridSize: { readonly cols: number; readonly rows: number },
  worldScope?: WorldScopeId,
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

  const { surfaceAnchors, annotatedAnchors } = collapseCoLocatedAnchors(
    active,
    a => a.distance,
    'min',
  );

  const solved = solveScalarKrigingGrid(
    surfaceAnchors.map(a => ({
      lon: a.lon,
      lat: a.lat,
      value: a.distance,
      weight: Math.sqrt(Math.max(1, typeof a.n === 'number' && Number.isFinite(a.n) ? a.n : 1)),
    })),
    safeRegion,
    { maxScale: maxDistanceScale, gridSize, worldScope },
  );

  const visibleAnchors = annotatedAnchors.filter(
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
    anchors: visibleAnchors.length > 0 ? visibleAnchors : annotatedAnchors,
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
  gridSize: { readonly cols: number; readonly rows: number } = DEFAULT_KRIGING_GRID_SIZE,
  worldScope?: WorldScopeId,
  granularity: GranularityMode = 'parent',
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
    group: granularity === 'subgroup' ? (p.subgroup ?? p.macroGroup) : p.macroGroup,
  }));
  return runDistanceKrigingFromAnchors(allAnchors, region, 'modern', maxDistanceScale, gridSize, worldScope);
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
    readonly worldScope?: WorldScopeId;
  } = {},
): KrigingGridResult {
  const gridSize = options.gridSize ?? DEFAULT_KRIGING_GRID_SIZE;
  const granularity = options.granularity ?? 'parent';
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
    const pops = combinedPops.filter(p => {
      if (excludedSet.has(p.macroGroup)) return false;
      if (granularity === 'subgroup' && p.subgroup && excludedSet.has(p.subgroup)) return false;
      return true;
    });
    return computeKrigingHeatmap(
      target,
      region,
      maxDistanceScale,
      pops,
      gridSize,
      options.worldScope,
      granularity,
    );
  }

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

  return runDistanceKrigingFromAnchors(allAnchors, region, epoch, maxDistanceScale, gridSize, options.worldScope);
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
