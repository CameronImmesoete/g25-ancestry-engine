import type { CitationRecord, ParsedRawGenome, RawGenomeVendor } from './types.js';
import { decodeUtf8Bytes, inflateRawBase64 } from './inflateRaw.js';
import { MAX_GENOME_LINES } from './genome.js';
import { normalizeMtDnaMacroClade, type MtDnaMacroClade } from './mtdna.js';
import {
  PHYLOTREE_MAX_INFLATED_BYTES,
  PHYLOTREE_PAYLOAD_SHA256,
  PHYLOTREE_SHARD_B64,
  PHYLOTREE_SHARD_MAGIC,
  PHYLOTREE_SHARD_META,
} from './phylotreeAuditorShard.js';

export { PHYLOTREE_MAX_INFLATED_BYTES, PHYLOTREE_PAYLOAD_SHA256, PHYLOTREE_SHARD_MAGIC, PHYLOTREE_SHARD_META };

const cit = (id: string, authors: string, year: number, title: string, journal: string, doi: string): CitationRecord => ({ id, authors, year, title, journal, doi, url: `https://doi.org/${doi}` });

export const PHYLOTREE_AUDITOR_CITATIONS: Readonly<Record<string, CitationRecord>> = (() => {
  const r = Object.create(null) as Record<string, CitationRecord>;
  r.andrews1999 = cit('andrews1999', 'Andrews, R. M., Kubacka, I., Chinnery, P. F., ..., & Howell, N.', 1999, 'Reanalysis and revision of the Cambridge reference sequence for human mitochondrial DNA', 'Nature Genetics', '10.1038/13779');
  r.vanoven2009 = cit('vanoven2009', 'van Oven, M., & Kayser, M.', 2009, 'Updated comprehensive phylogenetic tree of global human mitochondrial DNA variation', 'Human Mutation', '10.1002/humu.20921');
  r.vanoven2015 = cit('vanoven2015', 'van Oven, M.', 2015, 'PhyloTree Build 17: Growing the human mitochondrial DNA tree', 'Forensic Science International: Genetics Supplement Series', '10.1016/j.fsigss.2015.09.155');
  r.soares2009 = cit('soares2009', 'Soares, P., Ermini, L., Thomson, N., ..., & Richards, M. B.', 2009, 'Correcting for Purifying Selection: An Improved Human Mitochondrial Molecular Clock', 'The American Journal of Human Genetics', '10.1016/j.ajhg.2009.05.001');
  r.weissensteiner2016haplogrep2 = cit('weissensteiner2016haplogrep2', 'Weissensteiner, H., Pacher, D., Kloss-Brandstatter, A., ..., & Schonherr, S.', 2016, 'HaploGrep 2: mitochondrial haplogroup classification in the era of high-throughput sequencing', 'Nucleic Acids Research', '10.1093/nar/gkw233');
  r.schonherr2023haplogrep3 = cit('schonherr2023haplogrep3', 'Schonherr, S., Weissensteiner, H., Kronenberg, F., & Forer, L.', 2023, 'Haplogrep 3 - an interactive haplogroup classification and analysis platform', 'Nucleic Acids Research', '10.1093/nar/gkad284');
  r.briggs2007adna = cit('briggs2007adna', 'Briggs, A. W., Stenzel, U., Johnson, P. L. F., ..., & Paabo, S.', 2007, 'Patterns of damage in genomic DNA sequences from a Neandertal', 'Proceedings of the National Academy of Sciences', '10.1073/pnas.0704665104');
  return Object.freeze(r);
})();

export const PHYLOTREE_NON_CLINICAL_NOTICE =
  'Educational maternal phylogeny and ancient-DNA auditing only (MIT-licensed PhyloTree 17.3 rCRS backbone, 100% client-side, zero upload). Non-clinical; never evaluates disease pathogenicity.';

export const PHYLOTREE_EXCLUDED_HOTSPOTS: ReadonlySet<string> = new Set([
  '309.1C', '309.2C', '309.3C', '315.1C', '315.2C', '523d', '524d', '3107d',
  '16182C', '16183C', '16193.1C', '16193.2C', '16519C', '16519T', '16519A', '16519G',
]);

const MAX_CAP = 2 * 1024 * 1024;
const RCRS_LEN = 16569;
const RCRS_BYTES = Math.ceil(RCRS_LEN / 4);
const DEF_W = 10;
const REC_THRESH = 3.5;
const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);
const BASES: readonly ('A' | 'C' | 'G' | 'T')[] = ['A', 'C', 'G', 'T'];

