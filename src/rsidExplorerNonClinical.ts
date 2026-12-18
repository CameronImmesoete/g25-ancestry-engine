/**
 * Strictly non-clinical / FDA-safe allowlisted rsID Explorer subpath (`./rsid-explorer/non-clinical`, `m59-3`).
 *
 * Strictly lazy (0 B eager root First-Load JS), zero runtime dependencies, zero clinical/PGx leakage.
 * Exposes a deterministic allowlist and pure predicate (`isNonClinicalRsidEntry`) covering traits,
 * ancestry/evolutionary markers, sensory/appearance/athletic/circadian/nutrition markers, and array QC
 * sentinels while hard-excluding consent-gated clinical, pathogenic, ClinVar, CPIC, pharmacogenomics,
 * disease-risk, and immune/HLA clinical awareness loci.
 */

import {
  ADDITIONAL_HAPLOTYPE_METAS,
  analyzeRsidExplorer,
  loadRsidExplorerCatalog,
  searchRsidExplorerCalls,
} from './rsidExplorer.js';
import type {
  ContinentalAfKey,
  RsidAncientMapLink,
  RsidChipProfileMeta,
  RsidCitationEntry,
  RsidDomainId,
  RsidDomainMeta,
  RsidDomainSummary,
  RsidExplorerCall,
  RsidHaplotypeInterpreterMeta,
  RsidHaplotypeResult,
  RsidMarkerRecord,
  RsidSearchFilterState,
  StrandQcAuditReport,
} from './rsidExplorerTypes.js';
import type { ParsedRawGenome } from './types.js';

export type {
  RsidAncientMapLink,
  RsidChipProfileMeta,
  RsidCitationEntry,
  RsidDomainId,
  RsidDomainMeta,
  RsidDomainSummary,
  RsidExplorerCall,
  RsidHaplotypeInterpreterMeta,
  RsidHaplotypeResult,
  RsidMarkerRecord,
  RsidSearchFilterState,
  StrandQcAuditReport,
};

export const NON_CLINICAL_CONTRACT_VERSION = '2.2.0' as const;

export const NON_CLINICAL_FDA_POLICY_NOTICE =
  'Non-clinical wellness, traits, evolutionary adaptation, sensory, appearance, athletic, nutrition, and array-QC markers only. Consent-gated clinical, pathogenic, ClinVar, CPIC pharmacogenomic, and disease-susceptibility loci are structurally excluded from this subpath.' as const;

/** Domains permitted in strictly non-clinical flows (subject to per-marker exclusion guards). */
export const NON_CLINICAL_ALLOWED_DOMAINS: readonly RsidDomainId[] = Object.freeze([
  'pigmentation_morphology',
  'sensory_taste_olfaction',
  'athletics_circadian_sleep',
  'nutrigenomics_metabolism',
  'ancient_selection',
  'array_qc_diagnostics',
]);

/** Domains structurally excluded from non-clinical flows. */
export const CLINICAL_EXCLUDED_DOMAINS: readonly RsidDomainId[] = Object.freeze([
  'pharmacogenomics',
  'immune_hla_longevity',
]);

/** Subgroups structurally excluded even when nested inside an otherwise non-clinical domain. */
export const CLINICAL_EXCLUDED_SUBGROUPS: readonly string[] = Object.freeze([
  'Iron Homeostasis (Consent-Gated)',
  'PHARMWATCH Hereditary Blind-Spot Sentinels',
  'HLA Pharmacogenomics & Hypersensitivity Tags',
  'HLA Celiac & Autoimmune Tag-SNPs',
  'Autoimmune & Inflammatory Pathways',
  'APOE & Neurovascular (Consent-Gated)',
  'Cardiometabolic, Lipids & Thrombosis',
  'Alpha-1, Ocular & Blood Group Awareness',
]);

/**
 * Specific disease-susceptibility or pathogen-clinical rsIDs inside nutrigenomics / ancient_selection
 * that are excluded to maintain a strict FDA non-clinical wellness/traits boundary.
 */
