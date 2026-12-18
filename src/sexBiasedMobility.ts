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
  [/^E(?:1b1a|-M2\b|-M180|-M191|-V38|-P252|-U175)/i, 'E1b1a'], [/^E(?:1b1b|-V|-M|-Z)/i, 'E1b1b'],
  [/^R1b/i, 'R1b'], [/^R1a/i, 'R1a'], [/^R2/i, 'R2'], [/^I1/i, 'I1'], [/^I2/i, 'I2'], [/^J1/i, 'J1'], [/^J2/i, 'J2'],
  [/^G1(?:\b|[a-z]|-|\*|$)/i, 'G1'], [/^G2/i, 'G2a'], [/^N/i, 'N1c'],
  [/^(?:S(?:\/M|\d|-|\*|$)|M(?:[1-5](?:[a-z]|-|\*|$)|-|\*|$))/i, 'S/M'],
];
function inferYMacroFallback(k: string): string | null {
  const s = k.trim();
  const syn = getYSyn(s); if (syn) return syn;
  for (const [re, m] of Y_MACRO_RULES) if (re.test(s)) return m;
  const hit = s.match(/^([ABCDGHLOQT])(?:\d|-|\*|$)/i);
  return hit ? hit[1].toUpperCase() : null;
}

function normMap(acc: Record<string, number>, tot: number): Readonly<Record<string, number>> {
  if (tot <= 0) return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(acc)) out[k] = v / tot;
  return out;
}
function rollupYMacros(raw: Readonly<Record<string, number>>): Readonly<Record<string, number>> {
  const acc: Record<string, number> = Object.create(null); let tot = 0;
  for (const [k, v] of Object.entries(raw)) {
    if (!Number.isFinite(v) || v <= 0) continue;
    let m = getHaplogroupEntry(k)?.macroGroup;
    if (!m) { const r = Object.keys(rollupSubcladesToMacro({ [k]: 1 }))[0]; m = r && r !== 'Other' ? r : (inferYMacroFallback(k) ?? 'Other'); }
    acc[m] = (acc[m] ?? 0) + v; tot += v;
  }
  return normMap(acc, tot);
}
function rollupMtMacros(raw: Readonly<Record<string, number>>): Readonly<Record<string, number>> {
  const acc: Record<string, number> = Object.create(null); let tot = 0;
  for (const [k, v] of Object.entries(raw)) {
    if (!Number.isFinite(v) || v <= 0) continue;
    const m = normalizeMtDnaMacroClade(k) ?? 'Other';
    acc[m] = (acc[m] ?? 0) + v; tot += v;
  }
  return normMap(acc, tot);
}

function reconcileCounts(shares: Readonly<Record<string, number>>, n: number): Map<string, number> {
  const entries = Object.entries(shares).filter(([, v]) => Number.isFinite(v) && v > 0).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const out = new Map<string, number>();
  if (!entries.length || n <= 0) return out;
  let sumFl = 0;
  const rows = entries.map(([key, sh]) => { const fl = Math.floor(sh * n); sumFl += fl; return { key, fl, rem: sh * n - fl }; });
  const def = n - sumFl;
  rows.sort((a, b) => b.rem - a.rem || a.key.localeCompare(b.key));
  for (let i = 0; i < rows.length; i++) { const c = rows[i].fl + (i < def ? 1 : 0); if (c > 0) out.set(rows[i].key, c); }
  return out;
}

export function computeUnbiasedNeiDiversity(counts: ReadonlyMap<string, number>, n: number): number {
  if (n < 2) return 0;
  let sq = 0; for (const c of counts.values()) sq += (c / n) ** 2;
  return Math.max(0, Math.min(1, (n / (n - 1)) * (1 - sq)));
}

export function computeHaploidWeirCockerhamFst(sites: readonly SiteIntCounts[]): number {
  const r = sites.length;
  if (r < 2) return 0;
  let nTot = 0; let sumN2 = 0; const alleles = new Set<string>();
  for (const s of sites) { nTot += s.n; sumN2 += s.n * s.n; for (const a of s.counts.keys()) alleles.add(a); }
  const nc = (nTot - sumN2 / Math.max(1, nTot)) / (r - 1);
  if (nTot <= r || alleles.size <= 1 || nc <= 0) return 0;
  let num = 0; let den = 0;
  for (const a of alleles) {
    const pBar = sites.reduce((acc, s) => acc + (s.counts.get(a) ?? 0), 0) / nTot;
    let ssb = 0; let ssw = 0;
    for (const s of sites) { const p = (s.counts.get(a) ?? 0) / s.n; ssb += s.n * (p - pBar) ** 2; ssw += s.n * p * (1 - p); }
    const msw = ssw / (nTot - r); const sigB = (ssb / (r - 1) - msw) / nc;
    num += sigB; den += sigB + msw;
  }
  return den <= 1e-15 ? 0 : Math.max(-1, Math.min(1, num / den));
}