export interface PhylotreeNode {
  readonly index: number;
  readonly name: string;
  readonly parentIndex: number;
  readonly depth: number;
  readonly macroClade: MtDnaMacroClade;
  readonly branchPolys: readonly string[];
  readonly expectedPolys: readonly string[];
  readonly expectedPosArray: readonly number[];
  readonly expectedWeightTotal: number;
  readonly reversionMarkers: readonly string[];
}
export interface PhylotreeIndelRule { readonly errorTokens: readonly string[]; readonly expectedTokens: readonly string[]; }
export interface PhylotreeBackbone {
  readonly meta: typeof PHYLOTREE_SHARD_META;
  readonly rcrsBytes: Uint8Array;
  readonly nodes: readonly PhylotreeNode[];
  readonly nodeByName: ReadonlyMap<string, PhylotreeNode>;
  readonly weights: ReadonlyMap<string, number>;
  readonly indelRules: readonly PhylotreeIndelRule[];
}
export interface ParsedRcrsVariants {
  readonly sampleId: string | null;
  readonly scoringVariants: readonly string[];
  readonly hotspotVariants: readonly string[];
  readonly referenceMatches: readonly string[];
  readonly ignoredTokens: readonly string[];
  readonly normalizedRulesApplied: readonly { readonly from: string; readonly to: string }[];
}
export interface RawGenomeMtExtraction {
  readonly vendor: RawGenomeVendor;
  readonly hasMtDna: boolean;
  readonly mtLinesScanned: number;
  readonly calledPositions: number;
  readonly variants: readonly string[];
  readonly assayedPositions: ReadonlySet<number>;
  readonly truncated: boolean;
  readonly note: string;
}
export interface VariantAuditEntry {
  readonly variant: string;
  readonly pos: number;
  readonly rcrsBase: string;
  readonly weight: number;
  readonly isHotspot: boolean;
  readonly isRecurrent: boolean;
  readonly deaminationType: 'C->T' | 'G->A' | null;
}
export interface AdnaDeaminationAudit {
  readonly totalDeaminationTransitions: number;
  readonly expectedDeaminationTransitions: readonly string[];
  readonly privateDeaminationTransitions: readonly VariantAuditEntry[];
  readonly privateExtraSnpCount: number;
  readonly privateDeaminationFraction: number;
  readonly riskLevel: 'low' | 'moderate' | 'high';
  readonly damageMaskedTopHaplogroup: string | null;
  readonly damageMaskedQuality: number | null;
  readonly callStableAfterDamageMask: boolean;
  readonly note: string;
}
export interface PhylotreeCandidateHit {
  readonly haplogroup: string;
  readonly macroClade: MtDnaMacroClade;
  readonly kulczynskiQuality: number;
  readonly unweightedKulczynski: number;
  readonly recallWeighted: number;
  readonly precisionWeighted: number;
  readonly foundCount: number;
  readonly expectedCount: number;
  readonly sampleCount: number;
  readonly foundExpected: readonly VariantAuditEntry[];
  readonly missingExpected: readonly VariantAuditEntry[];
  readonly privateExtra: readonly VariantAuditEntry[];
  readonly lineagePath: readonly string[];
  readonly reversionMarkersOnLineage: readonly string[];
}
export interface PhylotreeAuditOptions {
  readonly sampleId?: string;
  readonly assayedPositions?: ReadonlySet<number>;
  readonly rangePreset?: 'full' | 'hvr1' | 'hvr1_hvr2';
  readonly maxCandidates?: number;
}
export interface PhylotreeAuditResult {
  readonly sampleId: string;
  readonly treeVersion: string;
  readonly backboneBranchCount: number;
  readonly backboneResolutionNote: string;
  readonly rangeMode: 'full_mtgenome' | 'hvr1' | 'hvr1_hvr2' | 'microarray_assayed_mask';
  readonly assayedPositionCount: number;
  readonly parsedInput: ParsedRcrsVariants;
  readonly topHit: PhylotreeCandidateHit;
  readonly candidates: readonly PhylotreeCandidateHit[];
  readonly hotspotAudit: readonly VariantAuditEntry[];
  readonly recurrentMutationsAudit: readonly VariantAuditEntry[];
  readonly adnaDamageAudit: AdnaDeaminationAudit;
  readonly nonClinicalNotice: string;
  readonly citations: readonly CitationRecord[];
}