export const CLINICAL_EXCLUDED_RSIDS: readonly string[] = Object.freeze([
  'rs7903146', // TCF7L2 Type 2 Diabetes susceptibility
  'rs1801282', // PPARG insulin sensitivity / Type 2 Diabetes
  'rs738409', // PNPLA3 MASLD / hepatic steatosis risk
  'rs13266634', // SLC30A8 Type 2 Diabetes susceptibility
  'rs855791', // TMPRSS6 iron homeostasis / anemia
  'rs10490770', // LZTFL1 chr3p21.31 severe respiratory viral risk
  'rs10774671', // OAS1 severe COVID-19 and West Nile viral risk
  'rs113010081', // CCR5-Delta32 HIV-1 infection susceptibility
  'rs13342232', // SLC16A11 hepatic lipid / Type 2 Diabetes risk haplotype
]);

const ALLOWED_DOMAIN_SET: ReadonlySet<string> = new Set(NON_CLINICAL_ALLOWED_DOMAINS);
const EXCLUDED_DOMAIN_SET: ReadonlySet<string> = new Set(CLINICAL_EXCLUDED_DOMAINS);
const EXCLUDED_SUBGROUP_SET: ReadonlySet<string> = new Set(CLINICAL_EXCLUDED_SUBGROUPS);
const EXCLUDED_RSID_SET: ReadonlySet<string> = new Set(CLINICAL_EXCLUDED_RSIDS);

/** Haplotype interpreters strictly cleared for non-clinical flows (excludes APOE, HFE, Celiac HLA-DQ, ABO clinical proxy). */
export const NON_CLINICAL_HAPLOTYPE_IDS: readonly string[] = Object.freeze([
  'tas2r38_bitter',
  'lct_lactase',
  'mthfr_folate',
]);

const ALLOWED_HAPLOTYPE_SET: ReadonlySet<string> = new Set(NON_CLINICAL_HAPLOTYPE_IDS);

// Defense-in-depth fail-closed text guard preventing clinical/PGx markers from ever leaking into non-clinical flows.
const CLINICAL_TEXT_GUARD_RE =
  /\b(?:cpic|clinvar|pathogenic|pharmacogenomic|pgx|hemochromatosis|thrombosis|alzheimer|type\s+2\s+diabetes|celiac|masld|hiv-?1|oncology|toxicity|hypersensitivity|hereditary\s+blind-spot|consent-gated)\b/i;

export interface NonClinicalRsidCatalog {
  readonly contractVersion: typeof NON_CLINICAL_CONTRACT_VERSION;
  readonly schemaVersion: string;
  readonly genomeBuild: 'GRCh37/hg19';
  readonly policyNotice: typeof NON_CLINICAL_FDA_POLICY_NOTICE;
  readonly domains: readonly RsidDomainMeta[];
  readonly chipProfiles: readonly RsidChipProfileMeta[];
  readonly haplotypeInterpreters: readonly RsidHaplotypeInterpreterMeta[];
  readonly markers: readonly RsidMarkerRecord[];
  readonly allowlistRsids: readonly string[];
  readonly excludedCount: number;
  readonly excludedRsids: readonly string[];
  readonly citations: Readonly<Record<string, RsidCitationEntry>>;
}

export interface AnalyzeNonClinicalRsidOptions {
  readonly dominantAncestry?: Exclude<ContinentalAfKey, 'global'>;
  readonly ancestryShares?: Readonly<Partial<Record<Exclude<ContinentalAfKey, 'global'>, number>>>;
  readonly detectedBuildHint?: 'GRCh37' | 'GRCh38_suspected' | 'unknown';
  readonly filter?: Partial<RsidSearchFilterState>;
}

