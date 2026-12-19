import type { AncientCohort, CitationRecord, MapEpoch, RegionalWorldScopeId } from './types.js';
import { getHaplogroupEntry, HAPLOGROUP_MACRO_KEY, HAPLOGROUP_SUBCLADE_KEY, rollupSubcladesToMacro } from './haplogroups.js';
import { normalizeMtDnaMacroClade } from './mtdna.js';
import type { AncientMtDnaSiteRecord } from './mtdnaBaselinesRegistry.js';
import type { PrehistoricCohort, PrehistoricSliceId } from './prehistoricAtlasDecode.js';
import { cohortMatchesEpoch } from './solver.js';

const cit = (id: string, authors: string, year: number, title: string, journal: string, doi: string): CitationRecord => ({ id, authors, year, title, journal, doi, url: `https://doi.org/${doi}` });

export const SEX_BIASED_MOBILITY_CITATIONS: Readonly<Record<string, CitationRecord>> = (() => {
  const r = Object.create(null) as Record<string, CitationRecord>;
  r.guyon2025procB = cit('guyon2025procB', 'Guyon, L., Heyer, E., & Chaix, R.', 2025, 'Was descent in Neolithic and Bronze Age Europe patrilineal or bilateral?', 'Proceedings of the Royal Society B: Biological Sciences', '10.1098/rspb.2025.0815');
  r.seferidou2026matrilocality = cit('seferidou2026matrilocality', 'Seferidou, E., & Atag, G.', 2026, 'Exploring matrilocality in history: insights from ancient DNA', 'Evolutionary Human Sciences', '10.1017/ehs.2026.10046');
  r.cassidy2025durotriges = cit('cassidy2025durotriges', 'Cassidy, L. M., Russell, M., Smith, M., ..., & Bradley, D. G.', 2025, 'Continental influx and pervasive matrilocality in Iron Age Britain', 'Nature', '10.1038/s41586-024-08409-6');
  r.seielstad1998 = cit('seielstad1998', 'Seielstad, M. T., Minch, E., & Cavalli-Sforza, L. L.', 1998, 'Genetic evidence for a higher female migration rate in humans', 'Nature Genetics', '10.1038/3088');
  r.weircockerham1984 = cit('weircockerham1984', 'Weir, B. S., & Cockerham, C. C.', 1984, 'Estimating F-statistics for the analysis of population structure', 'Evolution', '10.1111/j.1558-5646.1984.tb05657.x');
  r.bhatia2013hudson = cit('bhatia2013hudson', 'Bhatia, G., Patterson, N., Sankararaman, S., & Price, A. L.', 2013, 'Estimating and interpreting F_ST: The impact of rare variants', 'Genome Research', '10.1101/gr.154831.113');
  return Object.freeze(r);
})();

export const SEX_BIASED_MOBILITY_CAVEAT =
  'Island-model m_f/m_m = (1/F_ST^mt - 1)/(1/F_ST^Y - 1) estimates effective (N_f m_f)/(N_m m_m); male reproductive skew (polygyny or founder bursts) lowers N_m alongside female exogamy (Guyon et al. 2025; Seferidou & Atag 2026). Equal-depth macro aggregation and n >= 5/site guard against resolution-mismatch artifacts.';

export type ResidenceRuleClass = 'Patrilocal' | 'Matrilocal' | 'Bilocal / Balanced' | 'Insufficient n';
export type FstEstimatorKind = 'weir_cockerham' | 'hudson';
export type MigrationRatioBoundaryStatus =
  | 'interior_exact'
  | 'both_near_zero_differentiation'
  | 'mt_near_zero_patrilocal_bound'
  | 'y_near_zero_matrilocal_bound'
  | 'fixed_differentiation_bound'
  | 'insufficient_data';

