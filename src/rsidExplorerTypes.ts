/**
 * Clean-room local zero-upload rsID Explorer data contracts (`m30-1`).
 *
 * All coordinates are anchored strictly to GRCh37/hg19 forward (+) strand.
 * Educational research awareness only; never medical advice, clinical diagnosis,
 * or clinical star-allele diplotype calling (OD-N5-01 Option A).
 */

export type RsidDomainId =
  | 'pharmacogenomics'
  | 'nutrigenomics_metabolism'
  | 'pigmentation_morphology'
  | 'sensory_taste_olfaction'
  | 'ancient_selection'
  | 'athletics_circadian_sleep'
  | 'immune_hla_longevity'
  | 'array_qc_diagnostics';

export type EvidenceTier = 'Tier A' | 'Tier B' | 'Tier C';

export type GenotypeImpactLevel = 'typical' | 'notable' | 'elevated';

export type EngineOverlapKind = 'traits_catalog' | 'aim_panel_only' | 'net_new';

export type ChipProfileId =
  | '23andme_v3'
  | '23andme_v4'
  | '23andme_v5'
  | 'ancestry_v1'
  | 'ancestry_v2'
  | 'ancestry_mar2026'
  | 'ftdna_gsa'
  | 'myheritage_gsa'
  | 'wgs_vcf';

export type RsidAlleleBase = 'A' | 'C' | 'G' | 'T';

export type ContinentalAfKey = 'global' | 'EUR' | 'AFR' | 'EAS' | 'SAS' | 'AMR';

export interface ContinentalAfMap {
  readonly global: number;
  readonly EUR: number;
  readonly AFR: number;
  readonly EAS: number;
  readonly SAS: number;
  readonly AMR: number;
}

export interface RsidGenotypeAnnotation {
  readonly label: string;
  readonly summary: string;
  readonly impact: GenotypeImpactLevel;
}

export interface RsidDomainMeta {
  readonly id: RsidDomainId;
  readonly label: string;
  readonly shortLabel: string;
  readonly defaultConsentGated: boolean;
}

export interface RsidChipProfileMeta {
  readonly id: ChipProfileId;
  readonly bit: number;
  readonly label: string;
  readonly platform: string;
  readonly approxSnps: number;
  readonly era: string;
}

export interface RsidCitationEntry {
  readonly id: string;
  readonly authors: string;
  readonly year: number;
  readonly title: string;
  readonly journal: string;
  readonly doi: string;
  readonly url: string;
}

export interface RsidHaplotypeInterpreterMeta {
  readonly id: string;
  readonly title: string;
  readonly rsids: readonly string[];
  readonly requiresConsentGate: boolean;
  readonly note: string;
}

export interface RsidMarkerRecord {
  readonly rsid: string;
  readonly gene: string;
  readonly chrom: string;
  readonly posHg19: number;
  readonly ref: RsidAlleleBase;
  readonly alt: RsidAlleleBase;
  readonly effectAllele: RsidAlleleBase;
  readonly strand: '+';
  readonly isPalindromic: boolean;
  readonly domain: RsidDomainId;
  readonly subgroup: string;
  readonly evidenceTier: EvidenceTier;
  readonly clinicalConsentGate: boolean;
  readonly engineOverlap: EngineOverlapKind;
  readonly chipMask: number;
  readonly title: string;
  readonly mechanism: string;
  readonly genotypes: Readonly<Record<string, RsidGenotypeAnnotation>>;
  readonly af: ContinentalAfMap;
  readonly doiIds: readonly string[];
  readonly drugs?: readonly string[];
  readonly pharmwatchGene?: string;
  readonly ancientMapId?: string;
  readonly selectionContext?: string;
  readonly searchAliases?: readonly string[];
}

export interface PharmwatchGenePanel {
  readonly gene: string;
  readonly knownCpicOrClinvarLof: number;
  readonly catalogTagSnps: number;
  readonly hasStructuralCnvBlindSpot: boolean;
  readonly typicalDtcAssayedRange: string;
  readonly blindSpotSummary: string;
  readonly doiIds: readonly string[];
}

export interface RsidBioethicsNotice {
  readonly privacy: string;
  readonly nonDiagnostic: string;
  readonly pharmwatchDecision: string;
}

export interface RsidCleanRoomProvenance {
  readonly policy: string;
  readonly coreReferenceDoiIds: readonly string[];
}

export interface RsidExplorerCatalog {
  readonly schemaVersion: string;
  readonly milestone: string;
  readonly genomeBuild: 'GRCh37/hg19';
  readonly strandConvention: string;
  readonly cleanRoomProvenance: RsidCleanRoomProvenance;
  readonly bioethicsAndYmylNotice: RsidBioethicsNotice;
  readonly domains: readonly RsidDomainMeta[];
  readonly evidenceTiers: Readonly<Record<EvidenceTier, string>>;
  readonly chipProfiles: readonly RsidChipProfileMeta[];
  readonly pharmwatchPanels: readonly PharmwatchGenePanel[];
  readonly haplotypeInterpreters: readonly RsidHaplotypeInterpreterMeta[];
  readonly markers: readonly RsidMarkerRecord[];
  readonly citations: Readonly<Record<string, RsidCitationEntry>>;
}

