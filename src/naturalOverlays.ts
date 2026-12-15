import type { GeoBounds, MapRegionId } from './types.js';
import { MAP_REGION_BOUNDS } from './worldGeo.js';

/**
 * Natural Earth 1:50m physical vector overlays (topography, major rivers, and
 * arid/steppe/tundra dispersal barrier biomes) covering all 7 world regions.
 * Source: Natural Earth 1:50m Physical Vectors (Public Domain, naturalearthdata.com).
 * Zero runtime dependencies; returns both raw (lon, lat) coordinates and viewport-clipped
 * [0, 1] screen projections for canvas, SVG, and PNG rendering.
 */

export const NATURAL_OVERLAY_ATTRIBUTION = {
  dataset: 'Natural Earth 1:50m Physical Vectors (simplified)',
  license: 'Public Domain',
  url: 'https://www.naturalearthdata.com/downloads/50m-physical-vectors/',
  layers: ['topography', 'rivers', 'biomes'] as const,
} as const;

export type NaturalOverlayLayer = 'topography' | 'rivers' | 'biomes';
export type TopographyTier = 'highland' | 'mountain' | 'alpine_peak';
export type BiomeKind = 'desert' | 'steppe' | 'tundra';
export type BiomePattern = 'stipple' | 'hatch' | 'solid';

export type GeoCoord = readonly [lon: number, lat: number];
export type ScreenCoord = readonly [x: number, y: number];

export interface BiomeCartographicStyle {
  readonly fillColor: string;
  readonly strokeColor: string;
  readonly opacity: number;
  readonly pattern: BiomePattern;
}

export interface TopographyCartographicStyle {
  readonly fillColor: string;
  readonly strokeColor: string;
  readonly ridgeColor: string;
  readonly opacity: number;
}

export interface TopographyFeature {
  readonly id: string;
  readonly name: string;
  readonly tier: TopographyTier;
  readonly peakElevationM: number;
  readonly peakName: string;
  readonly labelLon: number;
  readonly labelLat: number;
  readonly ring: readonly GeoCoord[];
  readonly ridge: readonly GeoCoord[];
  readonly projectedRing: readonly ScreenCoord[];
  readonly projectedRidge: readonly ScreenCoord[];
  readonly projectedLabel: ScreenCoord;
  readonly style: TopographyCartographicStyle;
}

export interface RiverFeature {
  readonly id: string;
  readonly name: string;
  readonly lengthKm: number;
  readonly rank: 1 | 2;
  readonly labelLon: number;
  readonly labelLat: number;
  readonly coords: readonly GeoCoord[];
  /** Primary clipped screen polyline inside [0, 1] x [0, 1]. */
  readonly projected: readonly ScreenCoord[];
  /** All contiguous clipped screen segments inside [0, 1] x [0, 1]. */
  readonly projectedSegments: readonly (readonly ScreenCoord[])[];
  readonly projectedLabel: ScreenCoord;
  readonly strokeColor: string;
  readonly strokeWidth: number;
}

export interface BiomeFeature {
  readonly id: string;
  readonly name: string;
  readonly kind: BiomeKind;
  readonly labelLon: number;
  readonly labelLat: number;
  readonly ring: readonly GeoCoord[];
  readonly projectedRing: readonly ScreenCoord[];
  readonly projectedLabel: ScreenCoord;
  readonly style: BiomeCartographicStyle;
}

export interface NaturalMapOverlayPayload {
  readonly region: MapRegionId;
  readonly bounds: GeoBounds;
  readonly requestedLayers: readonly NaturalOverlayLayer[];
  readonly attribution: typeof NATURAL_OVERLAY_ATTRIBUTION;
  readonly topography: readonly TopographyFeature[];
  readonly rivers: readonly RiverFeature[];
  readonly biomes: readonly BiomeFeature[];
}

const TOPOGRAPHY_STYLES: Readonly<Record<TopographyTier, TopographyCartographicStyle>> = {
  highland: {
    fillColor: '#9c8a72',
    strokeColor: '#7a6953',
    ridgeColor: '#635440',
    opacity: 0.24,
  },
  mountain: {
    fillColor: '#7d6c58',
    strokeColor: '#5c4e3e',
    ridgeColor: '#473c2e',
    opacity: 0.32,
  },
  alpine_peak: {
    fillColor: '#65594c',
    strokeColor: '#463d34',
    ridgeColor: '#2f2923',
    opacity: 0.4,
  },
};

const BIOME_STYLES: Readonly<Record<BiomeKind, BiomeCartographicStyle>> = {
  desert: {
    fillColor: '#d9b97c',
    strokeColor: '#b5904c',
    opacity: 0.26,
    pattern: 'stipple',
  },
  steppe: {
    fillColor: '#b8c18b',
    strokeColor: '#8d995c',
    opacity: 0.2,
    pattern: 'hatch',
  },
  tundra: {
    fillColor: '#b8c8d4',
    strokeColor: '#889ead',
    opacity: 0.24,
    pattern: 'solid',
  },
};

const RIVER_STROKE_COLOR = '#2f6ea6' as const;

type RawTopoTuple = readonly [
  id: string,
  name: string,
  tier: TopographyTier,
  peakElevationM: number,
  peakName: string,
  labelLon: number,
  labelLat: number,
  ringFlat: readonly number[],
  ridgeFlat: readonly number[],
];

