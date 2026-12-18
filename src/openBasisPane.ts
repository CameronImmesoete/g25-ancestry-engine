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
  maxOpenPcaSamples: 20_000,
  maxOpenPaneSources: 1_000,
  maxOpenPcaDimensions: 64,
  citationIds: ['degennaro2025pane', 'patterson2006eigensoft', 'price2006smartpca'] as readonly string[],
});

const C = OPEN_BASIS_PANE_CONSTANTS;
const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);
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
export interface SmartpcaBundle {
  readonly format: 'smartpca_evec' | 'open_pca_csv';
  readonly dimensions: number;
  readonly scaled: boolean;
  readonly scaleMode: 'none' | 'unit_sum' | 'sqrt_eval';
  readonly eigenvalues: readonly number[] | null;
  readonly variancePct: readonly number[] | null;
  readonly samples: readonly OpenPcaSample[];
  readonly groups: readonly string[];
  readonly truncated: boolean;
}
export interface ParseSmartpcaOptions {
  readonly evalText?: string;
  readonly eigenvalues?: readonly number[];
  readonly scaleMode?: 'none' | 'unit_sum' | 'sqrt_eval';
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

function safeId(v: string, lbl: string): string {
  const s = v.trim();
  if (!s || FORBIDDEN.has(s)) throw new RangeError(`Illegal ${lbl}: "${v}"`);
  return s;
}
function checkVec(v: readonly number[], d: number, lbl: string): void {
  if (!Array.isArray(v) || v.length < d || d < 2 || v.slice(0, d).some(x => typeof x !== 'number' || !Number.isFinite(x) || Math.abs(x) > MAX_COORD)) throw new RangeError(`Bad ${lbl}`);
}
function numTok(t: string): number {
  if (!t) return Number.NaN;
  const n = Number(t);
  return Number.isFinite(n) ? n : Number.NaN;
}

function stripBomLines(txt: string, lbl: string): string[] {
  if (typeof txt !== 'string' || !txt.trim()) throw new RangeError(`Empty ${lbl}`);
  return (txt.charCodeAt(0) === 0xfeff ? txt.slice(1) : txt).split(/\r?\n/);
}
function checkMaxDims(v?: number): number {
  const m = v ?? C.maxOpenPcaDimensions;
  if (!Number.isInteger(m) || m < 2 || m > C.maxOpenPcaDimensions) throw new RangeError('Bad dims');
  return m;
}
function parseCoords(toks: readonly string[], start: number, dim: number): number[] {
  return Array.from({ length: dim }, (_, k) => {
    const v = numTok(toks[start + k]);
    if (!Number.isFinite(v) || Math.abs(v) > MAX_COORD) throw new RangeError('Bad coord');
    return v;
  });
}

function evalStats(evs: readonly number[]) {
  let mx = 0, s1 = 0, s2 = 0, rawTot = 0;
  for (const e of evs) if (e > mx) mx = e;
  if (mx <= 0) return { mx: 0, s1: 0, s2: 0, rawTot: 0 };
  for (const e of evs) { const u = e / mx; s1 += u; s2 += u * u; rawTot += e; }
  return { mx, s1, s2, rawTot };
}

export function parseSmartpcaEval(evalText: string): SmartpcaEvalResult {
  const evs: number[] = [];
  for (const raw of stripBomLines(evalText, '.eval')) {
    if (evs.length >= 4096) break;
    const l = raw.trim(); if (!l || l[0] === '#') continue;
    const v = numTok(l.split(/\s+/)[0]);
    if (!Number.isFinite(v) || v < 0) throw new RangeError('Bad eval');
    evs.push(v);
  }
  const { mx, s1, s2, rawTot } = evalStats(evs);
  if (!evs.length || mx <= 0) throw new RangeError('Zero eval');
  let cum = 0;
  const variancePct = evs.map(e => Number((((e / mx) / s1) * 100).toFixed(4)));
  return { eigenvalues: evs, totalVariance: rawTot, variancePct, cumulativeVariancePct: variancePct.map(p => Number(Math.min(100, (cum += p)).toFixed(4))), effectiveRank: Number(((s1 * s1) / s2).toFixed(4)) };
}

export function parseSmartpcaEvec(evecText: string, o: ParseSmartpcaOptions = {}): SmartpcaBundle {
  const sm = o.scaleMode ?? 'none';
  if (sm !== 'none' && sm !== 'unit_sum' && sm !== 'sqrt_eval') throw new RangeError('Bad scaleMode');
  const maxD = checkMaxDims(o.maxDimensions), lines = stripBomLines(evecText, '.evec'), rows: { id: string; group: string; nums: number[] }[] = [];
  let hEv: number[] | null = null, expD = -1, truncated = false;
  for (const raw of lines) {
    const l = raw.trim(); if (!l) continue;
    if (l[0] === '#') {
      const em = l.match(/^#eigvals\s*:\s*(.+)$/i);
      if (em) hEv = em[1].trim().split(/\s+/).map(t => { const v = numTok(t); if (!Number.isFinite(v) || v < 0) throw new RangeError('Bad #eigvals'); return v; });
      continue;
    }
    if (rows.length >= C.maxOpenPcaSamples) { truncated = true; break; }
    const p = l.split(/\s+/); if (p.length < 3) throw new RangeError('Bad .evec');
    const id = safeId(p[0], 'id'), hasG = Number.isNaN(numTok(p[p.length - 1])),
      group = hasG ? safeId(p[p.length - 1], 'group') : id, rD = (hasG ? p.length - 1 : p.length) - 1;
    if (rD < 2 || (expD !== -1 && rD !== expD)) throw new RangeError('Dim mismatch');
    expD = rD; rows.push({ id, group, nums: parseCoords(p, 1, Math.min(rD, maxD)) });
  }
  if (!rows.length || expD < 2) throw new RangeError('No .evec rows');
  let evs: readonly number[] | null = null, vPct: readonly number[] | null = null;
  if (o.eigenvalues?.length) { if (o.eigenvalues.some(v => !Number.isFinite(v) || v < 0)) throw new RangeError('Bad eval'); evs = o.eigenvalues; }
  else if (o.evalText) { const e = parseSmartpcaEval(o.evalText); evs = e.eigenvalues; vPct = e.variancePct; }
  else if (hEv?.length) evs = hEv;
  const kD = Math.min(expD, maxD), st = evs ? evalStats(evs) : null;
  if (evs && !vPct && st && st.mx > 0) vPct = evs.slice(0, kD).map(e => Number((((e / st.mx) / st.s1) * 100).toFixed(4)));
  else if (vPct && vPct.length > kD) vPct = vPct.slice(0, kD);
  let mult: number[] | null = null;
  if (sm !== 'none') {
    if (!evs || evs.length < kD) throw new RangeError('Missing evals');
    if (sm === 'unit_sum' && (!st || st.mx <= 0)) throw new RangeError('Zero eval sum');
    mult = Array.from({ length: kD }, (_, k) => Math.sqrt(sm === 'unit_sum' ? (evs![k] / st!.mx) / st!.s1 : evs![k]));
  }
  const gs = new Set<string>();
  const samples: OpenPcaSample[] = rows.map(r => { gs.add(r.group); return { id: r.id, group: r.group, coords: mult ? r.nums.map((v, k) => v * mult![k]) : r.nums }; });
  return { format: 'smartpca_evec', dimensions: kD, scaled: sm !== 'none', scaleMode: sm, eigenvalues: evs ? evs.slice(0, kD) : null, variancePct: vPct, samples, groups: [...gs].sort(), truncated };
}

export function parseOpenPcaCsv(csvText: string, o: { readonly maxDimensions?: number } = {}): SmartpcaBundle {
  const maxD = checkMaxDims(o.maxDimensions);
  const samples: OpenPcaSample[] = []; const gs = new Set<string>(); let expD = -1; let truncated = false;
  for (const raw of stripBomLines(csvText, 'CSV')) {
    const l = raw.trim(); if (!l || l[0] === '#') continue;
    const p = l.split(l.includes(',') ? ',' : '\t').map(s => s.trim().replace(/^"|"$/g, ''));
    if (p.length < 3 || (!samples.length && Number.isNaN(numTok(p[1])))) continue;
    if (samples.length >= C.maxOpenPcaSamples) { truncated = true; break; }
    const rD = p.length - 1; if (expD !== -1 && rD !== expD) throw new RangeError('CSV dim');
    expD = rD; const id = safeId(p[0], 'label'); const c = id.indexOf(':');
    const group = c > 0 ? safeId(id.slice(0, c), 'group') : id; gs.add(group);
    samples.push({ id, group, coords: parseCoords(p, 1, Math.min(rD, maxD)) });
  }
  if (!samples.length || expD < 2) throw new RangeError('No CSV rows');
  return { format: 'open_pca_csv', dimensions: Math.min(expD, maxD), scaled: false, scaleMode: 'none', eigenvalues: null, variancePct: null, samples, groups: [...gs].sort(), truncated };
}

function jacobiEvalsDesc(mat: Float64Array, dim: number): number[] {
  if (dim <= 1) return dim === 1 ? [Math.max(0, mat[0])] : [];
  const a = new Float64Array(mat);
  for (let sw = 0; sw < 40; sw++) {
    let mx = 0;
    for (let p = 0; p < dim - 1; p++) for (let q = p + 1; q < dim; q++) {
      const po = p * dim; const qo = q * dim; const apq = a[po + q];
      if (Math.abs(apq) > mx) mx = Math.abs(apq);
      if (Math.abs(apq) < 1e-13) continue;
      const tau = (a[qo + q] - a[po + p]) / (2 * apq);
      const t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau));
      const c = 1 / Math.hypot(1, t); const s = t * c;
      a[po + p] -= t * apq; a[qo + q] += t * apq; a[po + q] = a[qo + p] = 0;
      for (let r = 0; r < dim; r++) if (r !== p && r !== q) {
        const ro = r * dim; const rp = a[ro + p]; const rq = a[ro + q];
        a[ro + p] = a[po + r] = c * rp - s * rq; a[ro + q] = a[qo + r] = s * rp + c * rq;
      }
    }
    if (mx < 1e-12) break;
  }
  return Array.from({ length: dim }, (_, i) => Math.max(0, a[i * dim + i])).sort((x, y) => y - x);
}