export interface PharmwatchLiveCoverage {
  readonly gene: string;
  readonly assayedInFileCount: number;
  readonly catalogTagCount: number;
  readonly knownLofDenominator: number;
  readonly estimatedLofCoveragePct: number;
  readonly hasStructuralCnvBlindSpot: boolean;
  readonly multiHetUnphasedWarning: boolean;
  readonly multiHetRsids: readonly string[];
  readonly statusBanner: string;
  readonly blindSpotSummary: string;
  readonly doiIds: readonly string[];
}

export interface StrandQcAuditReport {
  readonly detectedBuild: 'GRCh37' | 'GRCh38_suspected' | 'unknown';
  readonly buildEvidenceCount: number;
  readonly palindromicMatchedCount: number;
  readonly palindromicCanaryFlipSuspected: boolean;
  readonly chrXPloidyCall: 'XX_diploid_signal' | 'XY_hemizygous_signal' | 'undetermined';
  readonly probableChipProfile: ChipProfileId | 'unknown';
  readonly mar2026ReducedExportDetected: boolean;
  readonly matchedCatalogCount: number;
  readonly totalCatalogCount: number;
}

export interface RsidExplorerCall {
  readonly marker: RsidMarkerRecord;
  readonly genotype: string | null;
  readonly annotation: RsidGenotypeAnnotation | null;
  readonly isMatched: boolean;
  readonly isNotable: boolean;
  readonly isRareInUserAncestry: boolean;
  readonly strandNormalized: boolean;
  readonly palindromicCaution: boolean;
  readonly palindromicWarning: string | null;
  readonly isGatedHidden: boolean;
  readonly ancientMapId: string | null;
  readonly ancientMapHash: string | null;
  readonly ncbiDbSnpUrl: string;
}

export interface RsidDomainSummary {
  readonly id: RsidDomainId;
  readonly label: string;
  readonly shortLabel: string;
  readonly defaultConsentGated: boolean;
  readonly totalCount: number;
  readonly matchedCount: number;
  readonly notableCount: number;
  readonly consentGatedCount: number;
}

export interface RsidHaplotypeResult {
  readonly id: string;
  readonly title: string;
  readonly rsids: readonly string[];
  readonly requiresConsentGate: boolean;
  readonly isGatedHidden: boolean;
  readonly calledCount: number;
  readonly totalRequiredCount: number;
  readonly status: 'called' | 'partial' | 'missing' | 'gated';
  readonly summaryLabel: string;
  readonly interpretation: string;
  readonly genotypes: Readonly<Record<string, string | null>>;
  readonly unphasedCaveat: boolean;
  readonly note: string;
}

export interface RsidAncientMapLink {
  readonly rsid: string;
  readonly gene: string;
  readonly title: string;
  readonly ancientMapId: string;
  readonly hashUrl: string;
  readonly isMatched: boolean;
}

export interface RsidSearchFilterState {
  readonly query: string;
  readonly domain: 'all' | RsidDomainId;
  readonly evidenceTier: 'all' | EvidenceTier;
  readonly chrom: 'all' | string;
  readonly chipFilter: 'all' | ChipProfileId;
  readonly matchedOnly: boolean;
  readonly rareOrNotableOnly: boolean;
  readonly palindromicOnly: boolean;
  readonly ancientMapOnly: boolean;
  readonly sortBy: 'notable_first' | 'evidence_tier' | 'chrom_pos' | 'gene_alpha';
}

export interface AnalyzeRsidExplorerOptions {
  /** Explicitly opt in to reveal all 50 consent-gated sensitive clinical-awareness genotypes. */
  readonly unlockSensitive?: boolean;
  /** Explicitly opt in to reveal individual consent-gated rsIDs (takes effect alongside unlockSensitive). */
  readonly unlockedRsids?: ReadonlySet<string> | readonly string[];
  /** Dominant continental ancestry for rarity (<5% AF) and palindromic strand canary checks. */
  readonly dominantAncestry?: Exclude<ContinentalAfKey, 'global'>;
  /** Optional continental ancestry shares (0..1) from HMM chromosome painting for canary strand checks. */
  readonly ancestryShares?: Readonly<Partial<Record<Exclude<ContinentalAfKey, 'global'>, number>>>;
  /** Optional detected genome build hint from VCF contig headers or array coordinates. */
  readonly detectedBuildHint?: 'GRCh37' | 'GRCh38_suspected' | 'unknown';
  /** Optional search/filter state applied to produce filteredCalls. */
  readonly filter?: Partial<RsidSearchFilterState>;
}

export interface RsidExplorerAnalysisResult {
  readonly schemaVersion: string;
  readonly milestone: string;
  readonly genomeBuild: 'GRCh37/hg19';
  readonly totalCatalogCount: number;
  readonly matchedCount: number;
  readonly notableCount: number;
  readonly palindromicMatchedCount: number;
  readonly consentGatedTotalCount: number;
  readonly consentGatedMatchedCount: number;
  readonly consentGatedHiddenCount: number;
  readonly ancientMapLinkedCount: number;
  readonly calls: readonly RsidExplorerCall[];
  readonly filteredCalls: readonly RsidExplorerCall[];
  readonly domainSummaries: readonly RsidDomainSummary[];
  readonly pharmwatchCoverage: readonly PharmwatchLiveCoverage[];
  readonly haplotypes: readonly RsidHaplotypeResult[];
  readonly ancientMapLinks: readonly RsidAncientMapLink[];
  readonly strandQc: StrandQcAuditReport;
  readonly bioethicsNotice: RsidBioethicsNotice;
}
