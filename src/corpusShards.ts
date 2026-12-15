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
  "version": "1.11.0",
  "aadrRelease": "v66.p1 (10.7910/DVN/FFIDCW) + Poseidon 2023-2026 + Audited Wave B/C Studies",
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
      "shardModernCount": 3225,
      "totalModernCount": 3362,
      "coreAncientCount": 322,
      "shardAncientCount": 8767,
      "totalAncientCount": 9089,
      "totalCount": 12451,
      "shardIndividuals": 15422,
      "totalIndividuals": 22466,
      "yDnaEnrichedAncientCount": 2750,
      "yDnaEnrichedModernCount": 906,
      "byEpoch": {
        "copper_bronze": 2601,
        "iron_age": 1930,
        "migration": 2503,
        "medieval": 1733,
        "modern": 3225
      },
      "totalByEpoch": {
        "copper_bronze": 2660,
        "iron_age": 2046,
        "migration": 2590,
        "medieval": 1793,
        "modern": 3362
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
      "shardModernCount": 2869,
      "totalModernCount": 2889,
      "coreAncientCount": 48,
      "shardAncientCount": 1120,
      "totalAncientCount": 1168,
      "totalCount": 4057,
      "shardIndividuals": 10221,
      "totalIndividuals": 11421,
      "yDnaEnrichedAncientCount": 396,
      "yDnaEnrichedModernCount": 72,
      "byEpoch": {
        "copper_bronze": 595,
        "iron_age": 305,
        "migration": 144,
        "medieval": 76,
        "modern": 2869
      },
      "totalByEpoch": {
        "copper_bronze": 609,
        "iron_age": 318,
        "migration": 155,
        "medieval": 86,
        "modern": 2889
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
      "shardModernCount": 2258,
      "totalModernCount": 2264,
      "coreAncientCount": 20,
      "shardAncientCount": 249,
      "totalAncientCount": 269,
      "totalCount": 2533,
      "shardIndividuals": 5884,
      "totalIndividuals": 6399,
      "yDnaEnrichedAncientCount": 91,
      "yDnaEnrichedModernCount": 197,
      "byEpoch": {
        "copper_bronze": 84,
        "iron_age": 124,
        "migration": 27,
        "medieval": 14,
        "modern": 2258
      },
      "totalByEpoch": {
        "copper_bronze": 91,
        "iron_age": 131,
        "migration": 28,
        "medieval": 19,
        "modern": 2264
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
      "shardModernCount": 1926,
      "totalModernCount": 1935,
      "coreAncientCount": 35,
      "shardAncientCount": 2100,
      "totalAncientCount": 2135,
      "totalCount": 4070,
      "shardIndividuals": 8740,
      "totalIndividuals": 9804,
      "yDnaEnrichedAncientCount": 508,
      "yDnaEnrichedModernCount": 342,
      "byEpoch": {
        "copper_bronze": 971,
        "iron_age": 614,
        "migration": 263,
        "medieval": 252,
        "modern": 1926
      },
      "totalByEpoch": {
        "copper_bronze": 982,
        "iron_age": 623,
        "migration": 271,
        "medieval": 259,
        "modern": 1935
      }
    },
    "southeast_asia": {
      "scope": "southeast_asia",
      "exportSubpath": "./shardSoutheastAsia",
      "coreModernCount": 6,
      "shardModernCount": 616,
      "totalModernCount": 622,
      "coreAncientCount": 17,
      "shardAncientCount": 228,
      "totalAncientCount": 245,
      "totalCount": 867,
      "shardIndividuals": 3571,
      "totalIndividuals": 3977,
      "yDnaEnrichedAncientCount": 102,
      "yDnaEnrichedModernCount": 59,
      "byEpoch": {
        "copper_bronze": 11,
        "iron_age": 32,
        "migration": 94,
        "medieval": 91,
        "modern": 616
      },
      "totalByEpoch": {
        "copper_bronze": 16,
        "iron_age": 36,
        "migration": 99,
        "medieval": 94,
        "modern": 622
      }
    },
    "sub_saharan_africa": {
      "scope": "sub_saharan_africa",
      "exportSubpath": "./shardSubSaharanAfrica",
      "coreModernCount": 7,
      "shardModernCount": 1013,
      "totalModernCount": 1020,
      "coreAncientCount": 15,
      "shardAncientCount": 113,
      "totalAncientCount": 128,
      "totalCount": 1148,
      "shardIndividuals": 4278,
      "totalIndividuals": 4991,
      "yDnaEnrichedAncientCount": 52,
      "yDnaEnrichedModernCount": 44,
      "byEpoch": {
        "copper_bronze": 12,
        "iron_age": 21,
        "migration": 31,
        "medieval": 49,
        "modern": 1013
      },
      "totalByEpoch": {
        "copper_bronze": 16,
        "iron_age": 25,
        "migration": 35,
        "medieval": 52,
        "modern": 1020
      }
    },
    "americas": {
      "scope": "americas",
      "exportSubpath": "./shardAmericas",
      "coreModernCount": 5,
      "shardModernCount": 153,
      "totalModernCount": 158,
      "coreAncientCount": 21,
      "shardAncientCount": 1063,
      "totalAncientCount": 1084,
      "totalCount": 1242,
      "shardIndividuals": 3238,
      "totalIndividuals": 3586,
      "yDnaEnrichedAncientCount": 481,
      "yDnaEnrichedModernCount": 1,
      "byEpoch": {
        "copper_bronze": 88,
        "iron_age": 93,
        "migration": 116,
        "medieval": 766,
        "modern": 153
      },
      "totalByEpoch": {
        "copper_bronze": 93,
        "iron_age": 98,
        "migration": 121,
        "medieval": 772,
        "modern": 158
      }
    }
  },
  "totalCoreCount": 668,
  "totalShardCount": 25700,
  "totalCombinedCount": 26368,
  "totalIndividuals": 62644,
  "totalYDnaEnrichedAncient": 4380,
  "totalYDnaEnrichedModern": 1621,
  "uniqueCitationCount": 320
} as const;

