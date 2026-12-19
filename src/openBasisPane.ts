import type { CitationRecord } from './types.js';

const cit = (id: string, authors: string, year: number, title: string, journal: string, doi: string): CitationRecord => ({ id, authors, year, title, journal, doi, url: `https://doi.org/${doi}` });

export const OPEN_BASIS_PANE_CITATIONS: Readonly<Record<string, CitationRecord>> = (() => {
  const r = Object.create(null) as Record<string, CitationRecord>;
  r.degennaro2025pane = cit('degennaro2025pane', 'de Gennaro, L., Molinaro, L., Raveane, A., ..., & Montinaro, F.', 2025, 'PANE: fast and reliable ancestral reconstruction on ancient genotype data with non-negative least square and principal component analysis', 'Genome Biology', '10.1186/s13059-025-03491-z');
  r.patterson2006eigensoft = cit('patterson2006eigensoft', 'Patterson, N., Price, A. L., & Reich, D.', 2006, 'Population Structure and Eigenanalysis', 'PLoS Genetics', '10.1371/journal.pgen.0020190');
  r.price2006smartpca = cit('price2006smartpca', 'Price, A. L., Patterson, N. J., Plenge, R. M., ..., & Reich, D.', 2006, 'Principal components analysis corrects for stratification in genome-wide association studies', 'Nature Genetics', '10.1038/ng1847');
  return Object.freeze(r);
})();

export const OPEN_BASIS_PANE_CONSTANTS = Object.freeze({
  officialG25SameSkeletonFloor: 0.01192,
  officialG25NominalSnps: 140_000,
  wave6aNonIdentifiabilityMedD: 0.02514,
  wave6aDisjointSnpRefM: 71_400,
  wave6aDisjointSnpSigmaRef: 0.01417,
  wave6aHighPcRmsSdPerPc: 0.0058,
  openAadrLsqprojectAlpha50k: 0.9955,
  openAadrOrthonormalityMaxErr: 6.1e-7,
  paneReliableSplitTimeKya: 24,
  paneModerateSplitTimeKya: 6,
  paneTenPcReliableErrorCap: 0.014,
  defaultEffectivePopulationSize: 5_000,
  defaultGenerationYears: 28,
  defaultScaledDriftFactor: 0.3,
  maxOpenPcaSamples: 50_000,
  maxOpenPaneSources: 1_000,
  maxOpenPcaDimensions: 64,
  openPane16dScaleMode: 'unit_sum_rms_normalized' as const,
  openPane16dDimensions: 16,
  openPane16dVectorScale: 10_000,
  openPane16dMaxAbsCoord: 3.2767,
  citationIds: ['degennaro2025pane', 'patterson2006eigensoft', 'price2006smartpca'] as readonly string[],
});

export interface OpenPaneBasisMetadata {
  readonly paneScaleMode: 'unit_sum_rms_normalized';
  readonly paneBasisSha256: string;
  readonly paneReferencePanelId: string;
  readonly paneSampleCount: number;
}

const C = OPEN_BASIS_PANE_CONSTANTS;
const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);
const NON_FINITE_RE = /^[+-]?(?:nan|inf(?:inity)?)$/i;
const MAX_COORD = 1e6;
const LAM_FLOOR = 1e-12;