export function computeHaploidHudsonFst(sites: readonly SiteIntCounts[]): number {
  const r = sites.length;
  const al = r >= 2 ? [...new Set(sites.flatMap(s => [...s.counts.keys()]))] : [];
  if (al.length <= 1) return 0;
  const fr = sites.map(s => Float64Array.from(al, a => (s.counts.get(a) ?? 0) / s.n));
  const h = sites.map(s => computeUnbiasedNeiDiversity(s.counts, s.n));
  let num = 0; let den = 0;
  for (let i = 0; i < r; i++) for (let j = i + 1; j < r; j++) {
    let d2 = 0; let cr = 0;
    for (let a = 0; a < al.length; a++) { d2 += (fr[i][a] - fr[j][a]) ** 2; cr += fr[i][a] * fr[j][a]; }
    num += 0.5 * d2 - h[i] / (2 * sites[i].n) - h[j] / (2 * sites[j].n); den += 1 - cr;
  }
  return den <= 1e-15 ? 0 : Math.max(-1, Math.min(1, num / den));
}

export function computeIslandMigrationRatio(fstY: number, fstMt: number): { readonly mfOverMm: number; readonly log2MfOverMm: number; readonly status: MigrationRatioBoundaryStatus } {
  if (!Number.isFinite(fstY) || !Number.isFinite(fstMt)) throw new RangeError('Non-finite F_ST');
  const y0 = fstY <= FST_ZERO_EPS; const m0 = fstMt <= FST_ZERO_EPS;
  if (y0 && m0) return { mfOverMm: 1, log2MfOverMm: 0, status: 'both_near_zero_differentiation' };
  const status: MigrationRatioBoundaryStatus = m0 ? 'mt_near_zero_patrilocal_bound' : y0 ? 'y_near_zero_matrilocal_bound' : (fstY >= FST_FIXED_CAP || fstMt >= FST_FIXED_CAP) ? 'fixed_differentiation_bound' : 'interior_exact';
  const cl = (v: number) => 1 / Math.max(FST_INV_FLOOR, Math.min(FST_FIXED_CAP, v)) - 1;
  const ratio = cl(fstMt) / cl(fstY);
  return { mfOverMm: ratio, log2MfOverMm: Math.log2(Math.max(1e-9, ratio)), status };
}

function permuteSites(sites: readonly SiteIntCounts[], rng: () => number): SiteIntCounts[] {
  const pool: string[] = [];
  for (const s of sites) for (const [a, c] of s.counts) for (let i = 0; i < c; i++) pool.push(a);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  let cur = 0;
  return sites.map(s => {
    const counts = new Map<string, number>();
    for (let i = 0; i < s.n; i++) { const a = pool[cur++]; counts.set(a, (counts.get(a) ?? 0) + 1); }
    return { id: s.id, label: s.label, n: s.n, counts };
  });
}

function bootstrapSites(sites: readonly SiteIntCounts[], rng: () => number): SiteIntCounts[] {
  return sites.map(s => {
    const keys: string[] = []; const cdf: number[] = []; let acc = 0;
    for (const [a, c] of s.counts) { keys.push(a); acc += c / s.n; cdf.push(acc); }
    if (cdf.length) cdf[cdf.length - 1] = 1;
    const counts = new Map<string, number>();
    for (let i = 0; i < s.n; i++) {
      const u = rng(); let k = 0; while (k < cdf.length - 1 && u > cdf[k]) k++;
      counts.set(keys[k], (counts.get(keys[k]) ?? 0) + 1);
    }
    return { id: s.id, label: s.label, n: s.n, counts };
  });
}

function quant(sorted: readonly number[], q: number): number {
  const p = q * (sorted.length - 1); const lo = Math.floor(p);
  return sorted[lo] * (1 - p + lo) + sorted[Math.min(sorted.length - 1, lo + 1)] * (p - lo);
}