type RawRiverTuple = readonly [
  id: string,
  name: string,
  lengthKm: number,
  rank: 1 | 2,
  labelLon: number,
  labelLat: number,
  coordsFlat: readonly number[],
];

type RawBiomeTuple = readonly [
  id: string,
  name: string,
  kind: BiomeKind,
  labelLon: number,
  labelLat: number,
  ringFlat: readonly number[],
];

/** 28 major highland, mountain, and alpine massifs across all 7 world regions. */
const RAW_TOPOGRAPHY: readonly RawTopoTuple[] = [
  ['alps','Alps','alpine_peak',4808,'Mont Blanc',9.5,46.6,
    [5.8,44.2,6.4,45.8,7.6,46.8,10,47.6,13.4,47.8,16.1,47.4,15.6,46.2,12.6,45.8,9.2,45.6,6.8,44.1,5.8,44.2],
    [6.5,44.6,6.9,45.8,8.5,46.5,10.8,46.9,13.2,47.1,15.2,46.9]],
  ['pyrenees','Pyrenees','mountain',3404,'Aneto',0.6,42.7,
    [-2.1,43.3,0.4,43.2,3.1,42.6,2.8,42.1,0.3,42.3,-1.8,42.7,-2.1,43.3],
    [-1.7,43,0.6,42.7,2.8,42.4]],
  ['carpathians','Carpathians','mountain',2655,'Gerlachovsky stit',23.8,47.6,
    [17.2,48.6,19.4,49.6,22.8,49.4,25.5,47.8,26.4,45.6,24.8,45,22.2,45,23.2,45.8,24.8,46.4,24.2,47.8,21.4,48.8,18.4,48.6,17.2,48.6],
    [18.2,49.1,20.2,49.2,23.6,48.4,25.6,46.8,25.4,45.4,22.8,45.3]],
  ['apennines','Apennines','highland',2912,'Corno Grande',13.1,42.8,
    [8.8,44.6,10.8,44.4,12.8,43.6,14.5,42.2,16.1,40.4,16.3,38.4,15.5,38.4,14.8,40.2,13,41.8,11.2,43.2,9.2,44.1,8.8,44.6],
    [9.4,44.4,11.4,43.8,13.5,42.4,15.4,40.4,16,38.6]],
  ['dinaric_balkan','Dinaric & Balkan Alps','mountain',2925,'Musala',19.5,43.2,
    [14.5,45.8,17.5,44.8,20.2,43.4,23.8,43,26.8,42.9,26.2,41.7,23.4,41.5,20.6,41.1,18.6,42.4,16.2,43.8,14.5,45.8],
    [15.4,45.2,18.2,43.6,20.4,42.3,23.5,42.2,26.2,42.6]],
  ['scottish_highlands','Scottish Highlands','highland',1345,'Ben Nevis',-4.6,57.2,
    [-6.2,56.5,-5.8,58.4,-3.2,58.5,-2.6,57.1,-4.4,56.2,-6.2,56.5],
    [-5.3,56.7,-4.6,57.4,-3.8,58.1]],
  ['scandinavian_mtns','Scandinavian Mountains','highland',2469,'Galdhopiggen',11.5,64.2,
    [6.2,59.4,7.2,62,10.5,64.8,14.5,67.5,19.8,69.8,22.4,69.5,17.5,66.8,13.6,64.2,10.2,61.6,8.2,59.2,6.2,59.4],
    [7.5,60.2,8.4,61.7,12.2,64.5,16.2,67.2,20.5,69.4]],
  ['iberian_meseta','Cantabrian & Iberian Highlands','highland',2650,'Torre de Cerredo',-4.5,41.8,
    [-7.6,43.2,-2.4,43.2,-1.2,40.6,-3.8,37,-5.8,37.2,-6.6,40.6,-7.6,43.2],
    [-6.6,43,-3.6,43,-2.5,41,-3.4,37.1]],
  ['caucasus','Caucasus','alpine_peak',5642,'Mount Elbrus',43.8,42.6,
    [39.2,44.4,42.8,43.8,46.8,42.4,49.2,40.8,48.2,40,44.6,41.4,41,42.8,39.2,44.4],
    [40.2,43.9,42.5,43.3,45.4,42.4,48.2,41]],
  ['urals','Ural Mountains','highland',1895,'Mount Narodnaya',59.8,60.2,
    [57.2,52,58.2,56.5,58.5,61,60,65.5,63.5,68.2,65.2,67.6,62.2,64.5,61.4,60,61.2,55.8,59.6,51.8,57.2,52],
    [58.5,52.5,59.4,57,59.6,61.5,60.8,65.2,64,67.8]],
  ['anatolia_taurus_pontic','Anatolian, Taurus & Pontic Mountains','mountain',5137,'Mount Ararat',35.5,38.8,
    [28.5,37.2,30.5,41.4,36.5,41.3,42.8,41.2,44.5,39.2,41.8,37.4,35.5,36.8,30.2,36.6,28.5,37.2],
    [30.5,41,36.5,40.8,41.5,40.5,44.3,39.7,39,37.6,33.5,37.1]],
  ['zagros','Zagros Mountains','mountain',4409,'Dena',49.5,32.2,
    [44.4,37.2,46.5,36.8,50.8,33.2,55.2,28.4,56.4,27,54.2,26.8,50.2,29.8,46.8,33.4,44.2,35.8,44.4,37.2],
    [45.2,36.4,48.4,33.6,51.4,31,54.8,27.8]],
  ['alborz','Alborz Mountains','alpine_peak',5610,'Mount Damavand',52.2,36.2,
    [48.8,37.5,51.8,36.8,55.6,37.2,56.5,36.2,52.8,35.5,49.2,36.4,48.8,37.5],
    [49.5,36.9,52.1,36,55.4,36.7]],
  ['atlas','Atlas Mountains','mountain',4167,'Toubkal',-2.8,33.4,
    [-9.5,30.6,-6.2,33.8,-0.5,35.6,6.8,36.8,10.2,36.2,9.2,34.8,3.2,33.8,-3.5,32,-8.8,29.8,-9.5,30.6],
    [-8.2,30.8,-4.5,32.6,1.2,34.4,6.5,35.8,9.2,35.6]],
  ['ethiopian_highlands','Ethiopian Highlands','mountain',4550,'Ras Dashen',38.5,10.2,
    [36.2,6.2,36,11.5,38.2,14.8,40.6,13.5,41.5,9.5,39.8,6.2,36.2,6.2],
    [37.5,7.2,38.4,10.4,39.2,13.4]],
  ['east_african_rift','East African Rift Highlands','mountain',5895,'Mount Kilimanjaro',35.8,-1.5,
    [29.2,-4.5,29.6,1.8,35.5,3.2,38.2,-1.5,36.8,-6.5,33.2,-9.2,30.2,-6.5,29.2,-4.5],
    [29.8,-1.5,35.5,-0.5,37.4,-3.1,34.2,-7.8]],
  ['drakensberg','Drakensberg','mountain',3482,'Thabana Ntlenyana',28.8,-29.2,
    [27,-31.8,27.8,-29,29.4,-26.8,31.2,-24.6,31.5,-25.6,30.2,-28.5,28.8,-31.2,27,-31.8],
    [27.8,-31.2,29.2,-29.2,30.6,-25.4]],
  ['himalayas','Himalayas','alpine_peak',8849,'Mount Everest',84.5,28.5,
    [74.2,35.2,78.5,32.6,83.5,29.2,89.5,28.2,95.8,29.5,96.4,28.2,90.2,26.8,84,27.4,78.4,30.4,73.8,33.8,74.2,35.2],
    [74.6,34.8,79.2,31.2,84.8,28.4,86.9,28,92.5,27.8,95.6,28.8]],
  ['tibetan_plateau','Tibetan Plateau','alpine_peak',7782,'Namcha Barwa',89.5,33.2,
    [77.5,35.5,84,37.2,94,37.8,101.8,35.5,102.5,30.2,98,28.2,90.5,28.4,82,30.6,77.5,33.8,77.5,35.5],
    [79,34.5,86,34.8,93,34.2,99.5,32.2]],
  ['pamir_hindu_kush','Pamir & Hindu Kush','alpine_peak',7708,'Tirich Mir',71.8,37.2,
    [66.2,35,69.5,38.4,73.5,39.8,75.8,38.2,74.6,35.6,70.5,34.2,66.2,35],
    [67.5,35.2,71.2,36.2,73.8,38.6]],
  ['tian_shan','Tian Shan','alpine_peak',7439,'Jengish Chokusu',79.5,42.4,
    [70.2,41.2,75.5,43.2,83.5,44.2,91.5,43.2,91.2,41.8,83,42.2,75,40.8,70.2,40.4,70.2,41.2],
    [71.5,41.2,77.5,42.2,84,43,90,42.5]],
  ['altai','Altai Mountains','mountain',4506,'Belukha',89.2,48.6,
    [82.8,50.8,87.5,51.4,93.5,48.4,99.5,44.8,98.2,43.8,92,46.8,86,48.8,82.8,50.8],
    [84.2,50.4,88.2,49.4,93.2,47.2,98.2,44.6]],
  ['japanese_alps','Japanese Alps','mountain',3776,'Mount Fuji',137.8,36.2,
    [136.4,35.2,137.2,36.8,139.2,37.2,139.4,35.2,137.8,34.9,136.4,35.2],
    [137.5,36.7,137.9,35.9,138.7,35.4]],
  ['new_guinea_highlands','New Guinea Highlands','mountain',4884,'Puncak Jaya',141.5,-4.8,
    [135.2,-3.8,139.5,-3.6,144.8,-5.2,147.8,-8.8,146.4,-9.2,143,-6.2,138.2,-4.6,135.2,-4.4,135.2,-3.8],
    [136.5,-4.1,140.5,-4.4,144.6,-5.8,147.2,-8.6]],
  ['rockies','Rocky Mountains','mountain',4401,'Mount Elbert',-111.5,44.2,
    [-125,58.5,-119,55,-114,49.5,-109.5,44.5,-105.5,40.5,-105.2,35.2,-107.8,35.5,-111.5,40.5,-115.5,46,-121.5,53.5,-127,58,-125,58.5],
    [-124.5,57.5,-117.5,52,-113.5,48,-109.8,43.5,-106.4,39.1,-105.8,36]],
  ['sierra_madre','Sierra Madre','mountain',5636,'Pico de Orizaba',-103.2,23.5,
    [-109.5,30.5,-106.5,30.2,-101.2,25.5,-97.2,19.2,-96.8,16.5,-99.5,16.8,-104.5,20.5,-108.5,26.5,-109.5,30.5],
    [-108.2,29.2,-105.8,24.8,-101.5,20.2,-97.3,19]],
  ['appalachians','Appalachian Mountains','highland',2037,'Mount Mitchell',-79.8,38.2,
    [-86.2,33.5,-82.2,36.8,-77.5,40.8,-71.8,45.2,-68.5,46.8,-67.5,45.5,-71.5,42.8,-76.5,38.8,-81.5,34.8,-84.8,32.8,-86.2,33.5],
    [-85,33.8,-82.3,35.8,-78.2,39.5,-72.5,44.2,-69,46]],
  ['andes','Andes','alpine_peak',6961,'Aconcagua',-69.5,-18.5,
    [-77.5,7.5,-73.2,9.5,-75.5,1,-77.5,-6,-72.5,-14.5,-66.2,-20.5,-67.8,-32.5,-71.5,-44.5,-70.5,-54,-73.5,-53.5,-74.2,-42,-71.5,-30,-71.2,-18,-79.5,-6,-79.2,2,-77.5,7.5],
    [-75.5,5.5,-78.4,-1,-76.2,-10.5,-69.2,-17.5,-68.5,-26,-70,-32.6,-72.4,-45,-72,-52.5]],
];

