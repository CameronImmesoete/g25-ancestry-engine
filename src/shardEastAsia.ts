import type {
  AncientCohort,
  ModernPopulation,
  RegionalWorldScopeId,
  RegionShardStats,
} from './types.js';
import { SHARD_ANCIENT_COHORTS as SLICE_ANC } from "./shardEastAsiaAncient.js";
import { SHARD_MODERN_POPULATIONS as SLICE_MOD } from "./shardEastAsiaModern.js";

/**
 * Thin backwards-compatible "east asia" regional shard aggregator combining its Ancient and Modern sub-shards.
 * Prefer loadRegionShard('east_asia', epoch) from g25-ancestry-engine/corpusShards for single-slice lazy loading.
 */

export const SHARD_SCOPE: RegionalWorldScopeId = "east_asia";

export const SHARD_MODERN_POPULATIONS: readonly ModernPopulation[] = SLICE_MOD;

export const SHARD_ANCIENT_COHORTS: readonly AncientCohort[] = SLICE_ANC;

export const SHARD_STATS: RegionShardStats = {
  "scope": "east_asia",
  "modernCount": 1938,
  "ancientCount": 2193,
  "totalCount": 4131,
  "totalIndividuals": 8849,
  "yDnaEnrichedAncientCount": 513,
  "yDnaEnrichedModernCount": 343,
  "uniqueCitationCount": 76,
  "byEpoch": {
    "copper_bronze": 1009,
    "iron_age": 637,
    "migration": 284,
    "medieval": 263,
    "modern": 1938
  }
} as const;