let cachedBackbone: PhylotreeBackbone | null = null;

function u32le(b: Uint8Array, o: number): number {
  return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0;
}

export function getRcrsBaseAt(rcrsBytes: Uint8Array, pos: number): 'A' | 'C' | 'G' | 'T' | 'N' {
  if (!Number.isInteger(pos) || pos < 1 || pos > RCRS_LEN) throw new RangeError(`Bad rCRS pos`);
  if (pos === 3107) return 'N';
  const i = pos - 1;
  return BASES[(rcrsBytes[i >>> 2] >>> ((i & 3) * 2)) & 3];
}
function polyPos(poly: string): number {
  let n = 0; let i = 0;
  while (i < poly.length) { const c = poly.charCodeAt(i) - 48; if (c < 0 || c > 9) break; n = n * 10 + c; i++; }
  return i > 0 ? n : 0;
}
export function isExcludedHotspotVariant(v: string): boolean {
  return PHYLOTREE_EXCLUDED_HOTSPOTS.has(v) || /^16519[ACGT]$/.test(v) || /^(?:309|315|16193)\.\d+C$/.test(v);
}
function resolveNodeMacro(name: string): MtDnaMacroClade {
  const direct = normalizeMtDnaMacroClade(name);
  if (direct) return direct;
  if (!name.includes("'")) return 'Other';
  const segs = name.split("'");
  const first = normalizeMtDnaMacroClade(segs[0]);
  if (!first) return 'Other';
  const baseLower = segs[0].replace(/[a-z]+$/, '');
  const baseDigit = segs[0].replace(/\d+$/, '');
  for (let i = 1; i < segs.length; i++) {
    const s = segs[i];
    if (!s) return 'Other';
    const cand = /^[A-Z]/.test(s) ? s : /^[a-z]/.test(s) ? `${baseLower}${s}` : `${baseDigit}${s}`;
    if (normalizeMtDnaMacroClade(cand) !== first) return 'Other';
  }
  return first;
}
function deamType(v: string, rcrs: Uint8Array): 'C->T' | 'G->A' | null {
  const m = v.match(/^(\d+)([ACGT])$/);
  const pos = m ? Number(m[1]) : 0;
  if (!m || pos < 1 || pos > RCRS_LEN || pos === 3107) return null;
  const ref = getRcrsBaseAt(rcrs, pos);
  return ref === 'C' && m[2] === 'T' ? 'C->T' : ref === 'G' && m[2] === 'A' ? 'G->A' : null;
}

