import type {
  ColorRampId,
  ContourSegment,
  G25Vector,
  GeoBounds,
  KrigingAnchor,
  KrigingGridResult,
  MapRegionId,
  ModernPopulation,
} from './types.js';
import { MODERN_POPULATIONS } from './datasets.js';
import { euclideanDistance } from './solver.js';
import { indexPolygons, isPointOnLand, MAP_REGION_BOUNDS, polygonsForRegion } from './worldGeo.js';

/**
 * Pure-TypeScript Ordinary Kriging (G. Matheron, 1963) and Marching Squares
 * contour engine for instant client-side genetic distance heatmaps (< 120 ms).
 */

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
function estimateVariogram(anchors: readonly KrigingAnchor[], cosMidLat: number, bounds: GeoBounds): VariogramParams {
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
): { readonly segments: ContourSegment[]; readonly step: number } {
  const step = maxScale <= 0.08 ? 0.01 : maxScale <= 0.16 ? 0.015 : maxScale <= 0.22 ? 0.02 : 0.03;
  const levels: number[] = [];
  for (let lv = step; lv < maxScale - 1e-9; lv += step) {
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

export function computeKrigingHeatmap(
  target: G25Vector,
  region: MapRegionId,
  maxDistanceScale = 0.1,
  populations: readonly ModernPopulation[] = MODERN_POPULATIONS,
  gridSize: { readonly cols: number; readonly rows: number } = { cols: 168, rows: 108 },
): KrigingGridResult {
  const t0 = nowMs();
  const safeRegion: MapRegionId = Object.hasOwn(MAP_REGION_BOUNDS, region) ? region : 'europe';
  const bounds = MAP_REGION_BOUNDS[safeRegion];
  const padLon = (bounds.maxLon - bounds.minLon) * 0.18;
  const padLat = (bounds.maxLat - bounds.minLat) * 0.18;

  // Include populations inside padded region bounds so edge interpolation never rings artificially
  const selected = populations.filter(
    p =>
      safeRegion === 'world' ||
      (p.lon >= bounds.minLon - padLon &&
        p.lon <= bounds.maxLon + padLon &&
        p.lat >= bounds.minLat - padLat &&
        p.lat <= bounds.maxLat + padLat),
  );

  const anchors: KrigingAnchor[] = (selected.length >= 6 ? selected : populations)
    .map(p => ({
      id: p.id,
      display: p.display,
      country: p.country,
      lat: p.lat,
      lon: p.lon,
      distance: euclideanDistance(target, p.coords),
      rawKey: p.rawKey,
      coords: p.coords,
    }))
    .sort((a, b) => a.distance - b.distance);

  const n = anchors.length;
  const midLatRad = (((bounds.minLat + bounds.maxLat) * 0.5) * Math.PI) / 180;
  const cosMidLat = Math.max(0.35, Math.cos(midLatRad));
  const variogram = estimateVariogram(anchors, cosMidLat, bounds);
  const totalSill = variogram.nugget + variogram.sill;

  // Dual Ordinary Kriging covariance system:
  // [ C_ij   1 ] [ alpha ]   [ z ]
  // [  1^T   0 ] [  mu   ] = [ 0 ]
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

  // Solve once for dual weights alpha (length n) + Lagrange mean mu
  const dual = solveLinearSystem(mat, rhs, m);
  const mu = dual[n];

  const { cols, rows } = gridSize;
  const values = new Float32Array(cols * rows);
  const landMask = new Uint8Array(cols * rows);
  const indexedPolys = indexPolygons(polygonsForRegion(safeRegion));

  let minDist = Infinity;
  let maxDist = 0;

  for (let r = 0; r < rows; r++) {
    const lat = bounds.maxLat - (r / (rows - 1)) * (bounds.maxLat - bounds.minLat);
    for (let c = 0; c < cols; c++) {
      const lon = bounds.minLon + (c / (cols - 1)) * (bounds.maxLon - bounds.minLon);
      const cellIdx = r * cols + c;
      const onLand = isPointOnLand(lon, lat, indexedPolys);
      landMask[cellIdx] = onLand ? 1 : 0;

      if (!onLand) {
        values[cellIdx] = Number.NaN;
        continue;
      }

      let est = mu;
      for (let i = 0; i < n; i++) {
        const h = geoDistance(lon, lat, anchors[i].lon, anchors[i].lat, cosMidLat);
        const cov = h <= 1e-9 ? totalSill : totalSill - sphericalVariogram(h, variogram);
        est += dual[i] * cov;
      }
      const clamped = Math.max(0, est);
      values[cellIdx] = clamped;
      if (clamped < minDist) minDist = clamped;
      if (clamped > maxDist) maxDist = clamped;
    }
  }

  if (!Number.isFinite(minDist)) minDist = anchors[0]?.distance ?? 0;
  const { segments: contours, step: contourStep } = extractContours(
    values,
    landMask,
    cols,
    rows,
    maxDistanceScale,
  );

  // Return anchors that lie inside the visible region box for map pin markers
  const visibleAnchors = anchors.filter(
    a =>
      a.lon >= bounds.minLon &&
      a.lon <= bounds.maxLon &&
      a.lat >= bounds.minLat &&
      a.lat <= bounds.maxLat,
  );

  const t1 = nowMs();
  return {
    region: safeRegion,
    bounds,
    cols,
    rows,
    values,
    landMask,
    minDist,
    maxDist,
    anchors: visibleAnchors.length > 0 ? visibleAnchors : anchors,
    contours,
    contourStep,
    elapsedMs: Math.max(1, Math.round(t1 - t0)),
  };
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
