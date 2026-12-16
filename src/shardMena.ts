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
 * Prefer loadRegionShard('mena', epoch) from g25-ancestry-engine/corpusShards for single-slice lazy loading.
 */

export const SHARD_SCOPE: RegionalWorldScopeId = "mena";

export const SHARD_MODERN_POPULATIONS: readonly ModernPopulation[] = SLICE_MOD;

export const SHARD_ANCIENT_COHORTS: readonly AncientCohort[] = SLICE_ANC;

export const SHARD_STATS: RegionShardStats = {
  "scope": "mena",
  "modernCount": 3113,
  "ancientCount": 1142,
  "totalCount": 4255,
  "totalIndividuals": 10487,
  "yDnaEnrichedAncientCount": 403,
  "yDnaEnrichedModernCount": 72,
  "uniqueCitationCount": 58,
  "byEpoch": {
    "copper_bronze": 608,
    "iron_age": 309,
    "migration": 133,
    "medieval": 92,
    "modern": 3113
  }
} as const;