export function decodePhylotreeShardPayload(payloadB64: string, maxInflatedBytes: number = PHYLOTREE_MAX_INFLATED_BYTES): PhylotreeBackbone {
  if (!Number.isInteger(maxInflatedBytes) || maxInflatedBytes <= 0 || maxInflatedBytes > MAX_CAP) throw new RangeError('Bad maxInflatedBytes');
  const b = inflateRawBase64(payloadB64, maxInflatedBytes);
  if (b.length < 16 || u32le(b, 0) !== PHYLOTREE_SHARD_MAGIC) throw new RangeError('Bad PT17 header');
  const rLen = u32le(b, 4), tLen = u32le(b, 8), wLen = u32le(b, 12);
  if (rLen !== RCRS_BYTES || 16 + rLen + tLen + wLen > b.length) throw new RangeError('Bad PT17 lengths');

  const rcrsBytes = b.slice(16, 16 + rLen), tOff = 16 + rLen, wOff = tOff + tLen, ruOff = wOff + wLen,
    weights = new Map<string, number>(), indelRules: PhylotreeIndelRule[] = [];
  for (const l of decodeUtf8Bytes(b.subarray(wOff, ruOff)).split('\n')) {
    if (!l) continue;
    const t = l.indexOf('\t'), w10 = t > 0 ? Number(l.slice(t + 1)) : Number.NaN;
    if (t <= 0 || !Number.isFinite(w10) || w10 <= 0 || w10 > 100) throw new RangeError('Bad PT17 weight');
    weights.set(l.slice(0, t), w10 / 10);
  }
  for (const l of decodeUtf8Bytes(b.subarray(ruOff)).split('\n')) {
    const t = l.indexOf('\t');
    if (t <= 0) continue;
    const err = l.slice(0, t).split(/[\s,]+/).filter(Boolean), exp = l.slice(t + 1).split(/[\s,]+/).filter(Boolean);
    if (err.length && exp.length) indelRules.push({ errorTokens: err, expectedTokens: exp });
  }
  indelRules.sort((a, x) => x.errorTokens.length - a.errorTokens.length);

  const tTxt = decodeUtf8Bytes(b.subarray(tOff, wOff)), lines = tTxt ? tTxt.split('\n') : [];
  if (!lines.length) throw new RangeError('Empty PT17 tree');
  const nodes: PhylotreeNode[] = new Array(lines.length), nodeByName = new Map<string, PhylotreeNode>(),
    states: Map<string, string>[] = new Array(lines.length), revs: string[][] = new Array(lines.length);

  for (let i = 0; i < lines.length; i++) {
    const l = lines[i], t1 = l.indexOf('\t'), t2 = t1 >= 0 ? l.indexOf('\t', t1 + 1) : -1;
    if (t1 <= 0 || t2 < 0) throw new RangeError('Bad PT17 row');
    const name = l.slice(0, t1), parentIndex = Number(l.slice(t1 + 1, t2));
    if (!name || FORBIDDEN.has(name) || !Number.isInteger(parentIndex) || parentIndex < -1 || parentIndex >= i) throw new RangeError('Bad PT17 node');
    const branchPolys = l.slice(t2 + 1).split(' ').filter(Boolean),
      st = parentIndex >= 0 ? new Map(states[parentIndex]) : new Map<string, string>(),
      rv = parentIndex >= 0 ? [...revs[parentIndex]] : [];
    for (const raw of branchPolys) {
      const m = raw.match(/^(\d+)(.*)$/);
      if (!m) continue;
      const pos = Number(m[1]), rest = m[2], ref = pos >= 1 && pos <= RCRS_LEN ? getRcrsBaseAt(rcrsBytes, pos) : '',
        cl = rest.replace(/!+$/, ''), slot = cl.startsWith('.') ? `${pos}:${cl}` : String(pos);
      if (rest.endsWith('!')) {
        rv.push(raw);
        if (cl === ref || !cl || st.get(slot) === `${pos}${cl}`) st.delete(slot); else st.set(slot, `${pos}${cl}`);
      } else if (rest === ref) st.delete(slot); else st.set(slot, raw);
    }
    states[i] = st; revs[i] = rv;
    const expectedPolys: string[] = [], expectedPosArray: number[] = []; let expectedWeightTotal = 0;
    for (const p of st.values()) if (!isExcludedHotspotVariant(p)) {
      expectedPolys.push(p); expectedPosArray.push(polyPos(p)); expectedWeightTotal += weights.get(p) ?? DEF_W;
    }
    const node: PhylotreeNode = {
      index: i, name, parentIndex, depth: parentIndex >= 0 ? nodes[parentIndex].depth + 1 : 0,
      macroClade: resolveNodeMacro(name), branchPolys, expectedPolys, expectedPosArray, expectedWeightTotal, reversionMarkers: rv,
    };
    nodes[i] = node; if (!nodeByName.has(name)) nodeByName.set(name, node);
  }
  return { meta: PHYLOTREE_SHARD_META, rcrsBytes, nodes, nodeByName, weights, indelRules };
}

export function loadPhylotreeBackbone(): PhylotreeBackbone {
  return (cachedBackbone ??= decodePhylotreeShardPayload(PHYLOTREE_SHARD_B64, PHYLOTREE_MAX_INFLATED_BYTES));
}

