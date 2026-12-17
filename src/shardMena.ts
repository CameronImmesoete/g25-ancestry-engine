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
  "modernCount": 932,
  "ancientCount": 728,
  "totalCount": 1660,
  "totalIndividuals": 10893,
  "yDnaEnrichedAncientCount": 249,
  "yDnaEnrichedModernCount": 26,
  "uniqueCitationCount": 54,
  "byEpoch": {
    "copper_bronze": 398,
    "iron_age": 185,
    "migration": 85,
    "medieval": 60,
    "modern": 932
  }
} as const;
