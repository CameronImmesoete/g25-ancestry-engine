import type { AncientCohort, CitationRecord, ModernPopulation } from './types.js';
import type { PrehistoricCohort } from './prehistoricAtlasDecode.js';

const cit = (id: string, authors: string, year: number, title: string, journal: string, doi: string): CitationRecord => ({ id, authors, year, title, journal, doi, url: `https://doi.org/${doi}` });

export const FRAME_MIGRATION_CITATIONS: Readonly<Record<string, CitationRecord>> = (() => {
  const r = Object.create(null) as Record<string, CitationRecord>;
  r.shen2026frame = cit('shen2026frame', 'Shen, H., & Novembre, J.', 2026, 'FRAME: Fine-Resolution Asymmetric Migration Estimation', 'Nature Communications', '10.1038/s41467-026-74129-2');
  r.marcus2021feems = cit('marcus2021feems', 'Marcus, J., Ha, W., Barber, R. F., & Novembre, J.', 2021, 'Fast and flexible estimation of effective migration surfaces', 'eLife', '10.7554/eLife.61927');
  return Object.freeze(r);
})();

export const MIN_FRAME_DEMES = 2 as const;
export const MAX_FRAME_DEMES = 12 as const;
export const FRAME_EQUILIBRIUM_CAVEAT =
  'FRAME-Lite fits migration-drift equilibrium coalescence times over 2 <= d <= 12 demes; recent splits (T_div), ghost gene flow, or demes lacking within-deme variance can confound directional rates. Inspect bootstrap CIs, identifiability status, and chronology.';

const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);
const LOG_MIN = -6;
const LOG_MAX = 4.5;
const EPS_ASYM = 1e-9;

export interface FrameDemeInput {
  readonly id: string;
  readonly label?: string;
  readonly coords?: readonly number[];
  readonly withinVariance?: number;
  readonly yearCe?: number;
  readonly n?: number;
  readonly coalescenceRate?: number;
}
export interface FrameMigrationOptions {
  readonly distanceMatrix?: readonly (readonly number[])[];
  readonly smoothnessPenalty?: number;
  readonly enforceChronology?: boolean;
  readonly chronologyMarginYears?: number;
  readonly chronologyPenalty?: number;
  readonly bootstrapReplicates?: number;
  readonly maxIterations?: number;
  readonly seed?: number;
}
export interface FrameDirectedEdge {
  readonly sourceIndex: number;
  readonly sinkIndex: number;
  readonly sourceId: string;
  readonly sinkId: string;
  readonly sourceLabel: string;
  readonly sinkLabel: string;
  readonly forwardRate: number;
  readonly reverseRate: number;
  readonly asymmetryIndex: number;
  readonly log2Ratio: number;
  readonly forwardRateCi95: readonly [number, number];
  readonly asymmetryCi95: readonly [number, number];
  readonly chronologicallyConsistent: boolean;
}
export interface FrameDemeFluxSummary {
  readonly id: string;
  readonly label: string;
  readonly outFlow: number;
  readonly inFlow: number;
  readonly netSourceSinkIndex: number;
  readonly role: 'source' | 'sink' | 'corridor' | 'balanced';
  readonly yearCe: number | null;
  readonly withinVariance: number;
}
export type FrameIdentifiabilityStatus = 'well_identified' | 'partially_identified' | 'weakly_identified';
export interface FrameMigrationResult {
  readonly demeCount: number;
  readonly demeIds: readonly string[];
  readonly demeLabels: readonly string[];
  readonly forwardMigrationMatrix: readonly (readonly number[])[];
  readonly asymmetryMatrix: readonly (readonly number[])[];
  readonly predictedCoalescenceMatrix: readonly (readonly number[])[];
  readonly observedCoalescenceMatrix: readonly (readonly number[])[];
  readonly scaleAlpha: number;
  readonly rSquaredDirected: number;
  readonly rSquaredSymmetric: number;
  readonly asymmetryR2Gain: number;
  readonly identifiabilityStatus: FrameIdentifiabilityStatus;
  readonly identifiabilityConditionNumber: number;
  readonly identifiabilityEffectiveRank: number;
  readonly hasEmpiricalWithinVariance: boolean;
  readonly hasChronologyOrdering: boolean;
  readonly directedEdges: readonly FrameDirectedEdge[];
  readonly demeFlux: readonly FrameDemeFluxSummary[];
  readonly bootstrapReplicates: number;
  readonly iterations: number;
  readonly elapsedMs: number;
  readonly equilibriumCaveat: string;
  readonly citations: readonly CitationRecord[];
}

