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
  "modernCount": 2869,
  "ancientCount": 1120,
  "totalCount": 3989,
  "totalIndividuals": 10221,
  "yDnaEnrichedAncientCount": 396,
  "yDnaEnrichedModernCount": 72,
  "uniqueCitationCount": 56,
  "byEpoch": {
    "copper_bronze": 595,
    "iron_age": 305,
    "migration": 144,
    "medieval": 76,
    "modern": 2869
  }
} as const;