function solveShiftedGramQp(H: Float64Array, m: number, warm?: Float64Array | null): { weights: Float64Array; iterations: number } {
  const w = new Float64Array(m);
  if (m <= 1) { if (m === 1) w[0] = 1; return { weights: w, iterations: m }; }
  let dMax = 0; let bIdx = 0; let bDiag = Infinity;
  for (let i = 0; i < m; i++) { const d = H[i * m + i]; if (d > dMax) dMax = d; if (d < bDiag) { bDiag = d; bIdx = i; } }
  const g = new Float64Array(m);
  const recomputeG = () => {
    g.fill(0);
    for (let j = 0; j < m; j++) if (w[j] > 0) for (let i = 0; i < m; i++) g[i] += w[j] * H[j * m + i];
  };
  if (warm?.length === m) { w.set(warm); recomputeG(); }
  else { w[bIdx] = 1; for (let i = 0; i < m; i++) g[i] = H[bIdx * m + i]; }

  const tol = 1e-12 * Math.max(1e-6, dMax);
  let it = 0;
  for (; it < 2000; it++) {
    let iMin = 0; let gMin = g[0]; let jMax = -1; let gMax = -Infinity;
    for (let i = 0; i < m; i++) {
      if (g[i] < gMin) { gMin = g[i]; iMin = i; }
      if (w[i] > 0 && g[i] > gMax) { gMax = g[i]; jMax = i; }
    }
    const gap = gMax - gMin;
    if (jMax < 0 || iMin === jMax || gap <= tol) break;
    const io = iMin * m; const jo = jMax * m;
    const curv = H[io + iMin] + H[jo + jMax] - 2 * H[io + jMax];
    const step = curv > 1e-18 ? Math.min(w[jMax], gap / curv) : w[jMax];
    if (step <= 0) break;
    w[iMin] += step; w[jMax] = w[jMax] - step < 1e-15 ? 0 : w[jMax] - step;
    for (let r = 0; r < m; r++) g[r] += step * (H[io + r] - H[jo + r]);
    if ((it & 255) === 255) recomputeG();
  }
  let s = 0; for (let i = 0; i < m; i++) { if (w[i] < 1e-12) w[i] = 0; s += w[i]; }
  if (s > 0) for (let i = 0; i < m; i++) w[i] /= s;
  return { weights: w, iterations: it };
}