export interface OpenPcaSample {
  readonly id: string;
  readonly group: string;
  readonly coords: readonly number[];
}
export interface SmartpcaEvalResult {
  readonly eigenvalues: readonly number[];
  readonly totalVariance: number;
  readonly variancePct: readonly number[];
  readonly cumulativeVariancePct: readonly number[];
  readonly effectiveRank: number;
}
export type OpenPcaScaleMode = 'none' | 'unit_sum' | 'sqrt_eval' | 'unit_sum_rms_normalized';
export interface SmartpcaBundle {
  readonly format: 'smartpca_evec' | 'open_pca_csv';
  readonly dimensions: number;
  readonly scaled: boolean;
  readonly scaleMode: OpenPcaScaleMode;
  readonly eigenvalues: readonly number[] | null;
  readonly variancePct: readonly number[] | null;
  readonly samples: readonly OpenPcaSample[];
  readonly groups: readonly string[];
  readonly truncated: boolean;
}
export interface ParseSmartpcaOptions {
  readonly evalText?: string;
  readonly eigenvalues?: readonly number[];
  readonly scaleMode?: OpenPcaScaleMode;
  readonly referenceSampleCount?: number;
  readonly maxDimensions?: number;
}
export interface OpenPcaSourceInput {
  readonly id?: string;
  readonly label?: string;
  readonly group: string;
  readonly coords: readonly number[];
}
export interface SimplexQpSolution {
  readonly dim: number;
  readonly weights: readonly number[];
  readonly groupShares: readonly { readonly group: string; readonly share: number }[];
  readonly distance: number;
  readonly rmsPerPc: number;
  readonly fittedCoords: readonly number[];
  readonly iterations: number;
}
export type RankStabilityClass = 'rock_solid' | 'moderate_drift' | 'high_pc_overfit';
export interface RankTruncationPoint {
  readonly k: number;
  readonly distance: number;
  readonly rmsPerPc: number;
  readonly conditionNumber: number;
  readonly effectiveRank: number;
  readonly topGroup: string;
  readonly topGroupShare: number;
  readonly activeGroupCount: number;
  readonly stepMaxShift: number;
  readonly shares: readonly { readonly group: string; readonly share: number }[];
}
export interface RankTruncationSweepOptions {
  readonly minRank?: number;
  readonly maxRank?: number;
  readonly adcPenalty?: number;
  readonly baselineRank?: number;
}
export interface RankTruncationSweepResult {
  readonly minRank: number;
  readonly maxRank: number;
  readonly baselineRank: number;
  readonly sourceCount: number;
  readonly groupCount: number;
  readonly points: readonly RankTruncationPoint[];
  readonly topGroupInvariantFromK8: boolean;
  readonly maxStepShift: number;
  readonly highPcMaxShift: number;
  readonly maxConditionNumber: number;
  readonly stabilityClass: RankStabilityClass;
  readonly summary: string;
}
export type PaneReliabilityRegime = 'high_reliability' | 'moderate_reliability' | 'recent_split_caution';
export interface SnpErrorFloorComparison {
  readonly snpCount: number;
  readonly dimensions: number;
  readonly basisKind: 'official_g25' | 'open_smartpca';
  readonly analyticalSeFloor: number;
  readonly perPcNoiseFloor: number;
  readonly officialG25Floor: number;
  readonly relativeToOfficialG25: number;
  readonly signalToNoiseRatio: number | null;
  readonly openSmartpcaAdvantageNote: string;
  readonly reducedChipAdvisory: string | null;
}
export interface PaneSplitTimeBound {
  readonly rawDistance: number;
  readonly snpNoiseFloor: number;
  readonly debiasedDistance: number;
  readonly effectiveFst: number;
  readonly splitTimeGenerations: number;
  readonly splitTimeKya: number;
  readonly splitTimeLowKya: number;
  readonly splitTimeHighKya: number;
  readonly expectedTenPcNnlsError: number;
  readonly regime: PaneReliabilityRegime;
  readonly rationale: string;
}
export interface OpenBasisPaneAnalysisOptions {
  readonly target: readonly number[];
  readonly targetLabel?: string;
  readonly sources: readonly OpenPcaSourceInput[];
  readonly snpCount?: number;
  readonly basisKind?: 'official_g25' | 'open_smartpca';
  readonly minRank?: number;
  readonly maxRank?: number;
  readonly adcPenalty?: number;
  readonly ne?: number;
  readonly generationYears?: number;
  readonly driftScale?: number;
}
export interface OpenBasisPaneAnalysisResult {
  readonly targetLabel: string;
  readonly basisKind: 'official_g25' | 'open_smartpca';
  readonly dimensions: number;
  readonly sweep: RankTruncationSweepResult;
  readonly snpFloor: SnpErrorFloorComparison;
  readonly closestSourceSplitBound: PaneSplitTimeBound;
  readonly minSourcePairSplitBound: PaneSplitTimeBound | null;
  readonly sourcePairBounds: readonly { readonly groupA: string; readonly groupB: string; readonly bound: PaneSplitTimeBound }[];
  readonly overallReliability: PaneReliabilityRegime;
  readonly citations: readonly CitationRecord[];
}

