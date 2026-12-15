import type {
  AncientCohort,
  CorpusShardManifest,
  ExtendedCorpusStats,
  MapEpoch,
  ModernPopulation,
  RegionalWorldScopeId,
  RegionShardData,
  RegionShardStats,
  WorldScopeId,
} from './types.js';

/**
 * Lightweight static shard manifest and dynamic regional/epoch shard loader (g25-ancestry-engine/corpusShards).
 * Contains zero coordinate vectors so UIs and CLIs can inspect per-region counts before loading a shard.
 * Europe is sub-sharded into 5 lean epoch shards so loadRegionShard('europe', epoch) fetches only one epoch.
 */

export const CORPUS_SHARD_MANIFEST: CorpusShardManifest = {
  "version": "1.10.0",
  "aadrRelease": "v66.p1 (10.7910/DVN/FFIDCW) + Audited Track 2 2025-2026 Studies",
  "regions": {
    "europe": {
      "scope": "europe",
      "exportSubpath": "./shardEurope",
      "epochSubpaths": {
        "copper_bronze": "./shardEuropeCopperBronze",
        "iron_age": "./shardEuropeIronAge",
        "migration": "./shardEuropeMigration",
        "medieval": "./shardEuropeMedieval",
        "modern": "./shardEuropeModern"
      },
      "coreModernCount": 136,
      "shardModernCount": 3225,
      "totalModernCount": 3361,
      "coreAncientCount": 322,
      "shardAncientCount": 8020,
      "totalAncientCount": 8342,
      "totalCount": 11703,
      "shardIndividuals": 14380,
      "totalIndividuals": 18508,
      "yDnaEnrichedAncientCount": 2438,
      "byEpoch": {
        "copper_bronze": 2477,
        "iron_age": 1834,
        "migration": 2147,
        "medieval": 1562,
        "modern": 3225
      },
      "totalByEpoch": {
        "copper_bronze": 2536,
        "iron_age": 1951,
        "migration": 2233,
        "medieval": 1622,
        "modern": 3361
      }
    },
    "mena": {
      "scope": "mena",
      "exportSubpath": "./shardMena",
      "coreModernCount": 21,
      "shardModernCount": 2682,
      "totalModernCount": 2703,
      "coreAncientCount": 48,
      "shardAncientCount": 1033,
      "totalAncientCount": 1081,
      "totalCount": 3784,
      "shardIndividuals": 9570,
      "totalIndividuals": 10685,
      "yDnaEnrichedAncientCount": 307,
      "byEpoch": {
        "copper_bronze": 541,
        "iron_age": 285,
        "migration": 136,
        "medieval": 71,
        "modern": 2682
      },
      "totalByEpoch": {
        "copper_bronze": 555,
        "iron_age": 298,
        "migration": 147,
        "medieval": 81,
        "modern": 2703
      }
    },
    "south_asia": {
      "scope": "south_asia",
      "exportSubpath": "./shardSouthAsia",
      "coreModernCount": 6,
      "shardModernCount": 2628,
      "totalModernCount": 2634,
      "coreAncientCount": 20,
      "shardAncientCount": 246,
      "totalAncientCount": 266,
      "totalCount": 2900,
      "shardIndividuals": 6384,
      "totalIndividuals": 6899,
      "yDnaEnrichedAncientCount": 85,
      "byEpoch": {
        "copper_bronze": 82,
        "iron_age": 118,
        "migration": 31,
        "medieval": 15,
        "modern": 2628
      },
      "totalByEpoch": {
        "copper_bronze": 89,
        "iron_age": 125,
        "migration": 32,
        "medieval": 20,
        "modern": 2634
      }
    },
    "east_asia": {
      "scope": "east_asia",
      "exportSubpath": "./shardEastAsia",
      "coreModernCount": 9,
      "shardModernCount": 1985,
      "totalModernCount": 1994,
      "coreAncientCount": 35,
      "shardAncientCount": 1735,
      "totalAncientCount": 1770,
      "totalCount": 3764,
      "shardIndividuals": 8290,
      "totalIndividuals": 9354,
      "yDnaEnrichedAncientCount": 458,
      "byEpoch": {
        "copper_bronze": 815,
        "iron_age": 489,
        "migration": 202,
        "medieval": 229,
        "modern": 1985
      },
      "totalByEpoch": {
        "copper_bronze": 826,
        "iron_age": 498,
        "migration": 210,
        "medieval": 236,
        "modern": 1994
      }
    },
    "southeast_asia": {
      "scope": "southeast_asia",
      "exportSubpath": "./shardSoutheastAsia",
      "coreModernCount": 6,
      "shardModernCount": 600,
      "totalModernCount": 606,
      "coreAncientCount": 17,
      "shardAncientCount": 176,
      "totalAncientCount": 193,
      "totalCount": 799,
      "shardIndividuals": 3463,
      "totalIndividuals": 3869,
      "yDnaEnrichedAncientCount": 79,
      "byEpoch": {
        "copper_bronze": 11,
        "iron_age": 32,
        "migration": 81,
        "medieval": 52,
        "modern": 600
      },
      "totalByEpoch": {
        "copper_bronze": 16,
        "iron_age": 36,
        "migration": 86,
        "medieval": 55,
        "modern": 606
      }
    },
    "sub_saharan_africa": {
      "scope": "sub_saharan_africa",
      "exportSubpath": "./shardSubSaharanAfrica",
      "coreModernCount": 7,
      "shardModernCount": 986,
      "totalModernCount": 993,
      "coreAncientCount": 15,
      "shardAncientCount": 109,
      "totalAncientCount": 124,
      "totalCount": 1117,
      "shardIndividuals": 4329,
      "totalIndividuals": 5042,
      "yDnaEnrichedAncientCount": 46,
      "byEpoch": {
        "copper_bronze": 11,
        "iron_age": 20,
        "migration": 27,
        "medieval": 51,
        "modern": 986
      },
      "totalByEpoch": {
        "copper_bronze": 15,
        "iron_age": 24,
        "migration": 31,
        "medieval": 54,
        "modern": 993
      }
    },
    "americas": {
      "scope": "americas",
      "exportSubpath": "./shardAmericas",
      "coreModernCount": 5,
      "shardModernCount": 162,
      "totalModernCount": 167,
      "coreAncientCount": 21,
      "shardAncientCount": 1017,
      "totalAncientCount": 1038,
      "totalCount": 1205,
      "shardIndividuals": 2362,
      "totalIndividuals": 2710,
      "yDnaEnrichedAncientCount": 393,
      "byEpoch": {
        "copper_bronze": 85,
        "iron_age": 93,
        "migration": 116,
        "medieval": 723,
        "modern": 162
      },
      "totalByEpoch": {
        "copper_bronze": 90,
        "iron_age": 98,
        "migration": 121,
        "medieval": 729,
        "modern": 167
      }
    }
  },
  "totalCoreCount": 668,
  "totalShardCount": 24604,
  "totalCombinedCount": 25272,
  "totalIndividuals": 57067,
  "totalYDnaEnrichedAncient": 3806,
  "uniqueCitationCount": 308
} as const;

