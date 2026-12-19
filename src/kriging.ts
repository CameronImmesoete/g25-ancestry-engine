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
import {
  arabianSeaBarrierSide,
  atlanticAmericasBarrierSide,
  blackSeaBarrierSide,
  caribbeanNorthAmericaBarrierSide,
  caribbeanSouthAmericaBarrierSide,
  caspianSeaBarrierSide,
  getCachedLandMaskForEpoch,
  himalayanBarrierSide,
  japanArchipelagoBarrierSide,
  MAP_REGION_BOUNDS,
  mediterraneanBarrierSide,
  redSeaBarrierSide,
  resolveSettlementEpoch,
  sahulBarrierSide,
  southAmericaNorthAmericaBarrierSide,
  wrapLonDelta,
  type SettlementEpochId,
} from './worldGeo.js';
import { filterIndigenousModernPopulations } from './worldScopes.js';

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

function smoothstep01(edge0: number, edge1: number, x: number): number {
  if (x <= edge0) return 0;
  if (x >= edge1) return 1;
  const t = (x - edge0) / (edge1 - edge0);
  return t * t * (3 - 2 * t);
}

function geoDistance(lon1: number, lat1: number, lon2: number, lat2: number, cosMidLat: number): number {
  const dx = wrapLonDelta(lon1 - lon2) * cosMidLat;
  const dy = lat1 - lat2;
  return Math.sqrt(dx * dx + dy * dy);
}

function sphericalVariogram(h: number, params: VariogramParams): number {
  if (h <= 0) return 0;
  if (h >= params.range) return params.nugget + params.sill;
  const u = h / params.range;
  return params.nugget + params.sill * (1.5 * u - 0.5 * u * u * u);
}

function estimateVariogram(
  anchors: readonly { readonly distance: number }[],
  cosMidLat: number,
  bounds: GeoBounds,
): VariogramParams {
  const n = anchors.length;
  let mean = 0;
  let maxAbs = 0;
  for (let i = 0; i < n; i++) {
    const d = anchors[i].distance;
    mean += d / Math.max(1, n);
    const a = Math.abs(d);
    if (a > maxAbs) maxAbs = a;
  }

  let variance = 0;
  if (maxAbs > 1e100) {
    const inv = 1 / maxAbs;
    const scaledMean = mean * inv;
    for (let i = 0; i < n; i++) {
      const dv = anchors[i].distance * inv - scaledMean;
      variance += dv * dv;
    }
    variance = variance / Math.max(1, n - 1);
  } else {
    for (let i = 0; i < n; i++) {
      const dv = anchors[i].distance - mean;
      variance += dv * dv;
    }
    variance = variance / Math.max(1, n - 1);
  }

  const spanLon = (bounds.maxLon - bounds.minLon) * cosMidLat;
  const spanLat = bounds.maxLat - bounds.minLat;
  const diag = Math.sqrt(spanLon * spanLon + spanLat * spanLat);

  const sill = Math.max(variance, 1e-6);
  const nugget = sill * (n >= 16 ? 0.1 : 0.04);
  const range = Math.max(6, diag * 0.52);
  return { nugget, sill, range };
}

interface LuFactorization {
  readonly lu: Float64Array;
  readonly piv: Int32Array;
  readonly m: number;
  readonly singular: boolean;
}

function luFactorize(
  a: Float64Array,
  m: number,
  regularizeSingular = true,
): LuFactorization {
  const lu = new Float64Array(a);
  const piv = new Int32Array(m);
  for (let i = 0; i < m; i++) piv[i] = i;
  let singular = false;

  for (let col = 0; col < m; col++) {
    let pivotRow = col;
    let pivotAbs = Math.abs(lu[col * m + col]);
    for (let r = col + 1; r < m; r++) {
      const val = Math.abs(lu[r * m + col]);
      if (val > pivotAbs) {
        pivotAbs = val;
        pivotRow = r;
      }
    }

    if (pivotAbs < 1e-14) {
      singular = true;
      if (regularizeSingular) {
        lu[col * m + col] += 1e-10;
      } else {
        return { lu, piv, m, singular: true };
      }
    } else if (pivotRow !== col) {
      const rowA = col * m;
      const rowB = pivotRow * m;
      for (let c = 0; c < m; c++) {
        const tmp = lu[rowA + c];
        lu[rowA + c] = lu[rowB + c];
        lu[rowB + c] = tmp;
      }
      const tmpP = piv[col];
      piv[col] = piv[pivotRow];
      piv[pivotRow] = tmpP;
    }

    const colOff = col * m;
    const invDiag = 1 / lu[colOff + col];
    const cLim4 = m - 3;
    for (let r = col + 1; r < m; r++) {
      const rOff = r * m;
      const factor = lu[rOff + col] * invDiag;
      lu[rOff + col] = factor;
      if (factor === 0) continue;
      let c = col + 1;
      for (; c < cLim4; c += 4) {
        lu[rOff + c] -= factor * lu[colOff + c];
        lu[rOff + c + 1] -= factor * lu[colOff + c + 1];
        lu[rOff + c + 2] -= factor * lu[colOff + c + 2];
        lu[rOff + c + 3] -= factor * lu[colOff + c + 3];
      }
      for (; c < m; c++) {
        lu[rOff + c] -= factor * lu[colOff + c];
      }
    }
  }

  return { lu, piv, m, singular };
}

function luSolve(fac: LuFactorization, rhs: Float64Array, out?: Float64Array): Float64Array {
  const { lu, piv, m } = fac;
  const x = out ?? new Float64Array(m);
  for (let r = 0; r < m; r++) x[r] = rhs[piv[r]];

  for (let r = 1; r < m; r++) {
    const rOff = r * m;
    let sum = x[r];
    for (let c = 0; c < r; c++) sum -= lu[rOff + c] * x[c];
    x[r] = sum;
  }

  for (let r = m - 1; r >= 0; r--) {
    const rOff = r * m;
    let sum = x[r];
    for (let c = r + 1; c < m; c++) sum -= lu[rOff + c] * x[c];
    x[r] = sum / lu[rOff + r];
  }
  return x;
}

function choleskyFactorize(a: Float64Array, n: number): Float64Array | null {
  const L = new Float64Array(n * n);
  for (let i = 0; i < n; i++) {
    const iOff = i * n;
    for (let j = 0; j < i; j++) {
      const jOff = j * n;
      let sum = a[iOff + j];
      let k = 0;
      for (; k < j - 3; k += 4) {
        sum -= L[iOff + k] * L[jOff + k] + L[iOff + k + 1] * L[jOff + k + 1] + L[iOff + k + 2] * L[jOff + k + 2] + L[iOff + k + 3] * L[jOff + k + 3];
      }
      for (; k < j; k++) sum -= L[iOff + k] * L[jOff + k];
      L[iOff + j] = sum / L[jOff + j];
    }
    let diag = a[iOff + i];
    for (let k = 0; k < i; k++) {
      const v = L[iOff + k];
      diag -= v * v;
    }
    if (!(diag > 1e-12)) return null;
    L[iOff + i] = Math.sqrt(diag);
  }
  return L;
}

function choleskySolve(L: Float64Array, n: number, rhs: Float64Array, out: Float64Array): void {
  for (let i = 0; i < n; i++) {
    const iOff = i * n;
    let sum = rhs[i];
    for (let j = 0; j < i; j++) sum -= L[iOff + j] * out[j];
    out[i] = sum / L[iOff + i];
  }
  for (let i = n - 1; i >= 0; i--) {
    let sum = out[i];
    for (let j = i + 1; j < n; j++) sum -= L[j * n + i] * out[j];
    out[i] = sum / L[i * n + i];
  }
}

function solveLinearSystem(a: Float64Array, b: Float64Array, m: number): Float64Array {
  return luSolve(luFactorize(a, m, true), b);
}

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
  const levelsLen = levels.length;
  if (levelsLen === 0) return { segments: [], step };
  const firstLevel = levels[0];
  const lastLevel = levels[levelsLen - 1];
  const invColsM1 = 1 / (cols - 1);
  const invRowsM1 = 1 / (rows - 1);

  const segments: ContourSegment[] = [];
  const interp = (a: number, b: number, level: number): number => {
    const d = b - a;
    if (Math.abs(d) < 1e-12) return 0.5;
    return Math.max(0, Math.min(1, (level - a) / d));
  };

  for (let r = 0; r < rows - 1; r++) {
    const rowOff = r * cols;
    const nextRowOff = rowOff + cols;
    for (let c = 0; c < cols - 1; c++) {
      const i00 = rowOff + c;
      const i10 = i00 + 1;
      const i01 = nextRowOff + c;
      const i11 = i01 + 1;
      if (!landMask[i00] || !landMask[i10] || !landMask[i11] || !landMask[i01]) continue;

      const v00 = values[i00];
      const v10 = values[i10];
      const v11 = values[i11];
      const v01 = values[i01];
      if (v00 !== v00 || v10 !== v10 || v11 !== v11 || v01 !== v01) continue;
      let cellMin = v00 < v10 ? v00 : v10;
      let cellMax = v00 > v10 ? v00 : v10;
      if (v11 < cellMin) cellMin = v11;
      else if (v11 > cellMax) cellMax = v11;
      if (v01 < cellMin) cellMin = v01;
      else if (v01 > cellMax) cellMax = v01;
      if (cellMax < firstLevel || cellMin > lastLevel) continue;

      for (let li = 0; li < levelsLen; li++) {
        const level = levels[li];
        if (level < cellMin) continue;
        if (level > cellMax) break;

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
            x1: pts[0][0] * invColsM1,
            y1: pts[0][1] * invRowsM1,
            x2: pts[1][0] * invColsM1,
            y2: pts[1][1] * invRowsM1,
          });
        } else if (pts.length === 4) {
          segments.push(
            {
              level,
              x1: pts[0][0] * invColsM1,
              y1: pts[0][1] * invRowsM1,
              x2: pts[1][0] * invColsM1,
              y2: pts[1][1] * invRowsM1,
            },
            {
              level,
              x1: pts[2][0] * invColsM1,
              y1: pts[2][1] * invRowsM1,
              x2: pts[3][0] * invColsM1,
              y2: pts[3][1] * invRowsM1,
            },
          );
        }
      }
    }
  }

  return { segments, step };
}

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