function safeId(v: string, l: string): string { const s = v.trim(); if (!s || FORBIDDEN.has(s)) throw new RangeError(`Bad ${l}`); return s; }
function checkVec(v: readonly number[], d: number, l: string): void { if (!Array.isArray(v) || v.length < d || d < 2 || v.slice(0, d).some(x => typeof x !== 'number' || !Number.isFinite(x) || Math.abs(x) > MAX_COORD)) throw new RangeError(`Bad ${l}`); }
function numTok(t: string): number { if (!t) return Number.NaN; const n = Number(t); return Number.isFinite(n) ? n : Number.NaN; }
function stripBomLines(t: string, l: string): string[] { if (typeof t !== 'string' || !t.trim()) throw new RangeError(`Empty ${l}`); return (t.charCodeAt(0) === 0xfeff ? t.slice(1) : t).split(/\r?\n/); }
function checkMaxDims(v?: number): number { const m = v ?? C.maxOpenPcaDimensions; if (!Number.isInteger(m) || m < 2 || m > C.maxOpenPcaDimensions) throw new RangeError('Bad dims'); return m; }
function parseCoords(t: readonly string[], st: number, d: number): number[] { return Array.from({ length: d }, (_, k) => { const v = numTok(t[st + k]); if (!Number.isFinite(v) || Math.abs(v) > MAX_COORD) throw new RangeError('Bad coord'); return v; }); }
function evalStats(evs: readonly number[]) {
  let mx = 0, s1 = 0, s2 = 0, rawTot = 0;
  for (const e of evs) if (e > mx) mx = e;
  if (mx <= 0) return { mx: 0, s1: 0, s2: 0, rawTot: 0 };
  for (const e of evs) { const u = e / mx; s1 += u; s2 += u * u; rawTot += e; }
  return { mx, s1, s2, rawTot };
}
function parseEvalTok(t: string): number { const v = numTok(t); if (!Number.isFinite(v) || v < -1e-9) throw new RangeError('Bad eval'); return v < 0 ? 0 : v; }

export function parseSmartpcaEval(evalText: string): SmartpcaEvalResult {
  const evs: number[] = [];
  for (const raw of stripBomLines(evalText, '.eval')) {
    if (evs.length >= 4096) break;
    const l = raw.trim(); if (!l || l[0] === '#') continue;
    evs.push(parseEvalTok(l.split(/\s+/)[0]));
  }
  const { mx, s1, s2, rawTot } = evalStats(evs);
  if (!evs.length || mx <= 0 || !Number.isFinite(rawTot)) throw new RangeError('Bad eval');
  let cum = 0; const variancePct = evs.map(e => Number((((e / mx) / s1) * 100).toFixed(4)));
  return { eigenvalues: evs, totalVariance: rawTot, variancePct, cumulativeVariancePct: variancePct.map(p => Number(Math.min(100, (cum += p)).toFixed(4))), effectiveRank: Number(((s1 * s1) / s2).toFixed(4)) };
}

