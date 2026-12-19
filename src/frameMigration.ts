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
  readonly underdeterminedNullspaceDim: number;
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

function nowMs(): number { const p = (globalThis as { readonly performance?: { readonly now?: () => number } }).performance; return typeof p?.now === 'function' ? p.now() : Date.now(); }
function rng32(seed: number): () => number { let s = seed >>> 0; return () => { s = (s + 0x9e3779b9) >>> 0; let z = Math.imul(s ^ (s >>> 16), 0x85ebca6b) >>> 0; z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0; return ((z ^ (z >>> 16)) >>> 0) / 4294967296; }; }
function pairIdx(i: number, j: number, d: number): number { const a = i <= j ? i : j, b = i <= j ? j : i; return (a * (2 * d - a + 1)) / 2 + (b - a); }
function luFactor(mat: Float64Array, n: number): LuFactors {
  const lu = new Float64Array(mat), piv = Int32Array.from({ length: n }, (_, i) => i);
  for (let k = 0; k < n; k++) {
    let mV = Math.abs(lu[k * n + k]), mR = k;
    for (let i = k + 1; i < n; i++) { const v = Math.abs(lu[i * n + k]); if (!Number.isFinite(v)) return { lu, piv, n, singular: true }; if (v > mV) { mV = v; mR = i; } }
    if (!Number.isFinite(mV) || mV < 1e-13) return { lu, piv, n, singular: true };
    if (mR !== k) { [piv[k], piv[mR]] = [piv[mR], piv[k]]; for (let j = 0; j < n; j++) { const t = lu[k * n + j]; lu[k * n + j] = lu[mR * n + j]; lu[mR * n + j] = t; } }
    const pv = lu[k * n + k], ko = k * n;
    for (let i = k + 1; i < n; i++) { const io = i * n, v = lu[io + k]; if (v === 0) continue; const m = (lu[io + k] = v / pv); for (let j = k + 1; j < n; j++) if (lu[ko + j] !== 0) lu[io + j] -= m * lu[ko + j]; }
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
  const nU = (d * (d + 1)) / 2, mat = new Float64Array(nU * nU), outQ = Float64Array.from({ length: d }, (_, i) => { let s = 0; for (let k = 0; k < d; k++) if (k !== i) s += fwdM[k * d + i]; return s; });
  for (let i = 0; i < d; i++) {
    const rd = pairIdx(i, i, d); mat[rd * nU + rd] = gamma[i] + 2 * outQ[i];
    for (let k = 0; k < d; k++) if (k !== i) mat[rd * nU + pairIdx(i, k, d)] -= 2 * fwdM[k * d + i];
    for (let j = i + 1; j < d; j++) { const ro = pairIdx(i, j, d), off = ro * nU; mat[off + ro] = outQ[i] + outQ[j]; for (let k = 0; k < d; k++) { if (k !== i) mat[off + pairIdx(k, j, d)] -= fwdM[k * d + i]; if (k !== j) mat[off + pairIdx(i, k, d)] -= fwdM[k * d + j]; } }
  }
  return mat;
}
export function solveStructuredCoalescentTimes(forwardMigrationMatrix: readonly (readonly number[])[], coalescenceRates?: readonly number[]): number[][] {
  const d = forwardMigrationMatrix.length; if (d < MIN_FRAME_DEMES || d > MAX_FRAME_DEMES) throw new RangeError('Bad deme count');
  const mF = new Float64Array(d * d);
  for (let s = 0; s < d; s++) {
    if (forwardMigrationMatrix[s]?.length !== d) throw new RangeError('Bad row');
    for (let r = 0; r < d; r++) { const v = forwardMigrationMatrix[s][r]; if (!Number.isFinite(v) || v < 0 || v > 1e12) throw new RangeError('Bad rate'); mF[s * d + r] = s === r ? 0 : v; }
  }
  const gamma = Float64Array.from({ length: d }, (_, i) => { const g = coalescenceRates ? coalescenceRates[i] : 1; if (!Number.isFinite(g) || g <= 0 || g > 1e12) throw new RangeError('Bad gamma'); return g; }),
    nU = (d * (d + 1)) / 2, fac = luFactor(buildOperator(d, mF, gamma), nU), tVec = new Float64Array(nU);
  if (fac.singular) throw new RangeError('Singular coalescent operator');
  luSolve(fac, new Float64Array(nU).fill(1), tVec);
  for (let i = 0; i < nU; i++) if (!Number.isFinite(tVec[i]) || tVec[i] <= 0) throw new RangeError('Singular coalescent operator');
  return Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => tVec[pairIdx(i, j, d)]));
}