function aggShares(sources: readonly OpenPcaSourceInput[], w: Float64Array): readonly { readonly group: string; readonly share: number }[] {
  const map = new Map<string, number>();
  for (let i = 0; i < sources.length; i++) map.set(sources[i].group, (map.get(sources[i].group) ?? 0) + w[i]);
  return [...map.entries()].map(([group, share]) => ({ group, share })).sort((a, b) => b.share - a.share || a.group.localeCompare(b.group));
}

function applyAdcPenalty(baseH: Float64Array, distSq: Float64Array, adc: number, m: number, out: Float64Array): void {
  out.set(baseH);
  if (adc <= 0) return;
  const h = adc * 0.5;
  for (let i = 0; i < m; i++) {
    const di = Math.sqrt(distSq[i]) * h;
    for (let j = i; j < m; j++) {
      const p = di * Math.sqrt(distSq[j]) * h;
      out[i * m + j] += p;
      if (i !== j) out[j * m + i] += p;
    }
  }
}

export function solveSimplexQpArbitraryDim(
  target: readonly number[],
  sources: readonly OpenPcaSourceInput[],
  options: { readonly dim?: number; readonly adcPenalty?: number } = {},
): SimplexQpSolution {
  const dim = options.dim ?? target.length;
  const adc = options.adcPenalty ?? 0;
  if (!Array.isArray(sources) || !sources.length || sources.length > C.maxOpenPaneSources || !Number.isInteger(dim) || dim < 2 || dim > C.maxOpenPcaDimensions || !Number.isFinite(adc) || adc < 0) throw new RangeError('Bad QP args');
  checkVec(target, dim, 'target');
  const m = sources.length; const hMat = new Float64Array(m * m); const d2 = new Float64Array(m);
  for (let i = 0; i < m; i++) {
    safeId(sources[i].group, 'group'); checkVec(sources[i].coords, dim, `s[${i}]`);
    const si = sources[i].coords;
    for (let j = i; j < m; j++) {
      const sj = sources[j].coords; let v = 0;
      for (let k = 0; k < dim; k++) v += (si[k] - target[k]) * (sj[k] - target[k]);
      hMat[i * m + j] = hMat[j * m + i] = v;
    }
    d2[i] = hMat[i * m + i];
  }
  const wg = new Float64Array(m * m); applyAdcPenalty(hMat, d2, adc, m, wg);
  const { weights, iterations } = solveShiftedGramQp(wg, m);
  const fitted = Array.from({ length: dim }, (_, k) => sources.reduce((a, s, i) => a + weights[i] * s.coords[k], 0));
  const distance = Math.sqrt(fitted.reduce((a, v, k) => a + (v - target[k]) ** 2, 0));
  return { dim, weights: Array.from(weights), groupShares: aggShares(sources, weights), distance, rmsPerPc: distance / Math.sqrt(dim), fittedCoords: fitted, iterations };
}

