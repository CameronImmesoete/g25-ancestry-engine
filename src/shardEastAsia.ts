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
 * Prefer loadRegionShard('east_asia', epoch) from open-human-genetics-engine/corpusShards for single-slice lazy loading.
 */

export const SHARD_SCOPE: RegionalWorldScopeId = "east_asia";

export const SHARD_MODERN_POPULATIONS: readonly ModernPopulation[] = SLICE_MOD;

export const SHARD_ANCIENT_COHORTS: readonly AncientCohort[] = SLICE_ANC;

export const SHARD_STATS: RegionShardStats = {
  "scope": "east_asia",
  "modernCount": 432,
  "ancientCount": 1261,
  "totalCount": 1693,
  "totalIndividuals": 9978,
  "yDnaEnrichedAncientCount": 356,
  "yDnaEnrichedModernCount": 92,
  "uniqueCitationCount": 78,
  "byEpoch": {
    "copper_bronze": 562,
    "iron_age": 382,
    "migration": 115,
    "medieval": 202,
    "modern": 432
  }
} as const;