const clampLog = (v: number): number => Math.max(LOG_MIN, Math.min(LOG_MAX, v));

function evalObj(th: Float64Array, es: readonly EdgeMap[], d: number, gm: Float64Array, y: Float64Array, yN: number, lS: number, lC: number, sym: boolean) {
  const nP = th.length, gr = new Float64Array(nP), nU = (d * (d + 1)) / 2, fM = new Float64Array(d * d);
  for (let p = 0; p < nP; p++) { const r = Math.exp(clampLog(th[p])), e = es[p]; fM[e.source * d + e.sink] = r; if (sym) fM[e.sink * d + e.source] = r; }
  const fac = luFactor(buildOperator(d, fM, gm), nU), tV = new Float64Array(nU);
  if (fac.singular) return { loss: 1e6, grad: gr, tVec: tV, alpha: 1, fac };
  luSolve(fac, new Float64Array(nU).fill(1), tV);
  let ty = 0, tt = 0, r2 = 0, mT = 0, pn = 0;
  for (let i = 0; i < nU; i++) { ty += tV[i] * y[i]; tt += tV[i] * tV[i]; }
  const al = tt > 1e-18 ? Math.max(1e-12, ty / tt) : 1, dL = new Float64Array(nU), iY = 1 / Math.max(yN, 1e-18), u = new Float64Array(nU);
  for (let i = 0; i < nU; i++) { const r = al * tV[i] - y[i]; r2 += r * r; dL[i] = 2 * al * r * iY; }
  luSolveT(fac, dL, u);
  for (let p = 0; p < nP; p++) mT += th[p]; mT /= Math.max(1, nP);
  const wL = lS / Math.max(1, nP), cp = lC / Math.max(1, nP), rG = (si: number, sk: number) => {
    const rd = pairIdx(si, si, d); let a = u[rd] * 2 * (tV[rd] - tV[pairIdx(si, sk, d)]);
    for (let j = 0; j < d; j++) if (j !== si) a += u[pairIdx(si, j, d)] * (tV[pairIdx(si, j, d)] - tV[pairIdx(sk, j, d)]);
    return -a;
  };
  for (let p = 0; p < nP; p++) {
    const e = es[p], r = fM[e.source * d + e.sink], df = th[p] - mT; pn += wL * df * df;
    let g = (sym ? rG(e.sink, e.source) + rG(e.source, e.sink) : rG(e.sink, e.source)) * r + 2 * wL * df;
    if (!sym && e.revTime && cp > 0) { pn += cp * r * r; g += 2 * cp * r * r; }
    gr[p] = g;
  }
  return { loss: r2 * iY + pn, grad: gr, tVec: tV, alpha: al, fac };
}
function lbfgs(init: Float64Array, fn: (x: Float64Array) => { loss: number; grad: Float64Array }, mI: number) {
  const n = init.length, sH: Float64Array[] = [], yH: Float64Array[] = [], rH: number[] = [], dot = (a: Float64Array, b: Float64Array) => { let s = 0; for (let i = 0; i < n; i++) s += a[i] * b[i]; return s; };
  let x = new Float64Array(init), cur = fn(x), it = 0;
  for (; it < mI; it++) {
    const g2 = dot(cur.grad, cur.grad); if (g2 < 1e-10 || cur.loss < 2e-4) break;
    const q = new Float64Array(cur.grad), kL = sH.length, al = new Float64Array(kL);
    for (let k = kL - 1; k >= 0; k--) { al[k] = rH[k] * dot(sH[k], q); for (let i = 0; i < n; i++) q[i] -= al[k] * yH[k][i]; }
    let sc = 1; if (kL) { const sy = dot(sH[kL - 1], yH[kL - 1]), yy = dot(yH[kL - 1], yH[kL - 1]); if (yy > 1e-16 && sy > 1e-16) sc = sy / yy; }
    const r = Float64Array.from(q, v => v * sc);
    for (let k = 0; k < kL; k++) { const df = al[k] - rH[k] * dot(yH[k], r); for (let i = 0; i < n; i++) r[i] += sH[k][i] * df; }
    let dD = -dot(r, cur.grad), dM = 0, nx = cur, ok = false;
    const dr = Float64Array.from(dD < -1e-14 ? r : cur.grad, v => -v), xt = new Float64Array(n);
    if (dD >= -1e-14) dD = -g2;
    for (let i = 0; i < n; i++) dM = Math.max(dM, Math.abs(dr[i]));
    let st = dM > 2 ? 2 / dM : (!kL && dM > 0 && dM < 0.25 ? 0.5 / dM : 1);
    for (let ls = 0; ls < 16; ls++) {
      for (let i = 0; i < n; i++) xt[i] = clampLog(x[i] + st * dr[i]);
      const cd = fn(xt); if (cd.loss <= cur.loss + 1e-4 * st * dD || (ls >= 8 && cd.loss < cur.loss)) { nx = cd; ok = true; break; }
      st *= 0.5;
    }
    if (!ok) break;
    const sk = Float64Array.from(xt, (v, i) => v - x[i]), yk = Float64Array.from(nx.grad, (v, i) => v - cur.grad[i]), sy = dot(sk, yk);
    x = new Float64Array(xt); cur = nx;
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
  let sc = 0; for (let i = 0; i < dim; i++) { const v = Math.abs(mat[i * dim + i]); if (v > sc) sc = v; }
  if (sc === 0) return new Array<number>(dim).fill(0);
  const a = Float64Array.from(mat, v => v / sc);
  for (let sw = 0; sw < 20; sw++) {
    let mx = 0;
    for (let p = 0; p < dim - 1; p++) for (let q = p + 1; q < dim; q++) {
      const po = p * dim, qo = q * dim, apq = a[po + q];
      if (Math.abs(apq) > mx) mx = Math.abs(apq);
      if (Math.abs(apq) < 1e-11) continue;
      const tau = (a[qo + q] - a[po + p]) / (2 * apq), t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau)), c = 1 / Math.hypot(1, t), s = t * c;
      a[po + p] -= t * apq; a[qo + q] += t * apq; a[po + q] = a[qo + p] = 0;
      for (let r = 0; r < dim; r++) if (r !== p && r !== q) { const ro = r * dim, rp = a[ro + p], rq = a[ro + q]; a[ro + p] = a[po + r] = c * rp - s * rq; a[ro + q] = a[qo + r] = s * rp + c * rq; }
    }
    if (mx < 1e-10) break;
  }
  return Array.from({ length: dim }, (_, i) => Math.max(0, a[i * dim + i]) * sc).sort((x, y) => y - x);
}
function identAudit(theta: Float64Array, edges: readonly EdgeMap[], d: number, tVec: Float64Array, alpha: number, fac: LuFactors, hasVar: boolean, hasChrono: boolean) {
  const nP = edges.length, nU = (d * (d + 1)) / 2, obs = nU - 1, nullDim = Math.max(0, nP - obs);
  if (fac.singular) return { status: 'weakly_identified' as FrameIdentifiabilityStatus, conditionNumber: 1e6, effectiveRank: 0, nullDim };
  const gram = new Float64Array(nU * nU), rhs = new Float64Array(nU), col = new Float64Array(nU);
  let tN = 0; for (let i = 0; i < nU; i++) tN += tVec[i] * tVec[i];
  const invT = tN > 1e-18 ? 1 / tN : 0;
  for (let p = 0; p < nP; p++) {
    const e = edges[p], r = Math.exp(clampLog(theta[p])), rd = pairIdx(e.sink, e.sink, d); rhs.fill(0);
    rhs[rd] = -r * 2 * (tVec[rd] - tVec[pairIdx(e.sink, e.source, d)]);
    for (let j = 0; j < d; j++) if (j !== e.sink) rhs[pairIdx(e.sink, j, d)] = -r * (tVec[pairIdx(e.sink, j, d)] - tVec[pairIdx(e.source, j, d)]);
    luSolve(fac, rhs, col);
    let pr = 0; for (let i = 0; i < nU; i++) pr += col[i] * tVec[i]; pr *= invT;
    for (let i = 0; i < nU; i++) col[i] = alpha * (col[i] - pr * tVec[i]);
    for (let i = 0; i < nU; i++) { const ci = col[i]; if (ci) for (let j = i; j < nU; j++) { const v = ci * col[j]; gram[i * nU + j] += v; if (i !== j) gram[j * nU + i] += v; } }
  }
  const ev = jacobiEvals(gram, nU), rMax = Math.max(1, Math.min(nP, obs)), e0 = ev[0] ?? 0;
  let sE = 0, sE2 = 0; if (e0 > 0) for (let i = 0; i < rMax; i++) { const u = ev[i] / e0; sE += u; sE2 += u * u; }
  const eff = sE2 > 0 ? (sE * sE) / sE2 : 0, cond = e0 > 0 ? Math.min(1e6, Math.sqrt(e0 / Math.max(ev[rMax - 1] ?? 0, e0 * 1e-12))) : 1e6;
  const status: FrameIdentifiabilityStatus = d === 2 && !hasVar && !hasChrono ? 'weakly_identified'
    : nullDim === 0 && cond < 80 && eff >= 1.5 && (hasVar || hasChrono) ? 'well_identified'
      : (nullDim > 0 && eff >= 2.5 && (hasVar || hasChrono)) || (cond < 400 && eff >= 1.5) ? 'partially_identified' : 'weakly_identified';
  return { status, conditionNumber: Number(cond.toFixed(4)), effectiveRank: Number(eff.toFixed(4)), nullDim };
}