/** 36 major migration, trade, and civilizational rivers across all 7 world regions. */
const RAW_RIVERS: readonly RawRiverTuple[] = [
  // Europe (15)
  ['rhine','Rhine',1230,1,7.8,50.4,[9.2,46.6,9.5,47.5,7.6,47.6,8.2,49,7.6,50.3,6.8,51.2,5.9,51.9,4.1,52]],
  ['danube','Danube',2850,1,19.2,46.8,[8.2,48,10,48.4,12.1,49,13.5,48.6,16.4,48.2,18.9,47.8,19.1,46.1,20.5,44.8,22.8,44.1,26.1,43.8,28.1,45.2,29.6,45.2]],
  ['elbe','Elbe',1094,2,11.8,52.2,[15.5,50.7,14.4,50.3,13.7,51.1,12.6,51.9,11.6,52.1,10.9,53.2,10,53.5,8.7,53.9]],
  ['seine','Seine',777,2,2.2,48.9,[4.7,47.5,3.8,48.4,2.4,48.9,1.2,49.4,0.1,49.5]],
  ['loire','Loire',1006,2,1.6,47.5,[4.2,44.8,4.1,46.2,3.1,47,1.9,47.9,0.7,47.4,-0.8,47.4,-2.2,47.3]],
  ['rhone','Rhone',813,2,4.8,45,[8.4,46.6,6.8,46.4,6.1,46.2,4.8,45.8,4.9,44.9,4.8,43.9,4.8,43.3]],
  ['po','Po',652,2,10.5,45.1,[7.1,44.7,7.7,45.1,9.2,45.1,10.8,45.1,12.5,45]],
  ['ebro','Ebro',930,2,-0.8,41.6,[-4.4,43,-2.5,42.5,-0.9,41.7,0.4,41.1,0.9,40.7]],
  ['vistula','Vistula',1047,2,20.6,52.2,[19,49.6,20,50.1,21.8,50.7,21.8,51.6,21,52.3,19.1,52.7,18.7,53.5,18.9,54.3]],
  ['oder','Oder',854,2,15.4,52,[17.5,49.6,18.2,50,17,51.1,15.5,52,14.6,52.6,14.6,53.4,14.4,53.9]],
  ['dnieper','Dnieper',2201,1,32.2,49.2,[33.7,55.8,32,54.8,30.3,53.9,30.6,52.1,30.5,50.5,32.1,49.4,35.1,48.4,35.1,47.8,32.3,46.6]],
  ['dniester','Dniester',1352,2,27.6,48.4,[22.9,49.2,24.7,49.1,26.6,48.6,28.8,48.1,29.5,46.9,30.4,46.2]],
  ['don','Don',1870,1,41.2,48.8,[38.3,54,39.1,52.6,39.2,51.6,40.5,50.1,43.5,48.8,42.2,47.7,39.4,47.1]],
  ['volga','Volga',3531,1,47.2,52.8,[32.5,57.2,36,56.9,39.9,57.6,44,56.3,49.1,55.8,49.5,53.3,46,51.5,44.5,48.7,48,46.3]],
  ['thames','Thames',346,2,-0.8,51.6,[-2,51.7,-1.2,51.7,-0.6,51.5,-0.1,51.5,0.7,51.5]],
  // MENA (3)
  ['nile','Nile',6650,1,32.4,24.5,[33.2,0.5,31.6,4.8,31.6,9.5,32.5,15.6,33.9,17.8,31.8,19.6,32.9,24.1,32.6,26.2,31.2,29.9,31.2,31.5]],
  ['tigris','Tigris',1850,1,44,34.4,[39.8,38.4,40.2,37.9,42.4,37.1,43.1,36.3,44.4,33.3,46.8,31.6,47.4,31,48.5,30]],
  ['euphrates','Euphrates',2800,1,41.6,34.8,[40.5,39.8,38.8,38.6,38.1,36.5,40.1,35.3,41.8,34.4,43.8,33.3,45.3,31.3,47.4,31]],
  // South Asia (3)
  ['indus','Indus',3180,1,70.5,29.5,[81.4,31.3,77.6,34.1,74.5,35.6,72.2,33.9,71.2,31.8,70.4,29.2,68.8,27.7,67.8,24]],
  ['ganges','Ganges',2525,1,83,25.5,[78.9,30.9,78.1,29.9,80.3,26.5,81.8,25.4,85.1,25.6,88,24.8,89.8,23.6,90.5,22.2]],
  ['brahmaputra','Brahmaputra',2900,1,91.8,26.3,[82.2,30.4,86.5,29.3,91.1,29.3,95.4,29.5,95.2,27.7,91.7,26.2,89.8,25.5,89.8,23.6]],
  // East, Central & Southeast Asia (6)
  ['yellow_river','Yellow River',5464,1,111.5,35.8,[95.9,35,101.2,34.2,103.8,36.1,106.5,38.8,108.8,40.8,111.2,39.8,110.4,35.5,113.6,34.9,117,36.7,119.2,37.8]],
  ['yangtze','Yangtze',6300,1,113.2,30.2,[91.1,33.4,97.2,31.8,99.5,27.5,104.6,28.8,106.6,29.6,111.3,30.7,114.3,30.6,117.2,31,119.5,32.2,121.8,31.4]],
  ['mekong','Mekong',4350,1,105.2,15.4,[94.7,33.2,98.8,29.5,99.5,25,100.6,20.4,102.6,18,104.8,17.4,105.8,15.1,105,11.6,106.5,9.8]],
  ['amur','Amur',2824,1,129.5,49.8,[119.2,52.8,121.5,53.3,126.5,51.8,127.6,50.2,130.8,48.2,135,48.5,137.2,50.8,140.7,53.1]],
  ['amu_darya','Amu Darya',2540,2,62.5,39.6,[73.6,37.2,71.4,37.5,68.2,37.2,65.2,38.1,63.5,39.1,60.6,41.5,59.5,43.6]],
  ['syr_darya','Syr Darya',2212,2,66.2,43.8,[72.2,40.9,69.6,40.3,68.4,41.4,66.8,43.8,65.5,44.8,62.1,45.8,61,46]],
  // Sub-Saharan Africa (3)
  ['niger','Niger',4180,1,1.5,14.5,[-10.8,9.1,-8,12.6,-4.2,14.5,-3,16.7,-0.1,16.3,2.1,13.5,4.6,10.5,6.7,7.8,6.2,4.4]],
  ['congo','Congo',4700,1,21.5,1.2,[27.2,-10.5,26.8,-6.5,25.2,-2.5,25.2,0.5,22.5,2.1,18.2,0.2,15.3,-4.3,12.3,-6]],
  ['zambezi','Zambezi',2574,2,27.5,-16.8,[24.3,-11.4,23.2,-14.5,24.2,-17.5,25.9,-17.9,28.8,-16.5,30.5,-15.6,33.6,-16.2,36.2,-18.8]],
  // Americas (6)
  ['mississippi','Mississippi',3730,1,-90.4,36.8,[-95.2,47.2,-93.2,45,-91.2,43.5,-90.2,38.6,-89.2,37,-90.1,35.1,-91,32.3,-91.2,30.4,-89.2,29.1]],
  ['missouri','Missouri',3767,1,-101.2,46.2,[-111.5,45.9,-110,47.8,-104,48,-100.8,46.8,-99.5,43.5,-95.9,41.3,-94.6,39.1,-90.2,38.8]],
  ['st_lawrence','St. Lawrence',1197,2,-72.5,46.4,[-76.5,44.2,-74.8,45,-73.6,45.5,-71.2,46.8,-68.5,48.5,-65,49.6]],
  ['rio_grande','Rio Grande',3051,2,-103.8,30.5,[-107.5,37.8,-106,36,-106.8,33.5,-106.5,31.8,-104.2,29.5,-101,29.4,-99.5,27.5,-97.2,25.9]],
  ['amazon','Amazon',6400,1,-63,-3.2,[-73.5,-4.4,-70,-4.2,-66.5,-2.8,-63.2,-3.8,-60,-3.1,-55.5,-2.2,-52,-1.5,-49.2,-0.2]],
  ['parana','Parana',4880,1,-58.6,-28.5,[-49.5,-19.8,-51.5,-21.5,-54.6,-25.5,-57.5,-27.4,-59.5,-29.2,-60.7,-32.9,-58.4,-34.4]],
];

