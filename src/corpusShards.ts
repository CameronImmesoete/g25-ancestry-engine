import type {
  AncientCohort,
  CorpusShardManifest,
  ExtendedCorpusStats,
  ModernPopulation,
  RegionalWorldScopeId,
  RegionShardData,
  RegionShardStats,
  WorldScopeId,
} from './types.js';

/**
 * Lightweight static shard manifest and dynamic regional shard loader (g25-ancestry-engine/corpusShards).
 * Contains zero coordinate vectors so UIs and CLIs can inspect per-region counts before loading a shard.
 */

export const CORPUS_SHARD_MANIFEST: CorpusShardManifest = {
  "version": "1.7.0",
  "aadrRelease": "v66.p1 (10.7910/DVN/FFIDCW)",
  "regions": {
    "europe": {
      "scope": "europe",
      "exportSubpath": "./shardEurope",
      "coreModernCount": 136,
      "shardModernCount": 1281,
      "totalModernCount": 1417,
      "coreAncientCount": 298,
      "shardAncientCount": 5069,
      "totalAncientCount": 5367,
      "totalCount": 6784,
      "shardIndividuals": 10768,
      "totalIndividuals": 14956,
      "yDnaEnrichedAncientCount": 1726,
      "byEpoch": {
        "copper_bronze": 1954,
        "iron_age": 1380,
        "migration": 768,
        "medieval": 967,
        "modern": 1281
      },
      "totalByEpoch": {
        "copper_bronze": 2013,
        "iron_age": 1497,
        "migration": 833,
        "medieval": 1024,
        "modern": 1417
      }
    },
    "mena": {
      "scope": "mena",
      "exportSubpath": "./shardMena",
      "coreModernCount": 21,
      "shardModernCount": 1370,
      "totalModernCount": 1391,
      "coreAncientCount": 45,
      "shardAncientCount": 907,
      "totalAncientCount": 952,
      "totalCount": 2343,
      "shardIndividuals": 8132,
      "totalIndividuals": 9211,
      "yDnaEnrichedAncientCount": 305,
      "byEpoch": {
        "copper_bronze": 426,
        "iron_age": 319,
        "migration": 81,
        "medieval": 81,
        "modern": 1370
      },
      "totalByEpoch": {
        "copper_bronze": 440,
        "iron_age": 332,
        "migration": 90,
        "medieval": 90,
        "modern": 1391
      }
    },
    "south_asia": {
      "scope": "south_asia",
      "exportSubpath": "./shardSouthAsia",
      "coreModernCount": 6,
      "shardModernCount": 724,
      "totalModernCount": 730,
      "coreAncientCount": 19,
      "shardAncientCount": 245,
      "totalAncientCount": 264,
      "totalCount": 994,
      "shardIndividuals": 4479,
      "totalIndividuals": 4988,
      "yDnaEnrichedAncientCount": 91,
      "byEpoch": {
        "copper_bronze": 82,
        "iron_age": 131,
        "migration": 8,
        "medieval": 24,
        "modern": 724
      },
      "totalByEpoch": {
        "copper_bronze": 89,
        "iron_age": 138,
        "migration": 8,
        "medieval": 29,
        "modern": 730
      }
    },
    "east_asia": {
      "scope": "east_asia",
      "exportSubpath": "./shardEastAsia",
      "coreModernCount": 9,
      "shardModernCount": 1396,
      "totalModernCount": 1405,
      "coreAncientCount": 34,
      "shardAncientCount": 1294,
      "totalAncientCount": 1328,
      "totalCount": 2733,
      "shardIndividuals": 7260,
      "totalIndividuals": 8322,
      "yDnaEnrichedAncientCount": 400,
      "byEpoch": {
        "copper_bronze": 446,
        "iron_age": 536,
        "migration": 120,
        "medieval": 192,
        "modern": 1396
      },
      "totalByEpoch": {
        "copper_bronze": 457,
        "iron_age": 545,
        "migration": 127,
        "medieval": 199,
        "modern": 1405
      }
    },
    "southeast_asia": {
      "scope": "southeast_asia",
      "exportSubpath": "./shardSoutheastAsia",
      "coreModernCount": 6,
      "shardModernCount": 420,
      "totalModernCount": 426,
      "coreAncientCount": 13,
      "shardAncientCount": 161,
      "totalAncientCount": 174,
      "totalCount": 600,
      "shardIndividuals": 3268,
      "totalIndividuals": 3625,
      "yDnaEnrichedAncientCount": 73,
      "byEpoch": {
        "copper_bronze": 7,
        "iron_age": 34,
        "migration": 52,
        "medieval": 68,
        "modern": 420
      },
      "totalByEpoch": {
        "copper_bronze": 12,
        "iron_age": 38,
        "migration": 53,
        "medieval": 71,
        "modern": 426
      }
    },
    "sub_saharan_africa": {
      "scope": "sub_saharan_africa",
      "exportSubpath": "./shardSubSaharanAfrica",
      "coreModernCount": 7,
      "shardModernCount": 308,
      "totalModernCount": 315,
      "coreAncientCount": 12,
      "shardAncientCount": 96,
      "totalAncientCount": 108,
      "totalCount": 423,
      "shardIndividuals": 3638,
      "totalIndividuals": 4326,
      "yDnaEnrichedAncientCount": 41,
      "byEpoch": {
        "copper_bronze": 9,
        "iron_age": 24,
        "migration": 14,
        "medieval": 49,
        "modern": 308
      },
      "totalByEpoch": {
        "copper_bronze": 13,
        "iron_age": 27,
        "migration": 17,
        "medieval": 51,
        "modern": 315
      }
    },
    "americas": {
      "scope": "americas",
      "exportSubpath": "./shardAmericas",
      "coreModernCount": 5,
      "shardModernCount": 126,
      "totalModernCount": 131,
      "coreAncientCount": 14,
      "shardAncientCount": 727,
      "totalAncientCount": 741,
      "totalCount": 872,
      "shardIndividuals": 2036,
      "totalIndividuals": 2325,
      "yDnaEnrichedAncientCount": 379,
      "byEpoch": {
        "copper_bronze": 57,
        "iron_age": 100,
        "migration": 88,
        "medieval": 482,
        "modern": 126
      },
      "totalByEpoch": {
        "copper_bronze": 59,
        "iron_age": 105,
        "migration": 89,
        "medieval": 488,
        "modern": 131
      }
    }
  },
  "totalCoreCount": 625,
  "totalShardCount": 14124,
  "totalCombinedCount": 14749,
  "totalIndividuals": 47753,
  "totalYDnaEnrichedAncient": 3015,
  "uniqueCitationCount": 251
} as const;

