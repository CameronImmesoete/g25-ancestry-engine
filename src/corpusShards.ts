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
  "version": "1.8.0",
  "aadrRelease": "v66.p1 (10.7910/DVN/FFIDCW)",
  "regions": {
    "europe": {
      "scope": "europe",
      "exportSubpath": "./shardEurope",
      "coreModernCount": 136,
      "shardModernCount": 2231,
      "totalModernCount": 2367,
      "coreAncientCount": 322,
      "shardAncientCount": 6766,
      "totalAncientCount": 7088,
      "totalCount": 9455,
      "shardIndividuals": 12132,
      "totalIndividuals": 16260,
      "yDnaEnrichedAncientCount": 2387,
      "byEpoch": {
        "copper_bronze": 2495,
        "iron_age": 1396,
        "migration": 1414,
        "medieval": 1461,
        "modern": 2231
      },
      "totalByEpoch": {
        "copper_bronze": 2554,
        "iron_age": 1513,
        "migration": 1500,
        "medieval": 1521,
        "modern": 2367
      }
    },
    "mena": {
      "scope": "mena",
      "exportSubpath": "./shardMena",
      "coreModernCount": 21,
      "shardModernCount": 1960,
      "totalModernCount": 1981,
      "coreAncientCount": 48,
      "shardAncientCount": 978,
      "totalAncientCount": 1026,
      "totalCount": 3007,
      "shardIndividuals": 8793,
      "totalIndividuals": 9908,
      "yDnaEnrichedAncientCount": 331,
      "byEpoch": {
        "copper_bronze": 491,
        "iron_age": 321,
        "migration": 81,
        "medieval": 85,
        "modern": 1960
      },
      "totalByEpoch": {
        "copper_bronze": 505,
        "iron_age": 334,
        "migration": 92,
        "medieval": 95,
        "modern": 1981
      }
    },
    "south_asia": {
      "scope": "south_asia",
      "exportSubpath": "./shardSouthAsia",
      "coreModernCount": 6,
      "shardModernCount": 757,
      "totalModernCount": 763,
      "coreAncientCount": 20,
      "shardAncientCount": 251,
      "totalAncientCount": 271,
      "totalCount": 1034,
      "shardIndividuals": 4518,
      "totalIndividuals": 5033,
      "yDnaEnrichedAncientCount": 91,
      "byEpoch": {
        "copper_bronze": 82,
        "iron_age": 133,
        "migration": 10,
        "medieval": 26,
        "modern": 757
      },
      "totalByEpoch": {
        "copper_bronze": 89,
        "iron_age": 140,
        "migration": 11,
        "medieval": 31,
        "modern": 763
      }
    },
    "east_asia": {
      "scope": "east_asia",
      "exportSubpath": "./shardEastAsia",
      "coreModernCount": 9,
      "shardModernCount": 1600,
      "totalModernCount": 1609,
      "coreAncientCount": 35,
      "shardAncientCount": 1358,
      "totalAncientCount": 1393,
      "totalCount": 3002,
      "shardIndividuals": 7528,
      "totalIndividuals": 8592,
      "yDnaEnrichedAncientCount": 431,
      "byEpoch": {
        "copper_bronze": 520,
        "iron_age": 509,
        "migration": 128,
        "medieval": 201,
        "modern": 1600
      },
      "totalByEpoch": {
        "copper_bronze": 531,
        "iron_age": 518,
        "migration": 136,
        "medieval": 208,
        "modern": 1609
      }
    },
    "southeast_asia": {
      "scope": "southeast_asia",
      "exportSubpath": "./shardSoutheastAsia",
      "coreModernCount": 6,
      "shardModernCount": 481,
      "totalModernCount": 487,
      "coreAncientCount": 17,
      "shardAncientCount": 175,
      "totalAncientCount": 192,
      "totalCount": 679,
      "shardIndividuals": 3343,
      "totalIndividuals": 3749,
      "yDnaEnrichedAncientCount": 86,
      "byEpoch": {
        "copper_bronze": 8,
        "iron_age": 37,
        "migration": 58,
        "medieval": 72,
        "modern": 481
      },
      "totalByEpoch": {
        "copper_bronze": 13,
        "iron_age": 41,
        "migration": 63,
        "medieval": 75,
        "modern": 487
      }
    },
    "sub_saharan_africa": {
      "scope": "sub_saharan_africa",
      "exportSubpath": "./shardSubSaharanAfrica",
      "coreModernCount": 7,
      "shardModernCount": 322,
      "totalModernCount": 329,
      "coreAncientCount": 15,
      "shardAncientCount": 111,
      "totalAncientCount": 126,
      "totalCount": 455,
      "shardIndividuals": 3667,
      "totalIndividuals": 4380,
      "yDnaEnrichedAncientCount": 47,
      "byEpoch": {
        "copper_bronze": 9,
        "iron_age": 25,
        "migration": 14,
        "medieval": 63,
        "modern": 322
      },
      "totalByEpoch": {
        "copper_bronze": 13,
        "iron_age": 29,
        "migration": 18,
        "medieval": 66,
        "modern": 329
      }
    },
    "americas": {
      "scope": "americas",
      "exportSubpath": "./shardAmericas",
      "coreModernCount": 5,
      "shardModernCount": 126,
      "totalModernCount": 131,
      "coreAncientCount": 21,
      "shardAncientCount": 774,
      "totalAncientCount": 795,
      "totalCount": 926,
      "shardIndividuals": 2083,
      "totalIndividuals": 2431,
      "yDnaEnrichedAncientCount": 395,
      "byEpoch": {
        "copper_bronze": 67,
        "iron_age": 106,
        "migration": 94,
        "medieval": 507,
        "modern": 126
      },
      "totalByEpoch": {
        "copper_bronze": 72,
        "iron_age": 111,
        "migration": 99,
        "medieval": 513,
        "modern": 131
      }
    }
  },
  "totalCoreCount": 668,
  "totalShardCount": 17890,
  "totalCombinedCount": 18558,
  "totalIndividuals": 50353,
  "totalYDnaEnrichedAncient": 3768,
  "uniqueCitationCount": 269
} as const;

export const SHARD_COMBINED_STATS: ExtendedCorpusStats = {
  "coreModernCount": 190,
  "extendedModernCount": 7477,
  "totalModernCount": 7667,
  "coreAncientCount": 478,
  "extendedAncientCount": 10413,
  "totalAncientCount": 10891,
  "totalCombinedCount": 18558,
  "byEpoch": {
    "modern": {
      "core": 190,
      "extended": 7477,
      "total": 7667
    },
    "copper_bronze": {
      "core": 105,
      "extended": 3672,
      "total": 3777
    },
    "iron_age": {
      "core": 159,
      "extended": 2527,
      "total": 2686
    },
    "migration": {
      "core": 120,
      "extended": 1799,
      "total": 1919
    },
    "medieval": {
      "core": 94,
      "extended": 2415,
      "total": 2509
    }
  },
  "totalIndividuals": 50353,
  "rejectedQuality": 3608,
  "rejectedEpoch": 2455,
  "rejectedDedup": 5133,
  "rejectedGeocode": 276,
  "rejectedOutliers": 841,
  "citationCoveragePct": 100,
  "yDnaEnrichedAncientCount": 3768,
  "uniqueCitationCount": 269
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