function quant(sorted: readonly number[], q: number): number {
  if (!sorted.length) return 0;
  const pos = q * (sorted.length - 1);
  const lo = Math.floor(pos);
  return sorted[lo] * (1 - (pos - lo)) + sorted[Math.min(sorted.length - 1, lo + 1)] * (pos - lo);
}

export function estimateFrameMigration(demes: readonly FrameDemeInput[], o: FrameMigrationOptions = {}): FrameMigrationResult {
  const t0 = nowMs();
  if (!Array.isArray(demes) || demes.length < MIN_FRAME_DEMES || demes.length > MAX_FRAME_DEMES) throw new RangeError(`Need ${MIN_FRAME_DEMES}..${MAX_FRAME_DEMES} demes`);
  const d = demes.length, sn = new Set<string>(), gm = new Float64Array(d);
  let dN = 0, mnY = Infinity, mxY = -Infinity, hV = false, gM = 0;
  const ids = demes.map((dm, i) => {
    const id = String(dm?.id ?? '').trim(), cr = dm.coalescenceRate ?? 1;
    if (!id || FORBIDDEN.has(id) || sn.has(id)) throw new RangeError('Bad deme id');
    if (!Number.isFinite(cr) || cr <= 0) throw new RangeError('Bad coalescenceRate');
    sn.add(id); gm[i] = cr; gM += cr;
    if (dm.yearCe !== undefined) { if (typeof dm.yearCe !== 'number' || !Number.isFinite(dm.yearCe)) throw new RangeError('Bad yearCe'); dN++; mnY = Math.min(mnY, dm.yearCe); mxY = Math.max(mxY, dm.yearCe); }
    if (dm.withinVariance !== undefined) { if (typeof dm.withinVariance !== 'number' || !Number.isFinite(dm.withinVariance) || dm.withinVariance <= 0 || dm.withinVariance > 1e12) throw new RangeError('Bad withinVariance'); hV = true; }
    return id;
  });
  gM /= d; if (!Number.isFinite(gM) || gM <= 0) throw new RangeError('Bad coalescenceRate');
  for (let i = 0; i < d; i++) gm[i] /= gM;
  const lbls = demes.map((dm, i) => dm.label?.trim() || ids[i]), d2 = new Float64Array(d * d);
  if (o.distanceMatrix) {
    const dm = o.distanceMatrix;
    if (!Array.isArray(dm) || dm.length !== d || dm.some(r => !Array.isArray(r) || r.length !== d || r.some(v => typeof v !== 'number' || !Number.isFinite(v) || v < 0 || v > 1e6))) throw new RangeError('Bad distanceMatrix');
    for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) if (i !== j) d2[i * d + j] = (0.5 * (dm[i][j] + dm[j][i])) ** 2;
  } else {
    const kN = demes[0].coords?.length ?? 0;
    if (kN < 2 || demes.some(dm => !dm.coords || dm.coords.length !== kN || dm.coords.some((v: number) => typeof v !== 'number' || !Number.isFinite(v) || Math.abs(v) > 1e6))) throw new RangeError('Bad coords');
    for (let i = 0; i < d; i++) for (let j = i + 1; j < d; j++) { let s = 0; for (let k = 0; k < kN; k++) s += (demes[i].coords![k] - demes[j].coords![k]) ** 2; d2[i * d + j] = d2[j * d + i] = s; }
  }
  let mD2 = 0; for (let i = 0; i < d; i++) for (let j = i + 1; j < d; j++) mD2 += d2[i * d + j];
  mD2 /= Math.max(1, (d * (d - 1)) / 2); if (mD2 <= 1e-18) throw new RangeError('Zero distances');
  const wv = Float64Array.from(demes, dm => dm.withinVariance ?? mD2 * 0.5), nU = (d * (d + 1)) / 2, y = new Float64Array(nU);
  let yM = 0; for (let i = 0; i < d; i++) for (let j = i; j < d; j++) yM += (y[pairIdx(i, j, d)] = i === j ? wv[i] : 0.5 * (wv[i] + wv[j] + d2[i * d + j]));
  yM /= nU; let yN = y.reduce((a, v) => a + (v - yM) ** 2, 0); if (yN <= 1e-18) yN = y.reduce((a, v) => a + v * v, 0);
  const lS = o.smoothnessPenalty ?? 1e-4, mY = o.chronologyMarginYears ?? 150, hC = dN >= 2 && mxY - mnY > mY,
    eC = o.enforceChronology ?? hC, lC = eC ? (o.chronologyPenalty ?? 0.25) : 0, rB = o.bootstrapReplicates ?? (d > 9 ? 8 : 12), rI = o.maxIterations ?? 45;
  if ([lS, lC, mY, rB].some(x => !Number.isFinite(x) || x < 0) || !Number.isFinite(rI) || rI < 1) throw new RangeError('Bad FRAME opts');
  const nB = Math.min(200, Math.round(rB)), mxI = Math.max(10, Math.min(200, Math.round(rI))), es: EdgeMap[] = [], ses: EdgeMap[] = [];
  for (let s = 0; s < d; s++) for (let r = 0; r < d; r++) if (s !== r) {
    if (s < r) ses.push({ source: s, sink: r, revTime: false });
    const ys = demes[s].yearCe, yr = demes[r].yearCe; es.push({ source: s, sink: r, revTime: Boolean(eC && ys !== undefined && yr !== undefined && ys > yr + mY) });
  }
  const sF = lbfgs(Float64Array.from(ses, e => Math.max(-3, Math.min(2, Math.log(Math.max(0.1, mD2 / Math.max(d2[e.source * d + e.sink], mD2 * 0.05)))))), x => evalObj(x, ses, d, gm, y, yN, lS, 0, true), Math.min(30, mxI)),
    sE = evalObj(sF.theta, ses, d, gm, y, yN, lS, 0, true), r2S = rSquared(y, sE.tVec, sE.alpha),
    sMp = new Map(ses.map((e, i) => [`${e.source}:${e.sink}`, sF.theta[i]])),
    dF = lbfgs(Float64Array.from(es, e => { const b = sMp.get(`${Math.min(e.source, e.sink)}:${Math.max(e.source, e.sink)}`) ?? 0; return e.revTime ? Math.min(b, -2.5) : b; }), x => evalObj(x, es, d, gm, y, yN, lS, lC, false), mxI),
    dE = evalObj(dF.theta, es, d, gm, y, yN, lS, lC, false), r2D = rSquared(y, dE.tVec, dE.alpha),
    fM = Array.from({ length: d }, () => new Array<number>(d).fill(0));
  if (dE.fac.singular) throw new RangeError('Singular coalescent operator');
  for (let p = 0; p < es.length; p++) fM[es[p].source][es[p].sink] = Math.exp(clampLog(dF.theta[p]));
  const aM = Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => i === j || fM[i][j] + fM[j][i] <= EPS_ASYM ? 0 : (fM[i][j] - fM[j][i]) / (fM[i][j] + fM[j][i]))),
    idA = identAudit(dF.theta, es, d, dE.tVec, dE.alpha, dE.fac, hV, hC), rS: number[][] = es.map(() => []), aS: number[][] = es.map(() => []);
  if (nB > 0) {
    let sd = o.seed ?? 0x811c9dc5;
    if (o.seed === undefined) { const inv = yM > 0 ? 1 / yM : 1; for (let i = 0; i < nU; i++) { const q = Math.round(y[i] * inv * 1e6) >>> 0; sd = Math.imul(Math.imul(sd ^ (q & 0xffff), 0x01000193) ^ ((q >>> 16) & 0xffff), 0x01000193) >>> 0; } }
    const rng = rng32(sd), rs = Float64Array.from(y, (v, i) => v - dE.alpha * dE.tVec[i]), jit = Math.max(Math.sqrt(rs.reduce((a, v) => a + v * v, 0) / nU), Math.sqrt(yN / nU) * 0.03), yB = new Float64Array(nU);
    for (let b = 0; b < nB; b++) {
      let ym = 0; for (let i = 0; i < nU; i++) ym += (yB[i] = Math.max(y[i] * 0.1, dE.alpha * dE.tVec[i] + (rng() < 0.5 ? -1 : 1) * rs[i] + 0.5 * jit * Math.sqrt(-2 * Math.log(Math.max(1e-9, rng()))) * Math.cos(2 * Math.PI * rng())));
      ym /= nU; const yn = yB.reduce((a, v) => a + (v - ym) ** 2, 0), bf = lbfgs(dF.theta, x => evalObj(x, es, d, gm, yB, yn > 1e-18 ? yn : yN, lS, lC, false), d > 9 ? 3 : 5), bM = new Float64Array(d * d);
      for (let p = 0; p < es.length; p++) bM[es[p].source * d + es[p].sink] = Math.exp(clampLog(bf.theta[p]));
      for (let p = 0; p < es.length; p++) { const f = bM[es[p].source * d + es[p].sink], rv = bM[es[p].sink * d + es[p].source]; rS[p].push(f); aS[p].push(f + rv > EPS_ASYM ? (f - rv) / (f + rv) : 0); }
    }
  }
  const directedEdges: FrameDirectedEdge[] = es.map((e, p) => {
    const f = fM[e.source][e.sink], rv = fM[e.sink][e.source], asy = aM[e.source][e.sink], rs = rS[p].sort((a, b) => a - b), as = aS[p].sort((a, b) => a - b);
    return { sourceIndex: e.source, sinkIndex: e.sink, sourceId: ids[e.source], sinkId: ids[e.sink], sourceLabel: lbls[e.source], sinkLabel: lbls[e.sink], forwardRate: f, reverseRate: rv, asymmetryIndex: asy, log2Ratio: Math.log2((f + 1e-6) / (rv + 1e-6)), forwardRateCi95: (rs.length ? [quant(rs, 0.025), quant(rs, 0.975)] : [f, f]) as readonly [number, number], asymmetryCi95: (as.length ? [quant(as, 0.025), quant(as, 0.975)] : [asy, asy]) as readonly [number, number], chronologicallyConsistent: !e.revTime };
  }).sort((a, b) => b.forwardRate - a.forwardRate || b.asymmetryIndex - a.asymmetryIndex),
    demeFlux: FrameDemeFluxSummary[] = Array.from({ length: d }, (_, i) => {
      let oF = 0, iF = 0; for (let j = 0; j < d; j++) if (i !== j) { oF += fM[i][j]; iF += fM[j][i]; }
      const nt = oF + iF > EPS_ASYM ? (oF - iF) / (oF + iF) : 0;
      return { id: ids[i], label: lbls[i], outFlow: oF, inFlow: iF, netSourceSinkIndex: nt, role: nt >= 0.2 ? 'source' : nt <= -0.2 ? 'sink' : oF + iF > 2 * (d - 1) ? 'corridor' : 'balanced', yearCe: demes[i].yearCe ?? null, withinVariance: wv[i] };
    });
  return {
    demeCount: d, demeIds: ids, demeLabels: lbls, forwardMigrationMatrix: fM, asymmetryMatrix: aM,
    predictedCoalescenceMatrix: Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => dE.alpha * dE.tVec[pairIdx(i, j, d)])),
    observedCoalescenceMatrix: Array.from({ length: d }, (_, i) => Array.from({ length: d }, (_, j) => y[pairIdx(i, j, d)])),
    scaleAlpha: dE.alpha, rSquaredDirected: r2D, rSquaredSymmetric: r2S, asymmetryR2Gain: r2D - r2S,
    identifiabilityStatus: idA.status, identifiabilityConditionNumber: idA.conditionNumber, identifiabilityEffectiveRank: idA.effectiveRank, underdeterminedNullspaceDim: idA.nullDim,
    hasEmpiricalWithinVariance: hV, hasChronologyOrdering: hC, directedEdges, demeFlux, bootstrapReplicates: nB,
    iterations: dF.iterations, elapsedMs: Number((nowMs() - t0).toFixed(2)), equilibriumCaveat: FRAME_EQUILIBRIUM_CAVEAT,
    citations: [FRAME_MIGRATION_CITATIONS.shen2026frame, FRAME_MIGRATION_CITATIONS.marcus2021feems],
  };
}