function aggregateBucketValue(items: readonly WeightedBucketItem[]): number {
  const m = items.length;
  if (m === 1) return items[0].value;
  if (m === 2) {
    const wSum = items[0].weight + items[1].weight;
    const wRatio = items[1].weight / wSum;
    return items[0].value * (1 - wRatio) + items[1].value * wRatio;
  }

  let maxAbs = 0;
  for (let i = 0; i < m; i++) {
    const a = Math.abs(items[i].value);
    if (a > maxAbs) maxAbs = a;
  }
  const bucketScale = maxAbs > 1e100 ? maxAbs : 1;
  const scaledItems =
    bucketScale === 1
      ? items
      : items.map(it => ({ lon: it.lon, lat: it.lat, value: it.value / bucketScale, weight: it.weight }));

  const med = weightedMedian(scaledItems);
  const absDevs: { readonly value: number; readonly weight: number }[] = new Array(m);
  for (let i = 0; i < m; i++) {
    absDevs[i] = { value: Math.abs(scaledItems[i].value - med), weight: scaledItems[i].weight };
  }
  const wMad = weightedMedian(absDevs);
  const scale = Math.max(HUBER_MAD_SCALE * wMad, HUBER_MIN_SCALE);
  const threshold = HUBER_TUNING_K * scale;

  let mu = med;
  for (let iter = 0; iter < HUBER_ITERATIONS; iter++) {
    let num = 0;
    let den = 0;
    for (let i = 0; i < m; i++) {
      const absR = Math.abs(scaledItems[i].value - mu);
      const psiFactor = absR <= threshold ? 1 : threshold / absR;
      const effW = scaledItems[i].weight * psiFactor;
      num += effW * scaledItems[i].value;
      den += effW;
    }
    if (den > 0) mu = num / den;
  }
  return bucketScale === 1 ? mu : mu * bucketScale;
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
const MAX_MULTI_KRIGING_LRU = 16;

export interface MultiChannelAnchor {
  readonly lon: number;
  readonly lat: number;
  readonly values: readonly number[] | Float32Array | Float64Array;
  readonly weight?: number;
}

export interface MultiChannelKrigingOptions {
  readonly gridSize?: { readonly cols: number; readonly rows: number };
  readonly clampMin?: number;
  readonly clampMax?: number;
  readonly oceanValue?: number;
  readonly worldScope?: WorldScopeId;
  readonly epoch?: SettlementEpochId;
  readonly aggregation?: 'mean' | 'max';
  readonly clusterRadiusDeg?: number;
  /**
   * Enable far-field K-nearest-neighbor local IDW blending plus Himalayan, Sahul, and Atlantic
   * physical biogeographic barriers to eliminate Ordinary Kriging global-mean reversion on sparse maps.
   * Defaults to false so direct calls preserve exact primal Ordinary Kriging equivalence.
   */
  readonly farFieldIdw?: boolean;
  /** Optional explicit normalized nugget ratio override (for tight metropolitan census fidelity on modern_2026). */
  readonly nuggetOverride?: number;
  /** Optional declustered anchor ceiling (default MAX_KRIGING_ANCHORS = 180; clamped to 16..320). */
  readonly maxAnchors?: number;
}

export interface MultiChannelKrigingGridResult {
  readonly region: MapRegionId;
  readonly bounds: GeoBounds;
  readonly cols: number;
  readonly rows: number;
  readonly channelCount: number;
  readonly channelGrids: readonly Float32Array[];
  readonly landMask: Uint8Array;
  readonly minVals: readonly number[];
  readonly maxVals: readonly number[];
  readonly anchorCount: number;
  readonly solverUsed: 'dual_kriging' | 'idw_fallback' | 'empty';
  readonly luFactorizations: number;
}

const CELL_BARRIER_SIG_CACHE = new Map<string, Int32Array>();
const MAX_BARRIER_SIG_CACHE = 32;

const MULTI_KRIGING_LRU = new Map<string, MultiChannelKrigingGridResult>();

/** Clear runtime scalar and multi-channel Kriging LRU caches (immutable land masks use clearSharedLandMaskCache). */
export function clearKrigingCache(): void {
  SCALAR_KRIGING_LRU.clear();
  MULTI_KRIGING_LRU.clear();
}

function getCachedLandMask(
  region: MapRegionId,
  cols: number,
  rows: number,
  bounds: GeoBounds,
  epoch: SettlementEpochId = 'modern',
): Uint8Array {
  return getCachedLandMaskForEpoch(region, cols, rows, bounds, epoch);
}

function getCachedCellBarrierSigs(
  region: MapRegionId,
  cols: number,
  rows: number,
  bounds: GeoBounds,
  flags: {
    readonly useHimalayanBarrier: boolean;
    readonly useSahulBarrier: boolean;
    readonly useAtlanticBarrier: boolean;
    readonly useMedBarrier: boolean;
    readonly useArabianSeaBarrier: boolean;
    readonly useRedSeaBarrier: boolean;
    readonly useBlackSeaBarrier: boolean;
    readonly useCaribNaBarrier: boolean;
    readonly useCaribSaBarrier: boolean;
    readonly useSaNaBarrier: boolean;
    readonly useJapanBarrier: boolean;
    readonly useCaspianBarrier: boolean;
  },
): Int32Array {
  const maskBits =
    (flags.useBlackSeaBarrier ? 2048 : 0) |
    (flags.useRedSeaBarrier ? 1024 : 0) |
    (flags.useCaribSaBarrier ? 512 : 0) |
    (flags.useCaspianBarrier ? 256 : 0) |
    (flags.useHimalayanBarrier ? 128 : 0) |
    (flags.useSahulBarrier ? 64 : 0) |
    (flags.useAtlanticBarrier ? 32 : 0) |
    (flags.useMedBarrier ? 16 : 0) |
    (flags.useArabianSeaBarrier ? 8 : 0) |
    (flags.useCaribNaBarrier ? 4 : 0) |
    (flags.useSaNaBarrier ? 2 : 0) |
    (flags.useJapanBarrier ? 1 : 0);
  const key = `${region}:${cols}x${rows}:${maskBits}`;
  const hit = CELL_BARRIER_SIG_CACHE.get(key);
  if (hit) return hit;

  const sigs = new Int32Array(cols * rows);
  const lonSpan = bounds.maxLon - bounds.minLon;
  const latSpan = bounds.maxLat - bounds.minLat;
  const invColsM1 = cols > 1 ? 1 / (cols - 1) : 0;
  const invRowsM1 = rows > 1 ? 1 / (rows - 1) : 0;
  const colLons = new Float64Array(cols);
  for (let c = 0; c < cols; c++) colLons[c] = bounds.minLon + c * invColsM1 * lonSpan;

  for (let r = 0; r < rows; r++) {
    const lat = bounds.maxLat - r * invRowsM1 * latSpan;
    const rowOff = r * cols;
    for (let c = 0; c < cols; c++) {
      const lon = colLons[c];
      const cellHimSide = flags.useHimalayanBarrier ? himalayanBarrierSide(lon, lat) : 0;
      const cellSahulSide = flags.useSahulBarrier ? sahulBarrierSide(lon, lat) : 0;
      const cellAtlSide = flags.useAtlanticBarrier ? atlanticAmericasBarrierSide(lon, lat) : 0;
      const cellMedSide = flags.useMedBarrier ? mediterraneanBarrierSide(lon, lat) : 0;
      const cellArabSide = flags.useArabianSeaBarrier ? arabianSeaBarrierSide(lon, lat) : 0;
      const cellRedSeaSide = flags.useRedSeaBarrier ? redSeaBarrierSide(lon, lat) : 0;
      const cellBlackSeaSide = flags.useBlackSeaBarrier ? blackSeaBarrierSide(lon, lat) : 0;
      const cellCaribSide = flags.useCaribNaBarrier ? caribbeanNorthAmericaBarrierSide(lon, lat) : 0;
      const cellCaribSaSide = flags.useCaribSaBarrier ? caribbeanSouthAmericaBarrierSide(lon, lat) : 0;
      const cellSaNaSide = flags.useSaNaBarrier ? southAmericaNorthAmericaBarrierSide(lon, lat) : 0;
      const cellJapSide = flags.useJapanBarrier ? japanArchipelagoBarrierSide(lon, lat) : 0;
      const cellCaspSide = flags.useCaspianBarrier ? caspianSeaBarrierSide(lon, lat) : 0;
      sigs[rowOff + c] =
        ((cellBlackSeaSide + 1) << 22) |
        ((cellRedSeaSide + 1) << 20) |
        ((cellCaribSaSide + 1) << 18) |
        ((cellCaspSide + 1) << 16) |
        ((cellHimSide + 1) << 14) |
        ((cellSahulSide + 1) << 12) |
        ((cellAtlSide + 1) << 10) |
        ((cellMedSide + 1) << 8) |
        ((cellArabSide + 1) << 6) |
        ((cellCaribSide + 1) << 4) |
        ((cellSaNaSide + 1) << 2) |
        (cellJapSide + 1);
    }
  }
  if (CELL_BARRIER_SIG_CACHE.size >= MAX_BARRIER_SIG_CACHE) {
    const oldest = CELL_BARRIER_SIG_CACHE.keys().next().value;
    if (oldest !== undefined) CELL_BARRIER_SIG_CACHE.delete(oldest);
  }
  CELL_BARRIER_SIG_CACHE.set(key, sigs);
  return sigs;
}

function buildExactScalarKrigingKey(
  anchors: readonly { readonly lon: number; readonly lat: number; readonly distance: number }[],
  rawAnchorCount: number,
  cellDeg: number,
  region: MapRegionId,
  worldScope: WorldScopeId | undefined,
  epoch: SettlementEpochId,
  cols: number,
  rows: number,
  maxScale: number,
  clampMax: number,
  stepOverride: number | undefined,
  skipContours: boolean,
  atlanticBarrier: boolean,
): string {
  const parts: string[] = [
    `${worldScope ?? 'default'}|${region}|${epoch}|${cols}x${rows}|${maxScale}|${clampMax}|${stepOverride ?? 'auto'}|skip=${skipContours ? 1 : 0}|atl=${atlanticBarrier ? 1 : 0}|raw=${rawAnchorCount}|cell=${cellDeg}|n=${anchors.length}`,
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
    readonly epoch?: SettlementEpochId;
    readonly skipContours?: boolean;
    readonly atlanticBarrier?: boolean;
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
  const skipContours = Boolean(options.skipContours);
  const atlanticBarrier = Boolean(options.atlanticBarrier);
  const settlementEpoch: SettlementEpochId = options.epoch ?? 'modern';

  const { anchors, cellDeg } = deduplicateScalarAnchors(scalarAnchors, bounds);
  const n = anchors.length;
  const landMask = getCachedLandMask(safeRegion, cols, rows, bounds, settlementEpoch);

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
    settlementEpoch,
    cols,
    rows,
    maxScale,
    clampMax,
    options.contourStepOverride,
    skipContours,
    atlanticBarrier,
  );
  const cached = SCALAR_KRIGING_LRU.get(lruKey);
  if (cached) {
    SCALAR_KRIGING_LRU.delete(lruKey);
    SCALAR_KRIGING_LRU.set(lruKey, cached);
    return cloneKrigingGridResult(cached);
  }

  const values = new Float32Array(cols * rows);
  const midLatRad = (((bounds.minLat + bounds.maxLat) * 0.5) * Math.PI) / 180;
  const cosMidLat = Math.max(0.35, Math.cos(midLatRad));
  let maxAnchorValAbs = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.abs(anchors[i].distance);
    if (a > maxAnchorValAbs) maxAnchorValAbs = a;
  }
  const valScale = maxAnchorValAbs > 1e50 ? maxAnchorValAbs : 1;
  const invValScale = 1 / valScale;
  const scaledAnchors =
    valScale === 1
      ? anchors
      : anchors.map(a => ({ lon: a.lon, lat: a.lat, distance: a.distance * invValScale }));
  const variogram = estimateVariogram(scaledAnchors, cosMidLat, bounds);
  const totalSill = variogram.nugget + variogram.sill;
  const sill = variogram.sill;
  const rangeSq = variogram.range * variogram.range;
  const invRange = 1 / variogram.range;

  let minDeclusteredVal = Infinity;
  let maxDeclusteredVal = -Infinity;
  const anchorLons = new Float64Array(n);
  const anchorLats = new Float64Array(n);
  const anchorAtlSide = new Int8Array(n);
  const checkAtlBarrier =
    atlanticBarrier && (safeRegion === 'world' || safeRegion === 'americas');
  let hasAtlPos = false;
  let hasAtlNeg = false;

  for (let i = 0; i < n; i++) {
    const a = anchors[i];
    anchorLons[i] = a.lon;
    anchorLats[i] = a.lat;
    if (checkAtlBarrier) {
      const side = atlanticAmericasBarrierSide(a.lon, a.lat);
      anchorAtlSide[i] = side;
      if (side === 1) hasAtlPos = true;
      else if (side === -1) hasAtlNeg = true;
    }
  }
  const useAtlBarrier = checkAtlBarrier && hasAtlPos && hasAtlNeg;

  interface ScalarDualSubsystem {
    readonly count: number;
    readonly lons: Float64Array;
    readonly lats: Float64Array;
    readonly dySqRow: Float64Array;
    readonly rowLons: Float64Array;
    readonly rowDualSill: Float64Array;
    readonly rowDualTotal: Float64Array;
    readonly dual: Float64Array;
    readonly mu: number;
    readonly lo: number;
    readonly hi: number;
  }

  const buildScalarDualSubsystem = (
    subAnchors: readonly { readonly lon: number; readonly lat: number; readonly distance: number }[],
  ): ScalarDualSubsystem => {
    const sn = subAnchors.length;
    const subLons = new Float64Array(sn);
    const subLats = new Float64Array(sn);
    let subMin = Infinity;
    let subMax = -Infinity;
    for (let i = 0; i < sn; i++) {
      const a = subAnchors[i];
      subLons[i] = a.lon;
      subLats[i] = a.lat;
      if (a.distance < subMin) subMin = a.distance;
      if (a.distance > subMax) subMax = a.distance;
    }
    const lo = Math.max(0, subMin);
    const hi = Math.min(clampMax, Math.max(lo, subMax));
    const sm = sn + 1;
    const smat = new Float64Array(sm * sm);
    const srhs = new Float64Array(sm);
    const diagCov = totalSill + variogram.nugget * 0.25;
    for (let i = 0; i < sn; i++) {
      const a = subAnchors[i];
      const aiLon = a.lon;
      const aiLat = a.lat;
      const rowI = i * sm;
      srhs[i] = a.distance * invValScale;
      smat[rowI + sn] = 1;
      smat[sn * sm + i] = 1;
      smat[rowI + i] = diagCov;
      for (let j = i + 1; j < sn; j++) {
        const aj = subAnchors[j];
        let dLon = aiLon - aj.lon;
        if (dLon > 180) dLon -= 360;
        else if (dLon < -180) dLon += 360;
        const dx = dLon * cosMidLat;
        const dy = aiLat - aj.lat;
        const hSq = dx * dx + dy * dy;
        let cov: number;
        if (hSq === 0) {
          cov = totalSill;
        } else if (hSq >= rangeSq) {
          cov = 0;
        } else {
          const u = Math.sqrt(hSq) * invRange;
          cov = sill * (1 - 1.5 * u + 0.5 * u * u * u);
        }
        smat[rowI + j] = cov;
        smat[j * sm + i] = cov;
      }
    }
    const sdual = solveLinearSystem(smat, srhs, sm);
    const smu = Number.isFinite(sdual[sn]) ? sdual[sn] : 0.5 * (lo + hi) * invValScale;
    return {
      count: sn,
      lons: subLons,
      lats: subLats,
      dySqRow: new Float64Array(sn),
      rowLons: new Float64Array(sn),
      rowDualSill: new Float64Array(sn),
      rowDualTotal: new Float64Array(sn),
      dual: sdual,
      mu: smu,
      lo,
      hi,
    };
  };

  let singleSub: ScalarDualSubsystem | null = null;
  let posSub: ScalarDualSubsystem | null = null;
  let negSub: ScalarDualSubsystem | null = null;
  if (!useAtlBarrier) {
    singleSub = buildScalarDualSubsystem(anchors);
    minDeclusteredVal = singleSub.lo;
    maxDeclusteredVal = singleSub.hi;
  } else {
    const posAnchors: Array<{ readonly lon: number; readonly lat: number; readonly distance: number }> = [];
    const negAnchors: Array<{ readonly lon: number; readonly lat: number; readonly distance: number }> = [];
    for (let i = 0; i < n; i++) {
      const a = anchors[i];
      if (a.distance < minDeclusteredVal) minDeclusteredVal = a.distance;
      if (a.distance > maxDeclusteredVal) maxDeclusteredVal = a.distance;
      if (anchorAtlSide[i] === 1) posAnchors.push(a);
      else negAnchors.push(a);
    }
    posSub = buildScalarDualSubsystem(posAnchors);
    negSub = buildScalarDualSubsystem(negAnchors);
  }

  const lowerClamp = Math.max(0, minDeclusteredVal);
  const upperClamp = Math.min(clampMax, Math.max(lowerClamp, maxDeclusteredVal));

  const colLons = new Float64Array(cols);
  const lonSpan = bounds.maxLon - bounds.minLon;
  const latSpan = bounds.maxLat - bounds.minLat;
  const invColsM1 = cols > 1 ? 1 / (cols - 1) : 0;
  const invRowsM1 = rows > 1 ? 1 / (rows - 1) : 0;
  for (let c = 0; c < cols; c++) {
    colLons[c] = bounds.minLon + c * invColsM1 * lonSpan;
  }

  let singleNeedsWrap = true;
  let colLonsScaled: Float64Array | null = null;
  let sortedLonsScaled: Float64Array | null = null;
  let sortedLats: Float64Array | null = null;
  let sortedDualSill: Float64Array | null = null;
  let sortedDualTotal: Float64Array | null = null;
  let rowLons: Float64Array | null = null;
  let rowDySq: Float64Array | null = null;
  let rowDual: Float64Array | null = null;
  let rowDualTotal: Float64Array | null = null;
  if (singleSub) {
    let minAncLon = Infinity;
    let maxAncLon = -Infinity;
    for (let i = 0; i < singleSub.count; i++) {
      const al = singleSub.lons[i];
      if (al < minAncLon) minAncLon = al;
      if (al > maxAncLon) maxAncLon = al;
    }
    singleNeedsWrap =
      !(bounds.maxLon - minAncLon <= 180 && maxAncLon - bounds.minLon <= 180);
    if (!singleNeedsWrap) {
      colLonsScaled = new Float64Array(cols);
      for (let c = 0; c < cols; c++) colLonsScaled[c] = colLons[c] * cosMidLat;
      const sc = singleSub.count;
      const ord = new Int32Array(sc);
      for (let i = 0; i < sc; i++) ord[i] = i;
      ord.sort((a, b) => singleSub.lons[a] - singleSub.lons[b]);
      sortedLonsScaled = new Float64Array(sc);
      sortedLats = new Float64Array(sc);
      sortedDualSill = new Float64Array(sc);
      sortedDualTotal = new Float64Array(sc);
      for (let i = 0; i < sc; i++) {
        const idx = ord[i];
        sortedLonsScaled[i] = singleSub.lons[idx] * cosMidLat;
        sortedLats[i] = singleSub.lats[idx];
        sortedDualSill[i] = singleSub.dual[idx] * sill;
        sortedDualTotal[i] = singleSub.dual[idx] * totalSill;
      }
    }
    rowLons = new Float64Array(singleSub.count);
    rowDySq = new Float64Array(singleSub.count);
    rowDual = new Float64Array(singleSub.count);
    rowDualTotal = new Float64Array(singleSub.count);
  }

  const varRange = variogram.range;
  const invRangeSq = 1 / rangeSq;
  let minVal = Infinity;
  let maxVal = -Infinity;

  for (let r = 0; r < rows; r++) {
    const lat = bounds.maxLat - r * invRowsM1 * latSpan;
    let rowCount = 0;
    let rowHasExact = false;
    let posRowCount = 0;
    let negRowCount = 0;
    if (singleSub && rowLons && rowDySq && rowDual && rowDualTotal) {
      const sCount = singleSub.count;
      if (!singleNeedsWrap && sortedLonsScaled && sortedLats && sortedDualSill && sortedDualTotal) {
        for (let i = 0; i < sCount; i++) {
          const dy = lat - sortedLats[i];
          const dySq = dy * dy;
          if (dySq >= rangeSq) continue;
          if (dySq <= 1e-18) rowHasExact = true;
          rowLons[rowCount] = sortedLonsScaled[i];
          rowDySq[rowCount] = dySq;
          rowDual[rowCount] = sortedDualSill[i];
          rowDualTotal[rowCount] = sortedDualTotal[i];
          rowCount++;
        }
      } else {
        const sLats = singleSub.lats;
        const sLons = singleSub.lons;
        const sDual = singleSub.dual;
        for (let i = 0; i < sCount; i++) {
          const dy = lat - sLats[i];
          const dySq = dy * dy;
          if (dySq >= rangeSq) continue;
          rowLons[rowCount] = sLons[i];
          rowDySq[rowCount] = dySq;
          rowDual[rowCount] = sDual[i];
          rowCount++;
        }
      }
    } else {
      if (posSub) {
        const sLats = posSub.lats;
        const sLons = posSub.lons;
        const sDual = posSub.dual;
        const rLons = posSub.rowLons;
        const rDySq = posSub.dySqRow;
        const rDualSill = posSub.rowDualSill;
        const rDualTot = posSub.rowDualTotal;
        for (let i = 0; i < posSub.count; i++) {
          const dy = lat - sLats[i];
          const dySq = dy * dy;
          if (dySq >= rangeSq) continue;
          rLons[posRowCount] = sLons[i];
          rDySq[posRowCount] = dySq;
          rDualSill[posRowCount] = sDual[i] * sill;
          rDualTot[posRowCount] = sDual[i] * totalSill;
          posRowCount++;
        }
      }
      if (negSub) {
        const sLats = negSub.lats;
        const sLons = negSub.lons;
        const sDual = negSub.dual;
        const rLons = negSub.rowLons;
        const rDySq = negSub.dySqRow;
        const rDualSill = negSub.rowDualSill;
        const rDualTot = negSub.rowDualTotal;
        for (let i = 0; i < negSub.count; i++) {
          const dy = lat - sLats[i];
          const dySq = dy * dy;
          if (dySq >= rangeSq) continue;
          rLons[negRowCount] = sLons[i];
          rDySq[negRowCount] = dySq;
          rDualSill[negRowCount] = sDual[i] * sill;
          rDualTot[negRowCount] = sDual[i] * totalSill;
          negRowCount++;
        }
      }
    }
    const rowOffset = r * cols;
    let wLo = 0;
    let wHi = 0;
    for (let c = 0; c < cols; c++) {
      const cellIdx = rowOffset + c;
      if (!landMask[cellIdx]) {
        values[cellIdx] = Number.NaN;
        continue;
      }
      const lon = colLons[c];
      let est: number;
      let subLo: number;
      let subHi: number;
      if (singleSub && rowLons && rowDySq && rowDual && rowDualTotal) {
        est = singleSub.mu;
        subLo = singleSub.lo;
        subHi = singleSub.hi;
        if (!singleNeedsWrap && colLonsScaled) {
          const lonScaled = colLonsScaled[c];
          const minX = lonScaled - varRange;
          const maxX = lonScaled + varRange;
          while (wLo < rowCount && rowLons[wLo] <= minX) wLo++;
          while (wHi < rowCount && rowLons[wHi] < maxX) wHi++;
          if (!rowHasExact) {
            let i = wLo;
            const iLim4 = wHi - 3;
            for (; i < iLim4; i += 4) {
              const dx0 = lonScaled - rowLons[i];
              const u0 = Math.sqrt(Math.min((dx0 * dx0 + rowDySq[i]) * invRangeSq, 1));
              const dx1 = lonScaled - rowLons[i + 1];
              const u1 = Math.sqrt(Math.min((dx1 * dx1 + rowDySq[i + 1]) * invRangeSq, 1));
              const dx2 = lonScaled - rowLons[i + 2];
              const u2 = Math.sqrt(Math.min((dx2 * dx2 + rowDySq[i + 2]) * invRangeSq, 1));
              const dx3 = lonScaled - rowLons[i + 3];
              const u3 = Math.sqrt(Math.min((dx3 * dx3 + rowDySq[i + 3]) * invRangeSq, 1));
              est +=
                rowDual[i] * (1 - 1.5 * u0 + 0.5 * u0 * u0 * u0) +
                rowDual[i + 1] * (1 - 1.5 * u1 + 0.5 * u1 * u1 * u1) +
                rowDual[i + 2] * (1 - 1.5 * u2 + 0.5 * u2 * u2 * u2) +
                rowDual[i + 3] * (1 - 1.5 * u3 + 0.5 * u3 * u3 * u3);
            }
            for (; i < wHi; i++) {
              const dx = lonScaled - rowLons[i];
              const u = Math.sqrt(Math.min((dx * dx + rowDySq[i]) * invRangeSq, 1));
              est += rowDual[i] * (1 - 1.5 * u + 0.5 * u * u * u);
            }
          } else {
            for (let i = wLo; i < wHi; i++) {
              const dx = lonScaled - rowLons[i];
              const distSq = dx * dx + rowDySq[i];
              if (distSq >= rangeSq) continue;
              if (distSq <= 1e-18) {
                est += rowDualTotal[i];
              } else {
                const u = Math.sqrt(distSq) * invRange;
                est += rowDual[i] * (1 - 1.5 * u + 0.5 * u * u * u);
              }
            }
          }
        } else {
          for (let i = 0; i < rowCount; i++) {
            let dLon = lon - rowLons[i];
            if (dLon > 180 || dLon < -180) dLon = wrapLonDelta(dLon);
            const dx = dLon * cosMidLat;
            const distSq = dx * dx + rowDySq[i];
            if (distSq >= rangeSq) continue;
            if (distSq <= 1e-18) {
              est += rowDual[i] * totalSill;
            } else {
              const u = Math.sqrt(distSq) * invRange;
              est += rowDual[i] * (sill * (1 - 1.5 * u + 0.5 * u * u * u));
            }
          }
        }
      } else {
        const isPos = atlanticAmericasBarrierSide(lon, lat) === 1;
        const sub = isPos ? posSub! : negSub!;
        est = sub.mu;
        subLo = sub.lo;
        subHi = sub.hi;
        const sn = isPos ? posRowCount : negRowCount;
        const sLons = sub.rowLons;
        const sDySq = sub.dySqRow;
        const sDualSill = sub.rowDualSill;
        const sDualTot = sub.rowDualTotal;
        for (let i = 0; i < sn; i++) {
          let dLon = lon - sLons[i];
          if (dLon > 180 || dLon < -180) dLon = wrapLonDelta(dLon);
          const dx = dLon * cosMidLat;
          const distSq = dx * dx + sDySq[i];
          if (distSq >= rangeSq) continue;
          if (distSq <= 1e-18) {
            est += sDualTot[i];
          } else {
            const u = Math.sqrt(distSq) * invRange;
            est += sDualSill[i] * (1 - 1.5 * u + 0.5 * u * u * u);
          }
        }
      }
      const unscaledEst = valScale === 1 ? est : est * valScale;
      const safeEst = Number.isFinite(unscaledEst) ? unscaledEst : 0.5 * (subLo + subHi);
      const clampedRaw = Math.min(subHi, Math.max(subLo, safeEst));
      const FLOAT32_MAX_FINITE = 3.4028234e38;
      const clamped = Math.min(FLOAT32_MAX_FINITE, Math.max(-FLOAT32_MAX_FINITE, clampedRaw));
      values[cellIdx] = clamped;
      if (clamped < minVal) minVal = clamped;
      if (clamped > maxVal) maxVal = clamped;
    }
  }

  if (!Number.isFinite(minVal)) minVal = lowerClamp;
  if (!Number.isFinite(maxVal)) maxVal = upperClamp;
  let contours: readonly ContourSegment[] = [];
  let contourStep =
    typeof options.contourStepOverride === 'number' &&
    Number.isFinite(options.contourStepOverride) &&
    options.contourStepOverride > 0
      ? Math.max(maxScale / 100, options.contourStepOverride)
      : maxScale / 10;
  if (!skipContours) {
    const extracted = extractContours(
      values,
      landMask,
      cols,
      rows,
      maxScale,
      options.contourStepOverride,
    );
    contours = extracted.segments;
    contourStep = extracted.step;
  }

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

interface DeclusteredMultiAnchor {
  readonly lon: number;
  readonly lat: number;
  readonly weight: number;
  readonly values: Float64Array;
}

function deduplicateMultiChannelAnchors(
  points: readonly MultiChannelAnchor[],
  channelCount: number,
  bounds: GeoBounds,
  aggregation: 'mean' | 'max',
  clusterRadiusDeg: number,
  maxAnchors: number = MAX_KRIGING_ANCHORS,
): { readonly anchors: readonly DeclusteredMultiAnchor[]; readonly cellDeg: number } {
  const valid: DeclusteredMultiAnchor[] = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    if (!Number.isFinite(p.lon) || !Number.isFinite(p.lat)) continue;
    const w =
      typeof p.weight === 'number' && Number.isFinite(p.weight) && p.weight > 0 ? p.weight : 1;
    const vals = new Float64Array(channelCount);
    const srcLen = Math.min(channelCount, p.values.length);
    for (let k = 0; k < srcLen; k++) {
      const v = p.values[k];
      vals[k] = Number.isFinite(v) ? v : 0;
    }
    valid.push({ lon: p.lon, lat: p.lat, weight: w, values: vals });
  }
  if (valid.length === 0) return { anchors: [], cellDeg: 0.04 };

  valid.sort((a, b) => {
    if (a.lon !== b.lon) return a.lon - b.lon;
    if (a.lat !== b.lat) return a.lat - b.lat;
    if (a.weight !== b.weight) return b.weight - a.weight;
    for (let k = 0; k < channelCount; k++) {
      if (a.values[k] !== b.values[k]) return b.values[k] - a.values[k];
    }
    return 0;
  });

  let stageItems: DeclusteredMultiAnchor[] = valid;
  let chosenCellDeg = 0.04;

  if (aggregation === 'max' && clusterRadiusDeg > 0) {
    const buckets = new Map<
      string,
      { lonSum: number; latSum: number; wSum: number; vals: Float64Array }
    >();
    for (let i = 0; i < valid.length; i++) {
      const it = valid[i];
      const key = `${Math.round(it.lon / clusterRadiusDeg)},${Math.round(it.lat / clusterRadiusDeg)}`;
      let b = buckets.get(key);
      if (!b) {
        b = {
          lonSum: it.lon * it.weight,
          latSum: it.lat * it.weight,
          wSum: it.weight,
          vals: new Float64Array(it.values),
        };
        buckets.set(key, b);
      } else {
        b.lonSum += it.lon * it.weight;
        b.latSum += it.lat * it.weight;
        b.wSum += it.weight;
        for (let k = 0; k < channelCount; k++) {
          if (it.values[k] > b.vals[k]) b.vals[k] = it.values[k];
        }
      }
    }
    const keys = Array.from(buckets.keys()).sort();
    stageItems = keys.map(k => {
      const b = buckets.get(k)!;
      return {
        lon: b.lonSum / b.wSum,
        lat: b.latSum / b.wSum,
        weight: b.wSum,
        values: b.vals,
      };
    });
    chosenCellDeg = clusterRadiusDeg;
    if (stageItems.length <= maxAnchors) {
      return { anchors: stageItems, cellDeg: chosenCellDeg };
    }
  }

  const midLatRad = (((bounds.minLat + bounds.maxLat) * 0.5) * Math.PI) / 180;
  const cosMidLat = Math.max(0.35, Math.cos(midLatRad));

  // H5-A-01: Pre-merge strictly co-located anchors (<= 0.05 deg) by sample weight regardless of
  // dominant channel so co-located opposing sites never become equal-weight Kriging duplicates.
  if (aggregation === 'mean' && stageItems.length > 1) {
    const exactBuckets = new Map<
      string,
      { lonSum: number; latSum: number; wSum: number; count: number; valMeans: Float64Array }
    >();
    for (let i = 0; i < stageItems.length; i++) {
      const it = stageItems[i];
      const key = `${Math.round(it.lon * 20)},${Math.round(it.lat * 20)}`;
      let b = exactBuckets.get(key);
      if (!b) {
        b = { lonSum: 0, latSum: 0, wSum: 0, count: 0, valMeans: new Float64Array(channelCount) };
        exactBuckets.set(key, b);
      }
      b.lonSum += it.lon * it.weight;
      b.latSum += it.lat * it.weight;
      b.wSum += it.weight;
      b.count += 1;
      if (b.count === 1) {
        for (let k = 0; k < channelCount; k++) b.valMeans[k] = it.values[k];
      } else {
        const wRatio = it.weight / b.wSum;
        const keepRatio = 1 - wRatio;
        for (let k = 0; k < channelCount; k++) {
          b.valMeans[k] = b.valMeans[k] * keepRatio + it.values[k] * wRatio;
        }
      }
    }
    if (exactBuckets.size < stageItems.length) {
      const eKeys = Array.from(exactBuckets.keys()).sort();
      stageItems = eKeys.map(k => {
        const b = exactBuckets.get(k)!;
        const invW = 1 / b.wSum;
        return {
          lon: b.lonSum * invW,
          lat: b.latSum * invW,
          weight: b.wSum,
          values: b.valMeans,
        };
      });
    }
  }

  const useWardMerge = aggregation === 'mean' && stageItems.length > DECLUSTER_POINT_THRESHOLD;

  let candidateCellDegs: readonly number[];
  if (
    stageItems.length <= DECLUSTER_POINT_THRESHOLD &&
    (aggregation === 'mean' || clusterRadiusDeg === 0)
  ) {
    candidateCellDegs = [0.04];
  } else if (useWardMerge) {
    const baseCellDeg = Math.max(
      0.45,
      Math.min(
        1.8,
        Math.hypot((bounds.maxLon - bounds.minLon) * cosMidLat, bounds.maxLat - bounds.minLat) / 110,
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
  }

  const preBucketCap = useWardMerge ? Math.max(360, Math.round(maxAnchors * 1.5)) : maxAnchors;
  let chosenBuckets = new Map<
    string,
    { lonSum: number; latSum: number; wSum: number; count: number; valMeans: Float64Array }
  >();
  for (let s = 0; s < candidateCellDegs.length; s++) {
    const cellDeg = candidateCellDegs[s];
    const useExactQuarterTenth = cellDeg === 0.04;
    const buckets = new Map<
      string,
      { lonSum: number; latSum: number; wSum: number; count: number; valMeans: Float64Array }
    >();
    for (let i = 0; i < stageItems.length; i++) {
      const it = stageItems[i];
      let domTag = '';
      if (useWardMerge && channelCount > 1) {
        let dom = 0;
        let maxV = it.values[0];
        for (let k = 1; k < channelCount; k++) {
          if (it.values[k] > maxV) {
            maxV = it.values[k];
            dom = k;
          }
        }
        domTag = `|${dom}`;
      }
      const key = useExactQuarterTenth
        ? `${Math.round(it.lon * 25)},${Math.round(it.lat * 25)}${domTag}`
        : `${Math.round(it.lon / cellDeg)},${Math.round(it.lat / cellDeg)}${domTag}`;
      let b = buckets.get(key);
      if (!b) {
        b = { lonSum: 0, latSum: 0, wSum: 0, count: 0, valMeans: new Float64Array(channelCount) };
        buckets.set(key, b);
      }
      b.lonSum += it.lon * it.weight;
      b.latSum += it.lat * it.weight;
      b.wSum += it.weight;
      b.count += 1;
      if (b.count === 1) {
        for (let k = 0; k < channelCount; k++) b.valMeans[k] = it.values[k];
      } else {
        const wRatio = it.weight / b.wSum;
        const keepRatio = 1 - wRatio;
        for (let k = 0; k < channelCount; k++) {
          b.valMeans[k] = b.valMeans[k] * keepRatio + it.values[k] * wRatio;
        }
      }
    }
    // Fold jittered/minority dominant-channel sub-buckets inside the same spatial cell back into
    // the majority bucket by weight while preserving genuinely separated frontier pairs.
    if (useWardMerge && channelCount > 1) {
      const byCell = new Map<string, string[]>();
      for (const k of buckets.keys()) {
        const sep = k.indexOf('|');
        const cellKey = sep >= 0 ? k.slice(0, sep) : k;
        let list = byCell.get(cellKey);
        if (!list) {
          list = [];
          byCell.set(cellKey, list);
        }
        list.push(k);
      }
      for (const list of byCell.values()) {
        if (list.length < 2) continue;
        list.sort();
        let leadKey = list[0];
        let leadB = buckets.get(leadKey)!;
        for (let j = 1; j < list.length; j++) {
          const candB = buckets.get(list[j])!;
          if (candB.wSum > leadB.wSum) {
            leadKey = list[j];
            leadB = candB;
          }
        }
        const leadLon = leadB.lonSum / leadB.wSum;
        const leadLat = leadB.latSum / leadB.wSum;
        const leadWeight = leadB.wSum;
        for (let j = 0; j < list.length; j++) {
          const k = list[j];
          if (k === leadKey) continue;
          const other = buckets.get(k)!;
          const oLon = other.lonSum / other.wSum;
          const oLat = other.latSum / other.wSum;
          const dist = Math.hypot(wrapLonDelta(oLon - leadLon) * cosMidLat, oLat - leadLat);
          if (dist < 0.25 || other.wSum < leadWeight * 0.35) {
            const newW = leadB.wSum + other.wSum;
            const wRatio = other.wSum / newW;
            const keepRatio = 1 - wRatio;
            leadB.lonSum += other.lonSum;
            leadB.latSum += other.latSum;
            leadB.wSum = newW;
            leadB.count += other.count;
            for (let ch = 0; ch < channelCount; ch++) {
              leadB.valMeans[ch] = leadB.valMeans[ch] * keepRatio + other.valMeans[ch] * wRatio;
            }
            buckets.delete(k);
          }
        }
      }
    }
    chosenBuckets = buckets;
    chosenCellDeg = cellDeg;
    if (buckets.size <= preBucketCap) break;
  }

  const keys = Array.from(chosenBuckets.keys()).sort();
  if (useWardMerge && keys.length > maxAnchors) {
    const m = keys.length;
    const cLon = new Float64Array(m);
    const cLat = new Float64Array(m);
    const cWeight = new Float64Array(m);
    const cCount = new Float64Array(m);
    const cVals: Float64Array[] = new Array(m);
    const cDom = new Int32Array(m);
    const active = new Uint8Array(m);
    active.fill(1);
    for (let i = 0; i < m; i++) {
      const b = chosenBuckets.get(keys[i])!;
      const invW = 1 / b.wSum;
      cLon[i] = b.lonSum * invW;
      cLat[i] = b.latSum * invW;
      cWeight[i] = b.wSum;
      cCount[i] = b.count;
      const v = new Float64Array(channelCount);
      let dom = 0;
      let maxV = Number.NEGATIVE_INFINITY;
      for (let k = 0; k < channelCount; k++) {
        const vk = b.valMeans[k];
        v[k] = vk;
        if (vk > maxV) {
          maxV = vk;
          dom = k;
        }
      }
      cVals[i] = v;
      cDom[i] = dom;
    }

    const nearestIdx = new Int32Array(m);
    const nearestCost = new Float64Array(m);
    const pairCost = (i: number, j: number, limit = Infinity): number => {
      let dLon = cLon[i] - cLon[j];
      if (dLon > 180 || dLon < -180) dLon = wrapLonDelta(dLon);
      const dx = dLon * cosMidLat;
      const dy = cLat[i] - cLat[j];
      const ci = cCount[i];
      const cj = cCount[j];
      const baseGeoCost = ((ci * cj) / (ci + cj)) * (dx * dx + dy * dy);
      if (baseGeoCost >= limit || cDom[i] === cDom[j]) {
        return baseGeoCost;
      }
      const vi = cVals[i];
      const vj = cVals[j];
      let valDistSq = 0;
      for (let k = 0; k < channelCount; k++) {
        const dv = vi[k] - vj[k];
        valDistSq += dv * dv;
      }
      return baseGeoCost * (8.0 + 28.0 * valDistSq);
    };
    const updateNearest = (i: number): void => {
      let bestJ = -1;
      let bestC = Infinity;
      for (let j = 0; j < m; j++) {
        if (j === i || !active[j]) continue;
        const cost = pairCost(i, j, bestC);
        if (cost < bestC - 1e-12) {
          bestC = cost;
          bestJ = j;
        }
      }
      nearestIdx[i] = bestJ;
      nearestCost[i] = bestC;
    };
    for (let i = 0; i < m; i++) updateNearest(i);

    let remaining = m;
    while (remaining > maxAnchors) {
      let bi = -1;
      let bj = -1;
      let bestC = Infinity;
      for (let i = 0; i < m; i++) {
        if (!active[i]) continue;
        if (nearestCost[i] < bestC - 1e-12) {
          bestC = nearestCost[i];
          bi = i;
          bj = nearestIdx[i];
        }
      }
      if (bi < 0 || bj < 0) break;
      if (bi > bj) {
        const tmp = bi;
        bi = bj;
        bj = tmp;
      }
      const wa = cWeight[bi];
      const wb = cWeight[bj];
      const wSum = wa + wb;
      const invW = 1 / wSum;
      const lonA = cLon[bi];
      let mergedLon = lonA + wrapLonDelta(cLon[bj] - lonA) * wb * invW;
      if (mergedLon > 180) mergedLon -= 360;
      else if (mergedLon < -180) mergedLon += 360;
      cLon[bi] = mergedLon;
      cLat[bi] = (cLat[bi] * wa + cLat[bj] * wb) * invW;
      cWeight[bi] = wSum;
      cCount[bi] += cCount[bj];
      const va = cVals[bi];
      const vb = cVals[bj];
      const wRatio = wb * invW;
      const keepRatio = 1 - wRatio;
      let domBi = 0;
      let maxBi = Number.NEGATIVE_INFINITY;
      for (let k = 0; k < channelCount; k++) {
        const vk = va[k] * keepRatio + vb[k] * wRatio;
        va[k] = vk;
        if (vk > maxBi) {
          maxBi = vk;
          domBi = k;
        }
      }
      cDom[bi] = domBi;
      active[bj] = 0;
      remaining -= 1;
      updateNearest(bi);
      for (let i = 0; i < m; i++) {
        if (!active[i] || i === bi) continue;
        if (nearestIdx[i] === bi || nearestIdx[i] === bj) {
          updateNearest(i);
        } else {
          const cNew = pairCost(i, bi, nearestCost[i]);
          if (cNew < nearestCost[i] - 1e-12) {
            nearestCost[i] = cNew;
            nearestIdx[i] = bi;
          }
        }
      }
    }

    const mergedOut: DeclusteredMultiAnchor[] = [];
    for (let i = 0; i < m; i++) {
      if (!active[i]) continue;
      mergedOut.push({
        lon: cLon[i],
        lat: cLat[i],
        weight: cWeight[i],
        values: cVals[i],
      });
    }
    return { anchors: mergedOut, cellDeg: chosenCellDeg };
  }

  const out: DeclusteredMultiAnchor[] = keys.map(key => {
    const b = chosenBuckets.get(key)!;
    const invW = 1 / b.wSum;
    const vals = new Float64Array(channelCount);
    for (let k = 0; k < channelCount; k++) vals[k] = b.valMeans[k];
    return {
      lon: b.lonSum * invW,
      lat: b.latSum * invW,
      weight: b.wSum,
      values: vals,
    };
  });

  if (out.length > maxAnchors) {
    const stride = out.length / maxAnchors;
    const capped: DeclusteredMultiAnchor[] = [];
    for (let i = 0; i < maxAnchors; i++) {
      capped.push(out[Math.floor(i * stride)]);
    }
    return { anchors: capped, cellDeg: chosenCellDeg };
  }
  return { anchors: out, cellDeg: chosenCellDeg };
}

function buildMultiChannelKrigingKey(
  anchors: readonly DeclusteredMultiAnchor[],
  channelCount: number,
  rawAnchorCount: number,
  cellDeg: number,
  region: MapRegionId,
  worldScope: WorldScopeId | undefined,
  epoch: SettlementEpochId,
  cols: number,
  rows: number,
  clampMin: number,
  clampMax: number,
  oceanValue: number,
  aggregation: 'mean' | 'max',
  farFieldIdw: boolean,
  nuggetOverride: number | undefined,
): string {
  const parts: string[] = [
    `${worldScope ?? 'default'}|${region}|${epoch}|${cols}x${rows}|K=${channelCount}|${clampMin}|${clampMax}|${Number.isNaN(oceanValue) ? 'NaN' : oceanValue}|${aggregation}|ff=${farFieldIdw ? 1 : 0}|nug=${nuggetOverride ?? 'auto'}|raw=${rawAnchorCount}|cell=${cellDeg}|n=${anchors.length}`,
  ];
  for (let i = 0; i < anchors.length; i++) {
    const a = anchors[i];
    let valSig = '';
    for (let k = 0; k < channelCount; k++) {
      if (k > 0) valSig += ',';
      valSig += a.values[k];
    }
    parts.push(`${a.lon},${a.lat},${a.weight}:${valSig}`);
  }
  return parts.join(';');
}

function cloneMultiChannelKrigingResult(
  entry: MultiChannelKrigingGridResult,
): MultiChannelKrigingGridResult {
  return {
    region: entry.region,
    bounds: entry.bounds,
    cols: entry.cols,
    rows: entry.rows,
    channelCount: entry.channelCount,
    channelGrids: entry.channelGrids.map(g => g.slice()),
    landMask: entry.landMask.slice(),
    minVals: entry.minVals.slice(),
    maxVals: entry.maxVals.slice(),
    anchorCount: entry.anchorCount,
    solverUsed: entry.solverUsed,
    luFactorizations: entry.luFactorizations,
  };
}

function evaluateMultiChannelIdw(params: {
  readonly anchors: readonly DeclusteredMultiAnchor[];
  readonly channelCount: number;
  readonly landMask: Uint8Array;
  readonly cols: number;
  readonly rows: number;
  readonly bounds: GeoBounds;
  readonly cosMidLat: number;
  readonly lowerClamp: Float64Array;
  readonly upperClamp: Float64Array;
  readonly oceanValue: number;
  readonly useHimalayanBarrier?: boolean;
  readonly useSahulBarrier?: boolean;
  readonly useAtlanticBarrier?: boolean;
  readonly useMedBarrier?: boolean;
  readonly useArabianSeaBarrier?: boolean;
  readonly useRedSeaBarrier?: boolean;
  readonly useBlackSeaBarrier?: boolean;
  readonly useCaribNaBarrier?: boolean;
  readonly useCaribSaBarrier?: boolean;
  readonly useSaNaBarrier?: boolean;
  readonly useJapanBarrier?: boolean;
  readonly useCaspianBarrier?: boolean;
  readonly useLocalLatCos?: boolean;
  readonly anchorHimSide?: Int8Array;
  readonly anchorSahulSide?: Int8Array;
  readonly anchorAtlSide?: Int8Array;
  readonly anchorMedSide?: Int8Array;
  readonly anchorArabSide?: Int8Array;
  readonly anchorRedSeaSide?: Int8Array;
  readonly anchorBlackSeaSide?: Int8Array;
  readonly anchorCaribSide?: Int8Array;
  readonly anchorCaribSaSide?: Int8Array;
  readonly anchorSaNaSide?: Int8Array;
  readonly anchorJapSide?: Int8Array;
  readonly anchorCaspSide?: Int8Array;
}): {
  readonly channelGrids: Float32Array[];
  readonly minVals: number[];
  readonly maxVals: number[];
} {
  const {
    anchors,
    channelCount,
    landMask,
    cols,
    rows,
    bounds,
    cosMidLat,
    lowerClamp,
    upperClamp,
    oceanValue,
    useHimalayanBarrier = false,
    useSahulBarrier = false,
    useAtlanticBarrier = false,
    useMedBarrier = false,
    useArabianSeaBarrier = false,
    useRedSeaBarrier = false,
    useBlackSeaBarrier = false,
    useCaribNaBarrier = false,
    useCaribSaBarrier = false,
    useSaNaBarrier = false,
    useJapanBarrier = false,
    useCaspianBarrier = false,
    useLocalLatCos = false,
    anchorHimSide,
    anchorSahulSide,
    anchorAtlSide,
    anchorMedSide,
    anchorArabSide,
    anchorRedSeaSide,
    anchorBlackSeaSide,
    anchorCaribSide,
    anchorCaribSaSide,
    anchorSaNaSide,
    anchorJapSide,
    anchorCaspSide,
  } = params;
  const n = anchors.length;
  const totalCells = cols * rows;
  const channelGrids: Float32Array[] = Array.from(
    { length: channelCount },
    () => new Float32Array(totalCells),
  );
  const minVals = new Array<number>(channelCount).fill(Infinity);
  const maxVals = new Array<number>(channelCount).fill(-Infinity);

  const anchorLons = new Float64Array(n);
  const anchorLats = new Float64Array(n);
  const anchorWeights = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    anchorLons[i] = anchors[i].lon;
    anchorLats[i] = anchors[i].lat;
    anchorWeights[i] = Math.min(4, Math.sqrt(Math.max(1, anchors[i].weight)));
  }

  const colLons = new Float64Array(cols);
  const lonSpan = bounds.maxLon - bounds.minLon;
  const latSpan = bounds.maxLat - bounds.minLat;
  const invColsM1 = cols > 1 ? 1 / (cols - 1) : 0;
  const invRowsM1 = rows > 1 ? 1 / (rows - 1) : 0;
  for (let c = 0; c < cols; c++) colLons[c] = bounds.minLon + c * invColsM1 * lonSpan;

  const hasAnyBarrier =
    useHimalayanBarrier ||
    useSahulBarrier ||
    useAtlanticBarrier ||
    useMedBarrier ||
    useArabianSeaBarrier ||
    useRedSeaBarrier ||
    useBlackSeaBarrier ||
    useCaribNaBarrier ||
    useCaribSaBarrier ||
    useSaNaBarrier ||
    useJapanBarrier ||
    useCaspianBarrier;
  const dySqRow = new Float64Array(n);
  const pairCosRow = new Float64Array(n);
  const crossedRow = new Uint8Array(n);
  const acc = new Float64Array(channelCount);
  const idwChanScale = new Float64Array(channelCount);
  for (let k = 0; k < channelCount; k++) {
    let maxAbs = 0;
    for (let i = 0; i < n; i++) {
      const a = Math.abs(anchors[i].values[k]);
      if (a > maxAbs) maxAbs = a;
    }
    idwChanScale[k] = maxAbs > 1e50 ? maxAbs : 1;
  }

  for (let r = 0; r < rows; r++) {
    const lat = bounds.maxLat - r * invRowsM1 * latSpan;
    for (let i = 0; i < n; i++) {
      const dy = lat - anchorLats[i];
      dySqRow[i] = dy * dy;
      pairCosRow[i] = useLocalLatCos
        ? Math.max(0.25, Math.cos((((lat + anchorLats[i]) * 0.5) * Math.PI) / 180))
        : cosMidLat;
    }
    const rowOffset = r * cols;
    for (let c = 0; c < cols; c++) {
      const cellIdx = rowOffset + c;
      if (!landMask[cellIdx]) {
        for (let k = 0; k < channelCount; k++) channelGrids[k][cellIdx] = oceanValue;
        continue;
      }
      const lon = colLons[c];
      let anyNonCrossing = false;
      if (hasAnyBarrier) {
        const cellHimSide = useHimalayanBarrier ? himalayanBarrierSide(lon, lat) : 0;
        const cellSahulSide = useSahulBarrier ? sahulBarrierSide(lon, lat) : 0;
        const cellAtlSide = useAtlanticBarrier ? atlanticAmericasBarrierSide(lon, lat) : 0;
        const cellMedSide = useMedBarrier ? mediterraneanBarrierSide(lon, lat) : 0;
        const cellArabSide = useArabianSeaBarrier ? arabianSeaBarrierSide(lon, lat) : 0;
        const cellRedSeaSide = useRedSeaBarrier ? redSeaBarrierSide(lon, lat) : 0;
        const cellBlackSeaSide = useBlackSeaBarrier ? blackSeaBarrierSide(lon, lat) : 0;
        const cellCaribSide = useCaribNaBarrier ? caribbeanNorthAmericaBarrierSide(lon, lat) : 0;
        const cellCaribSaSide = useCaribSaBarrier ? caribbeanSouthAmericaBarrierSide(lon, lat) : 0;
        const cellSaNaSide = useSaNaBarrier ? southAmericaNorthAmericaBarrierSide(lon, lat) : 0;
        const cellJapSide = useJapanBarrier ? japanArchipelagoBarrierSide(lon, lat) : 0;
        const cellCaspSide = useCaspianBarrier ? caspianSeaBarrierSide(lon, lat) : 0;
        for (let i = 0; i < n; i++) {
          const hSideI = anchorHimSide ? anchorHimSide[i] : 0;
          const sSideI = anchorSahulSide ? anchorSahulSide[i] : 0;
          const aSideI = anchorAtlSide ? anchorAtlSide[i] : 0;
          const mSideI = anchorMedSide ? anchorMedSide[i] : 0;
          const arSideI = anchorArabSide ? anchorArabSide[i] : 0;
          const rsSideI = anchorRedSeaSide ? anchorRedSeaSide[i] : 0;
          const bsSideI = anchorBlackSeaSide ? anchorBlackSeaSide[i] : 0;
          const cSideI = anchorCaribSide ? anchorCaribSide[i] : 0;
          const csaSideI = anchorCaribSaSide ? anchorCaribSaSide[i] : 0;
          const snSideI = anchorSaNaSide ? anchorSaNaSide[i] : 0;
          const jSideI = anchorJapSide ? anchorJapSide[i] : 0;
          const cpSideI = anchorCaspSide ? anchorCaspSide[i] : 0;
          const crosses =
            (cellHimSide !== 0 && hSideI !== 0 && cellHimSide !== hSideI) ||
            (cellSahulSide !== 0 && sSideI !== 0 && cellSahulSide !== sSideI) ||
            (useAtlanticBarrier && cellAtlSide !== 0 && aSideI !== 0 && cellAtlSide !== aSideI) ||
            (cellMedSide !== 0 && mSideI !== 0 && cellMedSide !== mSideI) ||
            (cellArabSide !== 0 && arSideI !== 0 && cellArabSide !== arSideI) ||
            (cellRedSeaSide !== 0 && rsSideI !== 0 && cellRedSeaSide !== rsSideI) ||
            (cellBlackSeaSide !== 0 && bsSideI !== 0 && cellBlackSeaSide !== bsSideI) ||
            (cellCaribSide !== 0 && cSideI !== 0 && cellCaribSide !== cSideI) ||
            (cellCaribSaSide !== 0 && csaSideI !== 0 && cellCaribSaSide !== csaSideI) ||
            (cellSaNaSide !== 0 && snSideI !== 0 && cellSaNaSide !== snSideI) ||
            (cellJapSide !== 0 && jSideI !== 0 && cellJapSide !== jSideI) ||
            (cellCaspSide !== 0 && cpSideI !== 0 && cellCaspSide !== cpSideI);
          crossedRow[i] = crosses ? 1 : 0;
          if (!crosses) anyNonCrossing = true;
        }
      }
      let exactWSum = 0;
      let wSum = 0;
      acc.fill(0);
      for (let i = 0; i < n; i++) {
        if (hasAnyBarrier && anyNonCrossing && crossedRow[i]) continue;
        let dLon = lon - anchorLons[i];
        if (dLon > 180 || dLon < -180) dLon = wrapLonDelta(dLon);
        const dx = dLon * pairCosRow[i];
        const distSq = dx * dx + dySqRow[i];
        if (distSq <= 1e-18) {
          const ew = anchorWeights[i];
          if (exactWSum === 0) acc.fill(0);
          exactWSum += ew;
          const vals = anchors[i].values;
          for (let k = 0; k < channelCount; k++) acc[k] += ew * vals[k];
          continue;
        }
        if (exactWSum > 0) continue;
        const wi = anchorWeights[i] / (distSq + 1e-8);
        wSum += wi;
        const vals = anchors[i].values;
        for (let k = 0; k < channelCount; k++) {
          const sc = idwChanScale[k];
          acc[k] += sc === 1 ? wi * vals[k] : wi * (vals[k] / sc);
        }
      }
      if (exactWSum > 0) {
        const invE = 1 / exactWSum;
        for (let k = 0; k < channelCount; k++) {
          const raw = acc[k] * invE;
          const safe = Number.isFinite(raw) ? raw : 0.5 * (lowerClamp[k] + upperClamp[k]);
          const clamped = Math.min(upperClamp[k], Math.max(lowerClamp[k], safe));
          channelGrids[k][cellIdx] = clamped;
          if (clamped < minVals[k]) minVals[k] = clamped;
          if (clamped > maxVals[k]) maxVals[k] = clamped;
        }
      } else {
        const invW = wSum > 0 ? 1 / wSum : 0;
        for (let k = 0; k < channelCount; k++) {
          const raw = acc[k] * invW * idwChanScale[k];
          const safe = Number.isFinite(raw) ? raw : 0.5 * (lowerClamp[k] + upperClamp[k]);
          const clamped = Math.min(upperClamp[k], Math.max(lowerClamp[k], safe));
          channelGrids[k][cellIdx] = clamped;
          if (clamped < minVals[k]) minVals[k] = clamped;
          if (clamped > maxVals[k]) maxVals[k] = clamped;
        }
      }
    }
  }

  for (let k = 0; k < channelCount; k++) {
    if (!Number.isFinite(minVals[k])) minVals[k] = lowerClamp[k];
    if (!Number.isFinite(maxVals[k])) maxVals[k] = upperClamp[k];
  }
  return { channelGrids, minVals, maxVals };
}

/**
 * Shared-LU Multi-Channel Dual Ordinary Kriging solver.
 *
 * Because Ordinary Kriging weights are strictly invariant to positive sill scaling
 * (scaling both C and c(x) by alpha_k leaves w(x) unchanged under sum(w) = 1), all K
 * channels on shared geographic anchors share ONE normalized (N+1)x(N+1) LU factorization
 * (O(N^3 / 3)), K triangular back-substitutions (O(K * N^2)), and ONE single geometric
 * covariance pass over the land grid (computing cov(cell, anchor_i) once per cell and
 * dotting against all K dual weight vectors).
 *
 * Falls back cleanly to single-pass multi-channel IDW only when declustered anchor count
 * N < 4 or the covariance system is singular.
 */
function sphericalCov(
  dSq: number,
  rangeSq: number,
  exactSq: number,
  invRange: number,
  sill: number,
): number {
  if (dSq >= rangeSq) return 0;
  if (dSq <= exactSq) return sill;
  const u = Math.sqrt(dSq) * invRange;
  return 1 - 1.5 * u + 0.5 * u * u * u;
}

export function solveMultiChannelKrigingGrids(
  anchors: readonly MultiChannelAnchor[],
  channelCount: number,
  region: MapRegionId,
  options: MultiChannelKrigingOptions = {},
): MultiChannelKrigingGridResult {
  const safeRegion: MapRegionId = Object.hasOwn(MAP_REGION_BOUNDS, region) ? region : 'europe';
  const bounds = MAP_REGION_BOUNDS[safeRegion];
  const { cols, rows } = options.gridSize ?? DEFAULT_KRIGING_GRID_SIZE;
  const kCount = Math.max(0, Math.floor(channelCount));
  const clampMin =
    typeof options.clampMin === 'number' &&
    !Number.isNaN(options.clampMin) &&
    options.clampMin !== Number.POSITIVE_INFINITY
      ? options.clampMin
      : 0;
  const clampMax =
    typeof options.clampMax === 'number' && Number.isFinite(options.clampMax)
      ? options.clampMax
      : Number.POSITIVE_INFINITY;
  const oceanValue = options.oceanValue !== undefined ? options.oceanValue : Number.NaN;
  const aggregation: 'mean' | 'max' = options.aggregation === 'max' ? 'max' : 'mean';
  const clusterRadiusDeg =
    typeof options.clusterRadiusDeg === 'number' &&
    Number.isFinite(options.clusterRadiusDeg) &&
    options.clusterRadiusDeg > 0
      ? options.clusterRadiusDeg
      : 0;

  const settlementEpoch: SettlementEpochId = options.epoch ?? 'modern';
  const landMask = getCachedLandMask(safeRegion, cols, rows, bounds, settlementEpoch);
  const totalCells = cols * rows;

  if (kCount === 0) {
    return {
      region: safeRegion,
      bounds,
      cols,
      rows,
      channelCount: 0,
      channelGrids: [],
      landMask: landMask.slice(),
      minVals: [],
      maxVals: [],
      anchorCount: 0,
      solverUsed: 'empty',
      luFactorizations: 0,
    };
  }

  const maxAnchors =
    typeof options.maxAnchors === 'number' && Number.isFinite(options.maxAnchors)
      ? Math.max(16, Math.min(320, Math.floor(options.maxAnchors)))
      : MAX_KRIGING_ANCHORS;
  const { anchors: declustered, cellDeg } = deduplicateMultiChannelAnchors(
    anchors,
    kCount,
    bounds,
    aggregation,
    clusterRadiusDeg,
    maxAnchors,
  );
  const n = declustered.length;

  if (n === 0) {
    const landFill = Math.min(clampMax, Math.max(clampMin, 0));
    const channelGrids: Float32Array[] = Array.from({ length: kCount }, () => {
      const g = new Float32Array(totalCells);
      for (let i = 0; i < totalCells; i++) {
        g[i] = landMask[i] ? landFill : oceanValue;
      }
      return g;
    });
    return {
      region: safeRegion,
      bounds,
      cols,
      rows,
      channelCount: kCount,
      channelGrids,
      landMask: landMask.slice(),
      minVals: new Array<number>(kCount).fill(landFill),
      maxVals: new Array<number>(kCount).fill(landFill),
      anchorCount: 0,
      solverUsed: 'empty',
      luFactorizations: 0,
    };
  }

  const farFieldIdw = Boolean(options.farFieldIdw);
  const nuggetOverride =
    typeof options.nuggetOverride === 'number' &&
    Number.isFinite(options.nuggetOverride) &&
    options.nuggetOverride >= 0 &&
    options.nuggetOverride <= 0.5
      ? options.nuggetOverride
      : undefined;
  const lruKey = buildMultiChannelKrigingKey(
    declustered,
    kCount,
    anchors.length,
    cellDeg,
    safeRegion,
    options.worldScope,
    settlementEpoch,
    cols,
    rows,
    clampMin,
    clampMax,
    oceanValue,
    aggregation,
    farFieldIdw,
    nuggetOverride,
  );
  const cached = MULTI_KRIGING_LRU.get(lruKey);
  if (cached) {
    MULTI_KRIGING_LRU.delete(lruKey);
    MULTI_KRIGING_LRU.set(lruKey, cached);
    return cloneMultiChannelKrigingResult(cached);
  }

  const FLOAT32_MAX_FINITE = 3.4028234e38;
  const lowerClamp = new Float64Array(kCount);
  const upperClamp = new Float64Array(kCount);
  const channelScale = new Float64Array(kCount);
  for (let k = 0; k < kCount; k++) {
    let mn = Infinity;
    let mx = -Infinity;
    let maxAbs = 0;
    for (let i = 0; i < n; i++) {
      const v = declustered[i].values[k];
      if (v < mn) mn = v;
      if (v > mx) mx = v;
      const a = Math.abs(v);
      if (a > maxAbs) maxAbs = a;
    }
    const effectiveMax = Math.max(clampMin, clampMax);
    const rawLo = Math.min(effectiveMax, Math.max(clampMin, mn));
    const rawHi = Math.min(effectiveMax, Math.max(rawLo, mx));
    lowerClamp[k] = Math.min(FLOAT32_MAX_FINITE, Math.max(-FLOAT32_MAX_FINITE, rawLo));
    upperClamp[k] = Math.min(FLOAT32_MAX_FINITE, Math.max(lowerClamp[k], rawHi));
    channelScale[k] = maxAbs > 1e50 ? maxAbs : 1;
  }

  const midLatRad = (((bounds.minLat + bounds.maxLat) * 0.5) * Math.PI) / 180;
  const cosMidLat = Math.max(0.35, Math.cos(midLatRad));

  const useHimalayanBarrier =
    farFieldIdw && (safeRegion === 'south_asia' || safeRegion === 'east_asia' || safeRegion === 'world');
  const useSahulBarrier = farFieldIdw && (safeRegion === 'southeast_asia' || safeRegion === 'world');
  const checkAtlanticBarrier =
    farFieldIdw && (safeRegion === 'world' || safeRegion === 'americas');
  const useMedBarrier =
    farFieldIdw &&
    (safeRegion === 'europe' ||
      safeRegion === 'mediterranean' ||
      safeRegion === 'mena' ||
      safeRegion === 'world');
  const useArabianSeaBarrier =
    farFieldIdw && (safeRegion === 'south_asia' || safeRegion === 'mena' || safeRegion === 'world');
  const useRedSeaBarrier =
    farFieldIdw && (safeRegion === 'mena' || safeRegion === 'sub_saharan_africa' || safeRegion === 'world');
  const useBlackSeaBarrier =
    farFieldIdw &&
    (safeRegion === 'europe' ||
      safeRegion === 'mediterranean' ||
      safeRegion === 'mena' ||
      safeRegion === 'world');
  const useCaribNaBarrier = farFieldIdw && (safeRegion === 'americas' || safeRegion === 'world');
  const useCaribSaBarrier = farFieldIdw && (safeRegion === 'americas' || safeRegion === 'world');
  const useSaNaBarrier = farFieldIdw && (safeRegion === 'americas' || safeRegion === 'world');
  const useJapanBarrier = farFieldIdw && (safeRegion === 'east_asia' || safeRegion === 'world');
  const useCaspianBarrier =
    farFieldIdw && (safeRegion === 'europe' || safeRegion === 'mena' || safeRegion === 'world');
  const useLocalLatCos = farFieldIdw && safeRegion === 'world';

  const anchorLons = new Float64Array(n);
  const anchorLats = new Float64Array(n);
  const anchorHimSide = new Int8Array(n);
  const anchorSahulSide = new Int8Array(n);
  const anchorAtlSide = new Int8Array(n);
  const anchorMedSide = new Int8Array(n);
  const anchorArabSide = new Int8Array(n);
  const anchorRedSeaSide = new Int8Array(n);
  const anchorBlackSeaSide = new Int8Array(n);
  const anchorCaribSide = new Int8Array(n);
  const anchorCaribSaSide = new Int8Array(n);
  const anchorSaNaSide = new Int8Array(n);
  const anchorJapSide = new Int8Array(n);
  const anchorCaspSide = new Int8Array(n);
  let hasAtlPos = false;
  let hasAtlNeg = false;

  for (let i = 0; i < n; i++) {
    const ai = declustered[i];
    anchorLons[i] = ai.lon;
    anchorLats[i] = ai.lat;
    anchorHimSide[i] = useHimalayanBarrier ? himalayanBarrierSide(ai.lon, ai.lat) : 0;
    anchorSahulSide[i] = useSahulBarrier ? sahulBarrierSide(ai.lon, ai.lat) : 0;
    if (checkAtlanticBarrier) {
      const aSide = atlanticAmericasBarrierSide(ai.lon, ai.lat);
      anchorAtlSide[i] = aSide;
      if (aSide === 1) hasAtlPos = true;
      else if (aSide === -1) hasAtlNeg = true;
    }
    anchorMedSide[i] = useMedBarrier ? mediterraneanBarrierSide(ai.lon, ai.lat) : 0;
    anchorArabSide[i] = useArabianSeaBarrier ? arabianSeaBarrierSide(ai.lon, ai.lat) : 0;
    anchorRedSeaSide[i] = useRedSeaBarrier ? redSeaBarrierSide(ai.lon, ai.lat) : 0;
    anchorBlackSeaSide[i] = useBlackSeaBarrier ? blackSeaBarrierSide(ai.lon, ai.lat) : 0;
    anchorCaribSide[i] = useCaribNaBarrier ? caribbeanNorthAmericaBarrierSide(ai.lon, ai.lat) : 0;
    anchorCaribSaSide[i] = useCaribSaBarrier ? caribbeanSouthAmericaBarrierSide(ai.lon, ai.lat) : 0;
    anchorSaNaSide[i] = useSaNaBarrier ? southAmericaNorthAmericaBarrierSide(ai.lon, ai.lat) : 0;
    anchorJapSide[i] = useJapanBarrier ? japanArchipelagoBarrierSide(ai.lon, ai.lat) : 0;
    anchorCaspSide[i] = useCaspianBarrier ? caspianSeaBarrierSide(ai.lon, ai.lat) : 0;
  }
  const useAtlanticBarrier = checkAtlanticBarrier && hasAtlPos && hasAtlNeg;

  if (n < 4) {
    const idw = evaluateMultiChannelIdw({
      anchors: declustered,
      channelCount: kCount,
      landMask,
      cols,
      rows,
      bounds,
      cosMidLat,
      lowerClamp,
      upperClamp,
      oceanValue,
      useHimalayanBarrier,
      useSahulBarrier,
      useAtlanticBarrier,
      useMedBarrier,
      useArabianSeaBarrier,
      useRedSeaBarrier,
      useBlackSeaBarrier,
      useCaribNaBarrier,
      useCaribSaBarrier,
      useSaNaBarrier,
      useJapanBarrier,
      useCaspianBarrier,
      useLocalLatCos,
      anchorHimSide,
      anchorSahulSide,
      anchorAtlSide,
      anchorMedSide,
      anchorArabSide,
      anchorRedSeaSide,
      anchorBlackSeaSide,
      anchorCaribSide,
      anchorCaribSaSide,
      anchorSaNaSide,
      anchorJapSide,
      anchorCaspSide,
    });
    const res: MultiChannelKrigingGridResult = {
      region: safeRegion,
      bounds,
      cols,
      rows,
      channelCount: kCount,
      channelGrids: idw.channelGrids,
      landMask,
      minVals: idw.minVals,
      maxVals: idw.maxVals,
      anchorCount: n,
      solverUsed: 'idw_fallback',
      luFactorizations: 0,
    };
    if (MULTI_KRIGING_LRU.size >= MAX_MULTI_KRIGING_LRU) {
      const oldest = MULTI_KRIGING_LRU.keys().next().value;
      if (oldest !== undefined) MULTI_KRIGING_LRU.delete(oldest);
    }
    MULTI_KRIGING_LRU.set(lruKey, res);
    return cloneMultiChannelKrigingResult(res);
  }

  const spanLon = (bounds.maxLon - bounds.minLon) * cosMidLat;
  const spanLat = bounds.maxLat - bounds.minLat;
  const diag = Math.sqrt(spanLon * spanLon + spanLat * spanLat);
  const nugget = nuggetOverride !== undefined ? nuggetOverride : (n >= 16 ? 0.1 : 0.04);
  const totalSill = 1 + nugget;
  const range =
    farFieldIdw && safeRegion === 'world'
      ? Math.max(8, Math.min(26, diag * 0.52))
      : Math.max(6, diag * 0.52);
  const rangeSq = range * range;
  const invRange = 1 / range;

  const channelGrids: Float32Array[] = Array.from(
    { length: kCount },
    () => new Float32Array(totalCells),
  );
  const minVals = new Array<number>(kCount).fill(Infinity);
  const maxVals = new Array<number>(kCount).fill(-Infinity);
  const colLons = new Float64Array(cols);
  const lonSpan = bounds.maxLon - bounds.minLon;
  const latSpan = bounds.maxLat - bounds.minLat;
  const invColsM1 = cols > 1 ? 1 / (cols - 1) : 0;
  const invRowsM1 = rows > 1 ? 1 / (rows - 1) : 0;
  for (let c = 0; c < cols; c++) colLons[c] = bounds.minLon + c * invColsM1 * lonSpan;

  if (!farFieldIdw) {
    const m = n + 1;
    const mat = new Float64Array(m * m);
    for (let i = 0; i < n; i++) {
      const ai = declustered[i];
      mat[i * m + n] = 1;
      mat[n * m + i] = 1;
      mat[i * m + i] = totalSill + nugget * 0.25;
      for (let j = i + 1; j < n; j++) {
        const h = geoDistance(ai.lon, ai.lat, declustered[j].lon, declustered[j].lat, cosMidLat);
        let cov: number;
        if (h >= range) {
          cov = 0;
        } else if (h <= 0) {
          cov = totalSill;
        } else {
          const u = h * invRange;
          cov = 1 - 1.5 * u + 0.5 * u * u * u;
        }
        mat[i * m + j] = cov;
        mat[j * m + i] = cov;
      }
    }

    const fac = luFactorize(mat, m, false);
    let solveFailed = fac.singular;
    const alphaByAnchor = new Float64Array(n * kCount);
    const muByChannel = new Float64Array(kCount);

    if (!solveFailed) {
      const rhs = new Float64Array(m);
      const sol = new Float64Array(m);
      for (let k = 0; k < kCount; k++) {
        for (let i = 0; i < n; i++) rhs[i] = declustered[i].values[k];
        rhs[n] = 0;
        luSolve(fac, rhs, sol);
        const mu = sol[n];
        if (!Number.isFinite(mu)) {
          solveFailed = true;
          break;
        }
        muByChannel[k] = mu;
        for (let i = 0; i < n; i++) {
          const ai = sol[i];
          if (!Number.isFinite(ai)) {
            solveFailed = true;
            break;
          }
          alphaByAnchor[i * kCount + k] = ai;
        }
        if (solveFailed) break;
      }
    }

    if (solveFailed) {
      const idw = evaluateMultiChannelIdw({
        anchors: declustered,
        channelCount: kCount,
        landMask,
        cols,
        rows,
        bounds,
        cosMidLat,
        lowerClamp,
        upperClamp,
        oceanValue,
      });
      const res: MultiChannelKrigingGridResult = {
        region: safeRegion,
        bounds,
        cols,
        rows,
        channelCount: kCount,
        channelGrids: idw.channelGrids,
        landMask,
        minVals: idw.minVals,
        maxVals: idw.maxVals,
        anchorCount: n,
        solverUsed: 'idw_fallback',
        luFactorizations: 1,
      };
      if (MULTI_KRIGING_LRU.size >= MAX_MULTI_KRIGING_LRU) {
        const oldest = MULTI_KRIGING_LRU.keys().next().value;
        if (oldest !== undefined) MULTI_KRIGING_LRU.delete(oldest);
      }
      MULTI_KRIGING_LRU.set(lruKey, res);
      return cloneMultiChannelKrigingResult(res);
    }

    const dySqRow = new Float64Array(n);
    const acc = new Float64Array(kCount);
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
          for (let k = 0; k < kCount; k++) channelGrids[k][cellIdx] = oceanValue;
          continue;
        }
        const lon = colLons[c];
        for (let k = 0; k < kCount; k++) acc[k] = muByChannel[k];
        for (let i = 0; i < n; i++) {
          let dLon = lon - anchorLons[i];
          if (dLon > 180 || dLon < -180) dLon = wrapLonDelta(dLon);
          const dx = dLon * cosMidLat;
          const distSq = dx * dx + dySqRow[i];
          if (distSq >= rangeSq) continue;
          let cov: number;
          if (distSq <= 1e-18) {
            cov = totalSill;
          } else {
            const u = Math.sqrt(distSq) * invRange;
            cov = 1 - 1.5 * u + 0.5 * u * u * u;
          }
          const base = i * kCount;
          for (let k = 0; k < kCount; k++) {
            acc[k] += cov * alphaByAnchor[base + k];
          }
        }
        for (let k = 0; k < kCount; k++) {
          const safe = Number.isFinite(acc[k]) ? acc[k] : 0.5 * (lowerClamp[k] + upperClamp[k]);
          const clamped = Math.min(upperClamp[k], Math.max(lowerClamp[k], safe));
          channelGrids[k][cellIdx] = clamped;
          if (clamped < minVals[k]) minVals[k] = clamped;
          if (clamped > maxVals[k]) maxVals[k] = clamped;
        }
      }
    }

    for (let k = 0; k < kCount; k++) {
      if (!Number.isFinite(minVals[k])) minVals[k] = lowerClamp[k];
      if (!Number.isFinite(maxVals[k])) maxVals[k] = upperClamp[k];
    }
    const res: MultiChannelKrigingGridResult = {
      region: safeRegion,
      bounds,
      cols,
      rows,
      channelCount: kCount,
      channelGrids,
      landMask,
      minVals,
      maxVals,
      anchorCount: n,
      solverUsed: 'dual_kriging',
      luFactorizations: 1,
    };
    if (MULTI_KRIGING_LRU.size >= MAX_MULTI_KRIGING_LRU) {
      const oldest = MULTI_KRIGING_LRU.keys().next().value;
      if (oldest !== undefined) MULTI_KRIGING_LRU.delete(oldest);
    }
    MULTI_KRIGING_LRU.set(lruKey, res);
    return cloneMultiChannelKrigingResult(res);
  }

  const DEG_TO_RAD = Math.PI / 180;
  const RAD_TO_DEG = 180 / Math.PI;
  const RAD_TO_DEG_SQ = RAD_TO_DEG * RAD_TO_DEG;
  const useSphereChord = safeRegion === 'world';
  const anchorX = useSphereChord ? new Float64Array(n) : null;
  const anchorY = useSphereChord ? new Float64Array(n) : null;
  const anchorZ = useSphereChord ? new Float64Array(n) : null;
  const anchorIdwWeight = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    anchorIdwWeight[i] = Math.min(4, Math.sqrt(Math.max(1, declustered[i].weight)));
    if (useSphereChord && anchorX && anchorY && anchorZ) {
      const latR = anchorLats[i] * DEG_TO_RAD;
      const lonR = anchorLons[i] * DEG_TO_RAD;
      const cLat = Math.cos(latR);
      anchorX[i] = cLat * Math.cos(lonR);
      anchorY[i] = cLat * Math.sin(lonR);
      anchorZ[i] = Math.sin(latR);
    }
  }
  const colCosLon = useSphereChord ? new Float64Array(cols) : null;
  const colSinLon = useSphereChord ? new Float64Array(cols) : null;
  if (useSphereChord && colCosLon && colSinLon) {
    for (let c = 0; c < cols; c++) {
      const lonR = colLons[c] * DEG_TO_RAD;
      colCosLon[c] = Math.cos(lonR);
      colSinLon[c] = Math.sin(lonR);
    }
  }

  const fullCov = new Float64Array(n * n);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      let h: number;
      if (useSphereChord && anchorX && anchorY && anchorZ) {
        const dx = anchorX[i] - anchorX[j];
        const dy = anchorY[i] - anchorY[j];
        const dz = anchorZ[i] - anchorZ[j];
        h = Math.sqrt(dx * dx + dy * dy + dz * dz) * RAD_TO_DEG;
      } else {
        h = geoDistance(anchorLons[i], anchorLats[i], anchorLons[j], anchorLats[j], cosMidLat);
      }
      let cov: number;
      if (h >= range) {
        cov = 0;
      } else if (h <= 0) {
        cov = 1;
      } else {
        const u = h * invRange;
        cov = 1 - 1.5 * u + 0.5 * u * u * u;
      }
      fullCov[i * n + j] = cov;
      fullCov[j * n + i] = cov;
    }
  }

  let minMultiAncLon = Infinity;
  let maxMultiAncLon = -Infinity;
  for (let i = 0; i < n; i++) {
    const al = anchorLons[i];
    if (al < minMultiAncLon) minMultiAncLon = al;
    if (al > maxMultiAncLon) maxMultiAncLon = al;
  }
  const multiNeedsWrap =
    !(bounds.maxLon - minMultiAncLon <= 180 && maxMultiAncLon - bounds.minLon <= 180);
  const colLonsScaled = !useSphereChord && !multiNeedsWrap ? new Float64Array(cols) : null;
  if (colLonsScaled) {
    for (let c = 0; c < cols; c++) colLonsScaled[c] = colLons[c] * cosMidLat;
  }

  interface MultiChannelDualSubsystem {
    readonly count: number;
    readonly mode: 'kriging' | 'idw';
    readonly lons: Float64Array;
    readonly lonsScaled: Float64Array | null;
    readonly lats: Float64Array;
    readonly dySqRow: Float64Array;
    readonly dzSqRow: Float64Array | null;
    readonly rowIdx: Int32Array;
    rowCount: number;
    lastRow: number;
    readonly xs: Float64Array | null;
    readonly ys: Float64Array | null;
    readonly zs: Float64Array | null;
    readonly weights: Float64Array;
    readonly flatVals: Float64Array;
    readonly alpha: Float64Array | null;
    readonly mu: Float64Array | null;
    readonly activeChannels: Int32Array | null;
    readonly alphaCompact: Float64Array | null;
    readonly muCompact: Float64Array | null;
    readonly lo: Float64Array;
    readonly hi: Float64Array;
  }

  let totalLuFactorizations = 0;
  let krigingSubsystems = 0;
  const subBySig = new Map<number, MultiChannelDualSubsystem>();
  const subBySubsetKey = new Map<string, MultiChannelDualSubsystem>();

  const buildDualSubsystem = (subIndices: readonly number[]): MultiChannelDualSubsystem => {
    const sn = subIndices.length;
    const subLons = new Float64Array(sn);
    const subLonsScaled = !useSphereChord && !multiNeedsWrap ? new Float64Array(sn) : null;
    const subLats = new Float64Array(sn);
    const subDySqRow = new Float64Array(sn);
    const subDzSqRow = useSphereChord ? new Float64Array(sn) : null;
    const subRowIdx = new Int32Array(sn);
    const subXs = useSphereChord ? new Float64Array(sn) : null;
    const subYs = useSphereChord ? new Float64Array(sn) : null;
    const subZs = useSphereChord ? new Float64Array(sn) : null;
    const subWeights = new Float64Array(sn);
    const subFlatVals = new Float64Array(sn * kCount);
    const subLo = new Float64Array(kCount);
    const subHi = new Float64Array(kCount);
    subLo.fill(Infinity);
    subHi.fill(-Infinity);

    for (let i = 0; i < sn; i++) {
      const orig = subIndices[i];
      subLons[i] = anchorLons[orig];
      if (subLonsScaled) subLonsScaled[i] = anchorLons[orig] * cosMidLat;
      subLats[i] = anchorLats[orig];
      subWeights[i] = anchorIdwWeight[orig];
      if (useSphereChord && subXs && subYs && subZs && anchorX && anchorY && anchorZ) {
        subXs[i] = anchorX[orig];
        subYs[i] = anchorY[orig];
        subZs[i] = anchorZ[orig];
      }
      const vals = declustered[orig].values;
      const base = i * kCount;
      for (let k = 0; k < kCount; k++) {
        const v = vals[k];
        subFlatVals[base + k] = v;
        if (v < subLo[k]) subLo[k] = v;
        if (v > subHi[k]) subHi[k] = v;
      }
    }
    for (let k = 0; k < kCount; k++) {
      subLo[k] = Math.min(upperClamp[k], Math.max(lowerClamp[k], subLo[k]));
      subHi[k] = Math.min(upperClamp[k], Math.max(subLo[k], subHi[k]));
    }

    const makeIdwSub = (): MultiChannelDualSubsystem => ({
      count: sn,
      mode: 'idw',
      lons: subLons,
      lonsScaled: subLonsScaled,
      lats: subLats,
      dySqRow: subDySqRow,
      dzSqRow: subDzSqRow,
      rowIdx: subRowIdx,
      rowCount: 0,
      lastRow: -1,
      xs: subXs,
      ys: subYs,
      zs: subZs,
      weights: subWeights,
      flatVals: subFlatVals,
      alpha: null,
      mu: null,
      activeChannels: null,
      alphaCompact: null,
      muCompact: null,
      lo: subLo,
      hi: subHi,
    });

    if (sn < 4) {
      return makeIdwSub();
    }

    const subNugget = nuggetOverride !== undefined ? nuggetOverride : (sn >= 16 ? 0.1 : 0.04);
    const subTotalSill = 1 + subNugget;
    const cMat = new Float64Array(sn * sn);
    for (let i = 0; i < sn; i++) {
      const origI = subIndices[i];
      const covRowOff = origI * n;
      cMat[i * sn + i] = subTotalSill + subNugget * 0.25;
      for (let j = i + 1; j < sn; j++) {
        const rawCov = fullCov[covRowOff + subIndices[j]];
        const cov = rawCov === 1 ? subTotalSill : rawCov;
        cMat[i * sn + j] = cov;
        cMat[j * sn + i] = cov;
      }
    }

    totalLuFactorizations += 1;
    const sAlpha = new Float64Array(sn * kCount);
    const sMu = new Float64Array(kCount);
    const activeList: number[] = [];
    const solveChannels = (solveOne: (rhs: Float64Array, outA: Float64Array) => number): boolean => {
      activeList.length = 0;
      const rhs = new Float64Array(sn);
      const colA = new Float64Array(sn);
      for (let k = 0; k < kCount; k++) {
        let nz = false;
        for (let i = 0; i < sn; i++) {
          const v = subFlatVals[i * kCount + k];
          rhs[i] = v;
          if (v !== 0) nz = true;
        }
        if (!nz) {
          sMu[k] = 0;
          continue;
        }
        const mu = solveOne(rhs, colA);
        if (!Number.isFinite(mu)) return false;
        sMu[k] = mu;
        let colNz = false;
        for (let i = 0; i < sn; i++) {
          const ai = colA[i];
          if (!Number.isFinite(ai)) return false;
          sAlpha[i * kCount + k] = ai;
          if (ai !== 0) colNz = true;
        }
        if (colNz) activeList.push(k);
      }
      return true;
    };

    const chol = choleskyFactorize(cMat, sn);
    let ok = false;
    if (chol) {
      const ones = new Float64Array(sn).fill(1);
      const uVec = new Float64Array(sn);
      choleskySolve(chol, sn, ones, uVec);
      let sumU = 0;
      for (let i = 0; i < sn; i++) sumU += uVec[i];
      if (Number.isFinite(sumU) && Math.abs(sumU) > 1e-12) {
        const invSumU = 1 / sumU;
        const zVec = new Float64Array(sn);
        ok = solveChannels((rhs, outA) => {
          choleskySolve(chol, sn, rhs, zVec);
          let sumZ = 0;
          for (let i = 0; i < sn; i++) sumZ += zVec[i];
          const mu = sumZ * invSumU;
          for (let i = 0; i < sn; i++) outA[i] = zVec[i] - mu * uVec[i];
          return mu;
        });
      }
    }
    if (!ok) {
      sAlpha.fill(0);
      const sm = sn + 1;
      const smat = new Float64Array(sm * sm);
      for (let i = 0; i < sn; i++) {
        smat[i * sm + sn] = 1;
        smat[sn * sm + i] = 1;
        smat.set(cMat.subarray(i * sn, i * sn + sn), i * sm);
      }
      const sfac = luFactorize(smat, sm, false);
      if (sfac.singular) return makeIdwSub();
      const srhs = new Float64Array(sm);
      const ssol = new Float64Array(sm);
      if (
        !solveChannels((rhs, outA) => {
          srhs.set(rhs, 0);
          srhs[sn] = 0;
          luSolve(sfac, srhs, ssol);
          outA.set(ssol.subarray(0, sn), 0);
          return ssol[sn];
        })
      ) {
        return makeIdwSub();
      }
    }

    const activeChannels = activeList.length < kCount ? new Int32Array(activeList) : null;
    let alphaCompact: Float64Array | null = null;
    let muCompact: Float64Array | null = null;
    if (activeChannels) {
      const aLen = activeChannels.length;
      alphaCompact = new Float64Array(sn * aLen);
      muCompact = new Float64Array(aLen);
      for (let a = 0; a < aLen; a++) muCompact[a] = sMu[activeChannels[a]];
      for (let i = 0; i < sn; i++) {
        const srcBase = i * kCount;
        const dstBase = i * aLen;
        for (let a = 0; a < aLen; a++) alphaCompact[dstBase + a] = sAlpha[srcBase + activeChannels[a]];
      }
    }

    krigingSubsystems += 1;
    return {
      count: sn,
      mode: 'kriging',
      lons: subLons,
      lonsScaled: subLonsScaled,
      lats: subLats,
      dySqRow: subDySqRow,
      dzSqRow: subDzSqRow,
      rowIdx: subRowIdx,
      rowCount: 0,
      lastRow: -1,
      xs: subXs,
      ys: subYs,
      zs: subZs,
      weights: subWeights,
      flatVals: subFlatVals,
      alpha: sAlpha,
      mu: sMu,
      activeChannels,
      alphaCompact,
      muCompact,
      lo: subLo,
      hi: subHi,
    };
  };

  const getSubsystemForSides = (
    sig: number,
    hS: number,
    saS: number,
    atS: number,
    meS: number,
    arS: number,
    rsS: number,
    bsS: number,
    cS: number,
    csS: number,
    snS: number,
    jS: number,
    cpS: number,
  ): MultiChannelDualSubsystem => {
    const cachedSub = subBySig.get(sig);
    if (cachedSub) return cachedSub;

    const subIndices: number[] = [];
    for (let i = 0; i < n; i++) {
      const crosses =
        (hS !== 0 && anchorHimSide[i] !== 0 && hS !== anchorHimSide[i]) ||
        (saS !== 0 && anchorSahulSide[i] !== 0 && saS !== anchorSahulSide[i]) ||
        (useAtlanticBarrier && atS !== 0 && anchorAtlSide[i] !== 0 && atS !== anchorAtlSide[i]) ||
        (meS !== 0 && anchorMedSide[i] !== 0 && meS !== anchorMedSide[i]) ||
        (arS !== 0 && anchorArabSide[i] !== 0 && arS !== anchorArabSide[i]) ||
        (rsS !== 0 && anchorRedSeaSide[i] !== 0 && rsS !== anchorRedSeaSide[i]) ||
        (bsS !== 0 && anchorBlackSeaSide[i] !== 0 && bsS !== anchorBlackSeaSide[i]) ||
        (cS !== 0 && anchorCaribSide[i] !== 0 && cS !== anchorCaribSide[i]) ||
        (csS !== 0 && anchorCaribSaSide[i] !== 0 && csS !== anchorCaribSaSide[i]) ||
        (snS !== 0 && anchorSaNaSide[i] !== 0 && snS !== anchorSaNaSide[i]) ||
        (jS !== 0 && anchorJapSide[i] !== 0 && jS !== anchorJapSide[i]) ||
        (cpS !== 0 && anchorCaspSide[i] !== 0 && cpS !== anchorCaspSide[i]);
      if (!crosses) subIndices.push(i);
    }

    if (subIndices.length === 0) {
      for (let i = 0; i < n; i++) subIndices.push(i);
    }

    const subsetKey = subIndices.join(',');
    let sub = subBySubsetKey.get(subsetKey);
    if (!sub) {
      sub = buildDualSubsystem(subIndices);
      subBySubsetKey.set(subsetKey, sub);
    }
    subBySig.set(sig, sub);
    return sub;
  };

  const acc = new Float64Array(kCount);
  const accCompact = new Float64Array(kCount);
  const acc1 = new Float64Array(kCount);
  const acc2 = new Float64Array(kCount);
  const acc3 = new Float64Array(kCount);
  const idwAcc = new Float64Array(kCount);
  const subDistSq = new Float64Array(n);
  const blendStart = Math.min(range * 0.45, safeRegion === 'world' ? 9.5 : 10.5);
  const blendEnd = Math.min(range * 0.9, safeRegion === 'world' ? 16.0 : 18.0);
  const atlBlendStart = Math.min(blendStart, 6.0);
  const atlBlendEnd = Math.min(blendEnd, 12.5);
  const knnMaxCap = Math.min(n, 5);
  const knnIdx = new Int32Array(knnMaxCap);
  const knnDistSq = new Float64Array(knnMaxCap);

  const cellBarrierSigs = getCachedCellBarrierSigs(safeRegion, cols, rows, bounds, {
    useHimalayanBarrier,
    useSahulBarrier,
    useAtlanticBarrier,
    useMedBarrier,
    useArabianSeaBarrier,
    useRedSeaBarrier,
    useBlackSeaBarrier,
    useCaribNaBarrier,
    useCaribSaBarrier,
    useSaNaBarrier,
    useJapanBarrier,
    useCaspianBarrier,
  });

  const rangeChordSq = rangeSq / RAD_TO_DEG_SQ;
  const invRangeChord = invRange * RAD_TO_DEG;
  const exactChordSq = 1e-18 / RAD_TO_DEG_SQ;

  const finishCell = (
    sub: MultiChannelDualSubsystem,
    useCompact: boolean,
    sActive: Int32Array | null,
    activeLen: number,
    sMu: Float64Array,
    fastPlanar: boolean,
    fastSphere: boolean,
    cellBlendStart: number,
    cellBlendEnd: number,
    cellBlendStartSq: number,
    cIdx: number,
    lonSc: number,
    cx: number,
    cy: number,
    mDistSq: number,
    rawAcc: Float64Array,
  ): void => {
    const outAcc = useCompact ? acc : rawAcc;
    if (useCompact && sActive) {
      acc.set(sMu);
      for (let a = 0; a < activeLen; a++) acc[sActive[a]] = rawAcc[a];
    }
    const sLo = sub.lo;
    const sHi = sub.hi;
    if (mDistSq > cellBlendStartSq) {
      const sn = sub.count;
      const sFlatVals = sub.flatVals;
      const sWeights = sub.weights;
      if (fastPlanar && sub.lonsScaled) {
        const sLonsScaled = sub.lonsScaled;
        const sDySq = sub.dySqRow;
        mDistSq = Infinity;
        for (let i = 0; i < sn; i++) {
          const dx = lonSc - sLonsScaled[i];
          const d2 = dx * dx + sDySq[i];
          subDistSq[i] = d2;
          if (d2 < mDistSq) mDistSq = d2;
        }
      } else if (fastSphere && sub.xs && sub.ys && sub.dzSqRow) {
        const sXs = sub.xs;
        const sYs = sub.ys;
        const sDzSq = sub.dzSqRow;
        mDistSq = Infinity;
        for (let i = 0; i < sn; i++) {
          const dx = cx - sXs[i];
          const dy = cy - sYs[i];
          const d2 = (dx * dx + dy * dy + sDzSq[i]) * RAD_TO_DEG_SQ;
          subDistSq[i] = d2;
          if (d2 < mDistSq) mDistSq = d2;
        }
      }
      const idwBlend = smoothstep01(cellBlendStart, cellBlendEnd, Math.sqrt(mDistSq));
      if (idwBlend > 0) {
        const knnLim = Math.min(sn, knnMaxCap);
        idwAcc.fill(0);
        let filled = 0;
        let worstPos = 0;
        let worstVal = -1;
        for (let i = 0; i < sn; i++) {
          const dSq = subDistSq[i];
          if (filled < knnLim) {
            knnIdx[filled] = i;
            knnDistSq[filled] = dSq;
            if (dSq > worstVal) {
              worstVal = dSq;
              worstPos = filled;
            }
            filled += 1;
          } else if (dSq < worstVal) {
            knnIdx[worstPos] = i;
            knnDistSq[worstPos] = dSq;
            worstVal = knnDistSq[0];
            worstPos = 0;
            for (let mIdx = 1; mIdx < knnLim; mIdx++) {
              if (knnDistSq[mIdx] > worstVal) {
                worstVal = knnDistSq[mIdx];
                worstPos = mIdx;
              }
            }
          }
        }
        const tieCut = worstVal * (1 + 1e-9) + 1e-12;
        let wSum = 0;
        let exactWSum = 0;
        for (let i = 0; i < sn; i++) {
          const dSq = subDistSq[i];
          if (dSq > tieCut) continue;
          if (dSq <= 1e-18) {
            const ew = sWeights[i];
            if (exactWSum === 0) idwAcc.fill(0);
            exactWSum += ew;
            const base = i * kCount;
            for (let k = 0; k < kCount; k++) idwAcc[k] += ew * sFlatVals[base + k];
            continue;
          }
          if (exactWSum > 0) continue;
          const w = sWeights[i] / (dSq * dSq + 1e-12);
          wSum += w;
          const base = i * kCount;
          for (let k = 0; k < kCount; k++) idwAcc[k] += w * sFlatVals[base + k];
        }
        if (exactWSum > 0) {
          const invE = 1 / exactWSum;
          for (let k = 0; k < kCount; k++) idwAcc[k] *= invE;
        } else if (wSum > 0) {
          const invW = 1 / wSum;
          for (let k = 0; k < kCount; k++) idwAcc[k] *= invW;
        }
        const krigBlend = 1 - idwBlend;
        for (let k = 0; k < kCount; k++) {
          const lo = sLo[k];
          const hi = sHi[k];
          const sa = Number.isFinite(outAcc[k]) ? outAcc[k] : 0.5 * (lo + hi);
          const si = Number.isFinite(idwAcc[k]) ? idwAcc[k] : 0.5 * (lo + hi);
          const kv = Math.min(hi, Math.max(lo, sa));
          const bl = krigBlend * kv + idwBlend * si;
          const cl = Math.min(hi, Math.max(lo, Number.isFinite(bl) ? bl : kv));
          channelGrids[k][cIdx] = cl;
          if (cl < minVals[k]) minVals[k] = cl;
          if (cl > maxVals[k]) maxVals[k] = cl;
        }
        return;
      }
    }
    for (let k = 0; k < kCount; k++) {
      const lo = sLo[k];
      const hi = sHi[k];
      const cl = Math.min(hi, Math.max(lo, Number.isFinite(outAcc[k]) ? outAcc[k] : 0.5 * (lo + hi)));
      channelGrids[k][cIdx] = cl;
      if (cl < minVals[k]) minVals[k] = cl;
      if (cl > maxVals[k]) maxVals[k] = cl;
    }
  };

  for (let r = 0; r < rows; r++) {
    const lat = bounds.maxLat - r * invRowsM1 * latSpan;
    const rowCosLat = useSphereChord ? Math.cos(lat * DEG_TO_RAD) : 1;
    const rowSinLat = useSphereChord ? Math.sin(lat * DEG_TO_RAD) : 0;
    const rowOffset = r * cols;
    for (let c = 0; c < cols; c++) {
      const cellIdx = rowOffset + c;
      if (!landMask[cellIdx]) {
        for (let k = 0; k < kCount; k++) channelGrids[k][cellIdx] = oceanValue;
        continue;
      }
      const lon = colLons[c];
      const sig = cellBarrierSigs[cellIdx];
      const cellAtlSide = ((sig >> 10) & 3) - 1;
      let sub = subBySig.get(sig);
      if (!sub) {
        sub = getSubsystemForSides(
          sig,
          ((sig >> 14) & 3) - 1,
          ((sig >> 12) & 3) - 1,
          cellAtlSide,
          ((sig >> 8) & 3) - 1,
          ((sig >> 6) & 3) - 1,
          ((sig >> 20) & 3) - 1,
          ((sig >> 22) & 3) - 1,
          ((sig >> 4) & 3) - 1,
          ((sig >> 18) & 3) - 1,
          ((sig >> 2) & 3) - 1,
          (sig & 3) - 1,
          ((sig >> 16) & 3) - 1,
        );
      }
      const sn = sub.count;
      const sLons = sub.lons;
      const sLats = sub.lats;
      const sXs = sub.xs;
      const sYs = sub.ys;
      const sZs = sub.zs;
      const sFlatVals = sub.flatVals;
      const sLo = sub.lo;
      const sHi = sub.hi;

      const cellX = useSphereChord && colCosLon ? rowCosLat * colCosLon[c] : 0;
      const cellY = useSphereChord && colSinLon ? rowCosLat * colSinLon[c] : 0;
      const cellZ = rowSinLat;

      if (sub.mode === 'idw' || !sub.alpha || !sub.mu) {
        const sWeights = sub.weights;
        let exactWSum = 0;
        let wSum = 0;
        acc.fill(0);
        for (let i = 0; i < sn; i++) {
          let distSq: number;
          if (useSphereChord && sXs && sYs && sZs) {
            const dx = cellX - sXs[i];
            const dy = cellY - sYs[i];
            const dz = cellZ - sZs[i];
            distSq = (dx * dx + dy * dy + dz * dz) * RAD_TO_DEG_SQ;
          } else {
            let dLon = lon - sLons[i];
            if (dLon > 180 || dLon < -180) dLon = wrapLonDelta(dLon);
            const dx = dLon * cosMidLat;
            const dy = lat - sLats[i];
            distSq = dx * dx + dy * dy;
          }
          if (distSq <= 1e-18) {
            const ew = sWeights[i];
            if (exactWSum === 0) acc.fill(0);
            exactWSum += ew;
            const base = i * kCount;
            for (let k = 0; k < kCount; k++) acc[k] += ew * sFlatVals[base + k];
            continue;
          }
          if (exactWSum > 0) continue;
          const wi = sWeights[i] / (distSq + 1e-8);
          wSum += wi;
          const base = i * kCount;
          for (let k = 0; k < kCount; k++) {
            const sc = channelScale[k];
            acc[k] += sc === 1 ? wi * sFlatVals[base + k] : wi * (sFlatVals[base + k] / sc);
          }
        }
        if (exactWSum > 0) {
          const invE = 1 / exactWSum;
          for (let k = 0; k < kCount; k++) {
            const raw = acc[k] * invE;
            const safe = Number.isFinite(raw) ? raw : 0.5 * (sLo[k] + sHi[k]);
            const clamped = Math.min(sHi[k], Math.max(sLo[k], safe));
            channelGrids[k][cellIdx] = clamped;
            if (clamped < minVals[k]) minVals[k] = clamped;
            if (clamped > maxVals[k]) maxVals[k] = clamped;
          }
        } else {
          const invW = wSum > 0 ? 1 / wSum : 0;
          for (let k = 0; k < kCount; k++) {
            const raw = acc[k] * invW * channelScale[k];
            const safe = Number.isFinite(raw) ? raw : 0.5 * (sLo[k] + sHi[k]);
            const clamped = Math.min(sHi[k], Math.max(sLo[k], safe));
            channelGrids[k][cellIdx] = clamped;
            if (clamped < minVals[k]) minVals[k] = clamped;
            if (clamped > maxVals[k]) maxVals[k] = clamped;
          }
        }
        continue;
      }

      const sAlpha = sub.alpha;
      const sMu = sub.mu;
      const sActive = sub.activeChannels;
      const sAlphaC = sub.alphaCompact;
      const sMuC = sub.muCompact;
      const useCompact = sActive !== null && sAlphaC !== null && sMuC !== null;
      const activeLen = useCompact ? sActive.length : kCount;
      const evalAlpha = useCompact ? sAlphaC : sAlpha;
      const evalAcc = useCompact ? accCompact : acc;
      const evalLim4 = activeLen - 3;
      const subTotalSill = 1 + (nuggetOverride !== undefined ? nuggetOverride : (sn >= 16 ? 0.1 : 0.04));
      const initMu = useCompact ? sMuC : sMu;

      let minDistSq = Infinity;
      const sLonsScaled = sub.lonsScaled;
      const fastPlanar = colLonsScaled !== null && sLonsScaled !== null;
      const sDzSq = sub.dzSqRow;
      const fastSphere =
        useSphereChord &&
        sXs !== null &&
        sYs !== null &&
        sZs !== null &&
        sDzSq !== null &&
        colCosLon !== null &&
        colSinLon !== null;
      const sDySq = sub.dySqRow;
      const cellBlendStart =
        useAtlanticBarrier && cellAtlSide === 1 ? atlBlendStart : blendStart;
      const cellBlendEnd =
        useAtlanticBarrier && cellAtlSide === 1 ? atlBlendEnd : blendEnd;
      const cellBlendStartSq = cellBlendStart * cellBlendStart;
      let lonScaled = 0;

      if (fastPlanar) {
        lonScaled = colLonsScaled[c];
        const rowIdx = sub.rowIdx;
        if (sub.lastRow !== r) {
          let rc = 0;
          for (let i = 0; i < sn; i++) {
            const dy = lat - sLats[i];
            const d2 = dy * dy;
            sDySq[i] = d2;
            if (d2 < rangeSq) rowIdx[rc++] = i;
          }
          sub.rowCount = rc;
          sub.lastRow = r;
        }
        const rc = sub.rowCount;
        if (
          c + 3 < cols &&
          landMask[cellIdx + 1] &&
          landMask[cellIdx + 2] &&
          landMask[cellIdx + 3] &&
          cellBarrierSigs[cellIdx + 1] === sig &&
          cellBarrierSigs[cellIdx + 2] === sig &&
          cellBarrierSigs[cellIdx + 3] === sig
        ) {
          for (let k = 0; k < activeLen; k++) {
            const mv = initMu[k];
            evalAcc[k] = mv;
            acc1[k] = mv;
            acc2[k] = mv;
            acc3[k] = mv;
          }
          const lon1 = colLonsScaled[c + 1];
          const lon2 = colLonsScaled[c + 2];
          const lon3 = colLonsScaled[c + 3];
          let m0 = Infinity;
          let m1 = Infinity;
          let m2 = Infinity;
          let m3 = Infinity;
          const lim2 = activeLen - 1;
          for (let ri = 0; ri < rc; ri++) {
            const i = rowIdx[ri];
            const sl = sLonsScaled[i];
            const dy2 = sDySq[i];
            const dx0 = lonScaled - sl;
            const dx1 = lon1 - sl;
            const dx2 = lon2 - sl;
            const dx3 = lon3 - sl;
            const d0 = dx0 * dx0 + dy2;
            const d1 = dx1 * dx1 + dy2;
            const d2 = dx2 * dx2 + dy2;
            const d3 = dx3 * dx3 + dy2;
            if (d0 < m0) m0 = d0;
            if (d1 < m1) m1 = d1;
            if (d2 < m2) m2 = d2;
            if (d3 < m3) m3 = d3;
            if (d0 >= rangeSq && d1 >= rangeSq && d2 >= rangeSq && d3 >= rangeSq) continue;
            const c0 = sphericalCov(d0, rangeSq, 1e-18, invRange, subTotalSill);
            const c1 = sphericalCov(d1, rangeSq, 1e-18, invRange, subTotalSill);
            const c2 = sphericalCov(d2, rangeSq, 1e-18, invRange, subTotalSill);
            const c3 = sphericalCov(d3, rangeSq, 1e-18, invRange, subTotalSill);
            const base = i * activeLen;
            let k = 0;
            for (; k < lim2; k += 2) {
              const u0 = evalAlpha[base + k], u1 = evalAlpha[base + k + 1];
              evalAcc[k] += c0 * u0; evalAcc[k + 1] += c0 * u1;
              acc1[k] += c1 * u0; acc1[k + 1] += c1 * u1;
              acc2[k] += c2 * u0; acc2[k + 1] += c2 * u1;
              acc3[k] += c3 * u0; acc3[k + 1] += c3 * u1;
            }
            if (k < activeLen) {
              const ak = evalAlpha[base + k];
              evalAcc[k] += c0 * ak; acc1[k] += c1 * ak; acc2[k] += c2 * ak; acc3[k] += c3 * ak;
            }
          }
          finishCell(sub, useCompact, sActive, activeLen, sMu, true, false, cellBlendStart, cellBlendEnd, cellBlendStartSq, cellIdx, lonScaled, 0, 0, m0, evalAcc);
          finishCell(sub, useCompact, sActive, activeLen, sMu, true, false, cellBlendStart, cellBlendEnd, cellBlendStartSq, cellIdx + 1, lon1, 0, 0, m1, acc1);
          finishCell(sub, useCompact, sActive, activeLen, sMu, true, false, cellBlendStart, cellBlendEnd, cellBlendStartSq, cellIdx + 2, lon2, 0, 0, m2, acc2);
          finishCell(sub, useCompact, sActive, activeLen, sMu, true, false, cellBlendStart, cellBlendEnd, cellBlendStartSq, cellIdx + 3, lon3, 0, 0, m3, acc3);
          c += 3;
          continue;
        }
        for (let k = 0; k < activeLen; k++) evalAcc[k] = initMu[k];
        for (let ri = 0; ri < rc; ri++) {
          const i = rowIdx[ri];
          const dx = lonScaled - sLonsScaled[i];
          const distSq = dx * dx + sDySq[i];
          if (distSq < minDistSq) minDistSq = distSq;
          if (distSq >= rangeSq) continue;
          const cov = sphericalCov(distSq, rangeSq, 1e-18, invRange, subTotalSill);
          const base = i * activeLen;
          for (let k = 0; k < activeLen; k++) evalAcc[k] += cov * evalAlpha[base + k];
        }
      } else if (fastSphere) {
        const rowIdx = sub.rowIdx;
        if (sub.lastRow !== r) {
          let rc = 0;
          for (let i = 0; i < sn; i++) {
            const dz = cellZ - sZs[i];
            const dz2 = dz * dz;
            sDzSq[i] = dz2;
            if (dz2 < rangeChordSq) rowIdx[rc++] = i;
          }
          sub.rowCount = rc;
          sub.lastRow = r;
        }
        const rc = sub.rowCount;
        if (
          c + 3 < cols &&
          landMask[cellIdx + 1] &&
          landMask[cellIdx + 2] &&
          landMask[cellIdx + 3] &&
          cellBarrierSigs[cellIdx + 1] === sig &&
          cellBarrierSigs[cellIdx + 2] === sig &&
          cellBarrierSigs[cellIdx + 3] === sig
        ) {
          for (let k = 0; k < activeLen; k++) {
            const mv = initMu[k];
            evalAcc[k] = mv;
            acc1[k] = mv;
            acc2[k] = mv;
            acc3[k] = mv;
          }
          const x0 = cellX, y0 = cellY;
          const x1 = rowCosLat * colCosLon[c + 1], y1 = rowCosLat * colSinLon[c + 1];
          const x2 = rowCosLat * colCosLon[c + 2], y2 = rowCosLat * colSinLon[c + 2];
          const x3 = rowCosLat * colCosLon[c + 3], y3 = rowCosLat * colSinLon[c + 3];
          let m0 = Infinity, m1 = Infinity, m2 = Infinity, m3 = Infinity;
          const lim2 = activeLen - 1;
          for (let ri = 0; ri < rc; ri++) {
            const i = rowIdx[ri];
            const sx = sXs[i], sy = sYs[i], dz2 = sDzSq[i];
            const dx0 = x0 - sx, dy0 = y0 - sy, d0 = dx0 * dx0 + dy0 * dy0 + dz2;
            const dx1 = x1 - sx, dy1 = y1 - sy, d1 = dx1 * dx1 + dy1 * dy1 + dz2;
            const dx2 = x2 - sx, dy2 = y2 - sy, d2 = dx2 * dx2 + dy2 * dy2 + dz2;
            const dx3 = x3 - sx, dy3 = y3 - sy, d3 = dx3 * dx3 + dy3 * dy3 + dz2;
            if (d0 < m0) m0 = d0;
            if (d1 < m1) m1 = d1;
            if (d2 < m2) m2 = d2;
            if (d3 < m3) m3 = d3;
            if (d0 >= rangeChordSq && d1 >= rangeChordSq && d2 >= rangeChordSq && d3 >= rangeChordSq) continue;
            const c0 = sphericalCov(d0, rangeChordSq, exactChordSq, invRangeChord, subTotalSill);
            const c1 = sphericalCov(d1, rangeChordSq, exactChordSq, invRangeChord, subTotalSill);
            const c2 = sphericalCov(d2, rangeChordSq, exactChordSq, invRangeChord, subTotalSill);
            const c3 = sphericalCov(d3, rangeChordSq, exactChordSq, invRangeChord, subTotalSill);
            const base = i * activeLen;
            let k = 0;
            for (; k < lim2; k += 2) {
              const u0 = evalAlpha[base + k], u1 = evalAlpha[base + k + 1];
              evalAcc[k] += c0 * u0; evalAcc[k + 1] += c0 * u1;
              acc1[k] += c1 * u0; acc1[k + 1] += c1 * u1;
              acc2[k] += c2 * u0; acc2[k + 1] += c2 * u1;
              acc3[k] += c3 * u0; acc3[k + 1] += c3 * u1;
            }
            if (k < activeLen) {
              const ak = evalAlpha[base + k];
              evalAcc[k] += c0 * ak; acc1[k] += c1 * ak; acc2[k] += c2 * ak; acc3[k] += c3 * ak;
            }
          }
          finishCell(sub, useCompact, sActive, activeLen, sMu, false, true, cellBlendStart, cellBlendEnd, cellBlendStartSq, cellIdx, 0, x0, y0, m0 * RAD_TO_DEG_SQ, evalAcc);
          finishCell(sub, useCompact, sActive, activeLen, sMu, false, true, cellBlendStart, cellBlendEnd, cellBlendStartSq, cellIdx + 1, 0, x1, y1, m1 * RAD_TO_DEG_SQ, acc1);
          finishCell(sub, useCompact, sActive, activeLen, sMu, false, true, cellBlendStart, cellBlendEnd, cellBlendStartSq, cellIdx + 2, 0, x2, y2, m2 * RAD_TO_DEG_SQ, acc2);
          finishCell(sub, useCompact, sActive, activeLen, sMu, false, true, cellBlendStart, cellBlendEnd, cellBlendStartSq, cellIdx + 3, 0, x3, y3, m3 * RAD_TO_DEG_SQ, acc3);
          c += 3;
          continue;
        }
        for (let k = 0; k < activeLen; k++) evalAcc[k] = initMu[k];
        let mChord = Infinity;
        for (let ri = 0; ri < rc; ri++) {
          const i = rowIdx[ri];
          const dx = cellX - sXs[i], dy = cellY - sYs[i];
          const dChord = dx * dx + dy * dy + sDzSq[i];
          if (dChord < mChord) mChord = dChord;
          if (dChord >= rangeChordSq) continue;
          const cov = sphericalCov(dChord, rangeChordSq, exactChordSq, invRangeChord, subTotalSill);
          const base = i * activeLen;
          let k = 0;
          for (; k < evalLim4; k += 4) {
            evalAcc[k] += cov * evalAlpha[base + k];
            evalAcc[k + 1] += cov * evalAlpha[base + k + 1];
            evalAcc[k + 2] += cov * evalAlpha[base + k + 2];
            evalAcc[k + 3] += cov * evalAlpha[base + k + 3];
          }
          for (; k < activeLen; k++) evalAcc[k] += cov * evalAlpha[base + k];
        }
        minDistSq = mChord * RAD_TO_DEG_SQ;
      } else {
        for (let k = 0; k < activeLen; k++) evalAcc[k] = initMu[k];
        for (let i = 0; i < sn; i++) {
          let dLon = lon - sLons[i];
          if (dLon > 180 || dLon < -180) dLon = wrapLonDelta(dLon);
          const dx = dLon * cosMidLat, dy = lat - sLats[i];
          const distSq = dx * dx + dy * dy;
          subDistSq[i] = distSq;
          if (distSq < minDistSq) minDistSq = distSq;
          if (distSq >= rangeSq) continue;
          const cov = sphericalCov(distSq, rangeSq, 1e-18, invRange, subTotalSill);
          const base = i * activeLen;
          let k = 0;
          for (; k < evalLim4; k += 4) {
            evalAcc[k] += cov * evalAlpha[base + k];
            evalAcc[k + 1] += cov * evalAlpha[base + k + 1];
            evalAcc[k + 2] += cov * evalAlpha[base + k + 2];
            evalAcc[k + 3] += cov * evalAlpha[base + k + 3];
          }
          for (; k < activeLen; k++) evalAcc[k] += cov * evalAlpha[base + k];
        }
      }
      finishCell(sub, useCompact, sActive, activeLen, sMu, fastPlanar, fastSphere, cellBlendStart, cellBlendEnd, cellBlendStartSq, cellIdx, lonScaled, cellX, cellY, minDistSq, evalAcc);
    }
  }

  for (let k = 0; k < kCount; k++) {
    if (!Number.isFinite(minVals[k])) minVals[k] = lowerClamp[k];
    if (!Number.isFinite(maxVals[k])) maxVals[k] = upperClamp[k];
  }

  const result: MultiChannelKrigingGridResult = {
    region: safeRegion,
    bounds,
    cols,
    rows,
    channelCount: kCount,
    channelGrids,
    landMask,
    minVals,
    maxVals,
    anchorCount: n,
    solverUsed: krigingSubsystems > 0 ? 'dual_kriging' : 'idw_fallback',
    luFactorizations: totalLuFactorizations,
  };
  if (MULTI_KRIGING_LRU.size >= MAX_MULTI_KRIGING_LRU) {
    const oldest = MULTI_KRIGING_LRU.keys().next().value;
    if (oldest !== undefined) MULTI_KRIGING_LRU.delete(oldest);
  }
  MULTI_KRIGING_LRU.set(lruKey, result);
  return cloneMultiChannelKrigingResult(result);
}

