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
 * Europe is sub-sharded into 5 lean epoch shards, and MENA, South Asia, and East Asia are sub-sharded
 * into lean Ancient and Modern slices so loadRegionShard(scope, epoch) fetches only the needed chunk.
 */

export const CORPUS_SHARD_MANIFEST: CorpusShardManifest = {
  "version": "1.12.0",
  "aadrRelease": "v66.p1 (10.7910/DVN/FFIDCW) + Poseidon 2023-2026 + Audited Wave 4 Studies (RFC 1951 Deflate Shards)",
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
      "coreModernCount": 137,
      "shardModernCount": 3226,
      "totalModernCount": 3363,
      "coreAncientCount": 336,
      "shardAncientCount": 8976,
      "totalAncientCount": 9312,
      "totalCount": 12675,
      "shardIndividuals": 15629,
      "totalIndividuals": 22771,
      "yDnaEnrichedAncientCount": 2760,
      "yDnaEnrichedModernCount": 908,
      "byEpoch": {
        "copper_bronze": 2616,
        "iron_age": 1974,
        "migration": 2605,
        "medieval": 1781,
        "modern": 3226
      },
      "totalByEpoch": {
        "copper_bronze": 2675,
        "iron_age": 2090,
        "migration": 2700,
        "medieval": 1847,
        "modern": 3363
      }
    },
    "mena": {
      "scope": "mena",
      "exportSubpath": "./shardMena",
      "sliceSubpaths": {
        "ancient": "./shardMenaAncient",
        "modern": "./shardMenaModern"
      },
      "epochSubpaths": {
        "copper_bronze": "./shardMenaAncient",
        "iron_age": "./shardMenaAncient",
        "migration": "./shardMenaAncient",
        "medieval": "./shardMenaAncient",
        "modern": "./shardMenaModern"
      },
      "coreModernCount": 20,
      "shardModernCount": 3113,
      "totalModernCount": 3133,
      "coreAncientCount": 50,
      "shardAncientCount": 1141,
      "totalAncientCount": 1191,
      "totalCount": 4324,
      "shardIndividuals": 10486,
      "totalIndividuals": 11730,
      "yDnaEnrichedAncientCount": 403,
      "yDnaEnrichedModernCount": 72,
      "byEpoch": {
        "copper_bronze": 608,
        "iron_age": 309,
        "migration": 144,
        "medieval": 80,
        "modern": 3113
      },
      "totalByEpoch": {
        "copper_bronze": 622,
        "iron_age": 322,
        "migration": 156,
        "medieval": 91,
        "modern": 3133
      }
    },
    "south_asia": {
      "scope": "south_asia",
      "exportSubpath": "./shardSouthAsia",
      "sliceSubpaths": {
        "ancient": "./shardSouthAsiaAncient",
        "modern": "./shardSouthAsiaModern"
      },
      "epochSubpaths": {
        "copper_bronze": "./shardSouthAsiaAncient",
        "iron_age": "./shardSouthAsiaAncient",
        "migration": "./shardSouthAsiaAncient",
        "medieval": "./shardSouthAsiaAncient",
        "modern": "./shardSouthAsiaModern"
      },
      "coreModernCount": 6,
      "shardModernCount": 2336,
      "totalModernCount": 2342,
      "coreAncientCount": 21,
      "shardAncientCount": 255,
      "totalAncientCount": 276,
      "totalCount": 2618,
      "shardIndividuals": 5968,
      "totalIndividuals": 6495,
      "yDnaEnrichedAncientCount": 94,
      "yDnaEnrichedModernCount": 198,
      "byEpoch": {
        "copper_bronze": 84,
        "iron_age": 129,
        "migration": 28,
        "medieval": 14,
        "modern": 2336
      },
      "totalByEpoch": {
        "copper_bronze": 91,
        "iron_age": 136,
        "migration": 30,
        "medieval": 19,
        "modern": 2342
      }
    },
    "east_asia": {
      "scope": "east_asia",
      "exportSubpath": "./shardEastAsia",
      "sliceSubpaths": {
        "ancient": "./shardEastAsiaAncient",
        "modern": "./shardEastAsiaModern"
      },
      "epochSubpaths": {
        "copper_bronze": "./shardEastAsiaAncient",
        "iron_age": "./shardEastAsiaAncient",
        "migration": "./shardEastAsiaAncient",
        "medieval": "./shardEastAsiaAncient",
        "modern": "./shardEastAsiaModern"
      },
      "coreModernCount": 9,
      "shardModernCount": 1938,
      "totalModernCount": 1947,
      "coreAncientCount": 37,
      "shardAncientCount": 2193,
      "totalAncientCount": 2230,
      "totalCount": 4177,
      "shardIndividuals": 8849,
      "totalIndividuals": 9917,
      "yDnaEnrichedAncientCount": 513,
      "yDnaEnrichedModernCount": 343,
      "byEpoch": {
        "copper_bronze": 1009,
        "iron_age": 637,
        "migration": 284,
        "medieval": 263,
        "modern": 1938
      },
      "totalByEpoch": {
        "copper_bronze": 1020,
        "iron_age": 646,
        "migration": 292,
        "medieval": 272,
        "modern": 1947
      }
    },
    "southeast_asia": {
      "scope": "southeast_asia",
      "exportSubpath": "./shardSoutheastAsia",
      "coreModernCount": 6,
      "shardModernCount": 719,
      "totalModernCount": 725,
      "coreAncientCount": 19,
      "shardAncientCount": 274,
      "totalAncientCount": 293,
      "totalCount": 1018,
      "shardIndividuals": 3720,
      "totalIndividuals": 4129,
      "yDnaEnrichedAncientCount": 120,
      "yDnaEnrichedModernCount": 67,
      "byEpoch": {
        "copper_bronze": 11,
        "iron_age": 35,
        "migration": 98,
        "medieval": 130,
        "modern": 719
      },
      "totalByEpoch": {
        "copper_bronze": 17,
        "iron_age": 40,
        "migration": 103,
        "medieval": 133,
        "modern": 725
      }
    },
    "sub_saharan_africa": {
      "scope": "sub_saharan_africa",
      "exportSubpath": "./shardSubSaharanAfrica",
      "coreModernCount": 7,
      "shardModernCount": 1013,
      "totalModernCount": 1020,
      "coreAncientCount": 17,
      "shardAncientCount": 123,
      "totalAncientCount": 140,
      "totalCount": 1160,
      "shardIndividuals": 4288,
      "totalIndividuals": 5006,
      "yDnaEnrichedAncientCount": 54,
      "yDnaEnrichedModernCount": 44,
      "byEpoch": {
        "copper_bronze": 14,
        "iron_age": 22,
        "migration": 31,
        "medieval": 56,
        "modern": 1013
      },
      "totalByEpoch": {
        "copper_bronze": 18,
        "iron_age": 26,
        "migration": 35,
        "medieval": 61,
        "modern": 1020
      }
    },
    "americas": {
      "scope": "americas",
      "exportSubpath": "./shardAmericas",
      "coreModernCount": 5,
      "shardModernCount": 157,
      "totalModernCount": 162,
      "coreAncientCount": 26,
      "shardAncientCount": 1108,
      "totalAncientCount": 1134,
      "totalCount": 1296,
      "shardIndividuals": 3287,
      "totalIndividuals": 3648,
      "yDnaEnrichedAncientCount": 486,
      "yDnaEnrichedModernCount": 1,
      "byEpoch": {
        "copper_bronze": 98,
        "iron_age": 95,
        "migration": 120,
        "medieval": 795,
        "modern": 157
      },
      "totalByEpoch": {
        "copper_bronze": 105,
        "iron_age": 100,
        "migration": 125,
        "medieval": 804,
        "modern": 162
      }
    }
  },
  "totalCoreCount": 696,
  "totalShardCount": 26572,
  "totalCombinedCount": 27268,
  "totalIndividuals": 63696,
  "totalYDnaEnrichedAncient": 4430,
  "totalYDnaEnrichedModern": 1633,
  "uniqueCitationCount": 332
} as const;

