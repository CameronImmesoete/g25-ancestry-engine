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
  "modernCount": 2258,
  "ancientCount": 249,
  "totalCount": 2507,
  "totalIndividuals": 5884,
  "yDnaEnrichedAncientCount": 91,
  "yDnaEnrichedModernCount": 197,
  "uniqueCitationCount": 22,
  "byEpoch": {
    "copper_bronze": 84,
    "iron_age": 124,
    "migration": 27,
    "medieval": 14,
    "modern": 2258
  }
} as const;