interface LuFactors { readonly lu: Float64Array; readonly piv: Int32Array; readonly n: number; readonly singular: boolean; }
interface EdgeMap { readonly source: number; readonly sink: number; readonly revTime: boolean; }

function nowMs(): number {
  const p = (globalThis as { readonly performance?: { readonly now?: () => number } }).performance;
  return typeof p?.now === 'function' ? p.now() : Date.now();
}
function rng32(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x9e3779b9) >>> 0;
    let z = Math.imul(s ^ (s >>> 16), 0x85ebca6b) >>> 0;
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
    return ((z ^ (z >>> 16)) >>> 0) / 4294967296;
  };
}
function pairIdx(i: number, j: number, d: number): number {
  const a = i <= j ? i : j;
  const b = i <= j ? j : i;
  return (a * (2 * d - a + 1)) / 2 + (b - a);
}

function luFactor(mat: Float64Array, n: number): LuFactors {
  const lu = new Float64Array(mat), piv = Int32Array.from({ length: n }, (_, i) => i);
  for (let k = 0; k < n; k++) {
    let mV = Math.abs(lu[k * n + k]), mR = k;
    for (let i = k + 1; i < n; i++) { const v = Math.abs(lu[i * n + k]); if (v > mV) { mV = v; mR = i; } }
    if (mV < 1e-13) return { lu, piv, n, singular: true };
    if (mR !== k) {
      [piv[k], piv[mR]] = [piv[mR], piv[k]];
      for (let j = 0; j < n; j++) { const t = lu[k * n + j]; lu[k * n + j] = lu[mR * n + j]; lu[mR * n + j] = t; }
    }
    const pv = lu[k * n + k], ko = k * n;
    for (let i = k + 1; i < n; i++) {
      const io = i * n, v = lu[io + k]; if (v === 0) continue;
      const m = (lu[io + k] = v / pv);
      for (let j = k + 1; j < n; j++) if (lu[ko + j] !== 0) lu[io + j] -= m * lu[ko + j];
    }
  }
  return { lu, piv, n, singular: false };
}
function luSolve(f: LuFactors, rhs: Float64Array, out: Float64Array): void {
  const { lu, piv, n } = f;
  for (let i = 0; i < n; i++) out[i] = rhs[piv[i]];
  for (let i = 1; i < n; i++) for (let j = 0; j < i; j++) out[i] -= lu[i * n + j] * out[j];
  for (let i = n - 1; i >= 0; i--) { for (let j = i + 1; j < n; j++) out[i] -= lu[i * n + j] * out[j]; out[i] /= lu[i * n + i]; }
}
function luSolveT(f: LuFactors, rhs: Float64Array, out: Float64Array): void {
  const { lu, piv, n } = f, z = new Float64Array(rhs);
  for (let i = 0; i < n; i++) { for (let j = 0; j < i; j++) z[i] -= lu[j * n + i] * z[j]; z[i] /= lu[i * n + i]; }
  for (let i = n - 1; i >= 0; i--) for (let j = i + 1; j < n; j++) z[i] -= lu[j * n + i] * z[j];
  for (let i = 0; i < n; i++) out[piv[i]] = z[i];
}
function buildOperator(d: number, fwdM: Float64Array, gamma: Float64Array): Float64Array {
  const nU = (d * (d + 1)) / 2, mat = new Float64Array(nU * nU),
    outQ = Float64Array.from({ length: d }, (_, i) => { let s = 0; for (let k = 0; k < d; k++) if (k !== i) s += fwdM[k * d + i]; return s; });
  for (let i = 0; i < d; i++) {
    const rd = pairIdx(i, i, d); mat[rd * nU + rd] = gamma[i] + 2 * outQ[i];
    for (let k = 0; k < d; k++) if (k !== i) mat[rd * nU + pairIdx(i, k, d)] -= 2 * fwdM[k * d + i];
    for (let j = i + 1; j < d; j++) {
      const ro = pairIdx(i, j, d), off = ro * nU; mat[off + ro] = outQ[i] + outQ[j];
      for (let k = 0; k < d; k++) { if (k !== i) mat[off + pairIdx(k, j, d)] -= fwdM[k * d + i]; if (k !== j) mat[off + pairIdx(i, k, d)] -= fwdM[k * d + j]; }
    }
  }
  return mat;
}

