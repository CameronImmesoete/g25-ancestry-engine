import type { GeoBounds, MapEpoch, MapRegionId } from './types.js';
import {
  applyPreSettlementIslandMask,
  indexPolygons,
  isLandSettledInEpoch,
  isPointOnLand,
  MAP_REGION_BOUNDS,
  polygonsForRegion,
} from './worldGeo.js';

/**
 * HYDE 3.3 historical global population density translucency overlay engine.
 * Grounded in Klein Goldewijk et al. (2017/2023), Earth System Science Data
 * (DOI 10.5194/essd-9-927-2017), McEvedy & Jones (1978), Maddison Project
 * Database 2023, and UN World Population Prospects 2024.
 *
 * Represents epoch-specific demographic density across all 5 core epochs plus
 * modern_1900 and modern_2026 via compact anisotropic Gaussian density centers,
 * alluvial valley overrides (Nile, Mesopotamia, Indus, Ganges, Yangtze), and
 * arid/tundra/high-altitude suppression envelopes.
 */

export type DensityEpochId = MapEpoch | 'modern_1900' | 'modern_2026';

export interface EpochDensityCitation {
  readonly id: string;
  readonly authors: string;
  readonly year: number;
  readonly title: string;
  readonly journal: string;
  readonly doi: string;
  readonly url: string;
}

export const EPOCH_DENSITY_CITATIONS: readonly EpochDensityCitation[] = [
  {
    id: 'hyde33',
    authors: 'Klein Goldewijk, K., Beusen, A., Doelman, J., & Stehfest, E.',
    year: 2017,
    title:
      'Anthropogenic land use estimates for the Holocene: HYDE 3.2 (and HYDE 3.3 update, 2023)',
    journal: 'Earth System Science Data',
    doi: '10.5194/essd-9-927-2017',
    url: 'https://doi.org/10.5194/essd-9-927-2017',
  },
  {
    id: 'maddison2023',
    authors: 'Bolt, J., & van Zanden, J. L.',
    year: 2024,
    title: 'Maddison style estimates of the evolution of the world economy: A new 2023 update',
    journal: 'Journal of Economic Surveys',
    doi: '10.1111/joes.12618',
    url: 'https://doi.org/10.1111/joes.12618',
  },
  {
    id: 'mcevedy1978',
    authors: 'McEvedy, C., & Jones, R.',
    year: 1978,
    title: 'Atlas of World Population History',
    journal: 'Penguin Reference Books / Facts on File',
    doi: '10.2307/1972146',
    url: 'https://doi.org/10.2307/1972146',
  },
  {
    id: 'unwpp2024',
    authors: 'United Nations Department of Economic and Social Affairs, Population Division',
    year: 2024,
    title: 'World Population Prospects 2024: Summary of Results',
    journal: 'United Nations Population Division',
    doi: '10.18356/9789211065138',
    url: 'https://population.un.org/wpp/',
  },
];

export const HYDE_CITATION_DOI = '10.5194/essd-9-927-2017' as const;

export interface EpochDensityMeta {
  readonly epoch: DensityEpochId;
  readonly benchmarkYearLabel: string;
  readonly benchmarkYearCe: number;
  readonly globalPopulationMillions: number;
  readonly citationDoi: string;
  /** Ambient rural habitable baseline density (people/km^2) before suppression. */
  readonly baseHabitableDensity: number;
  /** Upper log10 normalization anchor (people/km^2) for epoch contrast. */
  readonly peakReferenceDensity: number;
}

export const EPOCH_DENSITY_META: Readonly<Record<DensityEpochId, EpochDensityMeta>> = {
  copper_bronze: {
    epoch: 'copper_bronze',
    benchmarkYearLabel: 'c. 2000 BCE',
    benchmarkYearCe: -2000,
    globalPopulationMillions: 35,
    citationDoi: HYDE_CITATION_DOI,
    baseHabitableDensity: 0.45,
    peakReferenceDensity: 85,
  },
  iron_age: {
    epoch: 'iron_age',
    benchmarkYearLabel: 'c. 1 CE',
    benchmarkYearCe: 1,
    globalPopulationMillions: 230,
    citationDoi: HYDE_CITATION_DOI,
    baseHabitableDensity: 1.4,
    peakReferenceDensity: 210,
  },
  migration: {
    epoch: 'migration',
    benchmarkYearLabel: 'c. 500 CE',
    benchmarkYearCe: 500,
    globalPopulationMillions: 210,
    citationDoi: HYDE_CITATION_DOI,
    baseHabitableDensity: 1.25,
    peakReferenceDensity: 195,
  },
  medieval: {
    epoch: 'medieval',
    benchmarkYearLabel: 'c. 1100 CE',
    benchmarkYearCe: 1100,
    globalPopulationMillions: 340,
    citationDoi: HYDE_CITATION_DOI,
    baseHabitableDensity: 2.0,
    peakReferenceDensity: 280,
  },
  modern: {
    epoch: 'modern',
    benchmarkYearLabel: 'c. 1500 CE (Indigenous Baseline)',
    benchmarkYearCe: 1500,
    globalPopulationMillions: 460,
    citationDoi: HYDE_CITATION_DOI,
    baseHabitableDensity: 2.6,
    peakReferenceDensity: 340,
  },
  modern_1900: {
    epoch: 'modern_1900',
    benchmarkYearLabel: 'c. 1900 CE (Post-European Migration)',
    benchmarkYearCe: 1900,
    globalPopulationMillions: 1650,
    citationDoi: HYDE_CITATION_DOI,
    baseHabitableDensity: 4.5,
    peakReferenceDensity: 780,
  },
  modern_2026: {
    epoch: 'modern_2026',
    benchmarkYearLabel: '2026 CE (Simulated Demographics)',
    benchmarkYearCe: 2026,
    globalPopulationMillions: 8200,
    citationDoi: HYDE_CITATION_DOI,
    baseHabitableDensity: 9.0,
    peakReferenceDensity: 1450,
  },
};