export interface NonClinicalRsidAnalysisResult {
  readonly contractVersion: typeof NON_CLINICAL_CONTRACT_VERSION;
  readonly genomeBuild: 'GRCh37/hg19';
  readonly policyNotice: typeof NON_CLINICAL_FDA_POLICY_NOTICE;
  readonly totalAllowlistCount: number;
  readonly excludedClinicalCount: number;
  readonly matchedCount: number;
  readonly notableCount: number;
  readonly palindromicMatchedCount: number;
  readonly ancientMapLinkedCount: number;
  readonly calls: readonly RsidExplorerCall[];
  readonly filteredCalls: readonly RsidExplorerCall[];
  readonly domainSummaries: readonly RsidDomainSummary[];
  readonly haplotypes: readonly RsidHaplotypeResult[];
  readonly ancientMapLinks: readonly RsidAncientMapLink[];
  readonly strandQc: StrandQcAuditReport;
}

/**
 * Pure, fail-closed predicate returning `true` strictly for non-clinical / FDA-safe wellness,
 * trait, sensory, appearance, athletic, nutrition, ancient-selection, and array-QC rsID entries.
 */
export function isNonClinicalRsidEntry(entry: RsidMarkerRecord): boolean {
  if (!entry || typeof entry !== 'object') return false;
  if (entry.clinicalConsentGate !== false) return false;
  if (!ALLOWED_DOMAIN_SET.has(entry.domain) || EXCLUDED_DOMAIN_SET.has(entry.domain)) return false;
  if (entry.pharmwatchGene && entry.pharmwatchGene.length > 0) return false;
  if (Array.isArray(entry.drugs) && entry.drugs.length > 0) return false;
  if (EXCLUDED_SUBGROUP_SET.has(entry.subgroup)) return false;
  const normRsid = typeof entry.rsid === 'string' ? entry.rsid.trim().toLowerCase() : '';
  if (!normRsid || EXCLUDED_RSID_SET.has(normRsid)) return false;
  if (
    CLINICAL_TEXT_GUARD_RE.test(entry.title ?? '') ||
    CLINICAL_TEXT_GUARD_RE.test(entry.subgroup ?? '') ||
    CLINICAL_TEXT_GUARD_RE.test(entry.mechanism ?? '')
  ) {
    return false;
  }
  return true;
}

/**
 * Pure predicate returning `true` strictly for non-clinical multi-SNP educational haplotype interpreters.
 */
export function isNonClinicalHaplotype(meta: RsidHaplotypeInterpreterMeta): boolean {
  if (!meta || typeof meta !== 'object') return false;
  if (meta.requiresConsentGate) return false;
  return ALLOWED_HAPLOTYPE_SET.has(meta.id);
}

let cachedCatalog: NonClinicalRsidCatalog | null = null;
let cachedAllowlistSet: ReadonlySet<string> | null = null;

/**
 * Lazily load and memoize the strictly non-clinical allowlisted rsID catalog.
 * Excludes all consent-gated clinical, PGx, PHARMWATCH, and disease-susceptibility markers
 * and strips unreferenced clinical citations so zero clinical data enters non-clinical flows.
 */