export const SHARD_COMBINED_STATS: ExtendedCorpusStats = {
  "coreModernCount": 190,
  "extendedModernCount": 12060,
  "totalModernCount": 12250,
  "coreAncientCount": 478,
  "extendedAncientCount": 13640,
  "totalAncientCount": 14118,
  "totalCombinedCount": 26368,
  "byEpoch": {
    "modern": {
      "core": 190,
      "extended": 12060,
      "total": 12250
    },
    "copper_bronze": {
      "core": 105,
      "extended": 4362,
      "total": 4467
    },
    "iron_age": {
      "core": 158,
      "extended": 3119,
      "total": 3277
    },
    "migration": {
      "core": 121,
      "extended": 3178,
      "total": 3299
    },
    "medieval": {
      "core": 94,
      "extended": 2981,
      "total": 3075
    }
  },
  "totalIndividuals": 62644,
  "rejectedQuality": 5831,
  "rejectedEpoch": 4160,
  "rejectedDedup": 10444,
  "rejectedGeocode": 380,
  "rejectedOutliers": 1043,
  "citationCoveragePct": 100,
  "yDnaEnrichedAncientCount": 4380,
  "yDnaEnrichedModernCount": 1621,
  "uniqueCitationCount": 320
} as const;

const EUROPE_COMBINED_STATS: RegionShardStats = {
  "scope": "europe",
  "modernCount": 3225,
  "ancientCount": 8767,
  "totalCount": 11992,
  "totalIndividuals": 15422,
  "yDnaEnrichedAncientCount": 2750,
  "yDnaEnrichedModernCount": 906,
  "uniqueCitationCount": 172,
  "byEpoch": {
    "copper_bronze": 2601,
    "iron_age": 1930,
    "migration": 2503,
    "medieval": 1733,
    "modern": 3225
  }
} as const;
const SPLIT_COMBINED_STATS: Readonly<Record<'mena' | 'south_asia' | 'east_asia', RegionShardStats>> = {
  mena: {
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
},
  south_asia: {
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
},
  east_asia: {
  "scope": "east_asia",
  "modernCount": 1926,
  "ancientCount": 2100,
  "totalCount": 4026,
  "totalIndividuals": 8740,
  "yDnaEnrichedAncientCount": 508,
  "yDnaEnrichedModernCount": 342,
  "uniqueCitationCount": 71,
  "byEpoch": {
    "copper_bronze": 971,
    "iron_age": 614,
    "migration": 263,
    "medieval": 252,
    "modern": 1926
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
