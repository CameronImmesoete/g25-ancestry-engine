/**
 * Structured `DatasetLicenseMeta` provenance registry across all exported datasets and lazy shards
 * (`./license-meta`, `m59-3`).
 *
 * Strictly lazy (0 B eager root First-Load JS), zero runtime dependencies, commercial-safe SPDX
 * verification guarding against non-commercial (`CC-BY-NC*`) or copyleft (`GPL*`/`AGPL*`) leakage.
 */

import { decodeUtf8Bytes, inflateRawBase64 } from './inflateRaw.js';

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

export type Studio1213CanonicalDatasetId =
  | 'ancientPathogens'
  | 'geneLanguageEntropy'
  | 'ghostAncestors'
  | 'paleodietCnv'
  | 'recombinationAtlas'
  | 'pangenomeBias'
  | 'domesticateComigration'
  | 'adnaTaphonomy';

export type DatasetId =
  | CanonicalDatasetId
  | SupplementaryDatasetId
  | M64DatasetId
  | Studio1213CanonicalDatasetId;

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
      ((CANONICAL_DATASET_IDS as readonly string[]).includes(meta.datasetId) ||
        (STUDIO_12_13_DATASET_IDS as readonly string[]).includes(meta.datasetId)) &&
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

const LICENSE_META_MAX_INFLATED_BYTES = 20480 as const;
const LICENSE_META_Z64 = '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';

type RawMetaTuple = readonly [
  DatasetId,
  string,
  CommercialSafeSpdxId,
  string,
  string,
  string,
  readonly string[],
  readonly string[],
];

interface RawLicenseMetaBundle {
  readonly c: readonly RawMetaTuple[];
  readonly m: readonly RawMetaTuple[];
  readonly s: readonly RawMetaTuple[];
}

function thawEntry(t: RawMetaTuple): DatasetLicenseMeta {
  return Object.freeze({
    datasetId: t[0],
    title: t[1],
    spdx: t[2],
    commercialSafe: true,
    attribution: t[3],
    sourceUrl: t[4],
    version: t[5],
    primaryDois: Object.freeze([...t[6]]),
    subpaths: Object.freeze([...t[7]]),
  });
}

const DECODED_BUNDLE = JSON.parse(
  decodeUtf8Bytes(inflateRawBase64(LICENSE_META_Z64, LICENSE_META_MAX_INFLATED_BYTES)),
) as RawLicenseMetaBundle;

const CORE_LICENSE_ENTRIES: readonly DatasetLicenseMeta[] = Object.freeze(DECODED_BUNDLE.c.map(thawEntry));

export const M64_LICENSE_ENTRIES: readonly DatasetLicenseMeta[] = Object.freeze(DECODED_BUNDLE.m.map(thawEntry));

export const STUDIO_12_13_LICENSE_ENTRIES: readonly DatasetLicenseMeta[] = Object.freeze(
  DECODED_BUNDLE.s.map(thawEntry),
);

const REGISTRY_ENTRIES: readonly DatasetLicenseMeta[] = Object.freeze([
  ...CORE_LICENSE_ENTRIES,
  ...M64_LICENSE_ENTRIES,
  ...STUDIO_12_13_LICENSE_ENTRIES,
]);

/** The 6 M64 v2.4.0+ dataset keys registered for .ohge v1 shards and codec provenance. */
export const M64_DATASET_IDS: readonly M64DatasetId[] = Object.freeze([
  'm64OhgeFormatCodec',
  'm64TrackACalibratedG25',
  'm64TrackBAadrCore',
  'm64TrackBPoseidonAndPrimaryCcBy',
  'm64EarlyModernCorpus',
  'm64PrehistoricExpansion',
]);

/** The 8 Studio 12 and 13 frontier module dataset keys registered in v2.5.0. */
export const STUDIO_12_13_DATASET_IDS: readonly Studio1213CanonicalDatasetId[] = Object.freeze([
  'ancientPathogens',
  'geneLanguageEntropy',
  'ghostAncestors',
  'paleodietCnv',
  'recombinationAtlas',
  'pangenomeBias',
  'domesticateComigration',
  'adnaTaphonomy',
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