export const SHARD_COMBINED_STATS: ExtendedCorpusStats = {
  "coreModernCount": 190,
  "extendedModernCount": 12268,
  "totalModernCount": 12458,
  "coreAncientCount": 478,
  "extendedAncientCount": 12336,
  "totalAncientCount": 12814,
  "totalCombinedCount": 25272,
  "byEpoch": {
    "modern": {
      "core": 190,
      "extended": 12268,
      "total": 12458
    },
    "copper_bronze": {
      "core": 105,
      "extended": 4022,
      "total": 4127
    },
    "iron_age": {
      "core": 159,
      "extended": 2871,
      "total": 3030
    },
    "migration": {
      "core": 120,
      "extended": 2740,
      "total": 2860
    },
    "medieval": {
      "core": 94,
      "extended": 2703,
      "total": 2797
    }
  },
  "totalIndividuals": 57067,
  "rejectedQuality": 4667,
  "rejectedEpoch": 2518,
  "rejectedDedup": 7744,
  "rejectedGeocode": 286,
  "rejectedOutliers": 1159,
  "citationCoveragePct": 100,
  "yDnaEnrichedAncientCount": 3806,
  "uniqueCitationCount": 308
} as const;

const EUROPE_COMBINED_STATS: RegionShardStats = {
  "scope": "europe",
  "modernCount": 3225,
  "ancientCount": 8020,
  "totalCount": 11245,
  "totalIndividuals": 14380,
  "yDnaEnrichedAncientCount": 2438,
  "uniqueCitationCount": 170,
  "byEpoch": {
    "copper_bronze": 2477,
    "iron_age": 1834,
    "migration": 2147,
    "medieval": 1562,
    "modern": 3225
  }
} as const;

