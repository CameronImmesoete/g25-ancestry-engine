import type { AncientCohort, ExtendedCorpusStats, ModernPopulation } from './types.js';
import { ANCIENT_COHORTS, MODERN_POPULATIONS } from './datasets.js';
import { SHARD_ANCIENT_COHORTS as EU_ANC, SHARD_MODERN_POPULATIONS as EU_MOD } from './shardEurope.js';
import { SHARD_ANCIENT_COHORTS as MENA_ANC, SHARD_MODERN_POPULATIONS as MENA_MOD } from './shardMena.js';
import { SHARD_ANCIENT_COHORTS as SAS_ANC, SHARD_MODERN_POPULATIONS as SAS_MOD } from './shardSouthAsia.js';
import { SHARD_ANCIENT_COHORTS as EAS_ANC, SHARD_MODERN_POPULATIONS as EAS_MOD } from './shardEastAsia.js';
import { SHARD_ANCIENT_COHORTS as SEA_ANC, SHARD_MODERN_POPULATIONS as SEA_MOD } from './shardSoutheastAsia.js';
import { SHARD_ANCIENT_COHORTS as SSA_ANC, SHARD_MODERN_POPULATIONS as SSA_MOD } from './shardSubSaharanAfrica.js';
import { SHARD_ANCIENT_COHORTS as AMR_ANC, SHARD_MODERN_POPULATIONS as AMR_MOD } from './shardAmericas.js';

/**
 * Backwards-compatible full extended Global25 corpus aggregator (g25-ancestry-engine/extendedCorpus).
 * Aggregates all 7 regional Int16 Base64 shards for callers that need the full worldwide corpus.
 * Prefer g25-ancestry-engine/corpusShards (loadRegionShard) when loading a single region lazily.
 *
 * Intentionally NOT re-exported from src/index.ts so the core package stays lightweight.
 */

export const EXTENDED_MODERN_POPULATIONS: readonly ModernPopulation[] = [
  ...EU_MOD,
  ...MENA_MOD,
  ...SAS_MOD,
  ...EAS_MOD,
  ...SEA_MOD,
  ...SSA_MOD,
  ...AMR_MOD,
];

export const EXTENDED_ANCIENT_COHORTS: readonly AncientCohort[] = [
  ...EU_ANC,
  ...MENA_ANC,
  ...SAS_ANC,
  ...EAS_ANC,
  ...SEA_ANC,
  ...SSA_ANC,
  ...AMR_ANC,
];

export const ALL_MODERN_POPULATIONS: readonly ModernPopulation[] = [
  ...MODERN_POPULATIONS,
  ...EXTENDED_MODERN_POPULATIONS,
];

export const ALL_ANCIENT_COHORTS: readonly AncientCohort[] = [
  ...ANCIENT_COHORTS,
  ...EXTENDED_ANCIENT_COHORTS,
];

export const EXTENDED_CORPUS_STATS: ExtendedCorpusStats = {
  "coreModernCount": 190,
  "extendedModernCount": 12060,
  "totalModernCount": 12250,
  "coreAncientCount": 478,
  "extendedAncientCount": 13640,
  "totalAncientCount": 14118,
  "totalCombinedCount": 26368,
  "byEpoch": {
    "modern": {
      "core": 190,
      "extended": 12060,
      "total": 12250
    },
    "copper_bronze": {
      "core": 105,
      "extended": 4362,
      "total": 4467
    },
    "iron_age": {
      "core": 158,
      "extended": 3119,
      "total": 3277
    },
    "migration": {
      "core": 121,
      "extended": 3178,
      "total": 3299
    },
    "medieval": {
      "core": 94,
      "extended": 2981,
      "total": 3075
    }
  },
  "totalIndividuals": 62644,
  "rejectedQuality": 5831,
  "rejectedEpoch": 4160,
  "rejectedDedup": 10444,
  "rejectedGeocode": 380,
  "rejectedOutliers": 1043,
  "citationCoveragePct": 100,
  "yDnaEnrichedAncientCount": 4380,
  "yDnaEnrichedModernCount": 1621,
  "uniqueCitationCount": 320
} as const;