export function computeRankTruncationSweep(
  target: readonly number[],
  sources: readonly OpenPcaSourceInput[],
  options: RankTruncationSweepOptions = {},
): RankTruncationSweepResult {
  if (!Array.isArray(sources) || !sources.length || sources.length > C.maxOpenPaneSources) throw new RangeError('Sources count must be in [1, 1000]');
  let avail = target.length;
  for (const s of sources) { safeId(s.group, 'group'); if (s.coords.length < avail) avail = s.coords.length; }
  const cap = Math.min(avail, C.maxOpenPcaDimensions);
  const minR = options.minRank ?? 2, maxR = options.maxRank ?? Math.min(25, cap), adc = options.adcPenalty ?? 0;
  if (!Number.isInteger(minR) || !Number.isInteger(maxR) || minR < 2 || maxR < minR || maxR > cap) throw new RangeError('Bad rank bounds');
  if (options.baselineRank !== undefined && (!Number.isInteger(options.baselineRank) || options.baselineRank < minR || options.baselineRank > maxR)) throw new RangeError('Bad baselineRank');
  if (!Number.isFinite(adc) || adc < 0) throw new RangeError('Bad adcPenalty');
  checkVec(target, maxR, 'target');
  for (let i = 0; i < sources.length; i++) checkVec(sources[i].coords, maxR, `sources[${i}]`);

  const m = sources.length, gOrd: string[] = [], gMap = new Map<string, OpenPcaSourceInput[]>();
  for (const s of sources) { const a = gMap.get(s.group); if (a) a.push(s); else { gOrd.push(s.group); gMap.set(s.group, [s]); } }
  const gN = gOrd.length, useDual = gN > maxR,
    cents = gOrd.map(g => { const mem = gMap.get(g)!; return Float64Array.from({ length: maxR }, (_, k) => mem.reduce((a, s) => a + s.coords[k], 0) / mem.length); }),
    cumH = new Float64Array(m * m), cumD2 = new Float64Array(m), workH = new Float64Array(m * m),
    cumCG = useDual ? null : new Float64Array(gN * gN), dualG = useDual ? new Float64Array(maxR * maxR) : null,
    points: RankTruncationPoint[] = [];
  if (dualG) for (let g = 0; g < gN; g++) for (let a = 0; a < maxR; a++) {
    const ca = cents[g][a];
    for (let b = a; b < maxR; b++) { const pr = ca * cents[g][b]; dualG[a * maxR + b] += pr; if (a !== b) dualG[b * maxR + a] += pr; }
  }
  let prev: Map<string, number> | null = null, prevW: Float64Array | null = null, maxStepShift = 0, maxCond = 1;

  for (let k = 1; k <= maxR; k++) {
    const idx = k - 1, tk = target[idx];
    for (let i = 0; i < m; i++) {
      const ui = sources[i].coords[idx] - tk; cumD2[i] += ui * ui;
      for (let j = i; j < m; j++) { const pr = ui * (sources[j].coords[idx] - tk); cumH[i * m + j] += pr; if (i !== j) cumH[j * m + i] += pr; }
    }
    if (cumCG) for (let a = 0; a < gN; a++) for (let b = a; b < gN; b++) { const pr = cents[a][idx] * cents[b][idx]; cumCG[a * gN + b] += pr; if (a !== b) cumCG[b * gN + a] += pr; }
    if (k < minR) continue;
    applyAdcPenalty(cumH, cumD2, adc, m, workH);
    const { weights } = solveShiftedGramQp(workH, m, prevW); prevW = weights;
    let rSq = 0, stepMaxShift = 0;
    for (let r = 0; r < k; r++) { let fit = 0; for (let i = 0; i < m; i++) if (weights[i] > 0) fit += weights[i] * sources[i].coords[r]; rSq += (fit - target[r]) ** 2; }
    const distance = Math.sqrt(rSq), shares = aggShares(sources, weights),
      ev = dualG ? jacobiEvalsDesc(Float64Array.from({ length: k * k }, (_, q) => dualG[(q / k | 0) * maxR + (q % k)]), k) : jacobiEvalsDesc(cumCG!, gN),
      cond = gN <= 1 ? 1 : Math.min(1e6, Math.sqrt(Math.max(ev[0] ?? 0, LAM_FLOOR) / Math.max(ev[Math.min(gN, k) - 1] ?? 0, LAM_FLOOR))),
      sL = ev.reduce((a, b) => a + b, 0), sL2 = ev.reduce((a, b) => a + b * b, 0),
      cur = new Map(shares.map(s => [s.group, s.share]));
    if (prev) { for (const g of gOrd) stepMaxShift = Math.max(stepMaxShift, Math.abs((cur.get(g) ?? 0) - (prev.get(g) ?? 0))); maxStepShift = Math.max(maxStepShift, stepMaxShift); }
    prev = cur; maxCond = Math.max(maxCond, cond);
    points.push({ k, distance, rmsPerPc: distance / Math.sqrt(k), conditionNumber: Number(cond.toFixed(4)), effectiveRank: Number((sL2 > 0 ? (sL * sL) / sL2 : 0).toFixed(4)), topGroup: shares[0]?.group ?? '', topGroupShare: shares[0]?.share ?? 0, activeGroupCount: shares.filter(s => s.share >= 0.01).length, stepMaxShift, shares });
  }

  const baselineRank = options.baselineRank ?? Math.max(minR, Math.min(maxR, 10)),
    basePt = points.find(p => p.k === baselineRank) ?? points[0], fullPt = points[points.length - 1],
    bMap = new Map(basePt.shares.map(s => [s.group, s.share])), fMap = new Map(fullPt.shares.map(s => [s.group, s.share]));
  let highPcMaxShift = 0;
  for (const g of gOrd) highPcMaxShift = Math.max(highPcMaxShift, Math.abs((fMap.get(g) ?? 0) - (bMap.get(g) ?? 0)));
  const k8 = points.filter(p => p.k >= Math.min(8, maxR)),
    topGroupInvariantFromK8 = k8.every(p => p.topGroup === (k8[0]?.topGroup ?? fullPt.topGroup)),
    stabilityClass: RankStabilityClass =
      highPcMaxShift < 0.05 && topGroupInvariantFromK8 && fullPt.conditionNumber < 50 ? 'rock_solid'
        : highPcMaxShift >= 0.15 || !topGroupInvariantFromK8 || fullPt.conditionNumber >= 100 ? 'high_pc_overfit' : 'moderate_drift';
  return {
    minRank: minR, maxRank: maxR, baselineRank, sourceCount: m, groupCount: gN, points, topGroupInvariantFromK8,
    maxStepShift, highPcMaxShift, maxConditionNumber: Number(maxCond.toFixed(4)), stabilityClass,
    summary: `K=${baselineRank}..${maxR} (${stabilityClass}): shift=${(highPcMaxShift * 100).toFixed(1)}%, top="${fullPt.topGroup}", kappa=${fullPt.conditionNumber.toFixed(1)}.`,
  };
}