/** 16 major arid, desert, steppe, and tundra biomes acting as natural dispersal barriers. */
const RAW_BIOMES: readonly RawBiomeTuple[] = [
  ['sahara','Sahara Desert','desert',11,23.5,
    [-16.8,20,-15.5,27.5,-9,30,-1,33.2,9.5,33.4,15,31.2,25,31,32.5,29.2,35.5,22,33.5,16.2,24,15.5,12,15.2,-2,15.8,-14,16.5,-16.8,20]],
  ['arabian_desert','Arabian Desert','desert',46.5,23.2,
    [36.5,29.5,42,30.5,48,29.5,53.5,24.2,57.5,21.5,52,17.2,45.5,15.5,41.5,19.5,37.5,25,36.5,29.5]],
  ['syrian_desert','Syrian Desert','desert',39.8,32.8,
    [36.8,34.8,40.5,35.5,43.2,33.2,41.5,30.4,37.5,30.5,36.8,34.8]],
  ['iranian_dasht','Iranian Dasht (Kavir & Lut)','desert',56.4,32.6,
    [51.5,35.4,56.5,36,60.5,33.5,59.5,29.2,55.5,29.5,52.5,32,51.5,35.4]],
  ['karakum_kyzylkum','Karakum & Kyzylkum Deserts','desert',60.5,40.8,
    [53.8,41.5,58.5,44.5,66.2,44.2,67,40.2,63.2,37.6,57.5,38,53.8,41.5]],
  ['gobi','Gobi Desert','desert',104.5,42.6,
    [93.5,43.2,99.5,45.2,108.5,45,113.5,42.5,110.5,39.8,101.5,39.5,94.5,40.5,93.5,43.2]],
  ['taklamakan','Taklamakan Desert','desert',83.2,39.2,
    [76.2,39.5,80.5,41.2,88.5,40.8,89.5,38.5,83.5,37.2,77.5,37.5,76.2,39.5]],
  ['thar','Thar Desert','desert',71.8,26.8,
    [69.2,28.5,73.5,29.8,74.8,26.8,72.2,24.4,69.5,25.2,69.2,28.5]],
  ['kalahari','Kalahari Desert','desert',21.8,-23.4,
    [18.2,-19.8,24.5,-19.5,26.2,-24.2,22.5,-28.2,18.8,-27.2,18.2,-19.8]],
  ['namib','Namib Desert','desert',14.8,-23.2,
    [12.2,-17.5,14.2,-17.5,16.4,-25.5,16,-28.8,14.8,-28.2,13.5,-22,12.2,-17.5]],
  ['atacama','Atacama Desert','desert',-69.8,-22.4,
    [-71.2,-18,-68.8,-18.5,-68.5,-26.5,-70.8,-27.2,-70.6,-22,-71.2,-18]],
  ['sonoran_mojave','Sonoran & Mojave Deserts','desert',-114.2,32.8,
    [-117.5,36.2,-113.5,36.8,-110.2,33.2,-111.5,28.2,-114.8,29.5,-117,33.8,-117.5,36.2]],
  ['australian_outback','Australian Outback','desert',131.5,-24.8,
    [116.5,-22,124,-18.8,136.5,-19.2,142.5,-24.5,139.5,-30.8,128.5,-31.2,119.5,-29.2,116.5,-22]],
  ['pontic_caspian_steppe','Pontic-Caspian Steppe','steppe',41.2,47.8,
    [28.5,46.8,34.5,49.5,42.5,51.2,52.5,52,54,47.5,47,44.8,39.5,45.5,33.5,46.2,28.5,46.8]],
  ['eurasian_steppe','Eurasian Steppe','steppe',74.5,49.2,
    [52.5,51.8,65,53.5,80.5,52.2,96,49.8,116,49.5,117.5,45.8,98,46.5,82.5,45.5,67,45.2,54,47.2,52.5,51.8]],
  ['arctic_tundra','Arctic Tundra','tundra',86,69.5,
    [22,69.8,44,68.2,68,69.5,96,72.8,136,71.2,168,68.5,172,65.5,136,67.5,98,67.8,64,66.2,38,66.5,22,69.8]],
];