export function solveStructuredCoalescentTimes(forwardMigrationMatrix: readonly (readonly number[])[], coalescenceRates?: readonly number[]): number[][] {
  const d = forwardMigrationMatrix.length;
  if (d < MIN_FRAME_DEMES || d > MAX_FRAME_DEMES) throw new RangeError('Bad deme count');
  const mF = new Float64Array(d * d);
  for (let s = 0; s < d; s++) {
    if (forwardMigrationMatrix[s]?.length !== d) throw new RangeError('Bad row');
    for (let r = 0; r < d; r++) {
      const v = forwardMigrationMatrix[s][r];
      if (!Number.isFinite(v) || v < 0) throw new RangeError('Bad rate');
      mF[s * d + r] = s === r ? 0 : v;
    }
  }
  const gamma = Float64Array.from({ length: d }, (_, i) => {
    const g = coalescenceRates ? coalescenceRates[i] : 1;
    if (!Number.isFinite(g) || g <= 0) throw new RangeError('Bad gamma');
    return g;
  }), nU = (d * (d + 1)) / 2, fac = luFactor(buildOperator(d, mF, gamma), nU), tVec = new Float64Array(nU);
  if (fac.singular) throw new RangeError('Singular coalescent operator');
  luSolve(fac, new Float64Array(nU).fill(1), tVec);
  return Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => tVec[pairIdx(i, j, d)]));
}

const clampLog = (v: number): number => Math.max(LOG_MIN, Math.min(LOG_MAX, v));

function evalObj(
  theta: Float64Array, edges: readonly EdgeMap[], d: number, gamma: Float64Array,
  yObs: Float64Array, yNormSq: number, lamSmooth: number, lamChrono: number, sym: boolean,
) {
  const nP = theta.length, grad = new Float64Array(nP), nU = (d * (d + 1)) / 2, fwdM = new Float64Array(d * d);
  for (let p = 0; p < nP; p++) { const r = Math.exp(clampLog(theta[p])), e = edges[p]; fwdM[e.source * d + e.sink] = r; if (sym) fwdM[e.sink * d + e.source] = r; }
  const fac = luFactor(buildOperator(d, fwdM, gamma), nU), tVec = new Float64Array(nU);
  if (fac.singular) return { loss: 1e6, grad, tVec, alpha: 1, fac };
  luSolve(fac, new Float64Array(nU).fill(1), tVec);
  let ty = 0, tt = 0, resSq = 0, meanT = 0, pen = 0;
  for (let i = 0; i < nU; i++) { ty += tVec[i] * yObs[i]; tt += tVec[i] * tVec[i]; }
  const alpha = tt > 1e-18 ? Math.max(1e-12, ty / tt) : 1, dLdt = new Float64Array(nU), invY = 1 / Math.max(yNormSq, 1e-18), u = new Float64Array(nU);
  for (let i = 0; i < nU; i++) { const r = alpha * tVec[i] - yObs[i]; resSq += r * r; dLdt[i] = 2 * alpha * r * invY; }
  luSolveT(fac, dLdt, u);
  for (let p = 0; p < nP; p++) meanT += theta[p]; meanT /= Math.max(1, nP);
  const wL = lamSmooth / Math.max(1, nP), cp = lamChrono / Math.max(1, nP),
    rGrad = (si: number, sk: number) => {
      const rd = pairIdx(si, si, d); let a = u[rd] * 2 * (tVec[rd] - tVec[pairIdx(si, sk, d)]);
      for (let j = 0; j < d; j++) if (j !== si) a += u[pairIdx(si, j, d)] * (tVec[pairIdx(si, j, d)] - tVec[pairIdx(sk, j, d)]);
      return -a;
    };
  for (let p = 0; p < nP; p++) {
    const e = edges[p], rate = fwdM[e.source * d + e.sink], df = theta[p] - meanT; pen += wL * df * df;
    let g = (sym ? rGrad(e.sink, e.source) + rGrad(e.source, e.sink) : rGrad(e.sink, e.source)) * rate + 2 * wL * df;
    if (!sym && e.revTime && cp > 0) { pen += cp * rate * rate; g += 2 * cp * rate * rate; }
    grad[p] = g;
  }
  return { loss: resSq * invY + pen, grad, tVec, alpha, fac };
}

