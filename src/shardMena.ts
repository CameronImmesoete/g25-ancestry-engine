import type {
  AncientCohort,
  ModernPopulation,
  RegionalWorldScopeId,
  RegionShardStats,
} from './types.js';
import { SHARD_ANCIENT_COHORTS as SLICE_ANC } from "./shardMenaAncient.js";
import { SHARD_MODERN_POPULATIONS as SLICE_MOD } from "./shardMenaModern.js";

/**
 * Thin backwards-compatible "mena" regional shard aggregator combining its Ancient and Modern sub-shards.
 * Prefer loadRegionShard('mena', epoch) from open-human-genetics-engine/corpusShards for single-slice lazy loading.
 */

export const SHARD_SCOPE: RegionalWorldScopeId = "mena";

export const SHARD_MODERN_POPULATIONS: readonly ModernPopulation[] = SLICE_MOD;

export const SHARD_ANCIENT_COHORTS: readonly AncientCohort[] = SLICE_ANC;

export const SHARD_STATS: RegionShardStats = {
  "scope": "mena",
  "modernCount": 942,
  "ancientCount": 738,
  "totalCount": 1680,
  "totalIndividuals": 11032,
  "yDnaEnrichedAncientCount": 251,
  "yDnaEnrichedModernCount": 26,
  "uniqueCitationCount": 56,
  "byEpoch": {
    "copper_bronze": 402,
    "iron_age": 189,
    "migration": 87,
    "medieval": 60,
    "modern": 942
  }
} as const;