function decodeCoords(flat: readonly number[]): readonly GeoCoord[] {
  const out: GeoCoord[] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) {
    out.push([flat[i], flat[i + 1]]);
  }
  return out;
}

function coordsBounds(coords: readonly GeoCoord[]): GeoBounds {
  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  for (let i = 0; i < coords.length; i++) {
    const lon = coords[i][0];
    const lat = coords[i][1];
    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  }
  return { minLon, maxLon, minLat, maxLat };
}

function boundsIntersect(a: GeoBounds, b: GeoBounds): boolean {
  return (
    a.maxLon >= b.minLon &&
    a.minLon <= b.maxLon &&
    a.maxLat >= b.minLat &&
    a.minLat <= b.maxLat
  );
}

function projectCoord(lon: number, lat: number, bounds: GeoBounds): ScreenCoord {
  const lonSpan = Math.max(1e-9, bounds.maxLon - bounds.minLon);
  const latSpan = Math.max(1e-9, bounds.maxLat - bounds.minLat);
  return [(lon - bounds.minLon) / lonSpan, (bounds.maxLat - lat) / latSpan];
}

function clamp01(v: number): number {
  if (v <= 0) return 0;
  if (v >= 1) return 1;
  return v;
}

/** Liang-Barsky line segment clip against the unit viewport [0, 1] x [0, 1]. */
function clipSegmentUnit(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): readonly [ScreenCoord, ScreenCoord] | null {
  const dx = x1 - x0;
  const dy = y1 - y0;
  let t0 = 0;
  let t1 = 1;
  const p = [-dx, dx, -dy, dy];
  const q = [x0, 1 - x0, y0, 1 - y0];

  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return null;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) {
        if (t > t1) return null;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return null;
        if (t < t1) t1 = t;
      }
    }
  }
  return [
    [clamp01(x0 + t0 * dx), clamp01(y0 + t0 * dy)],
    [clamp01(x0 + t1 * dx), clamp01(y0 + t1 * dy)],
  ];
}