export const DENSITY_EPOCHS: readonly DensityEpochId[] = [
  'copper_bronze',
  'iron_age',
  'migration',
  'medieval',
  'modern',
  'modern_1900',
  'modern_2026',
];

export interface EpochDensityOverlayResult {
  readonly epoch: DensityEpochId;
  readonly region: MapRegionId;
  readonly bounds: GeoBounds;
  readonly cols: number;
  readonly rows: number;
  readonly landMask: Uint8Array;
  /** Log10-scaled population density in [0, 1] on land and 0 on sea. */
  readonly normalizedDensity: Float32Array;
  /** Cartographic translucency multiplier in [0.18, 1.0]. */
  readonly alphaMultiplier: Float32Array;
  /** Estimated local density in people per km^2 (0 on sea). */
  readonly estimatedPeoplePerKm2: Float32Array;
  readonly globalPopulationMillions: number;
  readonly benchmarkYearLabel: string;
  readonly citationDoi: string;
}

export interface PointDensityEstimate {
  readonly peoplePerKm2: number;
  readonly normalizedDensity: number;
  readonly alphaMultiplier: number;
}

/**
 * Compact density center tuple:
 * [lon, lat, peakPeoplePerKm2, sigmaLonDeg, sigmaLatDeg, alluvialFlag (1 bypasses aridity suppression)]
 */
type DensityKernelTuple = readonly [
  lon: number,
  lat: number,
  peak: number,
  sigmaLon: number,
  sigmaLat: number,
  alluvial: 0 | 1,
];

/**
 * Compact geographic suppression envelope tuple:
 * [lon, lat, sigmaLonDeg, sigmaLatDeg, minFloorMultiplier]
 * Suppresses hyper-arid deserts, polar ice, boreal taiga, alpine plateaus, and dense interiors.
 */
type SuppressionTuple = readonly [
  lon: number,
  lat: number,
  sigmaLon: number,
  sigmaLat: number,
  floor: number,
];

const SUPPRESSION_ZONES: readonly SuppressionTuple[] = [
  // Sahara, Arabia, Iran, Central Asia deserts
  [-6,23,12.5,5.5,0.015],[12,23.5,13.5,5.8,0.012],[25.5,22.5,6.2,5.5,0.018],
  [47.5,22.5,7.2,4.6,0.025],[39.5,29,4.5,2.8,0.06],[56.5,32.5,4.2,2.8,0.08],
  [60,40.5,5.8,3,0.07],[83.5,39.2,6.2,2.4,0.025],[104,42.5,9.5,3.4,0.035],
  // Tibetan Plateau, Siberia, Greenland, Arctic Canada/Alaska
  [88.5,32.5,9.8,3.6,0.028],[92,64.5,36,7.5,0.015],[142,65.5,24,7,0.012],
  [-42,71,14,8.5,0.006],[-102,63,28,7.8,0.018],[-152,65,11,4.5,0.025],
  // Amazon, Patagonia, Atacama, Outback, Kalahari/Namib, Sonoran, High Fennoscandia
  [-64,-4.5,10.5,5.8,0.055],[-69.5,-45.5,4.2,6.5,0.04],[-69.5,-22.5,2.5,4.5,0.025],
  [131.5,-25,14.5,7.2,0.015],[20.5,-23.5,5.8,4.5,0.045],[14.8,-22.5,2.2,5,0.02],
  [-114.5,33.5,4.8,4.5,0.08],[18,68.5,8.5,3.2,0.06],
];