function lbfgs(init: Float64Array, fn: (x: Float64Array) => { loss: number; grad: Float64Array }, maxIter: number) {
  const n = init.length, sH: Float64Array[] = [], yH: Float64Array[] = [], rH: number[] = [],
    dot = (a: Float64Array, b: Float64Array) => { let s = 0; for (let i = 0; i < n; i++) s += a[i] * b[i]; return s; };
  let x = new Float64Array(init), cur = fn(x), it = 0;
  for (; it < maxIter; it++) {
    const g2 = dot(cur.grad, cur.grad);
    if (g2 < 1e-10 || cur.loss < 2e-4) break;
    const q = new Float64Array(cur.grad), kL = sH.length, al = new Float64Array(kL);
    for (let k = kL - 1; k >= 0; k--) { al[k] = rH[k] * dot(sH[k], q); for (let i = 0; i < n; i++) q[i] -= al[k] * yH[k][i]; }
    let sc = 1;
    if (kL > 0) { const sy = dot(sH[kL - 1], yH[kL - 1]), yy = dot(yH[kL - 1], yH[kL - 1]); if (yy > 1e-16 && sy > 1e-16) sc = sy / yy; }
    const r = Float64Array.from(q, v => v * sc);
    for (let k = 0; k < kL; k++) { const df = al[k] - rH[k] * dot(yH[k], r); for (let i = 0; i < n; i++) r[i] += sH[k][i] * df; }
    let dDot = -dot(r, cur.grad), dMax = 0, next = cur, ok = false;
    const dir = Float64Array.from(dDot < -1e-14 ? r : cur.grad, v => -v), xt = new Float64Array(n);
    if (dDot >= -1e-14) dDot = -g2;
    for (let i = 0; i < n; i++) dMax = Math.max(dMax, Math.abs(dir[i]));
    let step = dMax > 2 ? 2 / dMax : (kL === 0 && dMax > 0 && dMax < 0.25 ? 0.5 / dMax : 1);
    for (let ls = 0; ls < 16; ls++) {
      for (let i = 0; i < n; i++) xt[i] = clampLog(x[i] + step * dir[i]);
      const cand = fn(xt);
      if (cand.loss <= cur.loss + 1e-4 * step * dDot || (ls >= 8 && cand.loss < cur.loss)) { next = cand; ok = true; break; }
      step *= 0.5;
    }
    if (!ok) break;
    const sk = Float64Array.from(xt, (v, i) => v - x[i]), yk = Float64Array.from(next.grad, (v, i) => v - cur.grad[i]), sy = dot(sk, yk);
    x = new Float64Array(xt); cur = next;
    if (sy > 1e-14) { if (sH.length === 7) { sH.shift(); yH.shift(); rH.shift(); } sH.push(sk); yH.push(yk); rH.push(1 / sy); }
    if (dot(sk, sk) < 1e-14) { it++; break; }
  }
  return { theta: x, iterations: it };
}

function rSquared(y: Float64Array, t: Float64Array, alpha: number): number {
  let mean = 0, tot = 0, res = 0;
  for (let i = 0; i < y.length; i++) mean += y[i]; mean /= Math.max(1, y.length);
  for (let i = 0; i < y.length; i++) { const dy = y[i] - mean, dr = alpha * t[i] - y[i]; tot += dy * dy; res += dr * dr; }
  return tot <= 1e-18 ? (res <= 1e-18 ? 1 : 0) : Math.max(0, Math.min(1, 1 - res / tot));
}

function jacobiEvals(mat: Float64Array, dim: number): number[] {
  if (dim <= 1) return dim === 1 ? [Math.max(0, mat[0])] : [];
  const a = new Float64Array(mat);
  for (let sw = 0; sw < 18; sw++) {
    let mx = 0;
    for (let p = 0; p < dim - 1; p++) for (let q = p + 1; q < dim; q++) {
      const po = p * dim, qo = q * dim, apq = a[po + q];
      if (Math.abs(apq) > mx) mx = Math.abs(apq);
      if (Math.abs(apq) < 1e-10) continue;
      const tau = (a[qo + q] - a[po + p]) / (2 * apq),
        t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau)),
        c = 1 / Math.hypot(1, t), s = t * c;
      a[po + p] -= t * apq; a[qo + q] += t * apq; a[po + q] = a[qo + p] = 0;
      for (let r = 0; r < dim; r++) if (r !== p && r !== q) {
        const ro = r * dim, rp = a[ro + p], rq = a[ro + q];
        a[ro + p] = a[po + r] = c * rp - s * rq; a[ro + q] = a[qo + r] = s * rp + c * rq;
      }
    }
    if (mx < 1e-9) break;
  }
  return Array.from({ length: dim }, (_, i) => Math.max(0, a[i * dim + i])).sort((x, y) => y - x);
}