const SC_MODES = new Set<OpenPcaScaleMode>(['none', 'unit_sum', 'sqrt_eval', 'unit_sum_rms_normalized']);
export function parseSmartpcaEvec(evecText: string, o: ParseSmartpcaOptions = {}): SmartpcaBundle {
  const sm = o.scaleMode ?? 'none';
  if (!SC_MODES.has(sm)) throw new RangeError('Bad scaleMode');
  const mD = checkMaxDims(o.maxDimensions), lns = stripBomLines(evecText, '.evec'), rs: { id: string; group: string; nums: number[] }[] = [];
  let evs: readonly number[] | null = null, vP: readonly number[] | null = null, hE: number[] | null = null, eD = -1, tr = false;
  if (o.eigenvalues?.length) evs = o.eigenvalues.map(v => { if (!Number.isFinite(v) || v < -1e-9) throw new RangeError('Bad eval'); return v < 0 ? 0 : v; });
  else if (o.evalText) { const e = parseSmartpcaEval(o.evalText); evs = e.eigenvalues; vP = e.variancePct; }
  for (const rw of lns) {
    const l = rw.trim(); if (!l) continue;
    if (l[0] === '#') { const em = l.match(/^#eigvals\s*:\s*(.+)$/i); if (em) hE = em[1].trim().split(/\s+/).map(parseEvalTok); continue; }
    if (rs.length >= C.maxOpenPcaSamples) { tr = true; break; }
    const p = l.split(/\s+/); if (p.length < 3) throw new RangeError('Bad .evec');
    const id = safeId(p[0], 'id'), lt = p[p.length - 1];
    if (NON_FINITE_RE.test(lt)) throw new RangeError('Bad coord');
    const hD = hE?.length ?? evs?.length ?? 0, hG = (hD >= 2 && p.length === hD + 2) || Number.isNaN(numTok(lt)), g = hG ? safeId(lt, 'group') : id, rD = (hG ? p.length - 1 : p.length) - 1;
    if (rD < 2 || (eD !== -1 && rD !== eD)) throw new RangeError('Dim mismatch');
    eD = rD; rs.push({ id, group: g, nums: parseCoords(p, 1, Math.min(rD, mD)) });
  }
  if (!rs.length || eD < 2) throw new RangeError('No .evec rows');
  if (!evs && hE?.length) evs = hE;
  const kD = Math.min(eD, mD), st = evs ? evalStats(evs) : null;
  if (evs && !vP && st && st.mx > 0) vP = evs.slice(0, kD).map(e => Number((((e / st.mx) / st.s1) * 100).toFixed(4)));
  else if (vP && vP.length > kD) vP = vP.slice(0, kD);
  let ml: number[] | null = null;
  if (sm !== 'none') {
    if (!evs || evs.length < kD || !st || st.mx <= 0) throw new RangeError('Bad evals');
    const nRef = sm === 'unit_sum_rms_normalized' ? (o.referenceSampleCount ?? rs.length) : 1;
    if (!Number.isFinite(nRef) || nRef <= 0) throw new RangeError('Bad nRef');
    ml = Array.from({ length: kD }, (_, k) => Math.sqrt(sm === 'sqrt_eval' ? evs![k] : ((evs![k] / st.mx) / st.s1) * nRef));
  }
  const gs = new Set<string>(), sp: OpenPcaSample[] = rs.map(r => { gs.add(r.group); return { id: r.id, group: r.group, coords: ml ? r.nums.map((v, k) => v * ml![k]) : r.nums }; });
  return { format: 'smartpca_evec', dimensions: kD, scaled: sm !== 'none', scaleMode: sm, eigenvalues: evs ? evs.slice(0, kD) : null, variancePct: vP, samples: sp, groups: [...gs].sort(), truncated: tr };
}

export function parseOpenPcaCsv(csvText: string, o: { readonly maxDimensions?: number } = {}): SmartpcaBundle {
  const mD = checkMaxDims(o.maxDimensions), sp: OpenPcaSample[] = [], gs = new Set<string>(); let eD = -1, tr = false;
  for (const rw of stripBomLines(csvText, 'CSV')) {
    const l = rw.trim(); if (!l || l[0] === '#') continue;
    const p = l.split(l.includes(',') ? ',' : '\t').map(s => s.trim().replace(/^"|"$/g, ''));
    if (p.length < 3 || (!sp.length && Number.isNaN(numTok(p[1])))) continue;
    if (sp.length >= C.maxOpenPcaSamples) { tr = true; break; }
    const rD = p.length - 1; if (eD !== -1 && rD !== eD) throw new RangeError('CSV dim');
    eD = rD; const id = safeId(p[0], 'label'), c = id.indexOf(':'), g = c > 0 ? safeId(id.slice(0, c), 'group') : id;
    gs.add(g); sp.push({ id, group: g, coords: parseCoords(p, 1, Math.min(rD, mD)) });
  }
  if (!sp.length || eD < 2) throw new RangeError('No CSV rows');
  return { format: 'open_pca_csv', dimensions: Math.min(eD, mD), scaled: false, scaleMode: 'none', eigenvalues: null, variancePct: null, samples: sp, groups: [...gs].sort(), truncated: tr };
}

function jacobiEvalsDesc(mat: Float64Array, dim: number): number[] {
  if (dim <= 1) return dim === 1 ? [Math.max(0, mat[0])] : [];
  let sc = 0; for (let i = 0; i < dim; i++) { const d = Math.abs(mat[i * dim + i]); if (d > sc) sc = d; }
  if (sc === 0) return new Array<number>(dim).fill(0);
  const a = Float64Array.from(mat, v => v / sc);
  for (let sw = 0; sw < 40; sw++) {
    let mx = 0;
    for (let p = 0; p < dim - 1; p++) for (let q = p + 1; q < dim; q++) {
      const po = p * dim, qo = q * dim, apq = a[po + q];
      if (Math.abs(apq) > mx) mx = Math.abs(apq);
      if (Math.abs(apq) < 1e-13) continue;
      const tau = (a[qo + q] - a[po + p]) / (2 * apq), t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau)), c = 1 / Math.hypot(1, t), s = t * c;
      a[po + p] -= t * apq; a[qo + q] += t * apq; a[po + q] = a[qo + p] = 0;
      for (let r = 0; r < dim; r++) if (r !== p && r !== q) { const ro = r * dim, rp = a[ro + p], rq = a[ro + q]; a[ro + p] = a[po + r] = c * rp - s * rq; a[ro + q] = a[qo + r] = s * rp + c * rq; }
    }
    if (mx < 1e-12) break;
  }
  return Array.from({ length: dim }, (_, i) => Math.max(0, a[i * dim + i]) * sc).sort((x, y) => y - x);
}