interface RawShardModule {
  readonly SHARD_SCOPE: RegionalWorldScopeId;
  readonly SHARD_MODERN_POPULATIONS: readonly ModernPopulation[];
  readonly SHARD_ANCIENT_COHORTS: readonly AncientCohort[];
  readonly SHARD_STATS: RegionShardStats;
}

const NON_EUROPE_SCOPES: readonly Exclude<RegionalWorldScopeId, 'europe'>[] = [
  'mena',
  'south_asia',
  'east_asia',
  'southeast_asia',
  'sub_saharan_africa',
  'americas',
];

const ALL_EPOCHS: readonly MapEpoch[] = [
  'copper_bronze',
  'iron_age',
  'migration',
  'medieval',
  'modern',
];

const VALID_EPOCH_SET: ReadonlySet<string> = new Set<string>(ALL_EPOCHS);

const SHARD_CACHE = new Map<Exclude<RegionalWorldScopeId, 'europe'>, Promise<RawShardModule>>();
const EUROPE_EPOCH_CACHE = new Map<MapEpoch, Promise<RawShardModule>>();

function assertValidEpoch(epoch: MapEpoch): void {
  if (!VALID_EPOCH_SET.has(String(epoch))) {
    throw new RangeError(`Invalid MapEpoch: "${String(epoch)}"`);
  }
}

function importEuropeEpochShard(epoch: MapEpoch): Promise<RawShardModule> {
  const existing = EUROPE_EPOCH_CACHE.get(epoch);
  if (existing) return existing;
  let loadPromise: Promise<RawShardModule>;
  switch (epoch) {
    case 'copper_bronze':
      loadPromise = import('./shardEuropeCopperBronze.js');
      break;
    case 'iron_age':
      loadPromise = import('./shardEuropeIronAge.js');
      break;
    case 'migration':
      loadPromise = import('./shardEuropeMigration.js');
      break;
    case 'medieval':
      loadPromise = import('./shardEuropeMedieval.js');
      break;
    case 'modern':
      loadPromise = import('./shardEuropeModern.js');
      break;
  }
  const pending = loadPromise.catch((err: unknown) => {
    EUROPE_EPOCH_CACHE.delete(epoch);
    throw err;
  });
  EUROPE_EPOCH_CACHE.set(epoch, pending);
  return pending;
}

async function importEuropeAllEpochs(): Promise<RawShardModule> {
  const [cb, ia, mig, med, mod] = await Promise.all([
    importEuropeEpochShard('copper_bronze'),
    importEuropeEpochShard('iron_age'),
    importEuropeEpochShard('migration'),
    importEuropeEpochShard('medieval'),
    importEuropeEpochShard('modern'),
  ]);
  return {
    SHARD_SCOPE: 'europe',
    SHARD_MODERN_POPULATIONS: mod.SHARD_MODERN_POPULATIONS,
    SHARD_ANCIENT_COHORTS: [
      ...cb.SHARD_ANCIENT_COHORTS,
      ...ia.SHARD_ANCIENT_COHORTS,
      ...mig.SHARD_ANCIENT_COHORTS,
      ...med.SHARD_ANCIENT_COHORTS,
    ],
    SHARD_STATS: EUROPE_COMBINED_STATS,
  };
}