export interface UniparentalSiteInput {
  readonly id: string;
  readonly label?: string;
  readonly lat?: number;
  readonly lon?: number;
  readonly yN: number;
  readonly ySharesOrCounts: Readonly<Record<string, number>>;
  readonly mtN: number;
  readonly mtSharesOrCounts: Readonly<Record<string, number>>;
}
export interface SexBiasedMobilityOptions {
  readonly estimator?: FstEstimatorKind;
  readonly minSiteN?: number;
  readonly minSites?: number;
  readonly minTotalN?: number;
  readonly permutations?: number;
  readonly alpha?: number;
  readonly seed?: number;
}
export interface QualifiedSiteUniparentalSummary {
  readonly id: string;
  readonly label: string;
  readonly yN: number;
  readonly mtN: number;
  readonly neiDiversityY: number;
  readonly neiDiversityMt: number;
  readonly diversityRatioMtOverY: number | null;
  readonly topYMacro: string;
  readonly topMtMacro: string;
}
export interface HorizonSexBiasedMobilityResult {
  readonly horizonId: string;
  readonly horizonLabel: string;
  readonly classification: ResidenceRuleClass;
  readonly evidenceStrength: 'strong' | 'suggestive' | 'balanced' | 'underpowered';
  readonly estimator: FstEstimatorKind;
  readonly matchedResolutionDepth: 'macro';
  readonly totalInputSites: number;
  readonly qualifyingSites: number;
  readonly excludedSmallNSites: number;
  readonly totalYN: number;
  readonly totalMtN: number;
  readonly kYMacroObserved: number;
  readonly kMtMacroObserved: number;
  readonly fstY: number;
  readonly fstMt: number;
  readonly fstYWeirCockerham: number;
  readonly fstMtWeirCockerham: number;
  readonly fstYHudson: number;
  readonly fstMtHudson: number;
  readonly deltaFstYMinusMt: number;
  readonly meanNeiDiversityY: number;
  readonly meanNeiDiversityMt: number;
  readonly diversityRatioMtOverY: number | null;
  readonly mfOverMm: number | null;
  readonly log2MfOverMm: number | null;
  readonly ratioStatus: MigrationRatioBoundaryStatus;
  readonly fstYCi95: readonly [number, number] | null;
  readonly fstMtCi95: readonly [number, number] | null;
  readonly mfOverMmCi95: readonly [number, number] | null;
  readonly pValueYDifferentiation: number | null;
  readonly pValueMtDifferentiation: number | null;
  readonly pValueSexAsymmetry: number | null;
  readonly permutationsRun: number;
  readonly sites: readonly QualifiedSiteUniparentalSummary[];
  readonly interpretation: string;
  readonly caveat: string;
  readonly citations: readonly CitationRecord[];
}

interface SiteIntCounts { readonly id: string; readonly label: string; readonly n: number; readonly counts: ReadonlyMap<string, number>; }

const FST_ZERO_EPS = 1e-4;
const FST_INV_FLOOR = 0.005;
const FST_FIXED_CAP = 0.995;

function rng32(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x9e3779b9) >>> 0;
    let z = Math.imul(s ^ (s >>> 16), 0x85ebca6b) >>> 0;
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
    return ((z ^ (z >>> 16)) >>> 0) / 4294967296;
  };
}

let ySynMap: Map<string, string> | null = null;
function getYSyn(k: string): string | undefined {
  if (!ySynMap) {
    ySynMap = new Map();
    const put = (k0: string, m: string) => { const p = ySynMap!.get(k0); if (!p || (p === 'Other' && m !== 'Other')) ySynMap!.set(k0, m); };
    for (const e of [...HAPLOGROUP_MACRO_KEY, ...HAPLOGROUP_SUBCLADE_KEY]) {
      put(e.id.toLowerCase(), e.macroGroup);
      for (const s of e.synonyms) { const l = s.toLowerCase(); put(l, e.macroGroup); put(l.replace(/\*$/, ''), e.macroGroup); }
    }
  }
  const l = k.toLowerCase();
  return ySynMap.get(l) ?? ySynMap.get(l.replace(/\*$/, ''));
}