export interface CoLocatedAnchorAnnotation {
  readonly isClusterWinner: boolean;
  readonly clusterRank: number;
  readonly coLocatedSiblings?: readonly CoLocatedSibling[];
  /** Sample-size-weighted trimmed mean surface value resisting lone n=1 extreme outliers. */
  readonly surfaceValue?: number;
  /** Effective sample-size weight of the collapsed cell for Kriging declustering. */
  readonly surfaceWeight?: number;
}

export interface ModernSurfaceFilterAnchor {
  readonly id: string;
  readonly lat: number;
  readonly lon: number;
  readonly n?: number;
  readonly macroGroup?: string;
  readonly parentGroup?: string;
  readonly group?: string;
  readonly groupLabel?: string;
  readonly country?: string;
  readonly coords?: readonly number[];
  readonly value?: number;
  readonly distance?: number;
}

function isCuratedMultiSampleId(a: { readonly id?: string; readonly n?: number }): boolean {
  const id = a.id ?? '';
  if (id.startsWith('mod_') || id.startsWith('m1900_') || id.startsWith('m2026_')) return true;
  if (id.startsWith('xmod_') && (typeof a.n !== 'number' || !Number.isFinite(a.n) || a.n >= 3)) {
    return true;
  }
  return false;
}

/** Resolve effective sample size without fabricating corpus metadata: curated multi-sample population averages with n=undefined get weight-equivalent 2 (strictly > n=1, while never outweighing larger explicit-n cohorts). */
export function effectiveAnchorN(a: { readonly id?: string; readonly n?: number }): number {
  if (typeof a.n === 'number' && Number.isFinite(a.n) && a.n >= 1) return a.n;
  if (isCuratedMultiSampleId(a)) {
    return 2;
  }
  return 1;
}