function normToken(raw: string): readonly string[] | null {
  const t = raw.trim().replace(/^["']|["']$/g, '').replace(/^m\./i, '');
  if (!t) return null;
  let m = t.match(/^(\d+)-(\d+)(?:d|del)$/i);
  if (m) {
    const a = Number(m[1]); const b = Number(m[2]);
    return a >= 1 && b >= a && b <= RCRS_LEN && b - a <= 20 ? Array.from({ length: b - a + 1 }, (_, k) => `${a + k}d`) : null;
  }
  m = t.match(/^(?:[ACGT])?(\d+)(?:[ACGT]?>([ACGT])|([ACGT])|(d|del|-)|\.(\d+|X)([ACGT]+)|(N))$/i);
  if (!m) return null;
  const p = Number(m[1]);
  if (p < 1 || p > RCRS_LEN) return null;
  if (m[7]) return p === 3106 ? ['3106N'] : null;
  if (m[2] || m[3]) return [`${p}${(m[2] || m[3]).toUpperCase()}`];
  if (m[4]) return [`${p}d`];
  return [`${p}.${m[5].toUpperCase()}${m[6].toUpperCase()}`];
}

export function parseRcrsVariantList(input: string | readonly string[], bb: PhylotreeBackbone = loadPhylotreeBackbone()): ParsedRcrsVariants {
  let sampleId: string | null = null; let tokens: string[];
  if (Array.isArray(input)) tokens = input.map(String);
  else {
    const txt = String(input ?? '').trim();
    if (!txt) return { sampleId: null, scoringVariants: [], hotspotVariants: [], referenceMatches: [], ignoredTokens: [], normalizedRulesApplied: [] };
    const first = txt.split(/\r?\n/).find(l => { const s = l.trim(); return s.length > 0 && s[0] !== '#' && !/^SampleID\t/i.test(s); }) ?? txt;
    if (first.includes('\t') && /^\S+\t\d+-\d+/.test(first)) {
      const cols = first.split('\t').map(c => c.trim()).filter(Boolean);
      sampleId = cols[0] ?? null;
      tokens = cols.slice(cols[2] && !/^\d/.test(cols[2]) ? 3 : 2).flatMap(c => c.split(/[\s,;]+/)).filter(Boolean);
    } else tokens = txt.split(/\r?\n/).filter(l => !l.trim().startsWith('#')).join(' ').split(/[\s,;]+/).filter(Boolean);
  }
  const set = new Set<string>(); const ignoredTokens: string[] = [];
  for (const tk of tokens) { const ex = normToken(tk); if (!ex) ignoredTokens.push(tk); else for (const v of ex) set.add(v); }
  const normalizedRulesApplied: { from: string; to: string }[] = [];
  for (const r of bb.indelRules) if (r.errorTokens.every(et => set.has(et))) {
    for (const et of r.errorTokens) set.delete(et);
    for (const ep of r.expectedTokens) set.add(ep);
    normalizedRulesApplied.push({ from: r.errorTokens.join(' '), to: r.expectedTokens.join(' ') });
  }
  const scoringVariants: string[] = []; const hotspotVariants: string[] = []; const referenceMatches: string[] = [];
  for (const v of [...set].sort((a, b) => polyPos(a) - polyPos(b) || a.localeCompare(b))) {
    const sm = v.match(/^(\d+)([ACGT])$/);
    if (sm && Number(sm[1]) !== 3107 && getRcrsBaseAt(bb.rcrsBytes, Number(sm[1])) === sm[2]) { referenceMatches.push(v); continue; }
    (isExcludedHotspotVariant(v) ? hotspotVariants : scoringVariants).push(v);
  }
  return { sampleId, scoringVariants, hotspotVariants, referenceMatches, ignoredTokens, normalizedRulesApplied };
}

export function extractMtVariantsFromRawGenomeText(rawText: string, backbone: PhylotreeBackbone = loadPhylotreeBackbone()): RawGenomeMtExtraction {
  if (typeof rawText !== 'string' || !rawText.length) return { vendor: 'unknown', hasMtDna: false, mtLinesScanned: 0, calledPositions: 0, variants: [], assayedPositions: new Set(), truncated: false, note: 'Empty genome.' };
  const isMt = (c: string) => /^(?:MT|M|26|CHRM|CHRMT)$/i.test(c.trim().replace(/^"|"$/g, ''));
  let vendor: RawGenomeVendor = 'unknown', isVcf = false, lines = 0, mtLines = 0, truncated = false;
  const called = new Map<number, string>(), extraDel = new Set<string>(), delAssayed = new Set<number>(), len = rawText.length;
  for (let pos = rawText.charCodeAt(0) === 0xfeff ? 1 : 0; pos < len;) {
    if (lines >= MAX_GENOME_LINES) { truncated = true; break; }
    let nl = rawText.indexOf('\n', pos);
    if (nl === -1) nl = len;
    const line = rawText.slice(pos, nl > pos && rawText.charCodeAt(nl - 1) === 13 ? nl - 1 : nl).trim();
    pos = nl + 1; lines++;
    if (!line) continue;
    if (line[0] === '#') {
      const lo = line.slice(0, 120).toLowerCase();
      if (lo.startsWith('##fileformat=vcf') || lo.startsWith('#chrom\tpos\tid\tref\talt')) { isVcf = true; vendor = 'wgs_vcf'; }
      else if (vendor === 'unknown') vendor = lo.includes('23andme') ? '23andme' : lo.includes('ancestrydna') ? 'ancestrydna' : (lo.includes('myheritage') || lo.includes('ftdna') || lo.includes('family tree dna')) ? 'myheritage_ftdna' : 'unknown';
      continue;
    }
    const delim = isVcf || line.includes('\t') ? '\t' : line.includes(',') ? ',' : ' ',
      c = delim === ' ' ? line.split(/\s+/) : line.split(delim);
    if (isVcf) {
      if (c.length < 10 || !isMt(c[0])) continue;
      mtLines++;
      const bp = Number(c[1]), gt = c[9].split(':')[0], gp = gt && !gt.includes('.') ? gt.split(/[\/|]/) : [];
      if (!Number.isInteger(bp) || bp < 1 || bp > RCRS_LEN || !gp.length || !gp.every(x => x === gp[0] && /^\d+$/.test(x))) continue;
      const ref = c[3].toUpperCase(), alt = [ref, ...c[4].toUpperCase().split(',')][Number(gp[0])];
      if (!alt) continue;
      if (ref.length === 1 && /^[ACGT]$/.test(alt)) called.set(bp, alt);
      else if (ref.length > 1 && alt.length === 1 && ref[0] === alt && ref.length <= 21) {
        for (let k = 1; k < ref.length && bp + k <= RCRS_LEN; k++) { extraDel.add(`${bp + k}d`); delAssayed.add(bp + k); }
      }
      continue;
    }
    if (c.length < 4 || !isMt(c[1])) continue;
    mtLines++;
    if (vendor === 'unknown') vendor = delim === ',' ? 'myheritage_ftdna' : c.length >= 5 ? 'ancestrydna' : 'generic_tsv';
    const bp = Number(c[2].trim().replace(/^"|"$/g, ''));
    if (!Number.isInteger(bp) || bp < 1 || bp > RCRS_LEN) continue;
    const a1 = c[3].trim().replace(/^"|"$/g, '').toUpperCase();
    let base = '';
    if (c.length >= 5 && delim !== ',') {
      const a2 = c[4].trim().replace(/^"|"$/g, '').toUpperCase(), m1 = /^[0\-N]?$/.test(a1), m2 = /^[0\-N]?$/.test(a2);
      base = !m1 && !m2 ? (a1 === a2 && /^[ACGT]$/.test(a1) ? a1 : '') : !m1 && /^[ACGT]$/.test(a1) ? a1 : !m2 && /^[ACGT]$/.test(a2) ? a2 : '';
    } else base = /^[ACGT]$/.test(a1) ? a1 : a1.length === 2 && a1[0] === a1[1] && /^[ACGT]$/.test(a1[0]) ? a1[0] : '';
    if (base) called.set(bp, base);
  }
  const variants: string[] = [...extraDel], assayedPositions = new Set<number>(delAssayed);
  for (const [bp, base] of [...called.entries()].sort((a, b) => a[0] - b[0])) {
    assayedPositions.add(bp);
    if (bp !== 3107 && getRcrsBaseAt(backbone.rcrsBytes, bp) !== base) variants.push(`${bp}${base}`);
  }
  variants.sort((a, b) => polyPos(a) - polyPos(b) || a.localeCompare(b));
  const hasMtDna = assayedPositions.size > 0;
  return {
    vendor, hasMtDna, mtLinesScanned: mtLines, calledPositions: assayedPositions.size, variants, assayedPositions, truncated,
    note: hasMtDna ? `${variants.length} non-rCRS variant(s) across ${assayedPositions.size} chrMT sites.` : vendor === 'ancestrydna' ? 'AncestryDNA omits chrMT; paste an rCRS variant list.' : 'No chrMT sites found.',
  };
}

function makeAudit(v: string, bb: PhylotreeBackbone): VariantAuditEntry {
  const pos = polyPos(v), isHotspot = isExcludedHotspotVariant(v), weight = isHotspot ? 0 : (bb.weights.get(v) ?? DEF_W);
  return { variant: v, pos, rcrsBase: pos >= 1 && pos <= RCRS_LEN ? getRcrsBaseAt(bb.rcrsBytes, pos) : '', weight, isHotspot, isRecurrent: !isHotspot && weight <= REC_THRESH, deaminationType: deamType(v, bb.rcrsBytes) };
}

const inPresetPos = (p: number, pr: 'full' | 'hvr1' | 'hvr1_hvr2') => pr === 'full' || (p >= 16024 && p <= 16569) || (pr === 'hvr1_hvr2' && p >= 1 && p <= 576);

function scoreTree(sampleSet: ReadonlySet<string>, bb: PhylotreeBackbone, mask: ReadonlySet<number> | null, preset: 'full' | 'hvr1' | 'hvr1_hvr2', maxCand: number): PhylotreeCandidateHit[] {
  const ok = (p: number) => (!mask || mask.has(p)) && inPresetPos(p, preset),
    sArr = mask || preset !== 'full' ? [...sampleSet].filter(v => ok(polyPos(v))) : [...sampleSet],
    effS = new Set(sArr), sW = sArr.reduce((a, v) => a + (bb.weights.get(v) ?? DEF_W), 0),
    scored = bb.nodes.map(node => {
      let eL = node.expectedPolys, eW = node.expectedWeightTotal, fn = 0, fW = 0;
      if (mask || preset !== 'full') {
        const f: string[] = []; eW = 0;
        for (let j = 0; j < node.expectedPolys.length; j++) if (ok(node.expectedPosArray[j])) { const py = node.expectedPolys[j]; f.push(py); eW += bb.weights.get(py) ?? DEF_W; }
        eL = f;
      }
      for (const py of eL) if (effS.has(py)) { fn++; fW += bb.weights.get(py) ?? DEF_W; }
      const eN = eL.length, sN = sArr.length, rec = eN === 0 ? 1 : (eW > 0 ? fW / eW : 0), pre = sN === 0 ? 1 : (sW > 0 ? fW / sW : 0),
        qW = eN === 0 && sN === 0 ? 1 : eN === 0 || sN === 0 ? 0.5 : 0.5 * (rec + pre),
        qU = eN === 0 && sN === 0 ? 1 : eN === 0 || sN === 0 ? 0.5 : 0.5 * (fn / eN + fn / sN);
      return { node, qW, qU, rec, pre, fW, eN, fn, miss: eN - fn, eL };
    }).sort((a, b) => Math.abs(b.qW - a.qW) > 1e-9 ? b.qW - a.qW : Math.abs(b.fW - a.fW) > 1e-9 ? b.fW - a.fW : a.miss - b.miss || a.node.depth - b.node.depth || a.node.name.localeCompare(b.node.name));

  return scored.slice(0, maxCand).map(s => {
    const eS = new Set(s.eL), foundExpected: VariantAuditEntry[] = [], missingExpected: VariantAuditEntry[] = [], lineagePath: string[] = [];
    for (const p of s.eL) (effS.has(p) ? foundExpected : missingExpected).push(makeAudit(p, bb));
    for (let c = s.node.index; c >= 0; c = bb.nodes[c].parentIndex) lineagePath.unshift(bb.nodes[c].name);
    return {
      haplogroup: s.node.name, macroClade: s.node.macroClade, kulczynskiQuality: Number(s.qW.toFixed(6)), unweightedKulczynski: Number(s.qU.toFixed(6)),
      recallWeighted: Number(s.rec.toFixed(6)), precisionWeighted: Number(s.pre.toFixed(6)), foundCount: s.fn, expectedCount: s.eN, sampleCount: sArr.length,
      foundExpected, missingExpected, privateExtra: sArr.filter(p => !eS.has(p)).map(p => makeAudit(p, bb)), lineagePath, reversionMarkersOnLineage: s.node.reversionMarkers,
    };
  });
}

export function auditPhylotreeVariants(input: string | readonly string[], o: PhylotreeAuditOptions = {}): PhylotreeAuditResult {
  const pr = o.rangePreset ?? 'full';
  if (pr !== 'full' && pr !== 'hvr1' && pr !== 'hvr1_hvr2') throw new RangeError('Bad rangePreset');
  const rawMax = o.maxCandidates ?? 5;
  if (typeof rawMax !== 'number' || !Number.isFinite(rawMax) || rawMax < 1) throw new RangeError('Bad maxCandidates');
  const bb = loadPhylotreeBackbone(); const parsed = parseRcrsVariantList(input, bb);
  const mask = o.assayedPositions?.size ? o.assayedPositions : null;
  const maxCand = Math.max(1, Math.min(20, Math.round(rawMax)));
  const rangeMode: PhylotreeAuditResult['rangeMode'] = pr !== 'full' ? pr : mask ? 'microarray_assayed_mask' : 'full_mtgenome';
  const assayedPositionCount = mask ? (pr === 'full' ? mask.size : [...mask].filter(p => inPresetPos(p, pr)).length) : pr === 'hvr1' ? 546 : pr === 'hvr1_hvr2' ? 1122 : RCRS_LEN;
  const sampleSet = new Set(parsed.scoringVariants);
  const candidates = scoreTree(sampleSet, bb, mask, pr, maxCand); const topHit = candidates[0];
  const expDeam = topHit.foundExpected.filter(e => e.deaminationType !== null).map(e => e.variant);
  const privDeam = topHit.privateExtra.filter(e => e.deaminationType !== null);
  const privSnpN = topHit.privateExtra.filter(e => /^\d+[ACGT]$/.test(e.variant)).length;
  const privFrac = privSnpN > 0 ? privDeam.length / privSnpN : 0;
  const riskLevel: AdnaDeaminationAudit['riskLevel'] = privDeam.length >= 3 || (privDeam.length >= 2 && privFrac >= 0.6) ? 'high' : privDeam.length >= 1 ? 'moderate' : 'low';
  let maskedHg: string | null = null; let maskedQ: number | null = null; let stable = true;
  if (privDeam.length > 0) {
    const ms = new Set(sampleSet); for (const d of privDeam) ms.delete(d.variant);
    const mh = scoreTree(ms, bb, mask, pr, 1)[0];
    maskedHg = mh.haplogroup; maskedQ = mh.kulczynskiQuality; stable = mh.haplogroup === topHit.haplogroup;
  }
  return {
    sampleId: o.sampleId?.trim() || parsed.sampleId || 'mtDNA_Sample', treeVersion: bb.meta.treeVersion,
    backboneBranchCount: bb.nodes.length, backboneResolutionNote: `${bb.nodes.length}-branch MIT PhyloTree 17.3 rCRS-rooted (H2a2a1) backbone (full tree: 5,435 branches).`,
    rangeMode, assayedPositionCount, parsedInput: parsed, topHit, candidates,
    hotspotAudit: parsed.hotspotVariants.map(v => makeAudit(v, bb)),
    recurrentMutationsAudit: [...topHit.foundExpected, ...topHit.privateExtra].filter(e => e.isRecurrent),
    adnaDamageAudit: {
      totalDeaminationTransitions: expDeam.length + privDeam.length, expectedDeaminationTransitions: expDeam,
      privateDeaminationTransitions: privDeam, privateExtraSnpCount: privSnpN, privateDeaminationFraction: Number(privFrac.toFixed(4)),
      riskLevel, damageMaskedTopHaplogroup: maskedHg, damageMaskedQuality: maskedQ, callStableAfterDamageMask: stable,
      note: privDeam.length ? `${privDeam.length} private C->T/G->A (${(privFrac * 100).toFixed(0)}%); masked=${maskedHg} (Q=${maskedQ?.toFixed(3)}, stable=${String(stable)}).` : 'Zero private C->T/G->A transitions (low aDNA damage risk).',
    },
    nonClinicalNotice: PHYLOTREE_NON_CLINICAL_NOTICE, citations: Object.values(PHYLOTREE_AUDITOR_CITATIONS),
  };
}

export function auditPhylotreeFromRawGenome(rawGenomeText: string, o: Omit<PhylotreeAuditOptions, 'assayedPositions'> & { readonly parsedGenome?: ParsedRawGenome } = {}): { readonly extraction: RawGenomeMtExtraction; readonly audit: PhylotreeAuditResult | null } {
  const extraction = extractMtVariantsFromRawGenomeText(rawGenomeText, loadPhylotreeBackbone());
  return { extraction, audit: extraction.hasMtDna ? auditPhylotreeVariants(extraction.variants, { ...o, sampleId: o.sampleId ?? `raw_genome_${o.parsedGenome?.vendor ?? extraction.vendor}`, assayedPositions: extraction.assayedPositions }) : null };
}