const EPOCH_KERNELS: Readonly<Record<DensityEpochId, readonly DensityKernelTuple[]>> = {
  copper_bronze: [
    // River civilizations: Nile, Mesopotamia, Levant, Indus, Yellow/Yangtze, Sichuan
    [31.2,30.2,68,1.3,1.4,1],[32.2,26.2,48,0.9,2.8,1],[45.4,31.8,56,2.2,1.8,1],
    [43.1,35.8,30,2.4,1.8,1],[36.2,33.8,22,2,2.5,0],[68.4,27.2,42,2.4,2.8,1],
    [73.2,30.8,48,3,2.4,1],[78.5,27.5,24,4.5,2.6,0],[114.5,35.2,52,4.8,2.8,0],
    [119.8,31,36,3.8,2.5,0],[104.2,30.8,18,2.8,2.2,0],
    // Europe, Anatolia, Iran, Central Asia, India, SEA, Africa, Americas
    [24.2,37.2,24,3.2,2.2,0],[31.5,39.2,20,4.5,2.2,0],[13.5,42.5,11,3.2,3,0],
    [-3.5,39.5,9,4.2,2.8,0],[2.5,47.5,7.5,4.2,3.2,0],[-1.6,51.8,6.5,2.6,2.2,0],
    [11.5,50.8,8,4.2,2.6,0],[19.5,46.8,8.5,4.2,2.6,0],[11,56,4.5,3.2,2.2,0],
    [21,52.5,4.2,4.5,2.6,0],[33.5,49,4.8,5.5,2.8,0],[44.5,41.2,10,3.2,2.2,0],
    [51.5,32.8,15,4.2,2.6,0],[65,38.5,12,3.5,2.2,1],[77.5,13.5,12,3.8,4.2,0],
    [106,20.5,10,3.5,3.5,0],[110.5,-7.4,8,3.8,1.8,0],[136.5,35.4,7,3.5,2.5,0],
    [3.5,7.5,5.5,5.5,3,0],[38.5,11,6.5,3.2,3.2,0],[-97.5,18.8,8.5,4.2,2.5,0],
    [-75.5,-11.5,7.5,2.8,4.5,1],
  ],

  iron_age: [
    // Roman Mediterranean, Europe & Classical West Asia (~1 CE)
    [12.5,42.8,62,3.5,3.2,0],[10.8,45.2,54,2.8,1.6,0],[23.5,38.5,44,3.8,2.6,0],
    [31.5,39,46,5.5,2.5,0],[36,33.8,48,2.4,3.2,0],[31.2,30.2,155,1.4,1.5,1],
    [32.2,26.5,105,0.9,3,1],[9.5,36.2,32,4.5,1.8,0],[-3.8,39.8,28,4.8,3,0],
    [2.5,47.2,32,4.5,3.2,0],[6.5,50.8,26,3,2.4,0],[-1.5,52,22,2.6,2.4,0],
    [11,51,16,4.5,2.8,0],[19.5,46.5,18,4.8,2.8,0],[11.5,56.5,7.5,3.5,2.8,0],
    [21,52.5,10,4.8,2.8,0],[33.5,49.5,11,5.8,3.2,0],[44.8,32.2,85,2.6,2.4,1],
    [51.5,33.2,30,5.2,3.2,0],[65.5,39.5,24,4,2.4,1],
    // Han China, Mauryan/Satavahana India, SEA, Africa, Americas
    [115.2,35,185,5.5,3.4,0],[119.5,31.2,130,4.2,3,0],[104.5,30.5,75,3.2,2.6,0],
    [113.5,23.2,48,4.2,2.5,0],[127.5,36.8,36,2.2,2.6,0],[136.5,35.2,34,3.5,2.2,0],
    [82.5,26.2,175,6.2,2.8,0],[74.2,30.8,95,3.4,2.8,1],[77.8,14.5,68,4.5,5.2,0],
    [90.2,23.8,95,2.8,2.4,0],[105.8,20.5,36,3.5,3.8,0],[110.4,-7.4,28,4,1.6,0],
    [4,8.2,16,6.5,3.5,0],[38.5,11.5,22,3.5,3.5,0],[33.5,-1,12,4.5,4.2,0],
    [-98.5,19.2,44,3.8,2.4,0],[-89.5,17.8,28,3,2.2,0],[-75.5,-12.5,26,2.8,5.2,1],
    [-84.5,37.5,4.5,7.5,4.5,0],
  ],

  migration: [
    // Post-Imperial Late Antiquity (~500 CE)
    [12.4,43.2,38,3.4,3,0],[10.8,45.2,36,2.6,1.5,0],[28.5,40.2,48,5.2,2.6,0],
    [23.2,38.2,32,3.4,2.4,0],[36,34,46,2.5,3.2,0],[31.2,30.2,130,1.4,1.5,1],
    [32.2,26.5,85,0.9,2.8,1],[9.5,36.2,24,4.5,1.8,0],[-4,39.8,22,4.8,3,0],
    [2.5,47.4,26,4.5,3.2,0],[6.8,50.8,24,3.2,2.4,0],[-1.4,52,15,2.6,2.2,0],
    [11.2,51.2,16,4.5,2.8,0],[19.2,46.8,15,4.6,2.8,0],[11.5,56.5,8.5,3.5,2.6,0],
    [21.5,52.2,11,4.8,2.8,0],[31.5,50,12,5.5,3.2,0],[45,32.4,88,2.8,2.5,1],
    [52,33,32,5.2,3.2,0],[65.8,39.6,26,4.2,2.5,1],
    // Gupta India, Six Dynasties China, Africa, Americas
    [82.5,26,175,6.2,2.8,0],[74.2,30.8,92,3.4,2.8,1],[77.8,14.2,74,4.5,5.2,0],
    [90.2,23.8,100,2.8,2.4,0],[115,34.8,145,5.5,3.4,0],[119.8,30.8,140,4.5,3.2,0],
    [104.5,30.5,72,3.2,2.6,0],[113.5,23.2,55,4.2,2.5,0],[127.5,36.8,42,2.2,2.6,0],
    [136,34.8,48,3.5,2.2,0],[105.5,16,38,4,5.2,0],[110.4,-7.4,34,4,1.6,0],
    [3.8,8.5,18,6.8,3.5,0],[38.5,11.5,24,3.5,3.5,0],[33.5,-1,16,4.8,4.5,0],
    [-98.5,19.2,50,3.8,2.4,0],[-89.5,17.5,38,3.2,2.4,0],[-75.5,-13,30,2.8,5.4,1],
    [-84.5,37.5,5.5,7.5,4.5,0],
  ],

  medieval: [
    // High Medieval Europe (~1100 CE)
    [4.2,50.8,68,2.5,2,0],[7.5,50.6,56,3.2,2.5,0],[2.3,48.2,58,4.2,3,0],
    [10.8,45.2,74,3,1.8,0],[12.8,42.5,54,3.2,3,0],[-1.2,52,42,2.8,2.3,0],
    [-7.5,53.3,18,2.2,1.8,0],[-3.8,39.5,36,4.8,3,0],[12.5,50.5,38,4.5,2.8,0],
    [19.5,51.8,24,4.2,2.6,0],[19.2,47,24,4,2.4,0],[23.5,41.5,30,4.5,3,0],
    [32,39.2,44,5.2,2.5,0],[11.5,56.8,12,3.6,2.8,0],[31.5,50.5,20,5.5,3.4,0],
    [38.5,56,14,5.2,3.2,0],
    // Islamic Caliphates, Song China, Chola/Pala India, Africa, Americas
    [31.2,30.2,160,1.5,1.6,1],[32.2,26.5,105,0.9,3,1],[36,33.8,52,2.5,3.2,0],
    [44.6,33,78,2.8,2.6,1],[52.5,33.2,36,5.2,3.2,0],[66.2,39.8,34,4.4,2.6,1],
    [2.5,35.5,28,7.2,2.2,0],[119.8,30.6,245,4.8,3.4,0],[115.2,34.8,215,5.2,3.2,0],
    [104.5,30.5,120,3.4,2.6,0],[114.2,23.8,115,4.8,3,0],[127.5,36.8,68,2.2,2.6,0],
    [136.5,35,74,3.6,2.2,0],[82.8,26,215,6.2,2.8,0],[90.2,23.8,145,3,2.5,0],
    [74.2,30.8,110,3.4,2.8,1],[78.2,12.8,115,4.4,4.8,0],[72.8,22.5,85,3.5,3.2,0],
    [104.5,14.5,58,4.2,4.8,0],[110.4,-7.4,68,4.2,1.6,0],[3.5,9.2,28,7.2,3.6,0],
    [38.5,11.2,32,3.5,3.5,0],[33.5,-1,24,4.8,4.5,0],[-98.5,19.2,65,4,2.5,0],
    [-74.5,-13,42,3,5.5,1],[-89.5,38.2,11,7,4.2,0],
  ],

  modern: [
    // c. 1500 CE Pre-Colonial Indigenous Baseline (~460M)
    [4.4,51,105,2.6,2,0],[7.8,50.6,78,3.5,2.6,0],[2.3,48.2,76,4.2,3,0],
    [10.8,45.2,98,3.2,1.8,0],[13.5,41.5,72,3.2,3,0],[-1.2,52.2,54,2.8,2.3,0],
    [-7.5,53.3,24,2.2,1.8,0],[-4,39.8,46,4.8,3,0],[13,50.2,52,4.5,2.8,0],
    [19.5,51.8,34,4.4,2.6,0],[23.5,41.5,36,4.5,3,0],[32.5,39.4,52,5.2,2.5,0],
    [12,57,15,3.8,2.8,0],[37.5,55.5,22,6.2,3.6,0],[31.2,30.2,175,1.5,1.6,1],
    [32.2,26.5,110,0.9,3,1],[36,33.8,54,2.5,3.2,0],[44.6,33,58,2.8,2.6,1],
    [52,33.2,42,5.2,3.2,0],[66.2,39.8,38,4.4,2.6,1],[2.5,35.5,32,7.2,2.2,0],
    [119.8,30.8,295,5,3.5,0],[115.5,35.2,255,5.2,3.2,0],[104.5,30.5,145,3.4,2.6,0],
    [114.2,23.6,155,4.8,3,0],[127.5,36.8,95,2.2,2.6,0],[136.5,35,125,3.6,2.2,0],
    [82.8,26,265,6.2,2.8,0],[90.2,23.8,195,3,2.5,0],[74.2,30.8,130,3.4,2.8,1],
    [78,13,140,4.5,4.8,0],[72.8,22.5,105,3.5,3.2,0],[105.5,16.5,72,4.2,5,0],
    [110.4,-7.4,98,4.2,1.6,0],[121,14.6,38,2.4,3.4,0],[3.8,8.8,40,7.2,3.6,0],
    [38.5,11.2,40,3.5,3.5,0],[33.5,-1,32,4.8,4.5,0],[28,-26,14,5.5,4.8,0],
    // Pre-Columbian Americas (Aztec, Maya, Inca, Muisca, Taino, Eastern Woodlands, Coastal Brazil)
    [-98.8,19.3,120,4.2,2.6,0],[-89.8,18,48,3.4,2.4,0],[-73.5,-13.5,72,3.2,6,1],
    [-74.2,5,38,3.5,3.5,0],[-72,19,26,4.5,2.2,0],[-84,36.5,12,8.5,5,0],
    [-46,-18,7.5,8,7.5,0],
  ],

  modern_1900: [
    // Industrial Europe & Old World (~1900 CE, ~1.65B)
    [-1.4,52.4,480,2.6,2.2,0],[4.6,51.2,520,2.4,1.8,0],[7.6,51.2,460,2.8,2.2,0],
    [13.2,51.6,310,3.5,2.4,0],[2.3,48.6,240,4.2,3,0],[10.8,45.2,320,3.2,1.8,0],
    [14,41,230,3.2,3,0],[15.5,49,195,4.2,2.6,0],[19.8,51.8,175,4.4,2.6,0],
    [-4,39.8,105,4.8,3,0],[23.8,42,95,4.8,3.2,0],[33,50.5,115,6.2,3.6,0],
    [38,55.8,110,6.5,3.8,0],[12.5,57.8,42,4,3.2,0],[32.5,39.5,78,5.4,2.6,0],
    [31.2,30.2,420,1.5,1.6,1],[32.2,26.5,240,0.9,3,1],[36,33.8,95,2.5,3.2,0],
    [51.8,33.5,58,5.5,3.4,0],[3,35.8,62,7.2,2.2,0],[83.2,26,560,6.2,2.8,0],
    [90.2,23.8,580,3,2.5,0],[74.2,31,310,3.4,2.8,1],[78,12.8,320,4.5,4.8,0],
    [72.8,21.5,240,3.5,3.4,0],[119.8,31,640,5,3.5,0],[115.5,35.4,560,5.4,3.4,0],
    [104.8,30.5,340,3.5,2.6,0],[114.2,23.4,360,4.8,3,0],[127.5,36.8,220,2.2,2.6,0],
    [137.8,35.4,390,3.6,2.2,0],[105.5,16,145,4.2,5.2,0],[110.4,-7.4,480,4.2,1.5,0],
    [121,14.6,130,2.4,3.4,0],[4,8.2,95,7.5,3.8,0],[38.5,10.8,72,3.8,3.6,0],
    [33.8,-0.8,65,4.8,4.5,0],[27.5,-26.5,38,5.8,4.8,0],
    // Post-European Migration Americas, Oceania & Trans-Siberian Belt
    [-74,40.8,290,4.2,2.8,0],[-86.5,41.8,165,6.2,3.6,0],[-84.5,33.8,85,6.8,4,0],
    [-97.5,31.5,35,5.5,3.8,0],[-121.5,37.5,42,2.8,4.5,0],[-76.5,44.5,68,4.8,2.2,0],
    [-99,19.4,130,4.2,2.6,0],[-74.5,19.5,95,5.5,2.6,0],[-44.5,-22.5,85,5.5,4.5,0],
    [-38.5,-10.5,65,4.2,4.5,0],[-58.5,-34.5,72,4.5,3.8,0],[-71,-33.5,48,2.2,4,0],
    [-74.5,4.8,52,3.8,4,0],[-75.5,-13,42,3,5.5,1],[149,-35,32,4.5,4,0],
    [174.5,-38.5,24,2.5,4.2,0],[76,55,16,14,3.2,0],
  ],

  modern_2026: [
    // Contemporary Global Distribution (2026 CE, ~8.2B)
    [-1.2,52.2,680,2.6,2.2,0],[4.6,51.4,780,2.4,1.8,0],[7.6,51,620,3,2.4,0],
    [13.2,51.8,360,3.6,2.6,0],[2.3,48.6,360,4.4,3,0],[10.8,45.2,480,3.2,1.8,0],
    [13.8,41.2,340,3.2,3,0],[-3.8,40,210,4.8,3,0],[15.8,48.8,250,4.4,2.8,0],
    [19.8,51.8,230,4.4,2.6,0],[24,42.5,145,4.8,3.2,0],[34,50.5,145,6.2,3.6,0],
    [38.5,55.8,210,6,3.8,0],[13.5,58.2,72,4,3.2,0],[31.5,39.8,270,5.5,2.6,0],
    [31.2,30.2,1380,1.6,1.7,1],[32,26.5,680,1,3.2,1],[35.4,32.8,460,2.2,2.8,0],
    [44.6,33.2,340,2.8,2.8,1],[51.8,34.5,230,5.2,3.4,0],[54.2,24.8,290,3.2,2.2,1],
    [45.5,24.5,120,4.2,3.8,1],[2.5,35.8,210,7.4,2.2,0],[69,40.5,220,4.5,2.6,1],
    // South, East & Southeast Asia
    [83.2,26,1320,6.2,2.8,0],[90.2,23.8,1420,3,2.5,0],[74,31.2,860,3.4,2.8,1],
    [77.8,12.2,720,4.5,4.8,0],[73,20.5,620,3.6,3.6,0],[120,31.2,1280,4.8,3.4,0],
    [115.6,35.8,1080,5.4,3.4,0],[113.6,23,1120,4.4,2.8,0],[104.8,30.5,620,3.6,2.6,0],
    [127.4,36.8,760,2.2,2.6,0],[138.2,35.4,820,3.6,2.2,0],[106.2,16.5,440,4.4,5.4,0],
    [103.8,2,580,2.4,2.6,0],[110.2,-7.4,1280,4.2,1.5,0],[121,14.5,680,2.4,3.5,0],
    // Sub-Saharan Africa, Americas, Oceania & Siberia
    [4.5,7.6,560,6.2,3.4,0],[38.8,9.2,320,4,3.8,0],[33.8,-0.8,360,4.6,4.4,0],
    [28,-26.2,195,5.4,4.8,0],[-74,40.7,540,4.4,3,0],[-86,41.5,240,6.5,3.8,0],
    [-83.5,33,230,7,4.4,0],[-97,31.2,240,5.2,3.8,0],[-119.5,35.5,360,3,4.8,0],
    [-77,44.5,195,4.8,2.2,0],[-123,49.2,140,2.2,2.2,0],[-99.1,19.4,490,4.4,2.8,0],
    [-74.5,19.5,340,5.5,2.6,0],[-45,-22.8,340,5.4,4.5,0],[-38.5,-10.5,190,4.2,4.5,0],
    [-58.4,-34.6,220,4.5,3.8,0],[-70.8,-33.5,165,2.2,4,0],[-74.5,5,210,4,4.2,0],
    [-76.5,-12.2,145,3,5.5,1],[150,-34.8,125,4.5,4,0],[174.8,-37.2,95,2.4,3.8,0],
    [76,55.2,34,14,3.2,0],
  ],
};

