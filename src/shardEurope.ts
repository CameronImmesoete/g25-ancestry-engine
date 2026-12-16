import type {
  AncientCohort,
  ModernPopulation,
  RegionalWorldScopeId,
  RegionShardStats,
} from './types.js';
import { SHARD_ANCIENT_COHORTS as EU_CB } from './shardEuropeCopperBronze.js';
import { SHARD_ANCIENT_COHORTS as EU_IA } from './shardEuropeIronAge.js';
import { SHARD_ANCIENT_COHORTS as EU_MIG } from './shardEuropeMigration.js';
import { SHARD_ANCIENT_COHORTS as EU_MED } from './shardEuropeMedieval.js';
import { SHARD_MODERN_POPULATIONS as EU_MOD } from './shardEuropeModern.js';

/**
 * Thin backwards-compatible Europe regional shard aggregator combining all 5 Europe epoch sub-shards.
 * Prefer loadRegionShard('europe', epoch) from g25-ancestry-engine/corpusShards for single-epoch lazy loading.
 */

export const SHARD_SCOPE: RegionalWorldScopeId = "europe";

export const SHARD_EUROPE_MODERN: readonly ModernPopulation[] = EU_MOD;

export const SHARD_EUROPE_ANCIENT: readonly AncientCohort[] = [
  ...EU_CB,
  ...EU_IA,
  ...EU_MIG,
  ...EU_MED,
];

export const SHARD_MODERN_POPULATIONS: readonly ModernPopulation[] = SHARD_EUROPE_MODERN;

export const SHARD_ANCIENT_COHORTS: readonly AncientCohort[] = SHARD_EUROPE_ANCIENT;

export const SHARD_STATS: RegionShardStats = {
  "scope": "europe",
  "modernCount": 3226,
  "ancientCount": 8976,
  "totalCount": 12202,
  "totalIndividuals": 15629,
  "yDnaEnrichedAncientCount": 2760,
  "yDnaEnrichedModernCount": 908,
  "uniqueCitationCount": 174,
  "byEpoch": {
    "copper_bronze": 2616,
    "iron_age": 1974,
    "migration": 2605,
    "medieval": 1781,
    "modern": 3226
  }
} as const;