function identAudit(theta: Float64Array, edges: readonly EdgeMap[], d: number, tVec: Float64Array, alpha: number, fac: LuFactors, hasVar: boolean, hasChrono: boolean): { status: FrameIdentifiabilityStatus; conditionNumber: number; effectiveRank: number } {
  const nP = edges.length, nUnk = (d * (d + 1)) / 2, gram = new Float64Array(nUnk * nUnk), rhs = new Float64Array(nUnk), col = new Float64Array(nUnk);
  let tNorm = 0; for (let i = 0; i < nUnk; i++) tNorm += tVec[i] * tVec[i];
  const invT = tNorm > 1e-18 ? 1 / tNorm : 0;
  for (let p = 0; p < nP; p++) {
    const e = edges[p], rate = Math.exp(clampLog(theta[p])), rd = pairIdx(e.sink, e.sink, d); rhs.fill(0);
    rhs[rd] = -rate * 2 * (tVec[rd] - tVec[pairIdx(e.sink, e.source, d)]);
    for (let j = 0; j < d; j++) if (j !== e.sink) rhs[pairIdx(e.sink, j, d)] = -rate * (tVec[pairIdx(e.sink, j, d)] - tVec[pairIdx(e.source, j, d)]);
    luSolve(fac, rhs, col);
    let proj = 0; for (let i = 0; i < nUnk; i++) proj += col[i] * tVec[i]; proj *= invT;
    for (let i = 0; i < nUnk; i++) col[i] = alpha * (col[i] - proj * tVec[i]);
    for (let i = 0; i < nUnk; i++) {
      const ci = col[i]; if (Math.abs(ci) < 1e-12) continue;
      for (let j = i; j < nUnk; j++) { const v = ci * col[j]; gram[i * nUnk + j] += v; if (i !== j) gram[j * nUnk + i] += v; }
    }
  }
  const evals = jacobiEvals(gram, nUnk), rMax = Math.max(1, Math.min(nP, nUnk - 1));
  let sE = 0, sE2 = 0; for (let i = 0; i < rMax; i++) { sE += evals[i]; sE2 += evals[i] * evals[i]; }
  const effectiveRank = sE2 > 0 ? (sE * sE) / sE2 : 0,
    lowerIdx = rMax >= 2 ? Math.max(1, Math.min(rMax - 1, Math.ceil(effectiveRank) - 1)) : 0,
    cond = (evals[0] ?? 0) > 1e-12 ? Math.min(1e6, Math.sqrt(evals[0] / Math.max(evals[lowerIdx] ?? 0, 1e-12))) : 1e6,
    status: FrameIdentifiabilityStatus = d === 2 && !hasVar && !hasChrono ? 'weakly_identified'
      : cond < 80 && effectiveRank >= Math.min(rMax, 2.5) && (hasVar || hasChrono) ? 'well_identified'
        : cond < 400 && effectiveRank >= 1.5 ? 'partially_identified' : 'weakly_identified';
  return { status, conditionNumber: Number(cond.toFixed(4)), effectiveRank: Number(effectiveRank.toFixed(4)) };
}

function quant(sorted: readonly number[], q: number): number {
  if (!sorted.length) return 0;
  const pos = q * (sorted.length - 1);
  const lo = Math.floor(pos);
  return sorted[lo] * (1 - (pos - lo)) + sorted[Math.min(sorted.length - 1, lo + 1)] * (pos - lo);
}