const Y_MACRO_RULES: readonly (readonly [RegExp, string])[] = [
  [/^E(?:1b1a|-M2\b|-M180|-M191|-V38|-P252|-U175)/i, 'E1b1a'],
  [/^E(?:1a|-M33\b)/i, 'E1a'], [/^E(?:2(?:\b|[a-z]|-)|-M75\b)/i, 'E2'],
  [/^E(?:1b1b|-M215|-M35|-V13|-V12|-V22|-V65|-M81|-M123|-M78|-Z827|-Z830)/i, 'E1b1b'],
  [/^R1b/i, 'R1b'], [/^R1a/i, 'R1a'], [/^R2/i, 'R2'], [/^R1(?:\*|$)/i, 'R1'],
  [/^I1/i, 'I1'], [/^I2/i, 'I2'], [/^J1/i, 'J1'], [/^J2/i, 'J2'],
  [/^G1(?:\b|[a-z]|-|\*|$)/i, 'G1'], [/^G2b/i, 'G2b'], [/^G2/i, 'G2a'], [/^N1c/i, 'N1c'],
  [/^(?:S(?:\/M|\d|-|\*|$)|M(?:[1-5](?:[a-z]|-|\*|$)|-|\*|$))/i, 'S/M'],
  [/^F\/K/i, 'F/K'], [/^(BT|CT|IJ|LT|NO)(?:\b|\d|-|\*|$)/i, '$1'],
];
function inferYMacroFallback(k: string): string | null {
  const s = k.trim();
  const syn = getYSyn(s); if (syn && syn !== 'Other') return syn;
  for (const [re, m] of Y_MACRO_RULES) { const hm = s.match(re); if (hm) return m === '$1' ? hm[1].toUpperCase() : m; }
  const hit = s.match(/^([ABCDEFGHIJKLNOPQT])(?:\d|-|\*|$)/i);
  return hit ? hit[1].toUpperCase() : null;
}

function normMap(acc: Record<string, number>, t: number): Readonly<Record<string, number>> {
  if (t <= 0) return {};
  const o: Record<string, number> = {}; for (const [k, v] of Object.entries(acc)) o[k] = v / t; return o;
}
function rollupYMacros(raw: Readonly<Record<string, number>>): Readonly<Record<string, number>> {
  const a: Record<string, number> = Object.create(null); let t = 0;
  for (const [k, v] of Object.entries(raw)) {
    if (!Number.isFinite(v) || v <= 0) continue;
    let m = getHaplogroupEntry(k)?.macroGroup;
    if (!m || m === 'Other') { const r = Object.keys(rollupSubcladesToMacro({ [k]: 1 }))[0]; m = r && r !== 'Other' ? r : (inferYMacroFallback(k) ?? 'Other'); }
    a[m] = (a[m] ?? 0) + v; t += v;
  }
  return normMap(a, t);
}
function rollupMtMacros(raw: Readonly<Record<string, number>>): Readonly<Record<string, number>> {
  const a: Record<string, number> = Object.create(null); let t = 0;
  for (const [k, v] of Object.entries(raw)) { if (!Number.isFinite(v) || v <= 0) continue; const m = normalizeMtDnaMacroClade(k) ?? 'Other'; a[m] = (a[m] ?? 0) + v; t += v; }
  return normMap(a, t);
}

function reconcileCounts(sh: Readonly<Record<string, number>>, n: number): Map<string, number> {
  const es = Object.entries(sh).filter(([, v]) => Number.isFinite(v) && v > 0).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])), out = new Map<string, number>();
  if (!es.length || n <= 0) return out;
  let sf = 0; const rs = es.map(([k, v]) => { const fl = Math.floor(v * n); sf += fl; return { k, fl, rm: v * n - fl }; });
  const df = n - sf; rs.sort((a, b) => b.rm - a.rm || a.k.localeCompare(b.k));
  for (let i = 0; i < rs.length; i++) { const c = rs[i].fl + (i < df ? 1 : 0); if (c > 0) out.set(rs[i].k, c); }
  return out;
}