export const SHARD_COMBINED_STATS: ExtendedCorpusStats = {
  "coreModernCount": 190,
  "extendedModernCount": 12502,
  "totalModernCount": 12692,
  "coreAncientCount": 506,
  "extendedAncientCount": 14070,
  "totalAncientCount": 14576,
  "totalCombinedCount": 27268,
  "byEpoch": {
    "modern": {
      "core": 190,
      "extended": 12502,
      "total": 12692
    },
    "copper_bronze": {
      "core": 108,
      "extended": 4440,
      "total": 4548
    },
    "iron_age": {
      "core": 159,
      "extended": 3201,
      "total": 3360
    },
    "migration": {
      "core": 131,
      "extended": 3310,
      "total": 3441
    },
    "medieval": {
      "core": 108,
      "extended": 3119,
      "total": 3227
    }
  },
  "totalIndividuals": 63696,
  "rejectedQuality": 6108,
  "rejectedEpoch": 4221,
  "rejectedDedup": 10767,
  "rejectedGeocode": 214,
  "rejectedOutliers": 1112,
  "citationCoveragePct": 100,
  "yDnaEnrichedAncientCount": 4430,
  "yDnaEnrichedModernCount": 1633,
  "uniqueCitationCount": 332
} as const;

const EUROPE_COMBINED_STATS: RegionShardStats = {
  "scope": "europe",
  "modernCount": 3226,
  "ancientCount": 8976,
  "totalCount": 12202,
  "totalIndividuals": 15629,
  "yDnaEnrichedAncientCount": 2760,
  "yDnaEnrichedModernCount": 908,
  "uniqueCitationCount": 174,
  "byEpoch": {
    "copper_bronze": 2616,
    "iron_age": 1974,
    "migration": 2605,
    "medieval": 1781,
    "modern": 3226
  }
} as const;
const SPLIT_COMBINED_STATS: Readonly<Record<'mena' | 'south_asia' | 'east_asia', RegionShardStats>> = {
  mena: {
  "scope": "mena",
  "modernCount": 3113,
  "ancientCount": 1141,
  "totalCount": 4254,
  "totalIndividuals": 10486,
  "yDnaEnrichedAncientCount": 403,
  "yDnaEnrichedModernCount": 72,
  "uniqueCitationCount": 58,
  "byEpoch": {
    "copper_bronze": 608,
    "iron_age": 309,
    "migration": 144,
    "medieval": 80,
    "modern": 3113
  }
},
  south_asia: {
  "scope": "south_asia",
  "modernCount": 2336,
  "ancientCount": 255,
  "totalCount": 2591,
  "totalIndividuals": 5968,
  "yDnaEnrichedAncientCount": 94,
  "yDnaEnrichedModernCount": 198,
  "uniqueCitationCount": 23,
  "byEpoch": {
    "copper_bronze": 84,
    "iron_age": 129,
    "migration": 28,
    "medieval": 14,
    "modern": 2336
  }
},
  east_asia: {
  "scope": "east_asia",
  "modernCount": 1938,
  "ancientCount": 2193,
  "totalCount": 4131,
  "totalIndividuals": 8849,
  "yDnaEnrichedAncientCount": 513,
  "yDnaEnrichedModernCount": 343,
  "uniqueCitationCount": 76,
  "byEpoch": {
    "copper_bronze": 1009,
    "iron_age": 637,
    "migration": 284,
    "medieval": 263,
    "modern": 1938
  }
},
} as const;