function solveShiftedGramQp(H: Float64Array, m: number, warm?: Float64Array | null): { weights: Float64Array; iterations: number } {
  const w = new Float64Array(m);
  if (m <= 1) { if (m === 1) w[0] = 1; return { weights: w, iterations: m }; }
  let dMax = 0, bIdx = 0, bDiag = Infinity;
  for (let i = 0; i < m; i++) { const d = H[i * m + i]; if (d > dMax) dMax = d; if (d < bDiag) { bDiag = d; bIdx = i; } }
  if (dMax <= 0) { w[bIdx] = 1; return { weights: w, iterations: 0 }; }
  const g = new Float64Array(m), rG = () => { g.fill(0); for (let j = 0; j < m; j++) { const wj = w[j]; if (wj > 0) { const jo = j * m; for (let i = 0; i < m; i++) g[i] += wj * H[jo + i]; } } };
  if (warm?.length === m) { w.set(warm); rG(); } else { w[bIdx] = 1; const bo = bIdx * m; for (let i = 0; i < m; i++) g[i] = H[bo + i]; }
  const tol = 1e-12 * dMax, cFl = 1e-18 * dMax; let it = 0;
  for (; it < 2000; it++) {
    let iMin = 0, gMin = g[0], jMax = -1, gMax = -Infinity;
    for (let i = 0; i < m; i++) { const gi = g[i]; if (gi < gMin) { gMin = gi; iMin = i; } if (w[i] > 0 && gi > gMax) { gMax = gi; jMax = i; } }
    const gap = gMax - gMin; if (jMax < 0 || iMin === jMax || gap <= tol) break;
    const io = iMin * m, jo = jMax * m, curv = H[io + iMin] + H[jo + jMax] - 2 * H[io + jMax], step = curv > cFl ? Math.min(w[jMax], gap / curv) : w[jMax];
    if (step <= 0) break;
    w[iMin] += step; w[jMax] = w[jMax] - step < 1e-15 ? 0 : w[jMax] - step;
    for (let r = 0; r < m; r++) g[r] += step * (H[io + r] - H[jo + r]);
    if ((it & 255) === 255) rG();
  }
  let s = 0; for (let i = 0; i < m; i++) { if (w[i] < 1e-12) w[i] = 0; s += w[i]; }
  if (s > 0) for (let i = 0; i < m; i++) w[i] /= s;
  return { weights: w, iterations: it };
}

function aggShares(sources: readonly OpenPcaSourceInput[], w: Float64Array): readonly { readonly group: string; readonly share: number }[] {
  const map = new Map<string, number>();
  for (let i = 0; i < sources.length; i++) map.set(sources[i].group, (map.get(sources[i].group) ?? 0) + w[i]);
  return [...map.entries()].map(([group, share]) => ({ group, share })).sort((a, b) => b.share - a.share || (a.group < b.group ? -1 : a.group > b.group ? 1 : 0));
}

function applyAdcPenalty(baseH: Float64Array, distSq: Float64Array, adc: number, m: number, out: Float64Array): void {
  out.set(baseH); if (adc <= 0) return;
  const h = adc * 0.5, ds = new Float64Array(m);
  for (let i = 0; i < m; i++) ds[i] = Math.sqrt(distSq[i]) * h;
  for (let i = 0; i < m; i++) { const di = ds[i], io = i * m; for (let j = 0; j < m; j++) out[io + j] += di * ds[j]; }
}

export function solveSimplexQpArbitraryDim(target: readonly number[], sources: readonly OpenPcaSourceInput[], o: { readonly dim?: number; readonly adcPenalty?: number } = {}): SimplexQpSolution {
  const dim = o.dim ?? target.length, adc = o.adcPenalty ?? 0;
  if (!Array.isArray(sources) || !sources.length || sources.length > C.maxOpenPaneSources || !Number.isInteger(dim) || dim < 2 || dim > C.maxOpenPcaDimensions || !Number.isFinite(adc) || adc < 0) throw new RangeError('Bad QP');
  checkVec(target, dim, 'target');
  const m = sources.length, hM = new Float64Array(m * m), d2 = new Float64Array(m);
  for (let i = 0; i < m; i++) {
    safeId(sources[i].group, 'g'); checkVec(sources[i].coords, dim, `s${i}`);
    const si = sources[i].coords;
    for (let j = i; j < m; j++) { const sj = sources[j].coords; let v = 0; for (let k = 0; k < dim; k++) v += (si[k] - target[k]) * (sj[k] - target[k]); hM[i * m + j] = hM[j * m + i] = v; }
    d2[i] = hM[i * m + i];
  }
  const wg = adc > 0 ? new Float64Array(m * m) : hM;
  if (adc > 0) applyAdcPenalty(hM, d2, adc, m, wg);
  const { weights, iterations } = solveShiftedGramQp(wg, m), fitted = Array.from({ length: dim }, (_, k) => sources.reduce((a, s, i) => a + weights[i] * s.coords[k], 0)), distance = Math.sqrt(fitted.reduce((a, v, k) => a + (v - target[k]) ** 2, 0));
  return { dim, weights: Array.from(weights), groupShares: aggShares(sources, weights), distance, rmsPerPc: distance / Math.sqrt(dim), fittedCoords: fitted, iterations };
}