export function computeUnbiasedNeiDiversity(counts: ReadonlyMap<string, number>, n: number): number {
  if (n < 2) return 0;
  let sq = 0; for (const c of counts.values()) sq += (c / n) ** 2;
  return Math.max(0, Math.min(1, (n / (n - 1)) * (1 - sq)));
}
export function computeHaploidWeirCockerhamFst(sites: readonly SiteIntCounts[]): number {
  const r = sites.length; if (r < 2) return 0;
  let nT = 0, sN2 = 0; const al = new Set<string>();
  for (const s of sites) { nT += s.n; sN2 += s.n * s.n; for (const a of s.counts.keys()) al.add(a); }
  const nc = (nT - sN2 / Math.max(1, nT)) / (r - 1);
  if (nT <= r || al.size <= 1 || nc <= 0) return 0;
  let num = 0, den = 0;
  for (const a of al) {
    const pB = sites.reduce((acc, s) => acc + (s.counts.get(a) ?? 0), 0) / nT; let ssb = 0, ssw = 0;
    for (const s of sites) { const p = (s.counts.get(a) ?? 0) / s.n; ssb += s.n * (p - pB) ** 2; ssw += s.n * p * (1 - p); }
    const msw = ssw / (nT - r), sB = (ssb / (r - 1) - msw) / nc; num += sB; den += sB + msw;
  }
  return den <= 1e-15 ? 0 : Math.max(-1, Math.min(1, num / den));
}
export function computeHaploidHudsonFst(sites: readonly SiteIntCounts[]): number {
  const r = sites.length, al = r >= 2 ? [...new Set(sites.flatMap(s => [...s.counts.keys()]))] : [];
  if (al.length <= 1) return 0;
  const fr = sites.map(s => Float64Array.from(al, a => (s.counts.get(a) ?? 0) / s.n)), h = sites.map(s => computeUnbiasedNeiDiversity(s.counts, s.n));
  let num = 0, den = 0;
  for (let i = 0; i < r; i++) for (let j = i + 1; j < r; j++) {
    let d2 = 0, cr = 0; for (let a = 0; a < al.length; a++) { d2 += (fr[i][a] - fr[j][a]) ** 2; cr += fr[i][a] * fr[j][a]; }
    num += 0.5 * d2 - h[i] / (2 * sites[i].n) - h[j] / (2 * sites[j].n); den += 1 - cr;
  }
  return den <= 1e-15 ? 0 : Math.max(-1, Math.min(1, num / den));
}
export function computeIslandMigrationRatio(fstY: number, fstMt: number): { readonly mfOverMm: number; readonly log2MfOverMm: number; readonly status: MigrationRatioBoundaryStatus } {
  if (!Number.isFinite(fstY) || !Number.isFinite(fstMt)) throw new RangeError('Non-finite F_ST');
  const y0 = fstY <= FST_ZERO_EPS, m0 = fstMt <= FST_ZERO_EPS;
  if (y0 && m0) return { mfOverMm: 1, log2MfOverMm: 0, status: 'both_near_zero_differentiation' };
  const status: MigrationRatioBoundaryStatus = m0 ? 'mt_near_zero_patrilocal_bound' : y0 ? 'y_near_zero_matrilocal_bound' : (fstY >= FST_FIXED_CAP || fstMt >= FST_FIXED_CAP) ? 'fixed_differentiation_bound' : 'interior_exact';
  const cl = (v: number) => 1 / Math.max(FST_INV_FLOOR, Math.min(FST_FIXED_CAP, v)) - 1, ratio = cl(fstMt) / cl(fstY);
  return { mfOverMm: ratio, log2MfOverMm: Math.log2(Math.max(1e-9, ratio)), status };
}