interface RawShardModule {
  readonly SHARD_SCOPE: RegionalWorldScopeId;
  readonly SHARD_MODERN_POPULATIONS: readonly ModernPopulation[];
  readonly SHARD_ANCIENT_COHORTS: readonly AncientCohort[];
  readonly SHARD_STATS: RegionShardStats;
}

type SplitSliceScope = 'mena' | 'south_asia' | 'east_asia';
type UnsplitNonEuropeScope = 'southeast_asia' | 'sub_saharan_africa' | 'americas';

const SPLIT_SCOPES: readonly SplitSliceScope[] = ['mena', 'south_asia', 'east_asia'];
const UNSPLIT_NON_EUROPE_SCOPES: readonly UnsplitNonEuropeScope[] = [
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

const UNSPLIT_SHARD_CACHE = new Map<UnsplitNonEuropeScope, Promise<RawShardModule>>();
const SPLIT_SLICE_CACHE = new Map<string, Promise<RawShardModule>>();
const EUROPE_EPOCH_CACHE = new Map<MapEpoch, Promise<RawShardModule>>();

function assertValidEpoch(epoch: MapEpoch): void {
  if (!VALID_EPOCH_SET.has(String(epoch))) {
    throw new RangeError(`Invalid MapEpoch: "${String(epoch)}"`);
  }
}

function isSplitSliceScope(scope: RegionalWorldScopeId): scope is SplitSliceScope {
  return scope === 'mena' || scope === 'south_asia' || scope === 'east_asia';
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

function importSplitSliceShard(scope: SplitSliceScope, slice: 'ancient' | 'modern'): Promise<RawShardModule> {
  const cacheKey = `${scope}|${slice}`;
  const existing = SPLIT_SLICE_CACHE.get(cacheKey);
  if (existing) return existing;
  let loadPromise: Promise<RawShardModule>;
  if (scope === 'mena') {
    loadPromise = slice === 'modern' ? import('./shardMenaModern.js') : import('./shardMenaAncient.js');
  } else if (scope === 'south_asia') {
    loadPromise = slice === 'modern' ? import('./shardSouthAsiaModern.js') : import('./shardSouthAsiaAncient.js');
  } else {
    loadPromise = slice === 'modern' ? import('./shardEastAsiaModern.js') : import('./shardEastAsiaAncient.js');
  }
  const pending = loadPromise.catch((err: unknown) => {
    SPLIT_SLICE_CACHE.delete(cacheKey);
    throw err;
  });
  SPLIT_SLICE_CACHE.set(cacheKey, pending);
  return pending;
}

async function importSplitAllSlices(scope: SplitSliceScope): Promise<RawShardModule> {
  const [ancMod, modMod] = await Promise.all([
    importSplitSliceShard(scope, 'ancient'),
    importSplitSliceShard(scope, 'modern'),
  ]);
  return {
    SHARD_SCOPE: scope,
    SHARD_MODERN_POPULATIONS: modMod.SHARD_MODERN_POPULATIONS,
    SHARD_ANCIENT_COHORTS: ancMod.SHARD_ANCIENT_COHORTS,
    SHARD_STATS: SPLIT_COMBINED_STATS[scope],
  };
}

function importUnsplitShard(scope: UnsplitNonEuropeScope): Promise<RawShardModule> {
  const existing = UNSPLIT_SHARD_CACHE.get(scope);
  if (existing) return existing;
  let loadPromise: Promise<RawShardModule>;
  switch (scope) {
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
    UNSPLIT_SHARD_CACHE.delete(scope);
    throw err;
  });
  UNSPLIT_SHARD_CACHE.set(scope, pending);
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
  let yDnaEnrichedModernCount = 0;
  for (let i = 0; i < modernPopulations.length; i++) {
    const m = modernPopulations[i];
    totalIndividuals += m.n ?? 1;
    if (m.citationId) citSet.add(m.citationId);
    if (m.ySubcladeShares) yDnaEnrichedModernCount++;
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
    yDnaEnrichedModernCount,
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
  let yDnaEnrichedModernCount = 0;
  for (let i = 0; i < modernPopulations.length; i++) {
    const m = modernPopulations[i];
    totalIndividuals += m.n ?? 1;
    if (m.citationId) citSet.add(m.citationId);
    if (m.ySubcladeShares) yDnaEnrichedModernCount++;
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
    yDnaEnrichedModernCount,
    uniqueCitationCount: citSet.size,
  };
}

/**
 * Dynamically load ONLY the requested regional shard, or all 7 shards in parallel for 'global'.
 * When `scope === 'europe'` and a single `epoch` is passed, dynamically imports ONLY that
 * epoch's compact Europe sub-shard. For 'mena', 'south_asia', and 'east_asia', passing an `epoch`
 * dynamically imports ONLY the Modern or Ancient sub-shard. Fails closed with RangeError on invalid inputs.
 */
export async function loadRegionShard(scope: WorldScopeId, epoch?: MapEpoch): Promise<RegionShardData> {
  if (epoch !== undefined) {
    assertValidEpoch(epoch);
  }
  if (scope === 'global') {
    const slice: 'ancient' | 'modern' | null =
      epoch === undefined ? null : epoch === 'modern' ? 'modern' : 'ancient';
    const [europeMod, ...otherMods] = await Promise.all([
      epoch !== undefined ? importEuropeEpochShard(epoch) : importEuropeAllEpochs(),
      ...SPLIT_SCOPES.map(s => (slice ? importSplitSliceShard(s, slice) : importSplitAllSlices(s))),
      ...UNSPLIT_NON_EUROPE_SCOPES.map(s => importUnsplitShard(s)),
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
  if (isSplitSliceScope(scope)) {
    if (epoch === undefined) {
      const combined = await importSplitAllSlices(scope);
      return {
        scope: combined.SHARD_SCOPE,
        modernPopulations: combined.SHARD_MODERN_POPULATIONS,
        ancientCohorts: combined.SHARD_ANCIENT_COHORTS,
        stats: combined.SHARD_STATS,
      };
    }
    if (epoch === 'modern') {
      const mod = await importSplitSliceShard(scope, 'modern');
      return {
        scope: mod.SHARD_SCOPE,
        epoch,
        modernPopulations: mod.SHARD_MODERN_POPULATIONS,
        ancientCohorts: [],
        stats: buildFilteredEpochStats(mod.SHARD_SCOPE, epoch, mod.SHARD_MODERN_POPULATIONS, []),
      };
    }
    const ancMod = await importSplitSliceShard(scope, 'ancient');
    const ancientCohorts = ancMod.SHARD_ANCIENT_COHORTS.filter(c => c.epoch === epoch);
    return {
      scope: ancMod.SHARD_SCOPE,
      epoch,
      modernPopulations: [],
      ancientCohorts,
      stats: buildFilteredEpochStats(ancMod.SHARD_SCOPE, epoch, [], ancientCohorts),
    };
  }
  const mod = await importUnsplitShard(scope);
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