export function computeRankTruncationSweep(target: readonly number[], sources: readonly OpenPcaSourceInput[], o: RankTruncationSweepOptions = {}): RankTruncationSweepResult {
  if (!Array.isArray(sources) || !sources.length || sources.length > C.maxOpenPaneSources) throw new RangeError('Bad sources');
  let av = target.length; for (const s of sources) { safeId(s.group, 'g'); if (s.coords.length < av) av = s.coords.length; }
  const cap = Math.min(av, C.maxOpenPcaDimensions), mnR = o.minRank ?? 2, mxR = o.maxRank ?? Math.min(25, cap), adc = o.adcPenalty ?? 0;
  if (!Number.isInteger(mnR) || !Number.isInteger(mxR) || mnR < 2 || mxR < mnR || mxR > cap || (o.baselineRank !== undefined && (!Number.isInteger(o.baselineRank) || o.baselineRank < mnR || o.baselineRank > mxR)) || !Number.isFinite(adc) || adc < 0) throw new RangeError('Bad rank');
  checkVec(target, mxR, 't'); for (let i = 0; i < sources.length; i++) checkVec(sources[i].coords, mxR, `s${i}`);
  const m = sources.length, gO: string[] = [], gM = new Map<string, OpenPcaSourceInput[]>();
  for (const s of sources) { const a = gM.get(s.group); if (a) a.push(s); else { gO.push(s.group); gM.set(s.group, [s]); } }
  const gN = gO.length, uD = gN > mxR, cs = gO.map(g => { const mm = gM.get(g)!; return Float64Array.from({ length: mxR }, (_, k) => mm.reduce((a, s) => a + s.coords[k], 0) / mm.length); }),
    cH = new Float64Array(m * m), cD = new Float64Array(m), wH = adc > 0 ? new Float64Array(m * m) : null, uB = new Float64Array(m),
    cG = uD ? null : new Float64Array(gN * gN), dG = uD ? new Float64Array(mxR * mxR) : null, pts: RankTruncationPoint[] = [];
  if (dG) for (let g = 0; g < gN; g++) for (let a = 0; a < mxR; a++) { const ca = cs[g][a]; for (let b = a; b < mxR; b++) { const pr = ca * cs[g][b]; dG[a * mxR + b] += pr; if (a !== b) dG[b * mxR + a] += pr; } }
  let pv: Map<string, number> | null = null, pvW: Float64Array | null = null, mSh = 0, mCo = 1;
  for (let k = 1; k <= mxR; k++) {
    const ix = k - 1, tk = target[ix];
    for (let i = 0; i < m; i++) { const ui = sources[i].coords[ix] - tk; uB[i] = ui; cD[i] += ui * ui; }
    for (let i = 0; i < m; i++) { const ui = uB[i], io = i * m; for (let j = 0; j < m; j++) cH[io + j] += ui * uB[j]; }
    if (cG) for (let a = 0; a < gN; a++) { const ca = cs[a][ix], ao = a * gN; for (let b = 0; b < gN; b++) cG[ao + b] += ca * cs[b][ix]; }
    if (k < mnR) continue;
    let hR = cH; if (wH) { applyAdcPenalty(cH, cD, adc, m, wH); hR = wH; }
    const { weights: w } = solveShiftedGramQp(hR, m, pvW); pvW = w;
    let r2 = 0, sSh = 0;
    for (let r = 0; r < k; r++) { let f = 0; for (let i = 0; i < m; i++) if (w[i] > 0) f += w[i] * sources[i].coords[r]; r2 += (f - target[r]) ** 2; }
    let sD: Float64Array | null = null;
    if (dG) { sD = new Float64Array(k * k); for (let r = 0; r < k; r++) sD.set(dG.subarray(r * mxR, r * mxR + k), r * k); }
    const dist = Math.sqrt(r2), sh = aggShares(sources, w), ev = sD ? jacobiEvalsDesc(sD, k) : jacobiEvalsDesc(cG!, gN),
      lX = ev[0] ?? 0, lN = ev[Math.min(gN, k) - 1] ?? 0, co = gN <= 1 ? 1 : lX <= 0 ? 1e6 : Math.min(1e6, Math.sqrt(lX / Math.max(lN, lX * LAM_FLOOR))),
      iL = lX > 0 ? 1 / lX : 0, sL = iL ? ev.reduce((a, b) => a + b * iL, 0) : 0, sL2 = iL ? ev.reduce((a, b) => a + (b * iL) ** 2, 0) : 0,
      cur = new Map(sh.map(s => [s.group, s.share]));
    if (pv) { for (const g of gO) sSh = Math.max(sSh, Math.abs((cur.get(g) ?? 0) - (pv.get(g) ?? 0))); mSh = Math.max(mSh, sSh); }
    pv = cur; mCo = Math.max(mCo, co);
    pts.push({ k, distance: dist, rmsPerPc: dist / Math.sqrt(k), conditionNumber: Number(co.toFixed(4)), effectiveRank: Number((sL2 > 0 ? (sL * sL) / sL2 : 0).toFixed(4)), topGroup: sh[0]?.group ?? '', topGroupShare: sh[0]?.share ?? 0, activeGroupCount: sh.filter(s => s.share >= 0.01).length, stepMaxShift: sSh, shares: sh });
  }
  const bR = o.baselineRank ?? Math.max(mnR, Math.min(mxR, 10)), bP = pts.find(p => p.k === bR) ?? pts[0], fP = pts[pts.length - 1],
    bM = new Map(bP.shares.map(s => [s.group, s.share])), fM = new Map(fP.shares.map(s => [s.group, s.share]));
  let hS = 0; for (const g of gO) hS = Math.max(hS, Math.abs((fM.get(g) ?? 0) - (bM.get(g) ?? 0)));
  const k8 = pts.filter(p => p.k >= Math.min(8, mxR)), tI = k8.every(p => p.topGroup === (k8[0]?.topGroup ?? fP.topGroup)),
    sC: RankStabilityClass = hS < 0.05 && tI && fP.conditionNumber < 50 ? 'rock_solid' : hS >= 0.15 || !tI || fP.conditionNumber >= 100 ? 'high_pc_overfit' : 'moderate_drift';
  return { minRank: mnR, maxRank: mxR, baselineRank: bR, sourceCount: m, groupCount: gN, points: pts, topGroupInvariantFromK8: tI, maxStepShift: mSh, highPcMaxShift: hS, maxConditionNumber: Number(mCo.toFixed(4)), stabilityClass: sC, summary: `K=${bR}..${mxR} (${sC}): shift=${(hS * 100).toFixed(1)}%, top="${fP.topGroup}", kappa=${fP.conditionNumber.toFixed(1)}.` };
}

