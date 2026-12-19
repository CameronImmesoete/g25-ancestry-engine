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

export type DatasetId = CanonicalDatasetId | SupplementaryDatasetId;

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

const REGISTRY_ENTRIES: readonly DatasetLicenseMeta[] = Object.freeze([
  Object.freeze({
    datasetId: 'datasets',
    title: 'Core Global25 Reference Datasets and Model Presets (511 Ancient, 190 Modern, 35 Presets)',
    spdx: 'Apache-2.0',
    commercialSafe: true,
    attribution:
      'open-human-genetics-engine (Cam Immesoete, Apache-2.0 with NOTICE) curating Harvard Reich Lab AADR v66.p1 (CC0-1.0) and MAKEDONAS-G25 public coordinate snapshots',
    sourceUrl: 'https://doi.org/10.7910/DVN/FFIDCW',
    version: '2.3.2',
    primaryDois: Object.freeze([
      '10.7910/DVN/FFIDCW',
      '10.1038/s41597-024-03031-7',
      '10.1038/nature14317',
    ]),
    subpaths: Object.freeze([
      './datasets',
      './citations',
      './manifest',
      './worldScopes',
      './haplogroups',
      './gedmatch',
      './knownGroupPinning',
      './license-meta',
      './licenseMeta',
    ]),
  }),
  Object.freeze({
    datasetId: 'extendedCorpus',
    title: 'Regional Sharded Global25 & AADR v66.p1 Extended Corpus (14 RFC-1951 Leaf Shards, 11,978 Cohorts)',
    spdx: 'CC-BY-4.0',
    commercialSafe: true,
    attribution:
      'Allen Ancient DNA Resource (AADR) v66.p1 (Harvard Reich Lab, CC0-1.0) + Poseidon Community Archive (MPI-EVA Leipzig, CC-BY-4.0) + peer-reviewed 2020-2026 published studies',
    sourceUrl: 'https://www.poseidon-adna.org/',
    version: '2.3.2',
    primaryDois: Object.freeze([
      '10.7910/DVN/FFIDCW',
      '10.1038/s41597-024-03031-7',
      '10.1038/s41586-023-06865-0',
    ]),
    subpaths: Object.freeze([
      './extendedCorpus',
      './corpusShards',
      './shardEurope',
      './shardEuropeCopperBronze',
      './shardEuropeIronAge',
      './shardEuropeMigration',
      './shardEuropeMedieval',
      './shardEuropeModern',
      './shardMena',
      './shardMenaAncient',
      './shardMenaModern',
      './shardSouthAsia',
      './shardSouthAsiaAncient',
      './shardSouthAsiaModern',
      './shardEastAsia',
      './shardEastAsiaAncient',
      './shardEastAsiaModern',
      './shardSoutheastAsia',
      './shardSubSaharanAfrica',
      './shardAfrica',
      './shardAmericas',
    ]),
  }),
  Object.freeze({
    datasetId: 'mtdnaBaselines',
    title: 'Maternal mtDNA Ancient Burials & Modern Regional Baselines (10,758 PASS Burials + 44 Modern Profiles)',
    spdx: 'CC0-1.0',
    commercialSafe: true,
    attribution:
      'Allen Ancient DNA Resource (AADR) v66.p1 PASS ancient mitochondrial haplogroup calls (CC0-1.0) paired with published peer-reviewed regional mtDNA baseline frequencies',
    sourceUrl: 'https://doi.org/10.7910/DVN/FFIDCW',
    version: '2.3.2',
    primaryDois: Object.freeze([
      '10.7910/DVN/FFIDCW',
      '10.1002/humu.20921',
      '10.1016/j.fsigss.2015.09.155',
    ]),
    subpaths: Object.freeze(['./mtdna-baselines', './mtdnaBaselines', './mtdna']),
  }),
  Object.freeze({
    datasetId: 'prehistoricAtlas',
    title: 'Radiocarbon-Dated Prehistoric Archaeogenetic Atlas Shard (5500 to 1000 BCE, 6 Slices, 1,326 Cohorts)',
    spdx: 'CC-BY-4.0',
    commercialSafe: true,
    attribution:
      'Allen Ancient DNA Resource (AADR) v66.p1 (CC0-1.0) + Poseidon Community Archive (MPI-EVA Leipzig, CC-BY-4.0) + curated peer-reviewed prehistoric studies',
    sourceUrl: 'https://doi.org/10.7910/DVN/FFIDCW',
    version: '2.3.2',
    primaryDois: Object.freeze([
      '10.7910/DVN/FFIDCW',
      '10.1038/s41597-024-03031-7',
      '10.1038/nature14317',
    ]),
    subpaths: Object.freeze([
      './prehistoric-atlas',
      './prehistoric-atlas-decode',
      './prehistoric-atlas-shard',
    ]),
  }),
  Object.freeze({
    datasetId: 'rsidExplorer',
    title: 'Clean-Room GRCh37 Local rsID Explorer & Non-Clinical Allowlist Catalog (194 SNPs, 171 DOIs)',
    spdx: 'Apache-2.0',
    commercialSafe: true,
    attribution:
      'Clean-room annotations authored in open-human-genetics-engine (Cam Immesoete, Apache-2.0) citing 171 Crossref-verified peer-reviewed DOIs, Ensembl GRCh37, 1000 Genomes Phase 3, and gnomAD',
    sourceUrl: 'https://github.com/CameronImmesoete/open-human-genetics-engine',
    version: '2.3.2',
    primaryDois: Object.freeze([
      '10.1038/nature15393',
      '10.1038/s41586-020-2308-7',
    ]),
    subpaths: Object.freeze([
      './rsid-explorer',
      './rsidExplorer',
      './rsid-explorer-shard',
      './rsid-explorer-types',
      './rsid-explorer/non-clinical',
      './rsidExplorerNonClinical',
    ]),
  }),
  Object.freeze({
    datasetId: 'phylotreeAuditor',
    title: 'MIT-Licensed PhyloTree 17.3 rCRS Mitochondrial Backbone, Weights, and HaploGrep 3 Indel Rules',
    spdx: 'MIT',
    commercialSafe: true,
    attribution:
      'genepi/phylotree-rcrs-17 tag 17.3 (MIT License, Copyright (c) 2022 Institute of Genetic Epidemiology, Medical University of Innsbruck); van Oven & Kayser 2009; van Oven 2015; Schonherr et al. 2023',
    sourceUrl: 'https://github.com/genepi/phylotree-rcrs-17',
    version: '17.3',
    primaryDois: Object.freeze([
      '10.1038/13779',
      '10.1002/humu.20921',
      '10.1016/j.fsigss.2015.09.155',
      '10.1093/nar/gkad284',
    ]),
    subpaths: Object.freeze([
      './phylotree-auditor',
      './phylotreeAuditor',
      './phylotree-auditor-shard',
      './phylotreeAuditorShard',
    ]),
  }),
  Object.freeze({
    datasetId: 'openBasisPane',
    title: 'Open-Basis smartpca / PANE K=2..25 Stability and M-SNP Floor Constants',
    spdx: 'Apache-2.0',
    commercialSafe: true,
    attribution:
      'open-human-genetics-engine (Cam Immesoete, Apache-2.0) implementing PANE and EIGENSOFT smartpca open-basis projection methodology',
    sourceUrl: 'https://github.com/CameronImmesoete/open-human-genetics-engine',
    version: '2.3.2',
    primaryDois: Object.freeze([
      '10.1186/s13059-025-03491-z',
      '10.1371/journal.pgen.0020190',
      '10.1038/ng1847',
    ]),
    subpaths: Object.freeze(['./open-basis-pane', './openBasisPane']),
  }),
  Object.freeze({
    datasetId: 'frameMigration',
    title: 'FRAME-Lite Directed Asymmetric Structured-Coalescent Migration Estimator',
    spdx: 'Apache-2.0',
    commercialSafe: true,
    attribution:
      'open-human-genetics-engine (Cam Immesoete, Apache-2.0) implementing structured-coalescent asymmetric migration methodology (Shen & Novembre 2026; Marcus et al. 2021)',
    sourceUrl: 'https://github.com/CameronImmesoete/open-human-genetics-engine',
    version: '2.3.2',
    primaryDois: Object.freeze([
      '10.1038/s41467-026-74129-2',
      '10.7554/eLife.61927',
    ]),
    subpaths: Object.freeze(['./frame-migration', './frameMigration']),
  }),
  Object.freeze({
    datasetId: 'sexBiasedMobility',
    title: 'Macro F_ST^Y vs F_ST^mt Patrilocality / Matrilocality Uniparental Mobility Analyzer',
    spdx: 'Apache-2.0',
    commercialSafe: true,
    attribution:
      'open-human-genetics-engine (Cam Immesoete, Apache-2.0) implementing Weir-Cockerham / Hudson F_ST uniparental sex-biased mobility inference',
    sourceUrl: 'https://github.com/CameronImmesoete/open-human-genetics-engine',
    version: '2.3.2',
    primaryDois: Object.freeze([
      '10.1098/rspb.2025.0815',
      '10.1017/ehs.2026.10046',
      '10.1038/s41586-024-08409-6',
      '10.1038/3088',
    ]),
    subpaths: Object.freeze(['./sex-biased-mobility', './sexBiasedMobility']),
  }),
  Object.freeze({
    datasetId: 'worldGeo',
    title: 'Natural Earth 1:50m Physical Land Polygons & Biogeographic Barrier Masks',
    spdx: 'CC0-1.0',
    commercialSafe: true,
    attribution:
      'Natural Earth 1:50m Physical Vectors (Public Domain / CC0-1.0), Delta-ZigZag Varint compressed in open-human-genetics-engine',
    sourceUrl: 'https://www.naturalearthdata.com/',
    version: '5.1.2',
    primaryDois: Object.freeze([]),
    subpaths: Object.freeze(['./worldGeo', './naturalOverlays']),
  }),
  Object.freeze({
    datasetId: 'epochDensity',
    title: 'HYDE 3.3 Historical Epoch Population Density Grids',
    spdx: 'CC-BY-4.0',
    commercialSafe: true,
    attribution:
      'HYDE 3.3 Historical Database of the Global Environment (Klein Goldewijk et al., Utrecht University / PBL, CC-BY-4.0)',
    sourceUrl: 'https://doi.org/10.5194/essd-9-927-2017',
    version: '3.3',
    primaryDois: Object.freeze(['10.5194/essd-9-927-2017']),
    subpaths: Object.freeze(['./epochDensity']),
  }),
  Object.freeze({
    datasetId: 'alternativeModernEras',
    title: 'Simulated 1900 CE & 2026 CE Total-Resident Demographic Composites (62 Statistical Sources)',
    spdx: 'Apache-2.0',
    commercialSafe: true,
    attribution:
      'open-human-genetics-engine (Cam Immesoete, Apache-2.0) weighting published reference cohorts to public national census and UN demographic records',
    sourceUrl: 'https://github.com/CameronImmesoete/open-human-genetics-engine',
    version: '2.3.2',
    primaryDois: Object.freeze(['10.7910/DVN/FFIDCW']),
    subpaths: Object.freeze(['./alternativeModernEras']),
  }),
  Object.freeze({
    datasetId: 'historicalFiguresExtended',
    title: 'Curated Famous Historical Figures Dataset (14 Core + 353 Lazy Figures)',
    spdx: 'Apache-2.0',
    commercialSafe: true,
    attribution:
      'open-human-genetics-engine (Cam Immesoete, Apache-2.0) citing peer-reviewed ancient DNA studies and historical biographical metadata',
    sourceUrl: 'https://github.com/CameronImmesoete/open-human-genetics-engine',
    version: '2.3.2',
    primaryDois: Object.freeze(['10.7910/DVN/FFIDCW', '10.1038/s41586-020-2688-8']),
    subpaths: Object.freeze(['./historicalFigures', './historicalFiguresExtended']),
  }),
  Object.freeze({
    datasetId: 'traitsCatalog',
    title: 'GRCh37 Local Microarray AIM Panel (93), Y-SNP Panel (28), and Cited Traits Catalog (180)',
    spdx: 'Apache-2.0',
    commercialSafe: true,
    attribution:
      'open-human-genetics-engine (Cam Immesoete, Apache-2.0) curated from 82+ Crossref-verified peer-reviewed GWAS and evolutionary genomics DOIs',
    sourceUrl: 'https://github.com/CameronImmesoete/open-human-genetics-engine',
    version: '2.3.2',
    primaryDois: Object.freeze(['10.1038/nature15393', '10.1038/s41586-020-2308-7']),
    subpaths: Object.freeze(['./traitsCatalog', './traitCitations', './traitMaps', './genome', './parsers']),
  }),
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
  return undefined;
}