function normalizeBaseCountry(country?: string): string {
  if (!country) return '';
  return country.replace(/\s*\([^)]*\)/g, '').trim().toLowerCase();
}

function medianOfNumbers(vals: readonly number[]): number {
  const n = vals.length;
  if (n === 0) return 0;
  const sorted = vals.slice().sort((a, b) => a - b);
  const mid = n >> 1;
  return n % 2 === 1 ? sorted[mid] : 0.5 * (sorted[mid - 1] + sorted[mid]);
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
 * Modern surface singleton suppression and geographic-neighbor robust MAD screen (m20-10).
 * 1. Excludes any solo n=1 modern individual (`id.startsWith('m17_')` and `(n ?? 1) === 1`)
 *    sitting within `proximityDeg` (default 1.0 deg, ~80-110 km) of a multi-sample modern
 *    population average (`mod_*`, `xmod_*`, or cohort with `n >= 3`) in the same macroGroup
 *    or country.
 * 2. Applies a K-nearest geographic-neighbor (K = 6) robust MAD screen to any remaining solo
 *    n=1 modern individual: excludes it when it deviates > 3.5 MAD and > 0.045 G25 distance
 *    (or > 0.045 scalar value) from its 6 nearest geographic neighbors.
 */
export function filterModernSurfaceAnchors<T extends ModernSurfaceFilterAnchor>(
  anchors: readonly T[],
  options: {
    readonly proximityDeg?: number;
    readonly neighborK?: number;
    readonly madZ?: number;
    readonly minDistanceDelta?: number;
  } = {},
): readonly T[] {
  const count = anchors.length;
  if (count === 0) return anchors;

  const isSolo = (a: ModernSurfaceFilterAnchor): boolean =>
    a.id.startsWith('m17_') &&
    (typeof a.n !== 'number' || !Number.isFinite(a.n) || a.n <= 1);

  let hasSolo = false;
  for (let i = 0; i < count; i++) {
    if (isSolo(anchors[i])) {
      hasSolo = true;
      break;
    }
  }
  if (!hasSolo) return anchors;

  const proximityDeg = options.proximityDeg ?? 1.0;
  const neighborK = Math.max(3, Math.floor(options.neighborK ?? 6));
  const madZ = options.madZ ?? 3.5;
  const minDelta = options.minDistanceDelta ?? 0.045;

  const isMultiAvg = (a: ModernSurfaceFilterAnchor): boolean =>
    a.id.startsWith('mod_') ||
    a.id.startsWith('m1900_') ||
    a.id.startsWith('m2026_') ||
    (a.id.startsWith('xmod_') && (typeof a.n !== 'number' || !Number.isFinite(a.n) || a.n >= 3)) ||
    (typeof a.n === 'number' && Number.isFinite(a.n) && a.n >= 3);

  const multiByCountry = new Map<string, number[]>();
  const multiByGroup = new Map<string, number[]>();
  const multiLats: number[] = [];
  const multiLons: number[] = [];
  const nonSoloAnchors: T[] = [];

  for (let i = 0; i < count; i++) {
    const a = anchors[i];
    if (!Number.isFinite(a.lat) || !Number.isFinite(a.lon)) continue;
    if (!isSolo(a)) nonSoloAnchors.push(a);
    if (isMultiAvg(a)) {
      const mIdx = multiLats.length;
      multiLats.push(a.lat);
      multiLons.push(a.lon);
      const ctry = normalizeBaseCountry(a.country);
      if (ctry.length > 0) {
        const list = multiByCountry.get(ctry);
        if (list) list.push(mIdx);
        else multiByCountry.set(ctry, [mIdx]);
      }
      const grp = (a.macroGroup ?? a.parentGroup ?? a.group ?? a.groupLabel ?? '').toLowerCase();
      if (grp.length > 0) {
        const list = multiByGroup.get(grp);
        if (list) list.push(mIdx);
        else multiByGroup.set(grp, [mIdx]);
      }
    }
  }

  const neighborPoolRaw: readonly T[] =
    nonSoloAnchors.length >= neighborK ? nonSoloAnchors : anchors;
  const nbValidItems: T[] = [];
  for (let i = 0; i < neighborPoolRaw.length; i++) {
    const nb = neighborPoolRaw[i];
    if (Number.isFinite(nb.lat) && Number.isFinite(nb.lon)) nbValidItems.push(nb);
  }
  const nbLen = nbValidItems.length;
  const nbOrder = new Int32Array(nbLen);
  for (let i = 0; i < nbLen; i++) nbOrder[i] = i;
  nbOrder.sort((ia, ib) => nbValidItems[ia].lat - nbValidItems[ib].lat || ia - ib);
  const nbSortedItems: T[] = new Array(nbLen);
  const nbSortedLats = new Float64Array(nbLen);
  const nbSortedLons = new Float64Array(nbLen);
  for (let i = 0; i < nbLen; i++) {
    const item = nbValidItems[nbOrder[i]];
    nbSortedItems[i] = item;
    nbSortedLats[i] = item.lat;
    nbSortedLons[i] = item.lon;
  }

  const kept: T[] = [];
  for (let i = 0; i < count; i++) {
    const a = anchors[i];
    if (!isSolo(a)) {
      kept.push(a);
      continue;
    }
    if (!Number.isFinite(a.lat) || !Number.isFinite(a.lon)) continue;
    const aLat = a.lat;
    const aLon = a.lon;

    const aCountry = normalizeBaseCountry(a.country);
    const aGroup = (a.macroGroup ?? a.parentGroup ?? a.group ?? a.groupLabel ?? '').toLowerCase();
    let suppressed = false;
    const grpList = aGroup.length > 0 ? multiByGroup.get(aGroup) : undefined;
    if (grpList) {
      for (let j = 0; j < grpList.length; j++) {
        const mIdx = grpList[j];
        if (Math.abs(aLat - multiLats[mIdx]) > proximityDeg) continue;
        if (coLocatedDistanceDeg(aLon, aLat, multiLons[mIdx], multiLats[mIdx]) <= proximityDeg) {
          suppressed = true;
          break;
        }
      }
    }
    if (!suppressed && aCountry.length > 0) {
      const ctryList = multiByCountry.get(aCountry);
      if (ctryList) {
        for (let j = 0; j < ctryList.length; j++) {
          const mIdx = ctryList[j];
          if (Math.abs(aLat - multiLats[mIdx]) > proximityDeg) continue;
          if (coLocatedDistanceDeg(aLon, aLat, multiLons[mIdx], multiLats[mIdx]) <= proximityDeg) {
            suppressed = true;
            break;
          }
        }
      }
    }
    if (suppressed) continue;

    if (nbLen >= neighborK) {
      let loIdx = 0;
      let hiIdx = nbLen;
      while (loIdx < hiIdx) {
        const mid = (loIdx + hiIdx) >>> 1;
        if (nbSortedLats[mid] < aLat) loIdx = mid + 1;
        else hiIdx = mid;
      }
      let left = loIdx - 1;
      let right = loIdx;
      const nearest: { readonly item: T; readonly d: number }[] = [];
      let cutoff = Number.POSITIVE_INFINITY;

      const considerCandidate = (idx: number): void => {
        const nb = nbSortedItems[idx];
        if (nb === a) return;
        const gd = coLocatedDistanceDeg(aLon, aLat, nbSortedLons[idx], nbSortedLats[idx]);
        if (nearest.length < neighborK) {
          nearest.push({ item: nb, d: gd });
          if (nearest.length === neighborK) {
            nearest.sort((x, y) => x.d - y.d);
            cutoff = nearest[neighborK - 1].d;
          }
        } else if (gd < cutoff) {
          nearest[neighborK - 1] = { item: nb, d: gd };
          for (let pos = neighborK - 1; pos > 0 && nearest[pos].d < nearest[pos - 1].d; pos--) {
            const tmp = nearest[pos - 1];
            nearest[pos - 1] = nearest[pos];
            nearest[pos] = tmp;
          }
          cutoff = nearest[neighborK - 1].d;
        }
      };

      while (left >= 0 || right < nbLen) {
        const dLeft = left >= 0 ? aLat - nbSortedLats[left] : Number.POSITIVE_INFINITY;
        const dRight = right < nbLen ? nbSortedLats[right] - aLat : Number.POSITIVE_INFINITY;
        if (dLeft <= dRight) {
          if (dLeft >= cutoff) {
            left = -1;
            if (dRight >= cutoff) break;
            continue;
          }
          considerCandidate(left--);
        } else {
          if (dRight >= cutoff) {
            right = nbLen;
            if (dLeft >= cutoff) break;
            continue;
          }
          considerCandidate(right++);
        }
      }

      if (nearest.length >= neighborK) {
        const aCoords = a.coords;
        const allHaveCoords =
          Array.isArray(aCoords) &&
          aCoords.length === 25 &&
          nearest.every(nb => Array.isArray(nb.item.coords) && nb.item.coords.length === 25);

        if (allHaveCoords) {
          const medVec = new Array<number>(25);
          for (let dim = 0; dim < 25; dim++) {
            const col = new Array<number>(nearest.length);
            for (let k = 0; k < nearest.length; k++) {
              col[k] = nearest[k].item.coords![dim];
            }
            medVec[dim] = medianOfNumbers(col);
          }
          const nbDists = nearest.map(nb => euclideanDistance(nb.item.coords!, medVec));
          const medD = medianOfNumbers(nbDists);
          const mad = medianOfNumbers(nbDists.map(v => Math.abs(v - medD)));
          const scale = Math.max(HUBER_MAD_SCALE * mad, 0.005);
          const dSelf = euclideanDistance(aCoords, medVec);
          if (dSelf > minDelta && dSelf > medD + madZ * scale) {
            continue;
          }
        } else {
          const selfScalar = a.value ?? a.distance;
          if (
            typeof selfScalar === 'number' &&
            Number.isFinite(selfScalar) &&
            nearest.every(nb => {
              const nv = nb.item.value ?? nb.item.distance;
              return typeof nv === 'number' && Number.isFinite(nv);
            })
          ) {
            const nbVals = nearest.map(nb => (nb.item.value ?? nb.item.distance)!);
            const medV = medianOfNumbers(nbVals);
            const madV = medianOfNumbers(nbVals.map(v => Math.abs(v - medV)));
            const scaleV = Math.max(HUBER_MAD_SCALE * madV, 0.005);
            if (Math.abs(selfScalar - medV) > Math.max(minDelta, madZ * scaleV)) {
              continue;
            }
          }
        }
      }
    }

    kept.push(a);
  }

  if (kept.length === count) return anchors;
  return kept.length > 0 && (nonSoloAnchors.length > 0 || kept.length >= Math.min(4, count))
    ? kept
    : anchors;
}

function computeClusterTrimmedMean(
  members: readonly { readonly value: number; readonly effN: number }[],
): { readonly surfaceValue: number; readonly surfaceWeight: number } {
  const finite = members.filter(m => Number.isFinite(m.value));
  if (finite.length === 0) {
    return { surfaceValue: members[0]?.value ?? 0, surfaceWeight: 1 };
  }
  const hasMulti = finite.some(m => m.effN >= 2);
  const pool = hasMulti ? finite.filter(m => m.effN >= 2) : finite;
  const active = pool.length > 0 ? pool : finite;

  if (active.length === 1) {
    return {
      surfaceValue: active[0].value,
      surfaceWeight: Math.min(8, Math.sqrt(Math.max(1, active[0].effN))),
    };
  }

  const weighted = active.map(m => ({
    value: m.value,
    effN: m.effN,
    weight: Math.min(25, Math.max(1, m.effN)),
  }));

  let inliers = weighted;
  if (weighted.length >= 3) {
    const med = weightedMedian(weighted);
    const absDevs = weighted.map(m => ({ value: Math.abs(m.value - med), weight: m.weight }));
    const wMad = weightedMedian(absDevs);
    const scale = Math.max(HUBER_MAD_SCALE * wMad, 1e-4);
    const cutoff = 2.5 * scale;
    const kept = weighted.filter(m => Math.abs(m.value - med) <= cutoff);
    if (kept.length > 0) {
      inliers = kept;
    } else {
      let closest = weighted[0];
      let bestD = Math.abs(weighted[0].value - med);
      for (let i = 1; i < weighted.length; i++) {
        const d = Math.abs(weighted[i].value - med);
        if (d < bestD) {
          bestD = d;
          closest = weighted[i];
        }
      }
      inliers = [closest];
    }
  }

  let valSum = 0;
  let wSum = 0;
  let nSum = 0;
  for (let i = 0; i < inliers.length; i++) {
    valSum += inliers[i].value * inliers[i].weight;
    wSum += inliers[i].weight;
    nSum += inliers[i].effN;
  }
  return {
    surfaceValue: wSum > 0 ? valSum / wSum : inliers[0].value,
    surfaceWeight: Math.min(8, Math.sqrt(Math.max(1, nSum))),
  };
}

/**
 * Deterministic outlier-resistant spatial collapse for co-located anchors.
 * Prioritizes multi-sample cohorts (`n >= 3`) ahead of lone `n <= 2` individuals when seeding
 * clusters within `clusterRadiusDeg` (~61 km at 0.55 deg), returning one representative per
 * cluster in `surfaceAnchors` annotated with a sample-size-weighted trimmed mean `surfaceValue`
 * (dropping `> 2.5 MAD` outliers when >= 3 anchors share a cell) and `surfaceWeight`, plus
 * every anchor annotated with winner status, cluster rank, and co-located siblings.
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
  mode: 'min' | 'max' | 'mean',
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
    readonly effN: number;
    readonly isMulti: number;
    readonly validGeo: boolean;
  }

  const items: IndexedItem[] = new Array(count);
  for (let i = 0; i < count; i++) {
    const a = anchors[i];
    const v = getValue(a);
    const effN = effectiveAnchorN(a);
    items[i] = {
      anchor: a,
      value: Number.isFinite(v) ? v : mode === 'min' ? Number.POSITIVE_INFINITY : Number.NEGATIVE_INFINITY,
      effN,
      isMulti: effN >= 3 || isCuratedMultiSampleId(a) ? 1 : 0,
      validGeo: Number.isFinite(a.lat) && Number.isFinite(a.lon),
    };
  }

  items.sort((a, b) => {
    if (b.isMulti !== a.isMulti) return b.isMulti - a.isMulti;
    if (mode === 'mean') {
      if (b.effN !== a.effN) return b.effN - a.effN;
      const valDiff = b.value - a.value;
      if (Math.abs(valDiff) > 1e-12 && Number.isFinite(valDiff)) return valDiff;
    } else {
      const valDiff = mode === 'min' ? a.value - b.value : b.value - a.value;
      if (Math.abs(valDiff) > 1e-12 && Number.isFinite(valDiff)) return valDiff;
      if (a.value !== b.value) {
        if (mode === 'min') return a.value < b.value ? -1 : 1;
        return a.value > b.value ? -1 : 1;
      }
      if (b.effN !== a.effN) return b.effN - a.effN;
    }
    if (a.anchor.id < b.anchor.id) return -1;
    if (a.anchor.id > b.anchor.id) return 1;
    return 0;
  });

  if (safeRadius === 0) {
    const out = items.map(it => ({
      ...it.anchor,
      isClusterWinner: true,
      clusterRank: 0,
      surfaceValue: it.value,
      surfaceWeight: Math.min(8, Math.sqrt(Math.max(1, it.effN))),
    }));
    return { surfaceAnchors: out, annotatedAnchors: out };
  }

  const useGrid = count > 256;
  interface LatRowLonBucket {
    readonly lonCell: number;
    readonly indices: number[];
  }
  const latRows = useGrid ? new Map<number, LatRowLonBucket[]>() : null;

  if (latRows) {
    const tmp = new Map<number, Map<number, number[]>>();
    for (let i = 0; i < count; i++) {
      const it = items[i];
      if (!it.validGeo) continue;
      const latCell = Math.floor(it.anchor.lat / safeRadius);
      const lonCell = Math.floor(it.anchor.lon / safeRadius);
      let rowMap = tmp.get(latCell);
      if (!rowMap) {
        rowMap = new Map<number, number[]>();
        tmp.set(latCell, rowMap);
      }
      const bucket = rowMap.get(lonCell);
      if (bucket) bucket.push(i);
      else rowMap.set(lonCell, [i]);
    }
    for (const [latCell, rowMap] of tmp.entries()) {
      const sortedRow: LatRowLonBucket[] = [];
      for (const [lonCell, indices] of rowMap.entries()) {
        sortedRow.push({ lonCell, indices });
      }
      sortedRow.sort((a, b) => a.lonCell - b.lonCell);
      latRows.set(latCell, sortedRow);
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
      if (latRows) {
        const sLat = seed.anchor.lat;
        const sLon = seed.anchor.lon;
        const latCellCenter = Math.floor(sLat / safeRadius);
        const maxAbsLat = Math.min(90, Math.abs(sLat) + safeRadius);
        const maxDeltaLon = Math.min(180, safeRadius / Math.max(0.05, Math.cos((maxAbsLat * Math.PI) / 180)));
        const loLon = sLon - maxDeltaLon;
        const hiLon = sLon + maxDeltaLon;
        let r0Min: number;
        let r0Max: number;
        let hasSecondRange = false;
        let r1Min = 0;
        let r1Max = -1;
        if (loLon < -180) {
          r0Min = Math.floor(-180 / safeRadius);
          r0Max = Math.floor(hiLon / safeRadius);
          r1Min = Math.floor((loLon + 360) / safeRadius);
          r1Max = Math.floor(180 / safeRadius);
          hasSecondRange = true;
        } else if (hiLon > 180) {
          r0Min = Math.floor(loLon / safeRadius);
          r0Max = Math.floor(180 / safeRadius);
          r1Min = Math.floor(-180 / safeRadius);
          r1Max = Math.floor((hiLon - 360) / safeRadius);
          hasSecondRange = true;
        } else {
          r0Min = Math.floor(loLon / safeRadius);
          r0Max = Math.floor(hiLon / safeRadius);
        }

        const scanRowRange = (
          row: readonly LatRowLonBucket[],
          cMin: number,
          cMax: number,
          seenWrap: Set<number> | null,
        ): void => {
          let lo = 0;
          let hi = row.length;
          while (lo < hi) {
            const mid = (lo + hi) >>> 1;
            if (row[mid].lonCell < cMin) lo = mid + 1;
            else hi = mid;
          }
          for (let ri = lo; ri < row.length && row[ri].lonCell <= cMax; ri++) {
            const bucket = row[ri].indices;
            for (let bi = 0; bi < bucket.length; bi++) {
              const j = bucket[bi];
              if (j <= i || assigned[j]) continue;
              if (seenWrap) {
                if (seenWrap.has(j)) continue;
                seenWrap.add(j);
              }
              const cand = items[j];
              if (Math.abs(sLat - cand.anchor.lat) > radiusEps) continue;
              if (coLocatedDistanceDeg(sLon, sLat, cand.anchor.lon, cand.anchor.lat) <= radiusEps) {
                assigned[j] = 1;
                memberIndices.push(j);
              }
            }
          }
        };

        const seenWrap = hasSecondRange ? new Set<number>() : null;
        for (let lc = latCellCenter - 1; lc <= latCellCenter + 1; lc++) {
          const row = latRows.get(lc);
          if (!row) continue;
          scanRowRange(row, r0Min, r0Max, seenWrap);
          if (hasSecondRange) scanRowRange(row, r1Min, r1Max, seenWrap);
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

    const { surfaceValue, surfaceWeight } = computeClusterTrimmedMean(
      memberIndices.map(idx => ({ value: items[idx].value, effN: items[idx].effN })),
    );

    for (let rank = 0; rank < memberIndices.length; rank++) {
      const idx = memberIndices[rank];
      const annotated: T & CoLocatedAnchorAnnotation = siblings
        ? {
            ...items[idx].anchor,
            isClusterWinner: rank === 0,
            clusterRank: rank,
            coLocatedSiblings: siblings,
            ...(rank === 0 ? { surfaceValue, surfaceWeight } : {}),
          }
        : {
            ...items[idx].anchor,
            isClusterWinner: true,
            clusterRank: 0,
            surfaceValue,
            surfaceWeight,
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
  settlementEpoch?: SettlementEpochId,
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

  const surfacePool = epoch === 'modern' ? filterModernSurfaceAnchors(active) : active;

  const { surfaceAnchors, annotatedAnchors: surfaceAnnotated } = collapseCoLocatedAnchors(
    surfacePool,
    a => a.distance,
    'min',
  );
  const annotatedAnchors =
    surfacePool === active
      ? surfaceAnnotated
      : collapseCoLocatedAnchors(active, a => a.distance, 'min').annotatedAnchors;

  const solved = solveScalarKrigingGrid(
    surfaceAnchors.map(a => ({
      lon: a.lon,
      lat: a.lat,
      value: typeof a.surfaceValue === 'number' && Number.isFinite(a.surfaceValue) ? a.surfaceValue : a.distance,
      weight:
        typeof a.surfaceWeight === 'number' && Number.isFinite(a.surfaceWeight)
          ? a.surfaceWeight
          : Math.sqrt(effectiveAnchorN(a)),
    })),
    safeRegion,
    {
      maxScale: maxDistanceScale,
      gridSize,
      worldScope,
      epoch: settlementEpoch ?? epoch,
      atlanticBarrier: true,
    },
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
  const settlementEpoch = resolveSettlementEpoch('modern', populations);
  const eraPopulations = filterIndigenousModernPopulations(populations);
  const allAnchors: KrigingAnchor[] = eraPopulations.map(p => ({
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
    parentGroup: p.macroGroup,
    subgroup: p.subgroup,
  }));
  return runDistanceKrigingFromAnchors(
    allAnchors,
    region,
    'modern',
    maxDistanceScale,
    gridSize,
    worldScope,
    settlementEpoch,
  );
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
      const h = Math.hypot(wrapLonDelta(anchors[i].lon - anchors[j].lon), anchors[i].lat - anchors[j].lat);
      const cov = 1 - sphericalVariogram(h, variogram);
      mat[i * m + j] = cov;
      mat[j * m + i] = cov;
    }
  }
  const dual = solveLinearSystem(mat, rhs, m);
  let est = dual[n];
  for (let i = 0; i < n; i++) {
    const h = Math.hypot(wrapLonDelta(lon - anchors[i].lon), lat - anchors[i].lat);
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