const ALPHA_MIN = 0.18;
const ALPHA_SPAN = 0.82;
const ALPHA_GAMMA = 0.88;

const LAND_MASK_CACHE = new Map<string, Uint8Array>();
const MAX_LAND_MASK_CACHE = 32;

function getOrBuildLandMask(
  region: MapRegionId,
  cols: number,
  rows: number,
  bounds: GeoBounds,
  epoch: DensityEpochId,
): Uint8Array {
  const key = `${region}:${epoch}:${cols}x${rows}`;
  const cached = LAND_MASK_CACHE.get(key);
  if (cached) return cached;

  const baseKey = `${region}:__base__:${cols}x${rows}`;
  let baseMask = LAND_MASK_CACHE.get(baseKey);
  if (!baseMask) {
    baseMask = new Uint8Array(cols * rows);
    const indexed = indexPolygons(polygonsForRegion(region));
    for (let r = 0; r < rows; r++) {
      const latFrac = rows > 1 ? r / (rows - 1) : 0;
      const lat = bounds.maxLat - latFrac * (bounds.maxLat - bounds.minLat);
      for (let c = 0; c < cols; c++) {
        const lonFrac = cols > 1 ? c / (cols - 1) : 0;
        const lon = bounds.minLon + lonFrac * (bounds.maxLon - bounds.minLon);
        baseMask[r * cols + c] = isPointOnLand(lon, lat, indexed) ? 1 : 0;
      }
    }
    if (LAND_MASK_CACHE.size >= MAX_LAND_MASK_CACHE) {
      const oldest = LAND_MASK_CACHE.keys().next().value;
      if (oldest !== undefined) LAND_MASK_CACHE.delete(oldest);
    }
    LAND_MASK_CACHE.set(baseKey, baseMask);
  }

  const mask = baseMask.slice();
  applyPreSettlementIslandMask(mask, cols, rows, bounds, epoch);
  if (LAND_MASK_CACHE.size >= MAX_LAND_MASK_CACHE) {
    const oldest = LAND_MASK_CACHE.keys().next().value;
    if (oldest !== undefined) LAND_MASK_CACHE.delete(oldest);
  }
  LAND_MASK_CACHE.set(key, mask);
  return mask;
}