export function loadNonClinicalRsidCatalog(): NonClinicalRsidCatalog {
  if (cachedCatalog) return cachedCatalog;
  const full = loadRsidExplorerCatalog();

  const markers: RsidMarkerRecord[] = [];
  const excludedRsids: string[] = [];
  const referencedDois = new Set<string>();

  for (let i = 0; i < full.markers.length; i++) {
    const mk = full.markers[i];
    if (isNonClinicalRsidEntry(mk)) {
      markers.push(mk);
      for (let d = 0; d < mk.doiIds.length; d++) {
        referencedDois.add(mk.doiIds[d]);
      }
    } else {
      excludedRsids.push(mk.rsid);
    }
  }

  const allowlistRsids = Object.freeze(markers.map(m => m.rsid).sort());
  const excludedSorted = Object.freeze([...excludedRsids].sort());

  const citations = Object.create(null) as Record<string, RsidCitationEntry>;
  for (const id of referencedDois) {
    const entry = full.citations[id];
    if (entry) citations[id] = entry;
  }

  const domains = Object.freeze(full.domains.filter(d => ALLOWED_DOMAIN_SET.has(d.id)));
  const seenHapIds = new Set<string>();
  const combinedHaps: RsidHaplotypeInterpreterMeta[] = [];
  for (const h of [...full.haplotypeInterpreters, ...ADDITIONAL_HAPLOTYPE_METAS]) {
    if (!seenHapIds.has(h.id) && isNonClinicalHaplotype(h)) {
      seenHapIds.add(h.id);
      combinedHaps.push(h);
    }
  }
  const haplotypeInterpreters = Object.freeze(combinedHaps);

  cachedCatalog = Object.freeze({
    contractVersion: NON_CLINICAL_CONTRACT_VERSION,
    schemaVersion: full.schemaVersion,
    genomeBuild: full.genomeBuild,
    policyNotice: NON_CLINICAL_FDA_POLICY_NOTICE,
    domains,
    chipProfiles: full.chipProfiles,
    haplotypeInterpreters,
    markers: Object.freeze(markers),
    allowlistRsids,
    excludedCount: excludedSorted.length,
    excludedRsids: excludedSorted,
    citations: Object.freeze(citations),
  });
  cachedAllowlistSet = new Set(allowlistRsids);
  return cachedCatalog;
}

/** Deterministic, sorted canonical allowlist of non-clinical rsIDs. */
export function getNonClinicalRsidAllowlist(): readonly string[] {
  return loadNonClinicalRsidCatalog().allowlistRsids;
}

/** O(1) lookup set of strictly non-clinical allowlisted rsIDs. */
export function getNonClinicalRsidAllowlistSet(): ReadonlySet<string> {
  if (!cachedAllowlistSet) {
    loadNonClinicalRsidCatalog();
  }
  return cachedAllowlistSet as ReadonlySet<string>;
}

function sanitizeInputToAllowlist(
  input: ParsedRawGenome | ReadonlyMap<string, string> | Readonly<Record<string, string>>,
  allowSet: ReadonlySet<string>,
): Map<string, string> {
  const out = new Map<string, string>();
  if (!input || typeof input !== 'object') return out;
  if (input instanceof Map) {
    for (const [k, v] of input.entries()) {
      const rsid = String(k).trim().toLowerCase();
      if (allowSet.has(rsid) && typeof v === 'string' && v.length > 0) {
        out.set(rsid, v);
      }
    }
    return out;
  }
  const maybePanel = 'panelGenotypes' in input ? (input as ParsedRawGenome).panelGenotypes : undefined;
  const sourceRecord: Readonly<Record<string, string>> | null =
    'panelGenotypes' in input
      ? maybePanel !== null && typeof maybePanel === 'object'
        ? maybePanel
        : null
      : (input as Readonly<Record<string, string>>);
  if (!sourceRecord) return out;

  for (const [k, v] of Object.entries(sourceRecord)) {
    const rsid = k.trim().toLowerCase();
    if (allowSet.has(rsid) && typeof v === 'string' && v.length > 0) {
      out.set(rsid, v);
    }
  }
  return out;
}

/**
 * Analyze user genotypes strictly over the FDA-safe non-clinical allowlist.
 * Clinical / consent-gated / PGx rsIDs are stripped before evaluation so clinical data
 * is never evaluated, surfaced, or exposed in non-clinical flows.
 */