export function estimateFrameMigration(demes: readonly FrameDemeInput[], options: FrameMigrationOptions = {}): FrameMigrationResult {
  const t0 = nowMs();
  if (!Array.isArray(demes) || demes.length < MIN_FRAME_DEMES || demes.length > MAX_FRAME_DEMES) throw new RangeError(`Need ${MIN_FRAME_DEMES}..${MAX_FRAME_DEMES} demes`);
  const d = demes.length; const seen = new Set<string>(); const gamma = new Float64Array(d);
  let datedN = 0; let minY = Infinity; let maxY = -Infinity; let hasVar = false;
  const demeIds = demes.map((dm, i) => {
    const id = String(dm?.id ?? '').trim();
    if (!id || FORBIDDEN.has(id) || seen.has(id)) throw new RangeError('Bad deme id');
    seen.add(id);
    const cr = dm.coalescenceRate ?? 1;
    if (!Number.isFinite(cr) || cr <= 0) throw new RangeError('Bad coalescenceRate');
    gamma[i] = cr;
    if (dm.yearCe !== undefined) {
      if (typeof dm.yearCe !== 'number' || !Number.isFinite(dm.yearCe)) throw new RangeError('Bad yearCe');
      datedN++; if (dm.yearCe < minY) minY = dm.yearCe; if (dm.yearCe > maxY) maxY = dm.yearCe;
    }
    if (dm.withinVariance !== undefined) {
      if (typeof dm.withinVariance !== 'number' || !Number.isFinite(dm.withinVariance) || dm.withinVariance <= 0 || dm.withinVariance > 1e12) throw new RangeError('Bad withinVariance');
      hasVar = true;
    }
    return id;
  });
  const demeLabels = demes.map((dm, i) => dm.label?.trim() || demeIds[i]);
  const distSq = new Float64Array(d * d);
  if (options.distanceMatrix) {
    const dm = options.distanceMatrix;
    if (!Array.isArray(dm) || dm.length !== d || dm.some(r => !Array.isArray(r) || r.length !== d || r.some(v => typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 1e6))) throw new RangeError('Bad distanceMatrix');
    for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) if (i !== j) distSq[i * d + j] = (0.5 * (dm[i][j] + dm[j][i])) ** 2;
  } else {
    const dim = demes[0].coords?.length ?? 0;
    if (dim < 2 || demes.some(dm => !dm.coords || dm.coords.length !== dim || dm.coords.some((v: number) => typeof v !== 'number' || !Number.isFinite(v) || Math.abs(v) > 1e6))) throw new RangeError('Bad coords');
    for (let i = 0; i < d; i++) for (let j = i + 1; j < d; j++) {
      let s = 0; for (let k = 0; k < dim; k++) s += (demes[i].coords![k] - demes[j].coords![k]) ** 2;
      distSq[i * d + j] = distSq[j * d + i] = s;
    }
  }
  let meanD2 = 0;
  for (let i = 0; i < d; i++) for (let j = i + 1; j < d; j++) meanD2 += distSq[i * d + j];
  meanD2 /= Math.max(1, (d * (d - 1)) / 2);
  if (meanD2 <= 1e-18) throw new RangeError('Zero distances');

  const withinVar = Float64Array.from(demes, dm => dm.withinVariance ?? meanD2 * 0.5);
  const nU = (d * (d + 1)) / 2; const yObs = new Float64Array(nU); let yM = 0;
  for (let i = 0; i < d; i++) for (let j = i; j < d; j++) {
    const v = i === j ? withinVar[i] : 0.5 * (withinVar[i] + withinVar[j] + distSq[i * d + j]);
    yObs[pairIdx(i, j, d)] = v; yM += v;
  }
  yM /= nU;
  let yNormSq = yObs.reduce((a, v) => a + (v - yM) ** 2, 0);
  if (yNormSq <= 1e-18) yNormSq = yObs.reduce((a, v) => a + v * v, 0);

  const lamS = options.smoothnessPenalty ?? 1e-4, marY = options.chronologyMarginYears ?? 150,
    hasChrono = datedN >= 2 && (maxY - minY) > marY, enfC = options.enforceChronology ?? hasChrono,
    lamC = enfC ? (options.chronologyPenalty ?? 0.25) : 0,
    rBoot = options.bootstrapReplicates ?? (d > 9 ? 8 : 12), rIter = options.maxIterations ?? 45;
  if ([lamS, lamC, marY, rBoot].some(x => !Number.isFinite(x) || x < 0) || !Number.isFinite(rIter) || rIter < 1) throw new RangeError('Bad FRAME opts');
  const nBoot = Math.min(200, Math.round(rBoot)), maxIter = Math.max(10, Math.min(200, Math.round(rIter))),
    edges: EdgeMap[] = [], symEdges: EdgeMap[] = [];
  for (let s = 0; s < d; s++) for (let r = 0; r < d; r++) if (s !== r) {
    if (s < r) symEdges.push({ source: s, sink: r, revTime: false });
    const ys = demes[s].yearCe, yr = demes[r].yearCe;
    edges.push({ source: s, sink: r, revTime: Boolean(enfC && ys !== undefined && yr !== undefined && ys > yr + marY) });
  }
  const symInit = Float64Array.from(symEdges, e => Math.max(-3, Math.min(2, Math.log(Math.max(0.1, meanD2 / Math.max(distSq[e.source * d + e.sink], meanD2 * 0.05)))))),
    symFit = lbfgs(symInit, x => evalObj(x, symEdges, d, gamma, yObs, yNormSq, lamS, 0, true), Math.min(30, maxIter)),
    symEv = evalObj(symFit.theta, symEdges, d, gamma, yObs, yNormSq, lamS, 0, true),
    r2Sym = rSquared(yObs, symEv.tVec, symEv.alpha),
    symMap = new Map(symEdges.map((e, i) => [`${e.source}:${e.sink}`, symFit.theta[i]])),
    dirInit = Float64Array.from(edges, e => { const b = symMap.get(`${Math.min(e.source, e.sink)}:${Math.max(e.source, e.sink)}`) ?? 0; return e.revTime ? Math.min(b, -2.5) : b; }),
    dirFit = lbfgs(dirInit, x => evalObj(x, edges, d, gamma, yObs, yNormSq, lamS, lamC, false), maxIter),
    dirEv = evalObj(dirFit.theta, edges, d, gamma, yObs, yNormSq, lamS, lamC, false),
    r2Dir = rSquared(yObs, dirEv.tVec, dirEv.alpha),
    fwdM = Array.from({ length: d }, () => new Array<number>(d).fill(0));
  for (let p = 0; p < edges.length; p++) fwdM[edges[p].source][edges[p].sink] = Math.exp(clampLog(dirFit.theta[p]));
  const asymM = Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => i === j || fwdM[i][j] + fwdM[j][i] <= EPS_ASYM ? 0 : (fwdM[i][j] - fwdM[j][i]) / (fwdM[i][j] + fwdM[j][i]))),
    ident = identAudit(dirFit.theta, edges, d, dirEv.tVec, dirEv.alpha, dirEv.fac, hasVar, hasChrono),
    rSamp: number[][] = edges.map(() => []), aSamp: number[][] = edges.map(() => []);
  if (nBoot > 0) {
    let seed = options.seed ?? 0x811c9dc5;
    if (options.seed === undefined) for (let i = 0; i < nU; i++) seed = Math.imul(seed ^ (Math.round(yObs[i] * 1e6) & 0xffff), 0x01000193) >>> 0;
    const rng = rng32(seed), res = Float64Array.from(yObs, (v, i) => v - dirEv.alpha * dirEv.tVec[i]),
      jit = Math.max(Math.sqrt(res.reduce((a, v) => a + v * v, 0) / nU), Math.sqrt(yNormSq / nU) * 0.03),
      yB = new Float64Array(nU);
    for (let b = 0; b < nBoot; b++) {
      let yBM = 0;
      for (let i = 0; i < nU; i++) {
        const z = Math.sqrt(-2 * Math.log(Math.max(1e-9, rng()))) * Math.cos(2 * Math.PI * rng());
        yBM += (yB[i] = Math.max(yObs[i] * 0.1, dirEv.alpha * dirEv.tVec[i] + (rng() < 0.5 ? -1 : 1) * res[i] + 0.5 * jit * z));
      }
      yBM /= nU;
      const yBN = yB.reduce((a, v) => a + (v - yBM) ** 2, 0),
        bf = lbfgs(dirFit.theta, x => evalObj(x, edges, d, gamma, yB, yBN > 1e-18 ? yBN : yNormSq, lamS, lamC, false), d > 9 ? 3 : 5),
        bM = new Float64Array(d * d);
      for (let p = 0; p < edges.length; p++) bM[edges[p].source * d + edges[p].sink] = Math.exp(clampLog(bf.theta[p]));
      for (let p = 0; p < edges.length; p++) {
        const f = bM[edges[p].source * d + edges[p].sink], rv = bM[edges[p].sink * d + edges[p].source];
        rSamp[p].push(f); aSamp[p].push(f + rv > EPS_ASYM ? (f - rv) / (f + rv) : 0);
      }
    }
  }
  const directedEdges: FrameDirectedEdge[] = edges.map((e, p) => {
    const f = fwdM[e.source][e.sink], rv = fwdM[e.sink][e.source], asym = asymM[e.source][e.sink],
      rs = rSamp[p].sort((a, b) => a - b), as = aSamp[p].sort((a, b) => a - b);
    return { sourceIndex: e.source, sinkIndex: e.sink, sourceId: demeIds[e.source], sinkId: demeIds[e.sink], sourceLabel: demeLabels[e.source], sinkLabel: demeLabels[e.sink], forwardRate: f, reverseRate: rv, asymmetryIndex: asym, log2Ratio: Math.log2((f + 1e-6) / (rv + 1e-6)), forwardRateCi95: (rs.length ? [quant(rs, 0.025), quant(rs, 0.975)] : [f, f]) as readonly [number, number], asymmetryCi95: (as.length ? [quant(as, 0.025), quant(as, 0.975)] : [asym, asym]) as readonly [number, number], chronologicallyConsistent: !e.revTime };
  }).sort((a, b) => b.forwardRate - a.forwardRate || b.asymmetryIndex - a.asymmetryIndex),
    demeFlux: FrameDemeFluxSummary[] = Array.from({ length: d }, (_, i) => {
      let outF = 0, inF = 0;
      for (let j = 0; j < d; j++) if (i !== j) { outF += fwdM[i][j]; inF += fwdM[j][i]; }
      const net = outF + inF > EPS_ASYM ? (outF - inF) / (outF + inF) : 0;
      return { id: demeIds[i], label: demeLabels[i], outFlow: outF, inFlow: inF, netSourceSinkIndex: net, role: net >= 0.2 ? 'source' : net <= -0.2 ? 'sink' : outF + inF > 2 * (d - 1) ? 'corridor' : 'balanced', yearCe: demes[i].yearCe ?? null, withinVariance: withinVar[i] };
    });

  return {
    demeCount: d, demeIds, demeLabels, forwardMigrationMatrix: fwdM, asymmetryMatrix: asymM,
    predictedCoalescenceMatrix: Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => dirEv.alpha * dirEv.tVec[pairIdx(i, j, d)])),
    observedCoalescenceMatrix: Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => yObs[pairIdx(i, j, d)])),
    scaleAlpha: dirEv.alpha, rSquaredDirected: r2Dir, rSquaredSymmetric: r2Sym, asymmetryR2Gain: r2Dir - r2Sym,
    identifiabilityStatus: ident.status, identifiabilityConditionNumber: ident.conditionNumber, identifiabilityEffectiveRank: ident.effectiveRank,
    hasEmpiricalWithinVariance: hasVar, hasChronologyOrdering: hasChrono, directedEdges, demeFlux, bootstrapReplicates: nBoot,
    iterations: dirFit.iterations, elapsedMs: Number((nowMs() - t0).toFixed(2)), equilibriumCaveat: FRAME_EQUILIBRIUM_CAVEAT,
    citations: [FRAME_MIGRATION_CITATIONS.shen2026frame, FRAME_MIGRATION_CITATIONS.marcus2021feems],
  };
}