export function buildFrameDemesFromCohorts(
  cohorts: readonly (PrehistoricCohort | AncientCohort | ModernPopulation)[],
  o: { readonly groupBy?: 'horizon' | 'parentGroup' | 'subgroup' | 'country'; readonly maxDemes?: number; readonly minCohortsPerDeme?: number } = {},
): readonly FrameDemeInput[] {
  const gb = o.groupBy ?? 'parentGroup', rM = o.maxDemes ?? 8, rC = o.minCohortsPerDeme ?? 1;
  if (!Number.isFinite(rM) || rM < 1 || !Number.isFinite(rC) || rC < 1) throw new RangeError('Bad buildFrameDemes options');
  const maxD = Math.max(MIN_FRAME_DEMES, Math.min(MAX_FRAME_DEMES, Math.round(rM))), minC = Math.max(1, Math.round(rC)),
    bks = new Map<string, { l: string; r: (PrehistoricCohort | AncientCohort | ModernPopulation)[]; t: number }>();
  for (const c of cohorts) {
    const geo = 'country' in c ? c.country : c.region;
    const k = gb === 'horizon' && 'horizonId' in c ? c.horizonId : gb === 'country' ? geo
      : gb === 'subgroup' ? (('subgroup' in c && c.subgroup) || ('horizonLabel' in c ? c.horizonLabel : geo))
        : (('parentGroup' in c && c.parentGroup) || ('horizonLabel' in c ? c.horizonLabel : geo));
    if (!k || FORBIDDEN.has(k)) continue;
    const nV = Math.max(1, c.n ?? 1), b = bks.get(k);
    if (b) { b.r.push(c); b.t += nV; } else bks.set(k, { l: gb === 'horizon' && 'horizonLabel' in c ? c.horizonLabel : k, r: [c], t: nV });
  }
  return [...bks.entries()].filter(([, b]) => b.r.length >= minC).sort((a, b) => b[1].t - a[1].t || a[0].localeCompare(b[0])).slice(0, maxD).map(([k, b]) => {
    const d = b.r[0].coords.length, cV = new Array<number>(d).fill(0); let wS = 0, yS = 0, dp = 0;
    for (const r of b.r) {
      const w = Math.max(1, r.n ?? 1); wS += w;
      for (let i = 0; i < d; i++) cV[i] += w * r.coords[i];
      yS += w * ('yearMean' in r && Number.isFinite(r.yearMean) ? r.yearMean : 'epoch' in r ? (r.epoch === 'copper_bronze' ? -2200 : r.epoch === 'iron_age' ? -400 : r.epoch === 'migration' ? 500 : 1100) : 1950);
    }
    for (let i = 0; i < d; i++) cV[i] /= wS;
    if (b.r.length >= 2) { for (const r of b.r) { let d2 = 0; for (let i = 0; i < d; i++) d2 += (r.coords[i] - cV[i]) ** 2; dp += Math.max(1, r.n ?? 1) * d2; } dp = (dp / wS) * (b.r.length / (b.r.length - 1)); }
    return { id: k, label: b.l, coords: cV, ...(dp > 1e-9 ? { withinVariance: dp } : {}), yearCe: Math.round(yS / wS), n: b.t };
  });
}