export function analyzeNonClinicalRsids(
  input: ParsedRawGenome | ReadonlyMap<string, string> | Readonly<Record<string, string>>,
  options: AnalyzeNonClinicalRsidOptions = {},
): NonClinicalRsidAnalysisResult {
  const catalog = loadNonClinicalRsidCatalog();
  const allowSet = getNonClinicalRsidAllowlistSet();
  const sanitized = sanitizeInputToAllowlist(input, allowSet);

  const fullResult = analyzeRsidExplorer(sanitized, {
    unlockSensitive: false,
    dominantAncestry: options.dominantAncestry,
    ancestryShares: options.ancestryShares,
    detectedBuildHint: options.detectedBuildHint,
  });

  const calls = fullResult.calls.filter(c => allowSet.has(c.marker.rsid));
  const filteredCalls = options.filter
    ? searchRsidExplorerCalls(calls, options.filter)
    : calls;

  let matchedCount = 0;
  let notableCount = 0;
  let palindromicMatchedCount = 0;
  let ancientMapLinkedCount = 0;
  for (let i = 0; i < calls.length; i++) {
    const c = calls[i];
    if (c.isMatched) {
      matchedCount++;
      if (c.marker.isPalindromic) palindromicMatchedCount++;
    }
    if (c.isNotable) notableCount++;
    if (c.ancientMapId) ancientMapLinkedCount++;
  }

  const domainSummaries: RsidDomainSummary[] = catalog.domains.map(dom => {
    let total = 0;
    let matched = 0;
    let notable = 0;
    for (let i = 0; i < calls.length; i++) {
      const c = calls[i];
      if (c.marker.domain !== dom.id) continue;
      total++;
      if (c.isMatched) matched++;
      if (c.isNotable) notable++;
    }
    return {
      id: dom.id,
      label: dom.label,
      shortLabel: dom.shortLabel,
      defaultConsentGated: false,
      totalCount: total,
      matchedCount: matched,
      notableCount: notable,
      consentGatedCount: 0,
    };
  });

  const haplotypes = fullResult.haplotypes.filter(h => ALLOWED_HAPLOTYPE_SET.has(h.id));
  const ancientMapLinks = fullResult.ancientMapLinks.filter(l => allowSet.has(l.rsid));

  // Recompute probableChipProfile strictly over the non-clinical allowlist (never trigger ancestry_mar2026 clinical-drop heuristic)
  const matchedRsidSet = new Set<string>();
  for (let i = 0; i < calls.length; i++) {
    if (calls[i].isMatched) matchedRsidSet.add(calls[i].marker.rsid);
  }
  let probableChipProfile: StrandQcAuditReport['probableChipProfile'] = 'unknown';
  if (matchedCount >= 20) {
    let bestScore = -1;
    for (let cIdx = 0; cIdx < catalog.chipProfiles.length; cIdx++) {
      const chip = catalog.chipProfiles[cIdx];
      if (chip.id === 'ancestry_mar2026') continue;
      const bit = 1 << chip.bit;
      let inter = 0;
      let union = 0;
      for (let i = 0; i < catalog.markers.length; i++) {
        const m = catalog.markers[i];
        const expected = (m.chipMask & bit) !== 0;
        const present = matchedRsidSet.has(m.rsid);
        if (expected && present) inter++;
        if (expected || present) union++;
      }
      const score = union > 0 ? inter / union : 0;
      if (score > bestScore) {
        bestScore = score;
        probableChipProfile = chip.id;
      }
    }
  }

  const strandQc: StrandQcAuditReport = {
    ...fullResult.strandQc,
    probableChipProfile,
    matchedCatalogCount: matchedCount,
    totalCatalogCount: catalog.markers.length,
    mar2026ReducedExportDetected: false, // Clinical-drop heuristic is intentionally disabled on non-clinical flows
  };

  return {
    contractVersion: NON_CLINICAL_CONTRACT_VERSION,
    genomeBuild: catalog.genomeBuild,
    policyNotice: NON_CLINICAL_FDA_POLICY_NOTICE,
    totalAllowlistCount: catalog.markers.length,
    excludedClinicalCount: catalog.excludedCount,
    matchedCount,
    notableCount,
    palindromicMatchedCount,
    ancientMapLinkedCount,
    calls,
    filteredCalls,
    domainSummaries,
    haplotypes,
    ancientMapLinks,
    strandQc,
  };
}