export function buildFrameDemesFromCohorts(
  cohorts: readonly (PrehistoricCohort | AncientCohort | ModernPopulation)[],
  o: { readonly groupBy?: 'horizon' | 'parentGroup' | 'subgroup' | 'country'; readonly maxDemes?: number; readonly minCohortsPerDeme?: number } = {},
): readonly FrameDemeInput[] {
  const gb = o.groupBy ?? 'parentGroup';
  const rMaxD = o.maxDemes ?? 8; const rMinC = o.minCohortsPerDeme ?? 1;
  if (!Number.isFinite(rMaxD) || rMaxD < 1 || !Number.isFinite(rMinC) || rMinC < 1) throw new RangeError('Bad buildFrameDemes options');
  const maxD = Math.max(MIN_FRAME_DEMES, Math.min(MAX_FRAME_DEMES, Math.round(rMaxD)));
  const minC = Math.max(1, Math.round(rMinC));
  const buckets = new Map<string, { label: string; rows: (PrehistoricCohort | AncientCohort | ModernPopulation)[]; totalN: number }>();
  for (const c of cohorts) {
    const geo = 'country' in c ? c.country : c.region;
    const key = gb === 'horizon' && 'horizonId' in c ? c.horizonId : gb === 'country' ? geo
      : gb === 'subgroup' ? (('subgroup' in c && c.subgroup) || ('horizonLabel' in c ? c.horizonLabel : geo))
        : (('parentGroup' in c && c.parentGroup) || ('horizonLabel' in c ? c.horizonLabel : geo));
    if (!key || FORBIDDEN.has(key)) continue;
    const nVal = Math.max(1, c.n ?? 1);
    const b = buckets.get(key);
    if (b) { b.rows.push(c); b.totalN += nVal; } else buckets.set(key, { label: gb === 'horizon' && 'horizonLabel' in c ? c.horizonLabel : key, rows: [c], totalN: nVal });
  }
  return [...buckets.entries()].filter(([, b]) => b.rows.length >= minC).sort((a, b) => b[1].totalN - a[1].totalN || a[0].localeCompare(b[0])).slice(0, maxD).map(([key, b]) => {
    const dim = b.rows[0].coords.length; const cVec = new Array<number>(dim).fill(0); let wS = 0; let yS = 0;
    for (const r of b.rows) {
      const w = Math.max(1, r.n ?? 1); wS += w;
      for (let k = 0; k < dim; k++) cVec[k] += w * r.coords[k];
      yS += w * ('yearMean' in r && Number.isFinite(r.yearMean) ? r.yearMean : 'epoch' in r ? (r.epoch === 'copper_bronze' ? -2200 : r.epoch === 'iron_age' ? -400 : r.epoch === 'migration' ? 500 : 1100) : 1950);
    }
    for (let k = 0; k < dim; k++) cVec[k] /= wS;
    let disp = 0;
    if (b.rows.length >= 2) {
      for (const r of b.rows) { let d2 = 0; for (let k = 0; k < dim; k++) d2 += (r.coords[k] - cVec[k]) ** 2; disp += Math.max(1, r.n ?? 1) * d2; }
      disp = (disp / wS) * (b.rows.length / (b.rows.length - 1));
    }
    return { id: key, label: b.label, coords: cVec, ...(disp > 1e-9 ? { withinVariance: disp } : {}), yearCe: Math.round(yS / wS), n: b.totalN };
  });
}