function importNonEuropeShard(scope: Exclude<RegionalWorldScopeId, 'europe'>): Promise<RawShardModule> {
  const existing = SHARD_CACHE.get(scope);
  if (existing) return existing;
  let loadPromise: Promise<RawShardModule>;
  switch (scope) {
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

function buildFilteredEpochStats(
  scope: RegionalWorldScopeId,
  epoch: MapEpoch,
  modernPopulations: readonly ModernPopulation[],
  ancientCohorts: readonly AncientCohort[],
): RegionShardStats {
  const citSet = new Set<string>();
  let totalIndividuals = 0;
  let yDnaEnrichedAncientCount = 0;
  for (let i = 0; i < modernPopulations.length; i++) {
    const m = modernPopulations[i];
    totalIndividuals += m.n ?? 1;
    if (m.citationId) citSet.add(m.citationId);
  }
  for (let i = 0; i < ancientCohorts.length; i++) {
    const c = ancientCohorts[i];
    totalIndividuals += c.n;
    citSet.add(c.citationId);
    if (c.ySubcladeShares) yDnaEnrichedAncientCount++;
  }
  return {
    scope,
    modernCount: modernPopulations.length,
    ancientCount: ancientCohorts.length,
    totalCount: modernPopulations.length + ancientCohorts.length,
    totalIndividuals,
    yDnaEnrichedAncientCount,
    uniqueCitationCount: citSet.size,
    byEpoch: {
      copper_bronze: epoch === 'copper_bronze' ? ancientCohorts.length : 0,
      iron_age: epoch === 'iron_age' ? ancientCohorts.length : 0,
      migration: epoch === 'migration' ? ancientCohorts.length : 0,
      medieval: epoch === 'medieval' ? ancientCohorts.length : 0,
      modern: epoch === 'modern' ? modernPopulations.length : 0,
    },
  };
}

function buildFilteredGlobalEpochStats(
  epoch: MapEpoch,
  modernPopulations: readonly ModernPopulation[],
  ancientCohorts: readonly AncientCohort[],
): ExtendedCorpusStats {
  const citSet = new Set<string>();
  let totalIndividuals = 0;
  let yDnaEnrichedAncientCount = 0;
  for (let i = 0; i < modernPopulations.length; i++) {
    const m = modernPopulations[i];
    totalIndividuals += m.n ?? 1;
    if (m.citationId) citSet.add(m.citationId);
  }
  for (let i = 0; i < ancientCohorts.length; i++) {
    const c = ancientCohorts[i];
    totalIndividuals += c.n;
    citSet.add(c.citationId);
    if (c.ySubcladeShares) yDnaEnrichedAncientCount++;
  }
  const zeroEpoch = { core: 0, extended: 0, total: 0 } as const;
  const coreCount = SHARD_COMBINED_STATS.byEpoch[epoch].core;
  const extendedCount = epoch === 'modern' ? modernPopulations.length : ancientCohorts.length;
  const activeBucket = { core: coreCount, extended: extendedCount, total: coreCount + extendedCount } as const;
  const coreModernCount = epoch === 'modern' ? coreCount : 0;
  const extendedModernCount = modernPopulations.length;
  const totalModernCount = coreModernCount + extendedModernCount;
  const coreAncientCount = epoch === 'modern' ? 0 : coreCount;
  const extendedAncientCount = ancientCohorts.length;
  const totalAncientCount = coreAncientCount + extendedAncientCount;
  return {
    coreModernCount,
    extendedModernCount,
    totalModernCount,
    coreAncientCount,
    extendedAncientCount,
    totalAncientCount,
    totalCombinedCount: totalModernCount + totalAncientCount,
    byEpoch: {
      modern: epoch === 'modern' ? activeBucket : zeroEpoch,
      copper_bronze: epoch === 'copper_bronze' ? activeBucket : zeroEpoch,
      iron_age: epoch === 'iron_age' ? activeBucket : zeroEpoch,
      migration: epoch === 'migration' ? activeBucket : zeroEpoch,
      medieval: epoch === 'medieval' ? activeBucket : zeroEpoch,
    },
    totalIndividuals,
    rejectedQuality: SHARD_COMBINED_STATS.rejectedQuality,
    rejectedEpoch: SHARD_COMBINED_STATS.rejectedEpoch,
    rejectedDedup: SHARD_COMBINED_STATS.rejectedDedup,
    rejectedGeocode: SHARD_COMBINED_STATS.rejectedGeocode,
    rejectedOutliers: SHARD_COMBINED_STATS.rejectedOutliers,
    citationCoveragePct: SHARD_COMBINED_STATS.citationCoveragePct,
    yDnaEnrichedAncientCount,
    uniqueCitationCount: citSet.size,
  };
}

/**
 * Dynamically load ONLY the requested regional shard, or all 7 shards in parallel for 'global'.
 * When `scope === 'europe'` and a single `epoch` is passed, dynamically imports ONLY that
 * epoch's compact Europe sub-shard. When `epoch` is omitted for Europe, imports all 5 in
 * parallel and merges them. Fails closed with RangeError on unrecognized scope or epoch identifiers.
 */
export async function loadRegionShard(scope: WorldScopeId, epoch?: MapEpoch): Promise<RegionShardData> {
  if (epoch !== undefined) {
    assertValidEpoch(epoch);
  }
  if (scope === 'global') {
    const [europeMod, ...otherMods] = await Promise.all([
      epoch !== undefined ? importEuropeEpochShard(epoch) : importEuropeAllEpochs(),
      ...NON_EUROPE_SCOPES.map(s => importNonEuropeShard(s)),
    ]);
    const modernPopulations: ModernPopulation[] = [];
    const ancientCohorts: AncientCohort[] = [];
    if (epoch === undefined) {
      modernPopulations.push(...europeMod.SHARD_MODERN_POPULATIONS);
      ancientCohorts.push(...europeMod.SHARD_ANCIENT_COHORTS);
      for (let i = 0; i < otherMods.length; i++) {
        modernPopulations.push(...otherMods[i].SHARD_MODERN_POPULATIONS);
        ancientCohorts.push(...otherMods[i].SHARD_ANCIENT_COHORTS);
      }
      return {
        scope: 'global',
        modernPopulations,
        ancientCohorts,
        stats: SHARD_COMBINED_STATS,
      };
    }
    if (epoch === 'modern') {
      modernPopulations.push(...europeMod.SHARD_MODERN_POPULATIONS);
      for (let i = 0; i < otherMods.length; i++) {
        modernPopulations.push(...otherMods[i].SHARD_MODERN_POPULATIONS);
      }
    } else {
      ancientCohorts.push(...europeMod.SHARD_ANCIENT_COHORTS);
      for (let i = 0; i < otherMods.length; i++) {
        const list = otherMods[i].SHARD_ANCIENT_COHORTS;
        for (let j = 0; j < list.length; j++) {
          if (list[j].epoch === epoch) ancientCohorts.push(list[j]);
        }
      }
    }
    return {
      scope: 'global',
      epoch,
      modernPopulations,
      ancientCohorts,
      stats: buildFilteredGlobalEpochStats(epoch, modernPopulations, ancientCohorts),
    };
  }
  if (!Object.hasOwn(CORPUS_SHARD_MANIFEST.regions, scope)) {
    throw new RangeError(`Invalid WorldScopeId: "${String(scope)}"`);
  }
  if (scope === 'europe') {
    if (epoch !== undefined) {
      const mod = await importEuropeEpochShard(epoch);
      return {
        scope: 'europe',
        epoch,
        modernPopulations: mod.SHARD_MODERN_POPULATIONS,
        ancientCohorts: mod.SHARD_ANCIENT_COHORTS,
        stats: mod.SHARD_STATS,
      };
    }
    const combined = await importEuropeAllEpochs();
    return {
      scope: 'europe',
      modernPopulations: combined.SHARD_MODERN_POPULATIONS,
      ancientCohorts: combined.SHARD_ANCIENT_COHORTS,
      stats: combined.SHARD_STATS,
    };
  }
  const mod = await importNonEuropeShard(scope);
  if (epoch === undefined) {
    return {
      scope: mod.SHARD_SCOPE,
      modernPopulations: mod.SHARD_MODERN_POPULATIONS,
      ancientCohorts: mod.SHARD_ANCIENT_COHORTS,
      stats: mod.SHARD_STATS,
    };
  }
  const modernPopulations = epoch === 'modern' ? mod.SHARD_MODERN_POPULATIONS : [];
  const ancientCohorts =
    epoch === 'modern' ? [] : mod.SHARD_ANCIENT_COHORTS.filter(c => c.epoch === epoch);
  return {
    scope: mod.SHARD_SCOPE,
    epoch,
    modernPopulations,
    ancientCohorts,
    stats: buildFilteredEpochStats(mod.SHARD_SCOPE, epoch, modernPopulations, ancientCohorts),
  };
}