function clipPolylineUnit(pts: readonly ScreenCoord[]): readonly (readonly ScreenCoord[])[] {
  const segments: ScreenCoord[][] = [];
  let current: ScreenCoord[] | null = null;

  for (let i = 0; i + 1 < pts.length; i++) {
    const clipped = clipSegmentUnit(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    if (!clipped) {
      if (current && current.length >= 2) segments.push(current);
      current = null;
      continue;
    }
    const [a, b] = clipped;
    if (
      current &&
      Math.abs(current[current.length - 1][0] - a[0]) < 1e-6 &&
      Math.abs(current[current.length - 1][1] - a[1]) < 1e-6
    ) {
      current.push(b);
    } else {
      if (current && current.length >= 2) segments.push(current);
      current = [a, b];
    }
  }
  if (current && current.length >= 2) segments.push(current);
  return segments;
}

/** Sutherland-Hodgman polygon ring clip against the convex unit square [0, 1] x [0, 1]. */
function clipPolygonUnit(ring: readonly ScreenCoord[]): readonly ScreenCoord[] {
  if (ring.length < 3) return [];
  let poly: ScreenCoord[] = ring.slice();
  const edges: readonly ((p: ScreenCoord) => boolean)[] = [
    p => p[0] >= 0,
    p => p[0] <= 1,
    p => p[1] >= 0,
    p => p[1] <= 1,
  ];
  const intersectors: readonly ((a: ScreenCoord, b: ScreenCoord) => ScreenCoord)[] = [
    (a, b) => [0, clamp01(a[1] + ((0 - a[0]) / (b[0] - a[0] || 1e-12)) * (b[1] - a[1]))],
    (a, b) => [1, clamp01(a[1] + ((1 - a[0]) / (b[0] - a[0] || 1e-12)) * (b[1] - a[1]))],
    (a, b) => [clamp01(a[0] + ((0 - a[1]) / (b[1] - a[1] || 1e-12)) * (b[0] - a[0])), 0],
    (a, b) => [clamp01(a[0] + ((1 - a[1]) / (b[1] - a[1] || 1e-12)) * (b[0] - a[0])), 1],
  ];

  for (let e = 0; e < 4; e++) {
    const inside = edges[e];
    const intersect = intersectors[e];
    const next: ScreenCoord[] = [];
    if (poly.length === 0) break;
    let prev = poly[poly.length - 1];
    let prevIn = inside(prev);
    for (let i = 0; i < poly.length; i++) {
      const curr = poly[i];
      const currIn = inside(curr);
      if (currIn) {
        if (!prevIn) next.push(intersect(prev, curr));
        next.push([clamp01(curr[0]), clamp01(curr[1])]);
      } else if (prevIn) {
        next.push(intersect(prev, curr));
      }
      prev = curr;
      prevIn = currIn;
    }
    poly = next;
  }

  if (poly.length < 3) return [];
  const first = poly[0];
  const last = poly[poly.length - 1];
  if (Math.abs(first[0] - last[0]) > 1e-6 || Math.abs(first[1] - last[1]) > 1e-6) {
    poly.push([first[0], first[1]]);
  }
  return poly;
}

function pickProjectedLabel(
  labelLon: number,
  labelLat: number,
  bounds: GeoBounds,
  fallbackPts: readonly ScreenCoord[],
): ScreenCoord {
  const raw = projectCoord(labelLon, labelLat, bounds);
  if (raw[0] >= 0.03 && raw[0] <= 0.97 && raw[1] >= 0.03 && raw[1] <= 0.97) {
    return raw;
  }
  if (fallbackPts.length === 0) {
    return [clamp01(raw[0]), clamp01(raw[1])];
  }
  let sx = 0;
  let sy = 0;
  for (let i = 0; i < fallbackPts.length; i++) {
    sx += fallbackPts[i][0];
    sy += fallbackPts[i][1];
  }
  return [clamp01(sx / fallbackPts.length), clamp01(sy / fallbackPts.length)];
}

interface DecodedTopo {
  readonly id: string;
  readonly name: string;
  readonly tier: TopographyTier;
  readonly peakElevationM: number;
  readonly peakName: string;
  readonly labelLon: number;
  readonly labelLat: number;
  readonly ring: readonly GeoCoord[];
  readonly ridge: readonly GeoCoord[];
  readonly bbox: GeoBounds;
}

interface DecodedRiver {
  readonly id: string;
  readonly name: string;
  readonly lengthKm: number;
  readonly rank: 1 | 2;
  readonly labelLon: number;
  readonly labelLat: number;
  readonly coords: readonly GeoCoord[];
  readonly bbox: GeoBounds;
}

interface DecodedBiome {
  readonly id: string;
  readonly name: string;
  readonly kind: BiomeKind;
  readonly labelLon: number;
  readonly labelLat: number;
  readonly ring: readonly GeoCoord[];
  readonly bbox: GeoBounds;
}

const DECODED_TOPOGRAPHY: readonly DecodedTopo[] = RAW_TOPOGRAPHY.map(t => {
  const ring = decodeCoords(t[7]);
  const ridge = decodeCoords(t[8]);
  return {
    id: t[0],
    name: t[1],
    tier: t[2],
    peakElevationM: t[3],
    peakName: t[4],
    labelLon: t[5],
    labelLat: t[6],
    ring,
    ridge,
    bbox: coordsBounds(ring),
  };
});

const DECODED_RIVERS: readonly DecodedRiver[] = RAW_RIVERS.map(r => {
  const coords = decodeCoords(r[6]);
  return {
    id: r[0],
    name: r[1],
    lengthKm: r[2],
    rank: r[3],
    labelLon: r[4],
    labelLat: r[5],
    coords,
    bbox: coordsBounds(coords),
  };
});

const DECODED_BIOMES: readonly DecodedBiome[] = RAW_BIOMES.map(b => {
  const ring = decodeCoords(b[5]);
  return {
    id: b[0],
    name: b[1],
    kind: b[2],
    labelLon: b[3],
    labelLat: b[4],
    ring,
    bbox: coordsBounds(ring),
  };
});

/** Read-only catalog counts across all global Natural Earth 1:50m overlay layers. */
export const NATURAL_OVERLAY_COUNTS = {
  topography: DECODED_TOPOGRAPHY.length,
  rivers: DECODED_RIVERS.length,
  biomes: DECODED_BIOMES.length,
  total: DECODED_TOPOGRAPHY.length + DECODED_RIVERS.length + DECODED_BIOMES.length,
} as const;

const ALL_LAYERS: readonly NaturalOverlayLayer[] = ['topography', 'rivers', 'biomes'];

/**
 * Retrieve viewport-filtered and screen-projected Natural Earth 1:50m physical
 * overlays (topography, major rivers, arid/steppe/tundra biomes) for a MapRegionId.
 */
export function getNaturalMapOverlays(
  region: MapRegionId,
  layers: readonly NaturalOverlayLayer[] = ALL_LAYERS,
): NaturalMapOverlayPayload {
  const safeRegion: MapRegionId = Object.hasOwn(MAP_REGION_BOUNDS, region) ? region : 'europe';
  const bounds = MAP_REGION_BOUNDS[safeRegion];
  const requestedSet = new Set<NaturalOverlayLayer>(layers.length > 0 ? layers : []);
  const requestedLayers: NaturalOverlayLayer[] = ALL_LAYERS.filter(l => requestedSet.has(l));

  const topography: TopographyFeature[] = [];
  if (requestedSet.has('topography')) {
    for (let i = 0; i < DECODED_TOPOGRAPHY.length; i++) {
      const t = DECODED_TOPOGRAPHY[i];
      if (!boundsIntersect(t.bbox, bounds)) continue;
      const projRingRaw = t.ring.map(pt => projectCoord(pt[0], pt[1], bounds));
      const projectedRing = clipPolygonUnit(projRingRaw);
      if (projectedRing.length < 3) continue;
      const projRidgeRaw = t.ridge.map(pt => projectCoord(pt[0], pt[1], bounds));
      const ridgeSegs = clipPolylineUnit(projRidgeRaw);
      const projectedRidge = ridgeSegs.length > 0 ? ridgeSegs[0] : [];
      topography.push({
        id: t.id,
        name: t.name,
        tier: t.tier,
        peakElevationM: t.peakElevationM,
        peakName: t.peakName,
        labelLon: t.labelLon,
        labelLat: t.labelLat,
        ring: t.ring,
        ridge: t.ridge,
        projectedRing,
        projectedRidge,
        projectedLabel: pickProjectedLabel(t.labelLon, t.labelLat, bounds, projectedRing),
        style: TOPOGRAPHY_STYLES[t.tier],
      });
    }
  }

  const rivers: RiverFeature[] = [];
  if (requestedSet.has('rivers')) {
    for (let i = 0; i < DECODED_RIVERS.length; i++) {
      const r = DECODED_RIVERS[i];
      if (!boundsIntersect(r.bbox, bounds)) continue;
      const projRaw = r.coords.map(pt => projectCoord(pt[0], pt[1], bounds));
      const projectedSegments = clipPolylineUnit(projRaw);
      if (projectedSegments.length === 0) continue;
      let primary = projectedSegments[0];
      for (let s = 1; s < projectedSegments.length; s++) {
        if (projectedSegments[s].length > primary.length) primary = projectedSegments[s];
      }
      rivers.push({
        id: r.id,
        name: r.name,
        lengthKm: r.lengthKm,
        rank: r.rank,
        labelLon: r.labelLon,
        labelLat: r.labelLat,
        coords: r.coords,
        projected: primary,
        projectedSegments,
        projectedLabel: pickProjectedLabel(r.labelLon, r.labelLat, bounds, primary),
        strokeColor: RIVER_STROKE_COLOR,
        strokeWidth: r.rank === 1 ? 1.65 : 1.15,
      });
    }
  }

  const biomes: BiomeFeature[] = [];
  if (requestedSet.has('biomes')) {
    for (let i = 0; i < DECODED_BIOMES.length; i++) {
      const b = DECODED_BIOMES[i];
      if (!boundsIntersect(b.bbox, bounds)) continue;
      const projRaw = b.ring.map(pt => projectCoord(pt[0], pt[1], bounds));
      const projectedRing = clipPolygonUnit(projRaw);
      if (projectedRing.length < 3) continue;
      biomes.push({
        id: b.id,
        name: b.name,
        kind: b.kind,
        labelLon: b.labelLon,
        labelLat: b.labelLat,
        ring: b.ring,
        projectedRing,
        projectedLabel: pickProjectedLabel(b.labelLon, b.labelLat, bounds, projectedRing),
        style: BIOME_STYLES[b.kind],
      });
    }
  }

  return {
    region: safeRegion,
    bounds,
    requestedLayers,
    attribution: NATURAL_OVERLAY_ATTRIBUTION,
    topography,
    rivers,
    biomes,
  };
}
