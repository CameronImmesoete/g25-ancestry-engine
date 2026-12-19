/**
 * Structured `DatasetLicenseMeta` provenance registry across all exported datasets and lazy shards
 * (`./license-meta`, `m59-3`).
 *
 * Strictly lazy (0 B eager root First-Load JS), zero runtime dependencies, commercial-safe SPDX
 * verification guarding against non-commercial (`CC-BY-NC*`) or copyleft (`GPL*`/`AGPL*`) leakage.
 */

export const COMMERCIAL_SAFE_SPDX_IDS = [
  'MIT',
  'Apache-2.0',
  'BSD-3-Clause',
  'ISC',
  'CC0-1.0',
  'CC-BY-4.0',
] as const;

export type CommercialSafeSpdxId = (typeof COMMERCIAL_SAFE_SPDX_IDS)[number];

export const COMMERCIAL_SAFE_SPDX_ALLOWLIST: ReadonlySet<string> = new Set<string>(
  COMMERCIAL_SAFE_SPDX_IDS,
);

export type CanonicalDatasetId =
  | 'datasets'
  | 'extendedCorpus'
  | 'mtdnaBaselines'
  | 'prehistoricAtlas'
  | 'rsidExplorer'
  | 'phylotreeAuditor'
  | 'openBasisPane'
  | 'frameMigration'
  | 'sexBiasedMobility';

export type SupplementaryDatasetId =
  | 'worldGeo'
  | 'epochDensity'
  | 'alternativeModernEras'
  | 'historicalFiguresExtended'
  | 'traitsCatalog';

export type M64DatasetId =
  | 'm64OhgeFormatCodec'
  | 'm64TrackACalibratedG25'
  | 'm64TrackBAadrCore'
  | 'm64TrackBPoseidonAndPrimaryCcBy'
  | 'm64EarlyModernCorpus'
  | 'm64PrehistoricExpansion';

export type DatasetId = CanonicalDatasetId | SupplementaryDatasetId | M64DatasetId;

export interface DatasetLicenseMeta {
  readonly datasetId: DatasetId;
  readonly title: string;
  readonly spdx: CommercialSafeSpdxId;
  readonly commercialSafe: boolean;
  readonly attribution: string;
  readonly sourceUrl: string;
  readonly version: string;
  readonly primaryDois: readonly string[];
  readonly subpaths: readonly string[];
}

const FORBIDDEN_LICENSE_RE =
  /(?:\bCC[\s-]+BY[\s-]+NC\b|\bCC[\s-]+BY[\s-]+NC\d|\bCC[\s-]+BY[\s-]+SA\b|\bCC[\s-]+BY[\s-]+SA\d|\bBY[\s-]+SA\b|\bNC[\s-]+(?:SA|ND)\b|\b(?:A|L)?GPL(?:[-.\s]?v?\d|\b)|\b(?:MPL|EPL|EUPL|SSPL|BSL)(?:[-.\s]?v?\d|\b)|\bODbL\b|\bUNLICENSED\b|\bALL[\s-]+RIGHTS[\s-]+RESERVED\b|\bPROPRIETARY\b|\bNON[\s-]?COMMERCIAL\b)/i;