export function computeSnpSamplingErrorFloor(
  snpCount: number,
  o: { readonly dimensions?: number; readonly pairwiseDistance?: number; readonly basisKind?: 'official_g25' | 'open_smartpca' } = {},
): SnpErrorFloorComparison {
  if (typeof snpCount !== 'number' || !Number.isFinite(snpCount) || snpCount < 100) throw new RangeError('snpCount < 100');
  const dim = checkMaxDims(o.dimensions ?? 25), bk = o.basisKind ?? 'open_smartpca',
    se = C.wave6aDisjointSnpSigmaRef * Math.sqrt(C.wave6aDisjointSnpRefM / snpCount),
    g25F = C.officialG25SameSkeletonFloor, mFmt = Math.round(snpCount).toLocaleString('en-US');
  let snr: number | null = null;
  if (o.pairwiseDistance !== undefined) {
    if (!Number.isFinite(o.pairwiseDistance) || o.pairwiseDistance < 0) throw new RangeError('Bad pairwiseDistance');
    snr = se > 0 ? o.pairwiseDistance / se : 0;
  }
  return {
    snpCount, dimensions: dim, basisKind: bk, analyticalSeFloor: se, perPcNoiseFloor: se / Math.sqrt(dim),
    officialG25Floor: g25F, relativeToOfficialG25: se / g25F, signalToNoiseRatio: snr,
    openSmartpcaAdvantageNote: bk === 'open_smartpca'
      ? `Open smartpca (M=${mFmt}) yields SE=${se.toFixed(5)} with flat lsqproject alpha=${C.openAadrLsqprojectAlpha50k} vs Global25 floor ${g25F.toFixed(5)}.`
      : `Global25 carries ${g25F.toFixed(5)} same-skeleton noise (~${C.wave6aHighPcRmsSdPerPc.toFixed(4)}/PC on PC12..25); cross-check on open smartpca.`,
    reducedChipAdvisory: snpCount < 120_000 ? `Reduced M=${mFmt} raises SE(M)=${se.toFixed(4)}; prefer K <= 10.` : null,
  };
}