/** Classify horizon residence rules (`Patrilocal | Matrilocal | Bilocal / Balanced | Insufficient n`). */
export function analyzeHorizonSexBiasedMobility(
  horizonId: string,
  horizonLabel: string,
  sites: readonly UniparentalSiteInput[],
  o: SexBiasedMobilityOptions = {},
): HorizonSexBiasedMobilityResult {
  const estimator: FstEstimatorKind = o.estimator ?? 'weir_cockerham';
  if (estimator !== 'weir_cockerham' && estimator !== 'hudson') throw new RangeError(`Bad estimator: ${String(estimator)}`);
  const rN = o.minSiteN ?? 5; const rS = o.minSites ?? 2; const rT = o.minTotalN ?? 15; const rP = o.permutations ?? 300; const alpha = o.alpha ?? 0.05;
  if (!Number.isFinite(rN) || rN < 1 || !Number.isFinite(rS) || rS < 1 || !Number.isFinite(rT) || rT < 1 || !Number.isFinite(rP) || rP < 0 || !Number.isFinite(alpha) || alpha <= 0 || alpha >= 0.5) throw new RangeError('Bad mobility options');
  const minSiteN = Math.max(2, Math.round(rN)); const minSites = Math.max(2, Math.round(rS));
  const minTotalN = Math.max(minSiteN * minSites, Math.round(rT)); const perms = Math.max(0, Math.min(2000, Math.round(rP)));

  const ySites: SiteIntCounts[] = []; const mtSites: SiteIntCounts[] = [];
  const summaries: QualifiedSiteUniparentalSummary[] = [];
  const ySet = new Set<string>(); const mtSet = new Set<string>();
  let totalYN = 0; let totalMtN = 0; let excluded = 0;
  for (const s of sites) {
    const yN = Math.round(s.yN); const mtN = Math.round(s.mtN);
    if (!Number.isFinite(yN) || !Number.isFinite(mtN) || yN < minSiteN || mtN < minSiteN) { excluded++; continue; }
    const yC = reconcileCounts(rollupYMacros(s.ySharesOrCounts), yN);
    const mtC = reconcileCounts(rollupMtMacros(s.mtSharesOrCounts), mtN);
    if (!yC.size || !mtC.size) { excluded++; continue; }
    for (const k of yC.keys()) ySet.add(k);
    for (const k of mtC.keys()) mtSet.add(k);
    totalYN += yN; totalMtN += mtN;
    const label = s.label?.trim() || s.id;
    ySites.push({ id: s.id, label, n: yN, counts: yC }); mtSites.push({ id: s.id, label, n: mtN, counts: mtC });
    const hY = computeUnbiasedNeiDiversity(yC, yN); const hM = computeUnbiasedNeiDiversity(mtC, mtN);
    const topOf = (m: Map<string, number>) => [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
    summaries.push({ id: s.id, label, yN, mtN, neiDiversityY: hY, neiDiversityMt: hM, diversityRatioMtOverY: hY > 1e-6 ? hM / hY : null, topYMacro: topOf(yC), topMtMacro: topOf(mtC) });
  }
  const meanHY = summaries.length ? summaries.reduce((a, x) => a + x.neiDiversityY, 0) / summaries.length : 0;
  const meanHM = summaries.length ? summaries.reduce((a, x) => a + x.neiDiversityMt, 0) / summaries.length : 0;
  const divRatio = meanHY > 1e-6 ? meanHM / meanHY : null;
  const base = {
    horizonId, horizonLabel, estimator, matchedResolutionDepth: 'macro' as const,
    totalInputSites: sites.length, qualifyingSites: ySites.length, excludedSmallNSites: excluded,
    totalYN, totalMtN, kYMacroObserved: ySet.size, kMtMacroObserved: mtSet.size,
    meanNeiDiversityY: meanHY, meanNeiDiversityMt: meanHM, diversityRatioMtOverY: divRatio,
    sites: summaries, caveat: SEX_BIASED_MOBILITY_CAVEAT, citations: Object.values(SEX_BIASED_MOBILITY_CITATIONS),
  };
  if (ySites.length < minSites || totalYN < minTotalN || totalMtN < minTotalN) {
    return {
      ...base, classification: 'Insufficient n', evidenceStrength: 'underpowered',
      fstY: 0, fstMt: 0, fstYWeirCockerham: 0, fstMtWeirCockerham: 0, fstYHudson: 0, fstMtHudson: 0, deltaFstYMinusMt: 0,
      mfOverMm: null, log2MfOverMm: null, ratioStatus: 'insufficient_data',
      fstYCi95: null, fstMtCi95: null, mfOverMmCi95: null, pValueYDifferentiation: null, pValueMtDifferentiation: null, pValueSexAsymmetry: null, permutationsRun: 0,
      interpretation: `Insufficient data (${ySites.length}/${minSites} sites, Y=${totalYN}, mt=${totalMtN}).`,
    };
  }

  const estFn = (arr: readonly SiteIntCounts[]) => estimator === 'hudson' ? computeHaploidHudsonFst(arr) : computeHaploidWeirCockerhamFst(arr);
  const fstYWc = computeHaploidWeirCockerhamFst(ySites); const fstMtWc = computeHaploidWeirCockerhamFst(mtSites);
  const fstYHud = computeHaploidHudsonFst(ySites); const fstMtHud = computeHaploidHudsonFst(mtSites);
  const fstY = estimator === 'hudson' ? fstYHud : fstYWc; const fstMt = estimator === 'hudson' ? fstMtHud : fstMtWc;
  const deltaFst = fstY - fstMt; const ratioRes = computeIslandMigrationRatio(fstY, fstMt);
  let fstYCi95: readonly [number, number] | null = null; let fstMtCi95: readonly [number, number] | null = null; let mfOverMmCi95: readonly [number, number] | null = null;
  let pY: number | null = null; let pMt: number | null = null; let pAsym: number | null = null;
  if (perms > 0) {
    let seed = o.seed ?? 0x811c9dc5;
    if (o.seed === undefined) { const k = `${horizonId}|${ySites.map(x => `${x.id}:${x.n}`).join(',')}`; for (let i = 0; i < k.length; i++) seed = Math.imul(seed ^ k.charCodeAt(i), 0x01000193) >>> 0; }
    const rng = rng32(seed); let geY = 0; let geM = 0; let geA = 0;
    const bY = new Array<number>(perms); const bM = new Array<number>(perms); const bR = new Array<number>(perms);
    for (let p = 0; p < perms; p++) {
      if (estFn(permuteSites(ySites, rng)) >= fstY - 1e-12) geY++;
      if (estFn(permuteSites(mtSites, rng)) >= fstMt - 1e-12) geM++;
      const by = estFn(bootstrapSites(ySites, rng)); const bm = estFn(bootstrapSites(mtSites, rng));
      bY[p] = by; bM[p] = bm; bR[p] = computeIslandMigrationRatio(by, bm).mfOverMm;
      if (Math.abs(by - bm - deltaFst) >= Math.abs(deltaFst) - 1e-12) geA++;
    }
    bY.sort((a, b) => a - b); bM.sort((a, b) => a - b); bR.sort((a, b) => a - b);
    fstYCi95 = [quant(bY, 0.025), quant(bY, 0.975)]; fstMtCi95 = [quant(bM, 0.025), quant(bM, 0.975)]; mfOverMmCi95 = [quant(bR, 0.025), quant(bR, 0.975)];
    pY = (geY + 1) / (perms + 1); pMt = (geM + 1) / (perms + 1); pAsym = (geA + 1) / (perms + 1);
  }
  const sig = pAsym === null ? Math.abs(deltaFst) >= 0.04 : pAsym < alpha;
  const classification: ResidenceRuleClass = deltaFst > 0.02 && ratioRes.mfOverMm >= 1.5 && sig ? 'Patrilocal'
    : deltaFst < -0.02 && ratioRes.mfOverMm <= 1 / 1.5 && sig ? 'Matrilocal' : 'Bilocal / Balanced';
  const evidenceStrength: HorizonSexBiasedMobilityResult['evidenceStrength'] =
    classification === 'Patrilocal' ? (pAsym !== null && pAsym < 0.01 && ratioRes.mfOverMm >= 2.5 ? 'strong' : 'suggestive')
      : classification === 'Matrilocal' ? (pAsym !== null && pAsym < 0.01 && ratioRes.mfOverMm <= 0.4 ? 'strong' : 'suggestive')
        : Math.abs(deltaFst) >= 0.04 && (ratioRes.mfOverMm >= 1.75 || ratioRes.mfOverMm <= 0.57) ? 'suggestive' : 'balanced';
  return {
    ...base, classification, evidenceStrength, fstY, fstMt,
    fstYWeirCockerham: fstYWc, fstMtWeirCockerham: fstMtWc, fstYHudson: fstYHud, fstMtHudson: fstMtHud,
    deltaFstYMinusMt: deltaFst, mfOverMm: ratioRes.mfOverMm, log2MfOverMm: ratioRes.log2MfOverMm, ratioStatus: ratioRes.status,
    fstYCi95, fstMtCi95, mfOverMmCi95, pValueYDifferentiation: pY, pValueMtDifferentiation: pMt, pValueSexAsymmetry: pAsym, permutationsRun: perms,
    interpretation: `${classification} (${ySites.length} sites, F_ST^Y=${fstY.toFixed(3)}, F_ST^mt=${fstMt.toFixed(3)}, m_f/m_m=${ratioRes.mfOverMm.toFixed(2)}${pAsym !== null ? `, p=${pAsym.toFixed(4)}` : ''}).`,
  };
}

/** Analyze residence rules directly on M26-2 Prehistoric Atlas (`S1..S5`) cohorts. */
export function analyzePrehistoricAtlasResidence(
  prehistoricCohorts: readonly PrehistoricCohort[],
  options: SexBiasedMobilityOptions & { readonly groupBy?: 'slice' | 'horizon'; readonly worldScope?: RegionalWorldScopeId; readonly slice?: PrehistoricSliceId } = {},
): readonly HorizonSexBiasedMobilityResult[] {
  const grpBy = options.groupBy ?? 'slice';
  const groups = new Map<string, { label: string; rows: PrehistoricCohort[] }>();
  for (const c of prehistoricCohorts) {
    if (options.worldScope && c.worldScope !== options.worldScope) continue;
    if (options.slice && c.slice !== options.slice) continue;
    const key = grpBy === 'horizon' ? `${c.slice}::${c.horizonId}` : c.slice;
    const label = grpBy === 'horizon' ? `${c.horizonLabel} (${c.slice})` : c.slice;
    const g = groups.get(key);
    if (g) g.rows.push(c); else groups.set(key, { label, rows: [c] });
  }
  return [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([key, g]) =>
    analyzeHorizonSexBiasedMobility(key, g.label, g.rows.map(c => ({
      id: c.id, label: c.display, lat: c.lat, lon: c.lon,
      yN: c.yCalled, ySharesOrCounts: c.ySubcladeShares ?? {}, mtN: c.mtCalled, mtSharesOrCounts: c.mtSubcladeShares ?? {},
    })), options),
  );
}

export function analyzeCorpusEpochResidence(
  ancientCohorts: readonly AncientCohort[],
  ancientMtSites: readonly AncientMtDnaSiteRecord[],
  options: SexBiasedMobilityOptions & { readonly epoch?: Exclude<MapEpoch, 'modern'>; readonly worldScope?: RegionalWorldScopeId } = {},
): readonly HorizonSexBiasedMobilityResult[] {
  const epochs: readonly Exclude<MapEpoch, 'modern'>[] = options.epoch ? [options.epoch] : ['copper_bronze', 'iron_age', 'migration', 'medieval'];
  const addBucket = (map: Map<string, { label: string; n: number; shares: Record<string, number> }>, rawLabel: string, n: number, sh: Readonly<Record<string, number>>) => {
    const key = rawLabel.trim().toLowerCase();
    if (!key) return;
    const b = map.get(key) ?? { label: rawLabel.trim(), n: 0, shares: Object.create(null) as Record<string, number> };
    b.n += n;
    for (const [cl, v] of Object.entries(sh)) if (Number.isFinite(v) && v > 0) b.shares[cl] = (b.shares[cl] ?? 0) + v * n;
    map.set(key, b);
  };
  return epochs.map(ep => {
    const yByC = new Map<string, { label: string; n: number; shares: Record<string, number> }>();
    const mtByC = new Map<string, { label: string; n: number; shares: Record<string, number> }>();
    for (const c of ancientCohorts) {
      if ((c.epoch ? c.epoch !== ep : !cohortMatchesEpoch(c, ep)) || (options.worldScope && c.worldScope && c.worldScope !== options.worldScope)) continue;
      let ySh: Readonly<Record<string, number>> | null = c.ySubcladeShares && Object.keys(c.ySubcladeShares).length ? c.ySubcladeShares : null;
      if (!ySh && c.yHaplogroups.length) {
        const eq: Record<string, number> = Object.create(null);
        for (const h of c.yHaplogroups) eq[h] = (eq[h] ?? 0) + 1 / c.yHaplogroups.length;
        ySh = eq;
      }
      if (ySh) addBucket(yByC, c.region, Math.max(1, c.n), ySh);
    }
    for (const s of ancientMtSites) if (s.epoch === ep && (!options.worldScope || s.worldScope === options.worldScope)) addBucket(mtByC, s.country, Math.max(1, s.n), s.mtSubcladeShares);
    const sites: UniparentalSiteInput[] = [];
    for (const [k, mb] of [...mtByC.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
      const yb = yByC.get(k);
      if (yb) sites.push({ id: `${ep}:${mb.label}`, label: mb.label, yN: yb.n, ySharesOrCounts: yb.shares, mtN: mb.n, mtSharesOrCounts: mb.shares });
    }
    return analyzeHorizonSexBiasedMobility(ep, options.worldScope ? `${ep} (${options.worldScope})` : ep, sites, options);
  });
}