function gaussZ(rng: () => number): number { return Math.sqrt(-2 * Math.log(Math.max(1e-12, rng()))) * Math.cos(2 * Math.PI * rng()); }
function sampleBinom(n: number, p: number, rng: () => number): number {
  if (n <= 0 || p <= 0) return 0; if (p >= 1) return n;
  if (n <= 64) { let c = 0; for (let i = 0; i < n; i++) if (rng() < p) c++; return c; }
  const q = 1 - p, mu = n * p;
  if (mu < 12) { const lq = Math.log1p(-p); if (lq >= 0) return 0; let x = 0, k = 0; while ((k += Math.floor(Math.log(Math.max(1e-12, rng())) / lq) + 1) <= n) x++; return x; }
  return n * q < 12 ? n - sampleBinom(n, q, rng) : Math.max(0, Math.min(n, Math.round(mu + Math.sqrt(mu * q) * gaussZ(rng))));
}
function sampleHyper(nd: number, ks: number, np: number, rng: () => number): number {
  const lo = Math.max(0, nd - (np - ks)), hi = Math.min(nd, ks);
  if (lo >= hi) return lo;
  if (nd <= 64 || ks <= 64) {
    let a = nd <= 64 ? ks : nd, N = np, x = 0; const m = nd <= 64 ? nd : ks;
    for (let i = 0; i < m; i++) { if (rng() * N < a) { x++; a--; } N--; }
    return x;
  }
  const p = ks / np, mu = nd * p, v = mu * (1 - p) * ((np - nd) / Math.max(1, np - 1));
  return Math.max(lo, Math.min(hi, Math.round(mu + Math.sqrt(Math.max(0, v)) * gaussZ(rng))));
}
function permuteSites(sites: readonly SiteIntCounts[], rng: () => number): SiteIntCounts[] {
  const keys: string[] = [], pool: number[] = [], idx = new Map<string, number>(); let nTot = 0;
  for (const s of sites) { nTot += s.n; for (const [a, c] of s.counts) { let j = idx.get(a); if (j === undefined) { j = keys.length; idx.set(a, j); keys.push(a); pool.push(0); } pool[j] += c; } }
  const rem = pool.slice(); let remTot = nTot;
  return sites.map((s, si) => {
    const counts = new Map<string, number>();
    if (si === sites.length - 1) { for (let j = 0; j < keys.length; j++) if (rem[j] > 0) counts.set(keys[j], rem[j]); return { id: s.id, label: s.label, n: s.n, counts }; }
    let rd = s.n, rp = remTot;
    for (let j = 0; j < keys.length && rd > 0; j++) { const kj = rem[j]; if (kj <= 0) continue; const d = rp === kj ? rd : sampleHyper(rd, kj, rp, rng); if (d > 0) { counts.set(keys[j], d); rem[j] -= d; rd -= d; } rp -= kj; }
    remTot -= s.n; return { id: s.id, label: s.label, n: s.n, counts };
  });
}
function bootstrapSites(sites: readonly SiteIntCounts[], rng: () => number): SiteIntCounts[] {
  return sites.map(s => {
    const counts = new Map<string, number>(), ents = [...s.counts.entries()]; let rN = s.n, rC = s.n;
    for (let i = 0; i < ents.length && rN > 0; i++) { const [a, c] = ents[i], d = i === ents.length - 1 || rC <= c ? rN : sampleBinom(rN, c / rC, rng); if (d > 0) { counts.set(a, d); rN -= d; } rC -= c; }
    return { id: s.id, label: s.label, n: s.n, counts };
  });
}

function quant(sorted: readonly number[], q: number): number {
  const p = q * (sorted.length - 1); const lo = Math.floor(p);
  return sorted[lo] * (1 - p + lo) + sorted[Math.min(sorted.length - 1, lo + 1)] * (p - lo);
}