export function computeSnpSamplingErrorFloor(snpCount: number, o: { readonly dimensions?: number; readonly pairwiseDistance?: number; readonly basisKind?: 'official_g25' | 'open_smartpca' } = {}): SnpErrorFloorComparison {
  if (typeof snpCount !== 'number' || !Number.isFinite(snpCount) || snpCount < 100) throw new RangeError('snpCount < 100');
  const d = checkMaxDims(o.dimensions ?? 25), bk = o.basisKind ?? 'open_smartpca', se = C.wave6aDisjointSnpSigmaRef * Math.sqrt(C.wave6aDisjointSnpRefM / snpCount), gF = C.officialG25SameSkeletonFloor, mF = Math.round(snpCount).toLocaleString('en-US');
  let snr: number | null = null;
  if (o.pairwiseDistance !== undefined) { if (!Number.isFinite(o.pairwiseDistance) || o.pairwiseDistance < 0) throw new RangeError('Bad pairwiseDistance'); snr = se > 0 ? o.pairwiseDistance / se : 0; }
  return {
    snpCount, dimensions: d, basisKind: bk, analyticalSeFloor: se, perPcNoiseFloor: se / Math.sqrt(d), officialG25Floor: gF, relativeToOfficialG25: se / gF, signalToNoiseRatio: snr,
    openSmartpcaAdvantageNote: bk === 'open_smartpca' ? `Open smartpca (M=${mF}) yields SE=${se.toFixed(5)} with flat lsqproject alpha=${C.openAadrLsqprojectAlpha50k} vs Global25 floor ${gF.toFixed(5)}.` : `Global25 carries ${gF.toFixed(5)} same-skeleton noise (~${C.wave6aHighPcRmsSdPerPc.toFixed(4)}/PC on PC12..25); cross-check on open smartpca.`,
    reducedChipAdvisory: snpCount < 120_000 ? `Reduced M=${mF} raises SE(M)=${se.toFixed(4)}; prefer K <= 10.` : null,
  };
}
export function computePaneSplitTimeBound(distance: number, o: { readonly snpCount?: number; readonly ne?: number; readonly generationYears?: number; readonly driftScale?: number; readonly dimensions?: number } = {}): PaneSplitTimeBound {
  if (typeof distance !== 'number' || !Number.isFinite(distance) || distance < 0) throw new RangeError('Bad dist');
  const ne = o.ne ?? C.defaultEffectivePopulationSize, gY = o.generationYears ?? C.defaultGenerationYears, ds = o.driftScale ?? C.defaultScaledDriftFactor;
  if (!Number.isFinite(ne) || ne <= 0 || !Number.isFinite(gY) || gY <= 0 || !Number.isFinite(ds) || ds <= 0) throw new RangeError('Bad opts');
  const nf = computeSnpSamplingErrorFloor(o.snpCount ?? C.officialG25NominalSnps, { dimensions: o.dimensions ?? 25 }).analyticalSeFloor,
    d2 = Math.max(0, distance * distance - nf * nf), fst = Math.min(0.95, ds * d2), gen = fst > 0 ? -2 * ne * Math.log(1 - fst) : 0, kya = (gen * gY) / 1000,
    rg: PaneReliabilityRegime = kya >= C.paneReliableSplitTimeKya && distance >= 2 * nf ? 'high_reliability' : kya >= C.paneModerateSplitTimeKya && distance >= 1.5 * nf ? 'moderate_reliability' : 'recent_split_caution',
    err = rg === 'high_reliability' ? C.paneTenPcReliableErrorCap : rg === 'moderate_reliability' ? 0.014 + Math.max(0, Math.min(1, (C.paneReliableSplitTimeKya - kya) / (C.paneReliableSplitTimeKya - C.paneModerateSplitTimeKya))) * 0.036 : Math.min(0.25, 0.05 + 0.1 * (nf / Math.max(distance, 1e-4)));
  return { rawDistance: distance, snpNoiseFloor: nf, debiasedDistance: Math.sqrt(d2), effectiveFst: fst, splitTimeGenerations: gen, splitTimeKya: kya, splitTimeLowKya: kya * 0.5, splitTimeHighKya: kya * 2, expectedTenPcNnlsError: err, regime: rg, rationale: `Split ~${kya.toFixed(1)} KYA [${(kya * 0.5).toFixed(1)}..${(kya * 2).toFixed(1)}], Fst=${fst.toFixed(4)}, err~${err.toFixed(3)} (${rg}).` };
}