function evaluateSuppression(lon: number, lat: number): number {
  let factor = 1.0;

  // Polar latitude habitability rolloff north of 61N and south of 50S.
  if (lat > 61) {
    const excess = (lat - 61) / 11;
    factor *= Math.max(0.012, Math.exp(-excess * excess * 1.9));
  } else if (lat < -50) {
    const excess = (-50 - lat) / 9;
    factor *= Math.max(0.02, Math.exp(-excess * excess * 1.6));
  }

  for (let i = 0; i < SUPPRESSION_ZONES.length; i++) {
    const z = SUPPRESSION_ZONES[i];
    const dx = (lon - z[0]) / z[2];
    const dy = (lat - z[1]) / z[3];
    const d2 = dx * dx + dy * dy;
    if (d2 > 9) continue;
    // Super-Gaussian profile keeps desert interiors sharply suppressed and edges smooth.
    const w = Math.exp(-0.5 * d2 * (1 + 0.35 * d2));
    const localMult = 1 - w * (1 - z[4]);
    if (localMult < factor) factor = localMult;
  }

  return factor;
}

function clamp01(v: number): number {
  if (!Number.isFinite(v) || v <= 0) return 0;
  if (v >= 1) return 1;
  return v;
}

function resolveEpoch(epoch: DensityEpochId): DensityEpochId {
  return Object.hasOwn(EPOCH_DENSITY_META, epoch) ? epoch : 'modern';
}