export function computePaneSplitTimeBound(
  distance: number,
  o: { readonly snpCount?: number; readonly ne?: number; readonly generationYears?: number; readonly driftScale?: number; readonly dimensions?: number } = {},
): PaneSplitTimeBound {
  if (typeof distance !== 'number' || !Number.isFinite(distance) || distance < 0) throw new RangeError('Bad distance');
  const ne = o.ne ?? C.defaultEffectivePopulationSize, genYr = o.generationYears ?? C.defaultGenerationYears, ds = o.driftScale ?? C.defaultScaledDriftFactor;
  if (!Number.isFinite(ne) || ne <= 0 || !Number.isFinite(genYr) || genYr <= 0 || !Number.isFinite(ds) || ds <= 0) throw new RangeError('Bad PANE opts');
  const nf = computeSnpSamplingErrorFloor(o.snpCount ?? C.officialG25NominalSnps, { dimensions: o.dimensions ?? 25 }).analyticalSeFloor,
    debSq = Math.max(0, distance * distance - nf * nf), fst = Math.min(0.95, ds * debSq),
    gen = fst > 0 ? -2 * ne * Math.log(1 - fst) : 0, kya = (gen * genYr) / 1000,
    regime: PaneReliabilityRegime = kya >= C.paneReliableSplitTimeKya && distance >= 2 * nf ? 'high_reliability'
      : kya >= C.paneModerateSplitTimeKya && distance >= 1.5 * nf ? 'moderate_reliability' : 'recent_split_caution',
    err = regime === 'high_reliability' ? C.paneTenPcReliableErrorCap
      : regime === 'moderate_reliability' ? 0.014 + Math.max(0, Math.min(1, (C.paneReliableSplitTimeKya - kya) / (C.paneReliableSplitTimeKya - C.paneModerateSplitTimeKya))) * 0.036
        : Math.min(0.25, 0.05 + 0.1 * (nf / Math.max(distance, 1e-4)));
  return {
    rawDistance: distance, snpNoiseFloor: nf, debiasedDistance: Math.sqrt(debSq), effectiveFst: fst, splitTimeGenerations: gen, splitTimeKya: kya,
    splitTimeLowKya: kya * 0.5, splitTimeHighKya: kya * 2, expectedTenPcNnlsError: err, regime,
    rationale: `Split ~${kya.toFixed(1)} KYA [${(kya * 0.5).toFixed(1)}..${(kya * 2).toFixed(1)}], Fst=${fst.toFixed(4)}, err~${err.toFixed(3)} (${regime}).`,
  };
}