export function analyzeOpenBasisPane(o: OpenBasisPaneAnalysisOptions): OpenBasisPaneAnalysisResult {
  const bk = o.basisKind ?? 'open_smartpca', snpCount = o.snpCount ?? (bk === 'official_g25' ? C.officialG25NominalSnps : 470_077),
    sweep = computeRankTruncationSweep(o.target, o.sources, { minRank: o.minRank, maxRank: o.maxRank, adcPenalty: o.adcPenalty }),
    d = sweep.maxRank, byG = new Map<string, OpenPcaSourceInput[]>(), bO = { snpCount, ne: o.ne, generationYears: o.generationYears, driftScale: o.driftScale, dimensions: d },
    dD = (a: readonly number[], b: readonly number[]) => { let s = 0; for (let k = 0; k < d; k++) s += (a[k] - b[k]) ** 2; return Math.sqrt(s); };
  for (const s of o.sources) { const a = byG.get(s.group); if (a) a.push(s); else byG.set(s.group, [s]); }
  const cs = [...byG.entries()].map(([g, arr]) => ({ g, c: Array.from({ length: d }, (_, k) => arr.reduce((x, s) => x + s.coords[k], 0) / arr.length) })),
    cDist = Math.min(...cs.map(c => dD(o.target, c.c))), cB = computePaneSplitTimeBound(cDist, bO);
  let ps: { i: number; j: number; d: number }[] = [], cut = Infinity;
  for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
    const v = dD(cs[i].c, cs[j].c);
    if (ps.length < 64 || v < cut) { ps.push({ i, j, d: v }); if (ps.length > 128) { ps.sort((a, b) => a.d - b.d); ps = ps.slice(0, 64); cut = ps[63].d; } }
  }
  ps.sort((a, b) => a.d - b.d);
  const sB = ps.slice(0, 64).map(p => ({ groupA: cs[p.i].g, groupB: cs[p.j].g, bound: computePaneSplitTimeBound(p.d, bO) })),
    mB = sB[0]?.bound ?? null, sf = computeSnpSamplingErrorFloor(snpCount, { dimensions: d, pairwiseDistance: mB?.rawDistance ?? cDist, basisKind: bk }),
    bR = mB?.regime ?? cB.regime;
  return {
    targetLabel: o.targetLabel?.trim() || 'Target', basisKind: bk, dimensions: d, sweep, snpFloor: sf,
    closestSourceSplitBound: cB, minSourcePairSplitBound: mB, sourcePairBounds: sB,
    overallReliability: sweep.stabilityClass === 'high_pc_overfit' ? 'recent_split_caution' : sweep.stabilityClass === 'moderate_drift' && bR === 'high_reliability' ? 'moderate_reliability' : bR,
    citations: C.citationIds.map(id => OPEN_BASIS_PANE_CITATIONS[id]),
  };
}