/**
 * Evaluate estimated population density, normalized log10 intensity, and
 * cartographic alpha multiplier at a single land coordinate.
 */
export function estimateEpochPopulationDensityAt(
  epoch: DensityEpochId,
  lon: number,
  lat: number,
): PointDensityEstimate {
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) {
    return {
      peoplePerKm2: 0,
      normalizedDensity: 0,
      alphaMultiplier: ALPHA_MIN,
    };
  }
  const safeEpoch = resolveEpoch(epoch);
  if (!isLandSettledInEpoch(lon, lat, safeEpoch)) {
    return {
      peoplePerKm2: 0,
      normalizedDensity: 0,
      alphaMultiplier: ALPHA_MIN,
    };
  }
  const meta = EPOCH_DENSITY_META[safeEpoch];
  const kernels = EPOCH_KERNELS[safeEpoch];
  const suppression = evaluateSuppression(lon, lat);

  let regionalSum = meta.baseHabitableDensity;
  let alluvialSum = 0;

  for (let i = 0; i < kernels.length; i++) {
    const k = kernels[i];
    const dx = (lon - k[0]) / k[3];
    const dy = (lat - k[1]) / k[4];
    const d2 = dx * dx + dy * dy;
    if (d2 > 14) continue;
    const contrib = k[2] * Math.exp(-0.5 * d2);
    if (k[5] === 1) {
      alluvialSum += contrib;
    } else {
      regionalSum += contrib;
    }
  }

  // Alluvial corridors (Nile, Mesopotamia, Indus, Oxus, Coastal Peru) retain high density across arid matrices.
  const peoplePerKm2 = Math.max(0.01, regionalSum * suppression + alluvialSum);
  const logDenom = Math.log10(1 + meta.peakReferenceDensity);
  const normalizedDensity = clamp01(Math.log10(1 + peoplePerKm2) / logDenom);
  const alphaMultiplier = Math.max(
    ALPHA_MIN,
    Math.min(1, ALPHA_MIN + ALPHA_SPAN * Math.pow(normalizedDensity, ALPHA_GAMMA)),
  );

  return { peoplePerKm2, normalizedDensity, alphaMultiplier };
}