export function analyzeHorizonSexBiasedMobility(horizonId: string, horizonLabel: string, sites: readonly UniparentalSiteInput[], o: SexBiasedMobilityOptions = {}): HorizonSexBiasedMobilityResult {
  const est: FstEstimatorKind = o.estimator ?? 'weir_cockerham';
  if (est !== 'weir_cockerham' && est !== 'hudson') throw new RangeError(`Bad estimator: ${String(est)}`);
  const rN = o.minSiteN ?? 5, rS = o.minSites ?? 2, rT = o.minTotalN ?? 15, rP = o.permutations ?? 300, al = o.alpha ?? 0.05;
  if ([rN, rS, rT].some(x => !Number.isFinite(x) || x < 1) || !Number.isFinite(rP) || rP < 0 || !Number.isFinite(al) || al <= 0 || al >= 0.5) throw new RangeError('Bad mobility options');
  const mnN = Math.max(2, Math.round(rN)), mnS = Math.max(2, Math.round(rS)), mnT = Math.max(mnN * mnS, Math.round(rT)), prm = Math.max(0, Math.min(2000, Math.round(rP)));
  const yS: SiteIntCounts[] = [], mS: SiteIntCounts[] = [], su: QualifiedSiteUniparentalSummary[] = [], yK = new Set<string>(), mK = new Set<string>();
  let tY = 0, tM = 0, ex = 0;
  const top = (m: Map<string, number>) => [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
  for (const s of sites) {
    if (s.yN > 1e9 || s.mtN > 1e9) throw new RangeError('Site n > 1e9');
    const yN = Math.round(s.yN), mN = Math.round(s.mtN);
    if (!Number.isFinite(yN) || !Number.isFinite(mN) || yN < mnN || mN < mnN) { ex++; continue; }
    const yC = reconcileCounts(rollupYMacros(s.ySharesOrCounts), yN), mC = reconcileCounts(rollupMtMacros(s.mtSharesOrCounts), mN);
    if (!yC.size || !mC.size) { ex++; continue; }
    for (const k of yC.keys()) yK.add(k); for (const k of mC.keys()) mK.add(k);
    tY += yN; tM += mN; const lbl = s.label?.trim() || s.id, hY = computeUnbiasedNeiDiversity(yC, yN), hM = computeUnbiasedNeiDiversity(mC, mN);
    yS.push({ id: s.id, label: lbl, n: yN, counts: yC }); mS.push({ id: s.id, label: lbl, n: mN, counts: mC });
    su.push({ id: s.id, label: lbl, yN, mtN: mN, neiDiversityY: hY, neiDiversityMt: hM, diversityRatioMtOverY: hY > 1e-6 ? hM / hY : null, topYMacro: top(yC), topMtMacro: top(mC) });
  }
  const mHY = su.length ? su.reduce((a, x) => a + x.neiDiversityY, 0) / su.length : 0, mHM = su.length ? su.reduce((a, x) => a + x.neiDiversityMt, 0) / su.length : 0;
  const base = { horizonId, horizonLabel, estimator: est, matchedResolutionDepth: 'macro' as const, totalInputSites: sites.length, qualifyingSites: yS.length, excludedSmallNSites: ex, totalYN: tY, totalMtN: tM, kYMacroObserved: yK.size, kMtMacroObserved: mK.size, meanNeiDiversityY: mHY, meanNeiDiversityMt: mHM, diversityRatioMtOverY: mHY > 1e-6 ? mHM / mHY : null, sites: su, caveat: SEX_BIASED_MOBILITY_CAVEAT, citations: Object.values(SEX_BIASED_MOBILITY_CITATIONS) };
  if (yS.length < mnS || tY < mnT || tM < mnT) return { ...base, classification: 'Insufficient n', evidenceStrength: 'underpowered', fstY: 0, fstMt: 0, fstYWeirCockerham: 0, fstMtWeirCockerham: 0, fstYHudson: 0, fstMtHudson: 0, deltaFstYMinusMt: 0, mfOverMm: null, log2MfOverMm: null, ratioStatus: 'insufficient_data', fstYCi95: null, fstMtCi95: null, mfOverMmCi95: null, pValueYDifferentiation: null, pValueMtDifferentiation: null, pValueSexAsymmetry: null, permutationsRun: 0, interpretation: `Insufficient data (${yS.length}/${mnS} sites, Y=${tY}, mt=${tM}).` };
  const ef = (a: readonly SiteIntCounts[]) => est === 'hudson' ? computeHaploidHudsonFst(a) : computeHaploidWeirCockerhamFst(a),
    yW = computeHaploidWeirCockerhamFst(yS), mW = computeHaploidWeirCockerhamFst(mS), yH = computeHaploidHudsonFst(yS), mH = computeHaploidHudsonFst(mS),
    fY = est === 'hudson' ? yH : yW, fM = est === 'hudson' ? mH : mW, dF = fY - fM, rr = computeIslandMigrationRatio(fY, fM);
  let yCi: readonly [number, number] | null = null, mCi: readonly [number, number] | null = null, rCi: readonly [number, number] | null = null, pY: number | null = null, pM: number | null = null, pA: number | null = null;
  if (prm > 0) {
    let sd = o.seed ?? 0x811c9dc5;
    if (o.seed === undefined) { const k = `${horizonId}|${yS.map(x => `${x.id}:${x.n}`).join(',')}`; for (let i = 0; i < k.length; i++) sd = Math.imul(sd ^ k.charCodeAt(i), 0x01000193) >>> 0; }
    const rng = rng32(sd), rY = new Array<number>(prm), rM = new Array<number>(prm), rD = new Array<number>(prm), cl = (v: number) => Math.max(-1, Math.min(1, v));
    let gY = 0, gM = 0, gA = 0, sD = 0;
    for (let p = 0; p < prm; p++) {
      if (ef(permuteSites(yS, rng)) >= fY - 1e-12) gY++;
      if (ef(permuteSites(mS, rng)) >= fM - 1e-12) gM++;
      const by = ef(bootstrapSites(yS, rng)), bm = ef(bootstrapSites(mS, rng)); rY[p] = by; rM[p] = bm; rD[p] = by - bm; sD += by - bm;
    }
    const sY = [...rY].sort((a, b) => a - b), sM = [...rM].sort((a, b) => a - b), bY = quant(sY, 0.5) - fY, bM = quant(sM, 0.5) - fM, mD = sD / prm, lR = new Array<number>(prm);
    for (let p = 0; p < prm; p++) { if (Math.abs(rD[p] - mD) >= Math.abs(dF) - 1e-12) gA++; lR[p] = computeIslandMigrationRatio(cl(rY[p] - bY), cl(rM[p] - bM)).log2MfOverMm; }
    lR.sort((a, b) => a - b); const bL = quant(lR, 0.5) - rr.log2MfOverMm;
    yCi = [cl(quant(sY, 0.025) - bY), cl(quant(sY, 0.975) - bY)]; mCi = [cl(quant(sM, 0.025) - bM), cl(quant(sM, 0.975) - bM)]; rCi = [2 ** (quant(lR, 0.025) - bL), 2 ** (quant(lR, 0.975) - bL)];
    pY = (gY + 1) / (prm + 1); pM = (gM + 1) / (prm + 1); pA = (gA + 1) / (prm + 1);
  }
  const sig = pA === null ? Math.abs(dF) >= 0.04 : pA < al,
    cls: ResidenceRuleClass = dF > 0.02 && rr.mfOverMm >= 1.5 && sig ? 'Patrilocal' : dF < -0.02 && rr.mfOverMm <= 1 / 1.5 && sig ? 'Matrilocal' : 'Bilocal / Balanced',
    evS: HorizonSexBiasedMobilityResult['evidenceStrength'] = cls === 'Patrilocal' ? (pA !== null && pA < 0.01 && rr.mfOverMm >= 2.5 ? 'strong' : 'suggestive') : cls === 'Matrilocal' ? (pA !== null && pA < 0.01 && rr.mfOverMm <= 0.4 ? 'strong' : 'suggestive') : Math.abs(dF) >= 0.04 && (rr.mfOverMm >= 1.75 || rr.mfOverMm <= 0.57) ? 'suggestive' : 'balanced';
  return { ...base, classification: cls, evidenceStrength: evS, fstY: fY, fstMt: fM, fstYWeirCockerham: yW, fstMtWeirCockerham: mW, fstYHudson: yH, fstMtHudson: mH, deltaFstYMinusMt: dF, mfOverMm: rr.mfOverMm, log2MfOverMm: rr.log2MfOverMm, ratioStatus: rr.status, fstYCi95: yCi, fstMtCi95: mCi, mfOverMmCi95: rCi, pValueYDifferentiation: pY, pValueMtDifferentiation: pM, pValueSexAsymmetry: pA, permutationsRun: prm, interpretation: `${cls} (${yS.length} sites, F_ST^Y=${fY.toFixed(3)}, F_ST^mt=${fM.toFixed(3)}, m_f/m_m=${rr.mfOverMm.toFixed(2)}${pA !== null ? `, p=${pA.toFixed(4)}` : ''}).` };
}

export function analyzePrehistoricAtlasResidence(
  cs: readonly PrehistoricCohort[],
  o: SexBiasedMobilityOptions & { readonly groupBy?: 'slice' | 'horizon'; readonly worldScope?: RegionalWorldScopeId; readonly slice?: PrehistoricSliceId } = {},
): readonly HorizonSexBiasedMobilityResult[] {
  const gb = o.groupBy ?? 'slice', gs = new Map<string, { l: string; r: PrehistoricCohort[] }>();
  for (const c of cs) {
    if ((o.worldScope && c.worldScope !== o.worldScope) || (o.slice && c.slice !== o.slice)) continue;
    const k = gb === 'horizon' ? `${c.slice}::${c.horizonId}` : c.slice, g = gs.get(k);
    if (g) g.r.push(c); else gs.set(k, { l: gb === 'horizon' ? `${c.horizonLabel} (${c.slice})` : c.slice, r: [c] });
  }
  return [...gs.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([k, g]) =>
    analyzeHorizonSexBiasedMobility(k, g.l, g.r.map(c => ({ id: c.id, label: c.display, lat: c.lat, lon: c.lon, yN: c.yCalled, ySharesOrCounts: c.ySubcladeShares ?? {}, mtN: c.mtCalled, mtSharesOrCounts: c.mtSubcladeShares ?? {} })), o),
  );
}
const GEO_CANON: readonly (readonly [RegExp, string])[] = [
  [/^(?:england|scotland|wales|northern ireland|(?:great )?britain|uk|united kingdom|channel islands)$/, 'United Kingdom'],
  [/^(?:united states(?: of america)?|usa|us)$/, 'USA'], [/^(?:tibet|xinjiang|inner mongolia|china)$/, 'China'],
  [/^russia$/, 'Russia'], [/^bosnia(?: and |-)herzegovina$/, 'Bosnia-Herzegovina'], [/^czech(?: republic|ia)$/, 'Czechia'],
];
function normGeo(raw: string): { key: string; label: string } {
  const t = raw.trim().replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim(), l = t.toLowerCase();
  for (const [re, lb] of GEO_CANON) if (re.test(l)) return { key: lb.toLowerCase(), label: lb };
  return { key: l, label: t };
}
export function analyzeCorpusEpochResidence(
  ac: readonly AncientCohort[],
  ms: readonly AncientMtDnaSiteRecord[],
  o: SexBiasedMobilityOptions & { readonly epoch?: Exclude<MapEpoch, 'modern'>; readonly worldScope?: RegionalWorldScopeId } = {},
): readonly HorizonSexBiasedMobilityResult[] {
  const eps: readonly Exclude<MapEpoch, 'modern'>[] = o.epoch ? [o.epoch] : ['copper_bronze', 'iron_age', 'migration', 'medieval'];
  const add = (mp: Map<string, { l: string; n: number; s: Record<string, number> }>, rw: string, n: number, sh: Readonly<Record<string, number>>) => {
    const { key, label } = normGeo(rw); if (!key) return;
    const b = mp.get(key) ?? { l: label, n: 0, s: Object.create(null) as Record<string, number> }; b.n += n;
    for (const [cl, v] of Object.entries(sh)) if (Number.isFinite(v) && v > 0) b.s[cl] = (b.s[cl] ?? 0) + v * n;
    mp.set(key, b);
  };
  return eps.map(ep => {
    const yB = new Map<string, { l: string; n: number; s: Record<string, number> }>(), mB = new Map<string, { l: string; n: number; s: Record<string, number> }>();
    for (const c of ac) {
      if ((c.epoch ? c.epoch !== ep : !cohortMatchesEpoch(c, ep)) || (o.worldScope && c.worldScope && c.worldScope !== o.worldScope)) continue;
      let ySh: Readonly<Record<string, number>> | null = c.ySubcladeShares && Object.keys(c.ySubcladeShares).length ? c.ySubcladeShares : null;
      if (!ySh && c.yHaplogroups.length) { const eq: Record<string, number> = Object.create(null); for (const h of c.yHaplogroups) eq[h] = (eq[h] ?? 0) + 1 / c.yHaplogroups.length; ySh = eq; }
      if (ySh) add(yB, c.region, Math.max(1, Math.round(c.n * 0.5)), ySh);
    }
    for (const s of ms) if (s.epoch === ep && (!o.worldScope || s.worldScope === o.worldScope)) add(mB, s.country, Math.max(1, s.n), s.mtSubcladeShares);
    const st: UniparentalSiteInput[] = [];
    for (const [k, mb] of [...mB.entries()].sort((a, b) => a[0].localeCompare(b[0]))) { const yb = yB.get(k); if (yb) st.push({ id: `${ep}:${mb.l}`, label: mb.l, yN: yb.n, ySharesOrCounts: yb.s, mtN: mb.n, mtSharesOrCounts: mb.s }); }
    return analyzeHorizonSexBiasedMobility(ep, o.worldScope ? `${ep} (${o.worldScope})` : ep, st, o);
  });
}