export function analyzeOpenBasisPane(o: OpenBasisPaneAnalysisOptions): OpenBasisPaneAnalysisResult {
  const bk = o.basisKind ?? 'open_smartpca', snpCount = o.snpCount ?? (bk === 'official_g25' ? C.officialG25NominalSnps : 470_077),
    sweep = computeRankTruncationSweep(o.target, o.sources, { minRank: o.minRank, maxRank: o.maxRank, adcPenalty: o.adcPenalty }),
    dim = sweep.maxRank, byGrp = new Map<string, OpenPcaSourceInput[]>(),
    bOpts = { snpCount, ne: o.ne, generationYears: o.generationYears, driftScale: o.driftScale, dimensions: dim },
    dDim = (a: readonly number[], b: readonly number[]) => { let s = 0; for (let k = 0; k < dim; k++) s += (a[k] - b[k]) ** 2; return Math.sqrt(s); };
  for (const s of o.sources) { const a = byGrp.get(s.group); if (a) a.push(s); else byGrp.set(s.group, [s]); }
  const cents = [...byGrp.entries()].map(([group, arr]) => ({ group, coords: Array.from({ length: dim }, (_, k) => arr.reduce((x, s) => x + s.coords[k], 0) / arr.length) })),
    closestDist = Math.min(...cents.map(c => dDim(o.target, c.coords))),
    closestSourceSplitBound = computePaneSplitTimeBound(closestDist, bOpts);
  let pairs: { i: number; j: number; d: number }[] = [], cut = Infinity;
  for (let i = 0; i < cents.length; i++) for (let j = i + 1; j < cents.length; j++) {
    const d = dDim(cents[i].coords, cents[j].coords);
    if (pairs.length < 64 || d < cut) {
      pairs.push({ i, j, d });
      if (pairs.length > 128) { pairs.sort((a, b) => a.d - b.d); pairs = pairs.slice(0, 64); cut = pairs[63].d; }
    }
  }
  pairs.sort((a, b) => a.d - b.d);
  const sourcePairBounds = pairs.slice(0, 64).map(p => ({ groupA: cents[p.i].group, groupB: cents[p.j].group, bound: computePaneSplitTimeBound(p.d, bOpts) })),
    minSourcePairSplitBound = sourcePairBounds[0]?.bound ?? null,
    snpFloor = computeSnpSamplingErrorFloor(snpCount, { dimensions: dim, pairwiseDistance: minSourcePairSplitBound?.rawDistance ?? closestDist, basisKind: bk });
  const baseReg = minSourcePairSplitBound?.regime ?? closestSourceSplitBound.regime;
  const overallReliability: PaneReliabilityRegime = sweep.stabilityClass === 'high_pc_overfit' ? 'recent_split_caution' : sweep.stabilityClass === 'moderate_drift' && baseReg === 'high_reliability' ? 'moderate_reliability' : baseReg;
  return { targetLabel: o.targetLabel?.trim() || 'Target', basisKind: bk, dimensions: dim, sweep, snpFloor, closestSourceSplitBound, minSourcePairSplitBound, sourcePairBounds, overallReliability, citations: C.citationIds.map(id => OPEN_BASIS_PANE_CITATIONS[id]) };
}