/**
 * Compute an epoch-specific HYDE 3.3 population density translucency overlay grid
 * aligned 1:1 with the Ordinary Kriging and territory grid coordinate convention.
 */
export function computeEpochPopulationDensityOverlay(
  epoch: DensityEpochId,
  region: MapRegionId,
  cols: number,
  rows: number,
  landMask?: Uint8Array,
): EpochDensityOverlayResult {
  const safeEpoch = resolveEpoch(epoch);
  const safeRegion: MapRegionId = Object.hasOwn(MAP_REGION_BOUNDS, region) ? region : 'europe';
  const safeCols = Math.max(1, Math.floor(Number.isFinite(cols) ? cols : 1));
  const safeRows = Math.max(1, Math.floor(Number.isFinite(rows) ? rows : 1));
  const bounds = MAP_REGION_BOUNDS[safeRegion];
  const meta = EPOCH_DENSITY_META[safeEpoch];
  const totalCells = safeCols * safeRows;

  const resolvedMask =
    landMask && landMask.length === totalCells
      ? landMask.slice()
      : getOrBuildLandMask(safeRegion, safeCols, safeRows, bounds, safeEpoch).slice();
  if (landMask && landMask.length === totalCells) {
    applyPreSettlementIslandMask(resolvedMask, safeCols, safeRows, bounds, safeEpoch);
  }

  const normalizedDensity = new Float32Array(totalCells);
  const alphaMultiplier = new Float32Array(totalCells);
  const estimatedPeoplePerKm2 = new Float32Array(totalCells);

  const kernels = EPOCH_KERNELS[safeEpoch];
  // Pre-filter kernels whose 3.8-sigma support intersects the viewport bounds.
  const activeKernels: DensityKernelTuple[] = [];
  for (let i = 0; i < kernels.length; i++) {
    const k = kernels[i];
    const rx = k[3] * 3.8;
    const ry = k[4] * 3.8;
    if (
      k[0] + rx >= bounds.minLon &&
      k[0] - rx <= bounds.maxLon &&
      k[1] + ry >= bounds.minLat &&
      k[1] - ry <= bounds.maxLat
    ) {
      activeKernels.push(k);
    }
  }

  const logDenom = Math.log10(1 + meta.peakReferenceDensity);
  const latSpan = bounds.maxLat - bounds.minLat;
  const lonSpan = bounds.maxLon - bounds.minLon;

  for (let r = 0; r < safeRows; r++) {
    const latFrac = safeRows > 1 ? r / (safeRows - 1) : 0;
    const lat = bounds.maxLat - latFrac * latSpan;
    const rowOff = r * safeCols;

    for (let c = 0; c < safeCols; c++) {
      const idx = rowOff + c;
      if (resolvedMask[idx] === 0) {
        normalizedDensity[idx] = 0;
        estimatedPeoplePerKm2[idx] = 0;
        alphaMultiplier[idx] = ALPHA_MIN;
        continue;
      }

      const lonFrac = safeCols > 1 ? c / (safeCols - 1) : 0;
      const lon = bounds.minLon + lonFrac * lonSpan;
      const suppression = evaluateSuppression(lon, lat);

      let regionalSum = meta.baseHabitableDensity;
      let alluvialSum = 0;

      for (let kIdx = 0; kIdx < activeKernels.length; kIdx++) {
        const k = activeKernels[kIdx];
        const dx = (lon - k[0]) / k[3];
        const dy = (lat - k[1]) / k[4];
        const d2 = dx * dx + dy * dy;
        if (d2 > 14) continue;
        const contrib = k[2] * Math.exp(-0.5 * d2);
        if (k[5] === 1) {
          alluvialSum += contrib;
        } else {
          regionalSum += contrib;
        }
      }

      const peoplePerKm2 = Math.max(0.01, regionalSum * suppression + alluvialSum);
      const norm = clamp01(Math.log10(1 + peoplePerKm2) / logDenom);
      const alpha = Math.max(
        ALPHA_MIN,
        Math.min(1, ALPHA_MIN + ALPHA_SPAN * Math.pow(norm, ALPHA_GAMMA)),
      );

      estimatedPeoplePerKm2[idx] = peoplePerKm2;
      normalizedDensity[idx] = norm;
      alphaMultiplier[idx] = alpha;
    }
  }

  return {
    epoch: safeEpoch,
    region: safeRegion,
    bounds,
    cols: safeCols,
    rows: safeRows,
    landMask: resolvedMask.slice(),
    normalizedDensity,
    alphaMultiplier,
    estimatedPeoplePerKm2,
    globalPopulationMillions: meta.globalPopulationMillions,
    benchmarkYearLabel: meta.benchmarkYearLabel,
    citationDoi: meta.citationDoi,
  };
}