export const SHARD_COMBINED_STATS: ExtendedCorpusStats = {
  "coreModernCount": 190,
  "extendedModernCount": 5625,
  "totalModernCount": 5815,
  "coreAncientCount": 435,
  "extendedAncientCount": 8499,
  "totalAncientCount": 8934,
  "totalCombinedCount": 14749,
  "byEpoch": {
    "modern": {
      "core": 190,
      "extended": 5625,
      "total": 5815
    },
    "copper_bronze": {
      "core": 102,
      "extended": 2981,
      "total": 3083
    },
    "iron_age": {
      "core": 158,
      "extended": 2524,
      "total": 2682
    },
    "migration": {
      "core": 86,
      "extended": 1131,
      "total": 1217
    },
    "medieval": {
      "core": 89,
      "extended": 1863,
      "total": 1952
    }
  },
  "totalIndividuals": 47753,
  "rejectedQuality": 3874,
  "rejectedEpoch": 2971,
  "rejectedDedup": 4874,
  "rejectedGeocode": 309,
  "rejectedOutliers": 749,
  "citationCoveragePct": 100,
  "yDnaEnrichedAncientCount": 3015,
  "uniqueCitationCount": 251
} as const;

interface RawShardModule {
  readonly SHARD_SCOPE: RegionalWorldScopeId;
  readonly SHARD_MODERN_POPULATIONS: readonly ModernPopulation[];
  readonly SHARD_ANCIENT_COHORTS: readonly AncientCohort[];
  readonly SHARD_STATS: RegionShardStats;
}

const REGIONAL_SCOPES: readonly RegionalWorldScopeId[] = [
  'europe',
  'mena',
  'south_asia',
  'east_asia',
  'southeast_asia',
  'sub_saharan_africa',
  'americas',
];

const SHARD_CACHE = new Map<RegionalWorldScopeId, Promise<RawShardModule>>();

function importRegionalShard(scope: RegionalWorldScopeId): Promise<RawShardModule> {
  const existing = SHARD_CACHE.get(scope);
  if (existing) return existing;
  let loadPromise: Promise<RawShardModule>;
  switch (scope) {
    case 'europe':
      loadPromise = import('./shardEurope.js');
      break;
    case 'mena':
      loadPromise = import('./shardMena.js');
      break;
    case 'south_asia':
      loadPromise = import('./shardSouthAsia.js');
      break;
    case 'east_asia':
      loadPromise = import('./shardEastAsia.js');
      break;
    case 'southeast_asia':
      loadPromise = import('./shardSoutheastAsia.js');
      break;
    case 'sub_saharan_africa':
      loadPromise = import('./shardSubSaharanAfrica.js');
      break;
    case 'americas':
      loadPromise = import('./shardAmericas.js');
      break;
  }
  const pending = loadPromise.catch((err: unknown) => {
    SHARD_CACHE.delete(scope);
    throw err;
  });
  SHARD_CACHE.set(scope, pending);
  return pending;
}

/**
 * Dynamically load ONLY the requested regional shard, or all 7 shards in parallel for 'global'.
 * Results are cached per region for instant subsequent lookups.
 * Fails closed with RangeError on unrecognized scope identifiers.
 */
export async function loadRegionShard(scope: WorldScopeId): Promise<RegionShardData> {
  if (scope === 'global') {
    const mods = await Promise.all(REGIONAL_SCOPES.map(s => importRegionalShard(s)));
    const modernPopulations: ModernPopulation[] = [];
    const ancientCohorts: AncientCohort[] = [];
    for (let i = 0; i < mods.length; i++) {
      modernPopulations.push(...mods[i].SHARD_MODERN_POPULATIONS);
      ancientCohorts.push(...mods[i].SHARD_ANCIENT_COHORTS);
    }
    return {
      scope: 'global',
      modernPopulations,
      ancientCohorts,
      stats: SHARD_COMBINED_STATS,
    };
  }
  if (!Object.hasOwn(CORPUS_SHARD_MANIFEST.regions, scope)) {
    throw new RangeError(`Invalid WorldScopeId: "${String(scope)}"`);
  }
  const mod = await importRegionalShard(scope);
  return {
    scope: mod.SHARD_SCOPE,
    modernPopulations: mod.SHARD_MODERN_POPULATIONS,
    ancientCohorts: mod.SHARD_ANCIENT_COHORTS,
    stats: mod.SHARD_STATS,
  };
}