const VALID_DOI_RE = /^10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+$/;
const VALID_HTTPS_URL_RE =
  /^https:\/\/[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+(?::\d{1,5})?(?:\/[^\s]*)?$/;

/** Check whether an SPDX identifier belongs to the verified commercial-safe allowlist. */
export function isCommercialSafeSpdx(spdx: string): spdx is CommercialSafeSpdxId {
  if (typeof spdx !== 'string' || spdx.length === 0) return false;
  if (FORBIDDEN_LICENSE_RE.test(spdx)) return false;
  return COMMERCIAL_SAFE_SPDX_ALLOWLIST.has(spdx);
}

/** Check whether an SPDX string carries a non-commercial or copyleft restriction. */
export function isForbiddenLicenseSpdx(spdx: string): boolean {
  return typeof spdx !== 'string' || FORBIDDEN_LICENSE_RE.test(spdx);
}

/**
 * Validate a `DatasetLicenseMeta` record against the commercial-safe SPDX allowlist,
 * required attribution, HTTPS URL, version, and Crossref DOI formatting rules.
 */
export function validateDatasetLicenseMeta(meta: DatasetLicenseMeta): readonly string[] {
  const issues: string[] = [];
  if (!meta || typeof meta !== 'object') return ['Metadata record must be an object'];
  if (!meta.datasetId) issues.push('Missing datasetId');
  if (!meta.title || meta.title.trim().length === 0) issues.push(`${meta.datasetId}: missing title`);
  if (!isCommercialSafeSpdx(meta.spdx)) {
    issues.push(`${meta.datasetId}: SPDX "${String(meta.spdx)}" is not in the commercial-safe allowlist`);
  }
  if (meta.commercialSafe !== true) {
    issues.push(`${meta.datasetId}: commercialSafe must be true`);
  }
  if (!meta.attribution || meta.attribution.trim().length < 10) {
    issues.push(`${meta.datasetId}: attribution must be a non-empty attribution string`);
  }
  if (typeof meta.sourceUrl !== 'string' || !VALID_HTTPS_URL_RE.test(meta.sourceUrl)) {
    issues.push(`${meta.datasetId}: sourceUrl must be a valid HTTPS URL`);
  }
  if (!meta.version || meta.version.trim().length === 0) {
    issues.push(`${meta.datasetId}: missing version`);
  }
  if (!Array.isArray(meta.primaryDois)) {
    issues.push(`${meta.datasetId}: primaryDois must be an array`);
  } else {
    if (
      (CANONICAL_DATASET_IDS as readonly string[]).includes(meta.datasetId) &&
      meta.primaryDois.length === 0
    ) {
      issues.push(`${meta.datasetId}: canonical dataset must include at least one verified DOI`);
    }
    for (let i = 0; i < meta.primaryDois.length; i++) {
      if (!VALID_DOI_RE.test(meta.primaryDois[i])) {
        issues.push(`${meta.datasetId}: malformed primary DOI "${meta.primaryDois[i]}"`);
      }
    }
  }
  return issues;
}

/** Throw a `RangeError` if a `DatasetLicenseMeta` record violates commercial-safe provenance rules. */
export function assertCommercialSafeLicenseMeta(meta: DatasetLicenseMeta): void {
  const issues = validateDatasetLicenseMeta(meta);
  if (issues.length > 0) {
    throw new RangeError(`Invalid DatasetLicenseMeta: ${issues.join('; ')}`);
  }
}

const ENGINE_REPO_URL = 'https://github.com/CameronImmesoete/open-human-genetics-engine';
const AADR_DOI_URL = 'https://doi.org/10.7910/DVN/FFIDCW';
const ENGINE_VER = '2.4.1';

function mk(
  datasetId: DatasetId,
  title: string,
  spdx: CommercialSafeSpdxId,
  attribution: string,
  sourceUrl: string,
  version: string,
  primaryDois: readonly string[],
  subpaths: readonly string[],
): DatasetLicenseMeta {
  return Object.freeze({
    datasetId,
    title,
    spdx,
    commercialSafe: true,
    attribution,
    sourceUrl,
    version,
    primaryDois: Object.freeze(primaryDois),
    subpaths: Object.freeze(subpaths),
  });
}

export const M64_LICENSE_ENTRIES: readonly DatasetLicenseMeta[] = Object.freeze([
  mk(
    'm64OhgeFormatCodec',
    'Zero-Dependency .ohge v1 Binary Shard Format Codec, Sync SHA-256 Verifier, & Integrity Manifest',
    'Apache-2.0',
    'open-human-genetics-engine (Cam Immesoete, Apache-2.0 with NOTICE) .ohge v1 pure-TypeScript binary shard format and loader',
    ENGINE_REPO_URL,
    ENGINE_VER,
    ['10.7910/DVN/FFIDCW', '10.1038/s41597-024-03031-7'],
    [
      './ohge-decode',
      './ohgeDecode',
      './ohge-crypto',
      './ohgeCrypto',
      './m64-manifest',
      './m64Manifest',
      './m64-citations',
      './m64Citations',
      './m64-loader',
      './m64Loader',
      './m64-shards/manifest',
      './m64-shards/citations',
      './m64-shards/loader',
    ],
  ),
  mk(
    'm64TrackACalibratedG25',
    'M64 Wave A + Wave B Track A Net-New Calibrated 25D Global25 Pooled Shards (3,029 Cohorts, 7,363 Individuals)',
    'CC-BY-4.0',
    'Harvard Reich Lab AADR v66.p1 (CC0-1.0) + Poseidon Community Archive (CC-BY-4.0) + peer-reviewed official calibrated G25 reference cohorts across 287 verified DOIs (CC-BY-4.0 pooled dominance)',
    AADR_DOI_URL,
    ENGINE_VER,
    ['10.7910/DVN/FFIDCW', '10.1038/s41597-024-03031-7', '10.1038/s41586-023-06865-0'],
    ['./m64-shards/track-a-g25-pooled/*', './shards/m64/track-a-g25-pooled/*'],
  ),
  mk(
    'm64TrackBPoseidonAndPrimaryCcBy',
    'M64 Track B Pooled Shards: AADR + Poseidon Community Archive, GenomeAsia100K Public, & 2025-2026 CC-BY-4.0 Primary Studies',
    'CC-BY-4.0',
    'Poseidon Community Archive (MPI-EVA Leipzig, CC-BY-4.0), GenomeAsia100K Public (CC-BY-4.0), AADR v66.p1 (CC0-1.0), and open-access 2025-2026 CC-BY-4.0 primary studies across 336 verified DOIs (CC-BY-4.0 pooled dominance)',
    'https://www.poseidon-adna.org/',
    ENGINE_VER,
    ['10.1038/s41586-019-1793-z', '10.1038/s41559-025-02710-x'],
    ['./m64-shards/track-b-pane-pooled-meta/*', './shards/m64/track-b-pane-pooled-meta/*'],
  ),
  mk(
    'm64TrackBAadrCore',
    'M64 Wave A + Wave B Track B Open-Basis AADR v66.p1 & IGSR 1000G NYGC Verified Burials (CC0-1.0 Core Pooled in Track B Shards)',
    'CC0-1.0',
    'Harvard Reich Lab Allen Ancient DNA Resource (AADR) v66.p1 (CC0-1.0) + IGSR 1000 Genomes NYGC 3202 high-coverage WGS panel (CC0-1.0), shipped inside track-b-pane-pooled-meta shards under CC-BY-4.0 shard dominance',
    AADR_DOI_URL,
    ENGINE_VER,
    ['10.7910/DVN/FFIDCW', '10.1038/s41597-024-03031-7', '10.1016/j.cell.2022.08.004'],
    ['./m64-shards/track-b-pane-pooled-meta/*', './shards/m64/track-b-pane-pooled-meta/*'],
  ),
  mk(
    'm64EarlyModernCorpus',
    'M64 Dedicated Early Modern Epoch (1500 to 1850 CE) Archaeogenetic Expansion (136 Track A / 188 Track B Pooled Cohorts)',
    'CC-BY-4.0',
    'AADR v66.p1 (CC0-1.0) + Poseidon Community Archive (CC-BY-4.0) + peer-reviewed Early Modern archaeogenetic studies with M66 traveler quarantine',
    AADR_DOI_URL,
    ENGINE_VER,
    ['10.7910/DVN/FFIDCW', '10.1038/s41467-019-11357-9'],
    [
      './m64-shards/track-a-g25-pooled/early_modern/*',
      './m64-shards/track-b-pane-pooled-meta/early_modern/*',
      './shards/m64/track-a-g25-pooled/early_modern/*',
      './shards/m64/track-b-pane-pooled-meta/early_modern/*',
    ],
  ),
  mk(
    'm64PrehistoricExpansion',
    'M64 Prehistoric (< 3000 BCE) Upper Paleolithic, Mesolithic, & Neolithic Expansion (714 Track A / 1,388 Track B Pooled Cohorts)',
    'CC-BY-4.0',
    'AADR v66.p1 (CC0-1.0) + Poseidon Community Archive (CC-BY-4.0) + peer-reviewed prehistoric ancient DNA cohorts with M26 horizon tags',
    AADR_DOI_URL,
    ENGINE_VER,
    ['10.7910/DVN/FFIDCW', '10.1038/s41597-024-03031-7', '10.1038/nature14317'],
    [
      './m64-shards/track-a-g25-pooled/prehistoric/*',
      './m64-shards/track-b-pane-pooled-meta/prehistoric/*',
      './shards/m64/track-a-g25-pooled/prehistoric/*',
      './shards/m64/track-b-pane-pooled-meta/prehistoric/*',
    ],
  ),
]);

const REGISTRY_ENTRIES: readonly DatasetLicenseMeta[] = Object.freeze([
  mk(
    'datasets',
    'Core Global25 Reference Datasets and Model Presets (511 Ancient, 190 Modern, 35 Presets)',
    'Apache-2.0',
    'open-human-genetics-engine (Cam Immesoete, Apache-2.0 with NOTICE) curating Harvard Reich Lab AADR v66.p1 (CC0-1.0) and MAKEDONAS-G25 public coordinate snapshots',
    AADR_DOI_URL,
    ENGINE_VER,
    ['10.7910/DVN/FFIDCW', '10.1038/s41597-024-03031-7', '10.1038/nature14317'],
    ['./datasets', './citations', './manifest', './worldScopes', './haplogroups', './gedmatch', './knownGroupPinning', './license-meta', './licenseMeta'],
  ),
  mk(
    'extendedCorpus',
    'Regional Sharded Global25 & AADR v66.p1 Extended Corpus (14 RFC-1951 Leaf Shards, 11,978 Cohorts)',
    'CC-BY-4.0',
    'Allen Ancient DNA Resource (AADR) v66.p1 (Harvard Reich Lab, CC0-1.0) + Poseidon Community Archive (MPI-EVA Leipzig, CC-BY-4.0) + peer-reviewed 2020-2026 published studies',
    'https://www.poseidon-adna.org/',
    ENGINE_VER,
    ['10.7910/DVN/FFIDCW', '10.1038/s41597-024-03031-7', '10.1038/s41586-023-06865-0'],
    [
      './extendedCorpus', './corpusShards', './shardEurope', './shardEuropeCopperBronze',
      './shardEuropeIronAge', './shardEuropeMigration', './shardEuropeMedieval', './shardEuropeModern',
      './shardMena', './shardMenaAncient', './shardMenaModern', './shardSouthAsia',
      './shardSouthAsiaAncient', './shardSouthAsiaModern', './shardEastAsia', './shardEastAsiaAncient',
      './shardEastAsiaModern', './shardSoutheastAsia', './shardSubSaharanAfrica', './shardAfrica',
      './shardAmericas',
    ],
  ),
  mk(
    'mtdnaBaselines',
    'Maternal mtDNA Ancient Burials & Modern Regional Baselines (10,758 PASS Burials + 44 Modern Profiles)',
    'CC0-1.0',
    'Allen Ancient DNA Resource (AADR) v66.p1 PASS ancient mitochondrial haplogroup calls (CC0-1.0) paired with published peer-reviewed regional mtDNA baseline frequencies',
    AADR_DOI_URL,
    ENGINE_VER,
    ['10.7910/DVN/FFIDCW', '10.1002/humu.20921', '10.1016/j.fsigss.2015.09.155'],
    ['./mtdna-baselines', './mtdnaBaselines', './mtdna'],
  ),
  mk(
    'prehistoricAtlas',
    'Radiocarbon-Dated Prehistoric Archaeogenetic Atlas Shard (5500 to 1000 BCE, 6 Slices, 1,326 Cohorts)',
    'CC-BY-4.0',
    'Allen Ancient DNA Resource (AADR) v66.p1 (CC0-1.0) + Poseidon Community Archive (MPI-EVA Leipzig, CC-BY-4.0) + curated peer-reviewed prehistoric studies',
    AADR_DOI_URL,
    ENGINE_VER,
    ['10.7910/DVN/FFIDCW', '10.1038/s41597-024-03031-7', '10.1038/nature14317'],
    ['./prehistoric-atlas', './prehistoric-atlas-decode', './prehistoric-atlas-shard'],
  ),
  mk(
    'rsidExplorer',
    'Clean-Room GRCh37 Local rsID Explorer & Non-Clinical Allowlist Catalog (194 SNPs, 171 DOIs)',
    'Apache-2.0',
    'Clean-room annotations authored in open-human-genetics-engine (Cam Immesoete, Apache-2.0) citing 171 Crossref-verified peer-reviewed DOIs, Ensembl GRCh37, 1000 Genomes Phase 3, and gnomAD',
    ENGINE_REPO_URL,
    ENGINE_VER,
    ['10.1038/nature15393', '10.1038/s41586-020-2308-7'],
    ['./rsid-explorer', './rsidExplorer', './rsid-explorer-shard', './rsid-explorer-types', './rsid-explorer/non-clinical', './rsidExplorerNonClinical'],
  ),
  mk(
    'phylotreeAuditor',
    'MIT-Licensed PhyloTree 17.3 rCRS Mitochondrial Backbone, Weights, and HaploGrep 3 Indel Rules',
    'MIT',
    'genepi/phylotree-rcrs-17 tag 17.3 (MIT License, Copyright (c) 2022 Institute of Genetic Epidemiology, Medical University of Innsbruck); van Oven & Kayser 2009; van Oven 2015; Schonherr et al. 2023',
    'https://github.com/genepi/phylotree-rcrs-17',
    '17.3',
    ['10.1038/13779', '10.1002/humu.20921', '10.1016/j.fsigss.2015.09.155', '10.1093/nar/gkad284'],
    ['./phylotree-auditor', './phylotreeAuditor', './phylotree-auditor-shard', './phylotreeAuditorShard'],
  ),
  mk(
    'openBasisPane',
    'Open-Basis smartpca / PANE K=2..25 Stability and M-SNP Floor Constants',
    'Apache-2.0',
    'open-human-genetics-engine (Cam Immesoete, Apache-2.0) implementing PANE and EIGENSOFT smartpca open-basis projection methodology',
    ENGINE_REPO_URL,
    ENGINE_VER,
    ['10.1186/s13059-025-03491-z', '10.1371/journal.pgen.0020190', '10.1038/ng1847'],
    ['./open-basis-pane', './openBasisPane'],
  ),
  mk(
    'frameMigration',
    'FRAME-Lite Directed Asymmetric Structured-Coalescent Migration Estimator',
    'Apache-2.0',
    'open-human-genetics-engine (Cam Immesoete, Apache-2.0) implementing structured-coalescent asymmetric migration methodology (Shen & Novembre 2026; Marcus et al. 2021)',
    ENGINE_REPO_URL,
    ENGINE_VER,
    ['10.1038/s41467-026-74129-2', '10.7554/eLife.61927'],
    ['./frame-migration', './frameMigration'],
  ),
  mk(
    'sexBiasedMobility',
    'Macro F_ST^Y vs F_ST^mt Patrilocality / Matrilocality Uniparental Mobility Analyzer',
    'Apache-2.0',
    'open-human-genetics-engine (Cam Immesoete, Apache-2.0) implementing Weir-Cockerham / Hudson F_ST uniparental sex-biased mobility inference',
    ENGINE_REPO_URL,
    ENGINE_VER,
    ['10.1098/rspb.2025.0815', '10.1017/ehs.2026.10046', '10.1038/s41586-024-08409-6', '10.1038/3088'],
    ['./sex-biased-mobility', './sexBiasedMobility'],
  ),
  mk(
    'worldGeo',
    'Natural Earth 1:50m Physical Land Polygons & Biogeographic Barrier Masks',
    'CC0-1.0',
    'Natural Earth 1:50m Physical Vectors (Public Domain / CC0-1.0), Delta-ZigZag Varint compressed in open-human-genetics-engine',
    'https://www.naturalearthdata.com/',
    '5.1.2',
    [],
    ['./worldGeo', './naturalOverlays'],
  ),
  mk(
    'epochDensity',
    'HYDE 3.3 Historical Epoch Population Density Grids',
    'CC-BY-4.0',
    'HYDE 3.3 Historical Database of the Global Environment (Klein Goldewijk et al., Utrecht University / PBL, CC-BY-4.0)',
    'https://doi.org/10.5194/essd-9-927-2017',
    '3.3',
    ['10.5194/essd-9-927-2017'],
    ['./epochDensity'],
  ),
  mk(
    'alternativeModernEras',
    'Simulated 1900 CE & 2026 CE Total-Resident Demographic Composites (62 Statistical Sources)',
    'Apache-2.0',
    'open-human-genetics-engine (Cam Immesoete, Apache-2.0) weighting published reference cohorts to public national census and UN demographic records',
    ENGINE_REPO_URL,
    ENGINE_VER,
    ['10.7910/DVN/FFIDCW'],
    ['./alternativeModernEras'],
  ),
  mk(
    'historicalFiguresExtended',
    'Curated Famous Historical Figures Dataset (14 Core + 353 Lazy Figures)',
    'Apache-2.0',
    'open-human-genetics-engine (Cam Immesoete, Apache-2.0) citing peer-reviewed ancient DNA studies and historical biographical metadata',
    ENGINE_REPO_URL,
    ENGINE_VER,
    ['10.7910/DVN/FFIDCW', '10.1038/s41586-020-2688-8'],
    ['./historicalFigures', './historicalFiguresExtended'],
  ),
  mk(
    'traitsCatalog',
    'GRCh37 Local Microarray AIM Panel (93), Y-SNP Panel (28), and Cited Traits Catalog (180)',
    'Apache-2.0',
    'open-human-genetics-engine (Cam Immesoete, Apache-2.0) curated from 82+ Crossref-verified peer-reviewed GWAS and evolutionary genomics DOIs',
    ENGINE_REPO_URL,
    ENGINE_VER,
    ['10.1038/nature15393', '10.1038/s41586-020-2308-7'],
    ['./traitsCatalog', './traitCitations', './traitMaps', './genome', './parsers'],
  ),
  ...M64_LICENSE_ENTRIES,
]);

/** The 6 M64 v2.4.0 dataset keys registered for .ohge v1 shards and codec provenance. */
export const M64_DATASET_IDS: readonly M64DatasetId[] = Object.freeze([
  'm64OhgeFormatCodec',
  'm64TrackACalibratedG25',
  'm64TrackBAadrCore',
  'm64TrackBPoseidonAndPrimaryCcBy',
  'm64EarlyModernCorpus',
  'm64PrehistoricExpansion',
]);

/** Canonical null-prototype registry mapping every dataset/shard ID to its `DatasetLicenseMeta`. */
export const DATASET_LICENSE_REGISTRY: Readonly<Record<DatasetId, DatasetLicenseMeta>> = (() => {
  const rec = Object.create(null) as Record<DatasetId, DatasetLicenseMeta>;
  for (let i = 0; i < REGISTRY_ENTRIES.length; i++) {
    const entry = REGISTRY_ENTRIES[i];
    rec[entry.datasetId] = entry;
  }
  return Object.freeze(rec);
})();

/** Ordered list of all `DatasetLicenseMeta` records in the engine. */
export const DATASET_LICENSE_LIST: readonly DatasetLicenseMeta[] = REGISTRY_ENTRIES;

/** The 9 core canonical dataset/shard keys required across cross-app platform consumers. */
export const CANONICAL_DATASET_IDS: readonly CanonicalDatasetId[] = Object.freeze([
  'datasets',
  'extendedCorpus',
  'mtdnaBaselines',
  'prehistoricAtlas',
  'rsidExplorer',
  'phylotreeAuditor',
  'openBasisPane',
  'frameMigration',
  'sexBiasedMobility',
]);

/** Look up `DatasetLicenseMeta` by exact `DatasetId` (throws `RangeError` on unknown keys). */
export function getDatasetLicenseMeta(datasetId: DatasetId): DatasetLicenseMeta {
  if (typeof datasetId !== 'string' || !Object.hasOwn(DATASET_LICENSE_REGISTRY, datasetId)) {
    throw new RangeError(`Unknown datasetId "${String(datasetId)}"`);
  }
  return DATASET_LICENSE_REGISTRY[datasetId];
}

/** Look up `DatasetLicenseMeta` by package export subpath (e.g., `'./phylotree-auditor'`). */
export function getDatasetLicenseMetaBySubpath(subpath: string): DatasetLicenseMeta | undefined {
  if (typeof subpath !== 'string' || subpath.length === 0) return undefined;
  for (let i = 0; i < REGISTRY_ENTRIES.length; i++) {
    if (REGISTRY_ENTRIES[i].subpaths.includes(subpath)) {
      return REGISTRY_ENTRIES[i];
    }
  }
  if (subpath.includes('..') || subpath.includes('\\')) return undefined;
  let best: DatasetLicenseMeta | undefined;
  let bestLen = -1;
  for (let i = 0; i < REGISTRY_ENTRIES.length; i++) {
    const sps = REGISTRY_ENTRIES[i].subpaths;
    for (let j = 0; j < sps.length; j++) {
      if (sps[j].endsWith('/*')) {
        const prefix = sps[j].slice(0, -1);
        if (subpath.startsWith(prefix) && subpath.length > prefix.length && prefix.length > bestLen) {
          bestLen = prefix.length;
          best = REGISTRY_ENTRIES[i];
        }
      }
    }
  }
  return best;
}
