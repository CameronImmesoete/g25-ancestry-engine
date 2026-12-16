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
  "modernCount": 445,
  "ancientCount": 2196,
  "totalCount": 2641,
  "totalIndividuals": 9175,
  "yDnaEnrichedAncientCount": 515,
  "yDnaEnrichedModernCount": 95,
  "uniqueCitationCount": 75,
  "byEpoch": {
    "copper_bronze": 1009,
    "iron_age": 637,
    "migration": 275,
    "medieval": 275,
    "modern": 445
  }
} as const;
