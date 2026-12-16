import type {
  AncientCohort,
  ModernPopulation,
  RegionalWorldScopeId,
  RegionShardStats,
} from './types.js';
import { SHARD_ANCIENT_COHORTS as SLICE_ANC } from "./shardSouthAsiaAncient.js";
import { SHARD_MODERN_POPULATIONS as SLICE_MOD } from "./shardSouthAsiaModern.js";

/**
 * Thin backwards-compatible "south asia" regional shard aggregator combining its Ancient and Modern sub-shards.
 * Prefer loadRegionShard('south_asia', epoch) from g25-ancestry-engine/corpusShards for single-slice lazy loading.
 */

export const SHARD_SCOPE: RegionalWorldScopeId = "south_asia";

export const SHARD_MODERN_POPULATIONS: readonly ModernPopulation[] = SLICE_MOD;

export const SHARD_ANCIENT_COHORTS: readonly AncientCohort[] = SLICE_ANC;

export const SHARD_STATS: RegionShardStats = {
  "scope": "south_asia",
  "modernCount": 2336,
  "ancientCount": 257,
  "totalCount": 2593,
  "totalIndividuals": 5970,
  "yDnaEnrichedAncientCount": 94,
  "yDnaEnrichedModernCount": 198,
  "uniqueCitationCount": 23,
  "byEpoch": {
    "copper_bronze": 84,
    "iron_age": 129,
    "migration": 17,
    "medieval": 27,
    "modern": 2336
  }
} as const;
