import type {
  AdcPenalty,
  AncientCohort,
  GeoBounds,
  G25Vector,
  MapEpoch,
  MapRegionId,
  ModernPopulation,
  RegionalWorldScopeId,
  SourceSample,
} from './types.js';
import { G25_DIMENSIONS } from './types.js';
import { G25_CITATIONS } from './citations.js';
import { ANCIENT_COHORTS, MODERN_POPULATIONS } from './datasets.js';
import { decodeUtf8Bytes, inflateRawBase64 } from './inflateRaw.js';
import { solveMultiChannelKrigingGrids } from './kriging.js';
import { getAadrAncientMtDnaSites, getCoreModernMtDnaProfile } from './mtdnaBaselines.js';
import { normalizeMtDnaMacroClade } from './mtdna.js';
import { getNaturalMapOverlays, type GeoCoord } from './naturalOverlays.js';
import { decodeDeltaZigZagG25Vectors, formatShardDisplay } from './shardDecode.js';
import {
  cohortMatchesEpoch,
  euclideanDistance,
  prepareCentroidSimplex,
  solveCentroidSimplex,
} from './solver.js';
import { G25_BYTES_PER_VECTOR } from './vectorCodec.js';
import {
  crossesBiogeographicBarrier,
  getCachedBaseLandMask,
  isPreSettlementUninhabitedIsland,
  MAP_REGION_BOUNDS,
  wrapLonDelta,
  type SettlementEpochId,
} from './worldGeo.js';
import { inferAncientWorldScope, inferModernWorldScope } from './worldScopes.js';

/** Six fine-grained radiocarbon-dated prehistoric and Bronze-Age atlas slices (5500 to 1000 BCE). */
export const PREHISTORIC_SLICE_IDS = [
  'S1_early_neolithic',
  'S1b_middle_neolithic',
  'S2_late_neolithic_copper',
  'S3_early_bronze',
  'S4_middle_bronze',
  'S5_late_bronze',
] as const;

export type PrehistoricSliceId = (typeof PREHISTORIC_SLICE_IDS)[number];

/** Full ten-stage chronological timeline connecting prehistoric slices through modern populations. */
export const ATLAS_TIMELINE_SLICE_IDS = [
  'S1_early_neolithic',
  'S1b_middle_neolithic',
  'S2_late_neolithic_copper',
  'S3_early_bronze',
  'S4_middle_bronze',
  'S5_late_bronze',
  'iron_age',
  'migration',
  'medieval',
  'modern',
] as const;

export type AtlasTimelineSliceId = PrehistoricSliceId | MapEpoch;

/** Viewport regions supported by the empirical prehistoric atlas (including panoramic Eurasia). */
export type PrehistoricAtlasRegionId = MapRegionId | 'eurasia';

/** Panoramic Eurasian bounding box spanning Atlantic Europe through the Altai and Indus corridors. */
export const EURASIA_ATLAS_BOUNDS: GeoBounds = {
  minLon: -15,
  maxLon: 92,
  minLat: 22,
  maxLat: 68,
};

/** Binary magic header `"G25M"` (little-endian) for compiled prehistoric atlas shard payloads. */
export const PREHISTORIC_PAYLOAD_MAGIC = 0x4d353247 as const;

/** Tight fail-closed output ceiling (2 MiB) guarding prehistoric raw-DEFLATE decoding against bombs. */
export const PREHISTORIC_ATLAS_MAX_INFLATED_BYTES = 2 * 1024 * 1024;

/** Per-cell empirical support classification codes for `computeEmpiricalSupportMask`. */
export const SUPPORT_VOID_OCEAN = 0 as const;
export const SUPPORT_VOID_SUPPORTED = 1 as const;
export const SUPPORT_VOID_UNSAMPLED = 2 as const;
export const SUPPORT_VOID_UNINHABITED_ISLAND = 3 as const;
export const SUPPORT_VOID_CREMATION_DIP = 4 as const;

export type SupportVoidState = 0 | 1 | 2 | 3 | 4;

export interface PrehistoricSliceMeta {
  readonly id: PrehistoricSliceId;
  readonly shortCode: string;
  readonly label: string;
  readonly dateRangeLabel: string;
  readonly startYearCe: number;
  readonly endYearCe: number;
  readonly startBp: number;
  readonly endBp: number;
  readonly summary: string;
}

export const PREHISTORIC_SLICE_META: Readonly<Record<PrehistoricSliceId, PrehistoricSliceMeta>> = {
  S1_early_neolithic: {
    id: 'S1_early_neolithic',
    shortCode: 'S1',
    label: 'Early Neolithic',
    dateRangeLabel: '5500 to 4500 BCE',
    startYearCe: -5500,
    endYearCe: -4500,
    startBp: 7450,
    endBp: 6450,
    summary:
      'LBK, Starcevo-Koros-Vinca, and Cardium farmer expansions meeting Ertebolle, Narva, and Dnieper-Donets foragers.',
  },
  S1b_middle_neolithic: {
    id: 'S1b_middle_neolithic',
    shortCode: 'S1b',
    label: 'Middle Neolithic / Early Copper',
    dateRangeLabel: '4500 to 3500 BCE',
    startYearCe: -4500,
    endYearCe: -3500,
    startBp: 6450,
    endBp: 5450,
    summary:
      'Varna and Gumelnita metallurgy, Sredni Stog steppe pastoralists, Atlantic Megalithic monuments, Lengyel, and Michelsberg.',
  },
  S2_late_neolithic_copper: {
    id: 'S2_late_neolithic_copper',
    shortCode: 'S2',
    label: 'Late Neolithic / Copper Age',
    dateRangeLabel: '3500 to 2800 BCE',
    startYearCe: -3500,
    endYearCe: -2800,
    startBp: 5450,
    endBp: 4750,
    summary:
      'Yamnaya steppe formation (R1b-Z2103), Funnelbeaker TRB and Atlantic Megalithic (I2a1), Chalcolithic Iberia, Maykop, and Proto-BMAC.',
  },
  S3_early_bronze: {
    id: 'S3_early_bronze',
    shortCode: 'S3',
    label: 'Early Bronze Age',
    dateRangeLabel: '2800 to 2000 BCE',
    startYearCe: -2800,
    endYearCe: -2000,
    startBp: 4750,
    endBp: 3950,
    summary:
      'Corded Ware (R1a-M417 and R1b-L51), Bell Beaker (R1b-U152 and R1b-L21), Early Unetice, Fatyanovo, Afanasievo, Minoan Aegean, and BMAC.',
  },
  S4_middle_bronze: {
    id: 'S4_middle_bronze',
    shortCode: 'S4',
    label: 'Middle Bronze Age',
    dateRangeLabel: '2000 to 1500 BCE',
    startYearCe: -2000,
    endYearCe: -1500,
    startBp: 3950,
    endBp: 3450,
    summary:
      'Sintashta and Andronovo chariot horizons (R1a-Z93), Iberian Argaric (R1b-DF27 and L51), Nordic Bronze Age (I1-M253), Tumulus, and Hittite Anatolia.',
  },
  S5_late_bronze: {
    id: 'S5_late_bronze',
    shortCode: 'S5',
    label: 'Late Bronze Age',
    dateRangeLabel: '1500 to 1000 BCE',
    startYearCe: -1500,
    endYearCe: -1000,
    startBp: 3450,
    endBp: 2950,
    summary:
      'Urnfield, Lusatian, Mycenaean Aegean, Lchashen-Metsamor Armenia (I2a2 and R1b-Z2103), Swat Gandhara Grave, Late Shang, and Deer Stone-Khirigsuur.',
  },
};

export interface PrehistoricCohort {
  readonly id: string;
  readonly rawKey: string;
  readonly display: string;
  readonly slice: PrehistoricSliceId;
  readonly worldScope: RegionalWorldScopeId;
  readonly horizonId: string;
  readonly horizonLabel: string;
  readonly horizonColor: string;
  readonly country: string;
  readonly citationId: string;
  readonly n: number;
  readonly lat: number;
  readonly lon: number;
  readonly yearMean: number;
  readonly yearP25: number;
  readonly yearP75: number;
  readonly dateRange: string;
  readonly yCalled: number;
  readonly ySubcladeShares?: Readonly<Record<string, number>>;
  readonly mtCalled: number;
  readonly mtSubcladeShares?: Readonly<Record<string, number>>;
  readonly coords: G25Vector;
}

export interface PrehistoricAtlasManifest {
  readonly version: string;
  readonly exportSubpath: './prehistoric-atlas-shard';
  readonly sliceIds: readonly PrehistoricSliceId[];
  readonly cohortCount: number;
  readonly totalIndividuals: number;
  readonly yCalledIndividuals: number;
  readonly mtCalledIndividuals: number;
  readonly uniqueCitationCount: number;
  readonly bySlice: Readonly<Record<PrehistoricSliceId, {
    readonly cohorts: number;
    readonly individuals: number;
    readonly yCalled: number;
    readonly mtCalled: number;
    readonly horizons: number;
  }>>;
}

/** Lightweight zero-vector manifest for inspecting prehistoric atlas coverage prior to lazy shard load. */
export const PREHISTORIC_ATLAS_MANIFEST: PrehistoricAtlasManifest = {
  version: '1.15.0',
  exportSubpath: './prehistoric-atlas-shard',
  sliceIds: PREHISTORIC_SLICE_IDS,
  cohortCount: 1313,
  totalIndividuals: 4215,
  yCalledIndividuals: 2208,
  mtCalledIndividuals: 3806,
  uniqueCitationCount: 149,
  bySlice: {
    S1_early_neolithic: { cohorts: 170, individuals: 732, yCalled: 371, mtCalled: 680, horizons: 12 },
    S1b_middle_neolithic: { cohorts: 185, individuals: 645, yCalled: 335, mtCalled: 613, horizons: 12 },
    S2_late_neolithic_copper: { cohorts: 220, individuals: 625, yCalled: 351, mtCalled: 581, horizons: 16 },
    S3_early_bronze: { cohorts: 343, individuals: 945, yCalled: 534, mtCalled: 835, horizons: 17 },
    S4_middle_bronze: { cohorts: 210, individuals: 698, yCalled: 328, mtCalled: 595, horizons: 17 },
    S5_late_bronze: { cohorts: 185, individuals: 570, yCalled: 289, mtCalled: 502, horizons: 16 },
  },
} as const;

export interface PrehistoricAtlasShardData {
  readonly cohorts: readonly PrehistoricCohort[];
  readonly stats: {
    readonly version: string;
    readonly cohortCount: number;
    readonly totalIndividuals: number;
    readonly yCalledIndividuals: number;
    readonly mtCalledIndividuals: number;
    readonly uniqueCitationCount: number;
    readonly inflatedBytes: number;
    readonly bySlice: PrehistoricAtlasManifest['bySlice'];
  };
}

export interface EmpiricalSupportSite {
  readonly lat: number;
  readonly lon: number;
  readonly n?: number;
  readonly weight?: number;
}

export interface EmpiricalSupportMaskOptions {
  readonly cols?: number;
  readonly rows?: number;
  readonly sigmaKm?: number;
  readonly minSupport?: number;
  readonly featherTop?: number;
  readonly declusterDeg?: number;
  readonly enableBarrierImpedance?: boolean;
  readonly enableAridityDampening?: boolean;
}

export interface EmpiricalSupportPointEvaluation {
  readonly lon: number;
  readonly lat: number;
  readonly supportScore: number;
  readonly nearestSampleKm: number;
  readonly effectiveN: number;
  readonly voidState: SupportVoidState;
  readonly alphaSupport: number;
}

export interface EmpiricalSupportMaskResult {
  readonly region: PrehistoricAtlasRegionId | 'custom';
  readonly slice: SettlementEpochId;
  readonly bounds: GeoBounds;
  readonly cols: number;
  readonly rows: number;
  readonly sigmaKm: number;
  readonly minSupport: number;
  readonly featherTop: number;
  readonly supportScore: Float32Array;
  readonly nearestSampleKm: Float32Array;
  readonly effectiveN: Float32Array;
  readonly voidState: Uint8Array;
  readonly alphaSupport: Float32Array;
  readonly siteCount: number;
  readonly declusteredAnchorCount: number;
  readonly supportedLandCells: number;
  readonly unsampledVoidCells: number;
  readonly uninhabitedIslandCells: number;
  readonly cremationDipCells: number;
  readonly supportedLandFraction: number;
  readonly computeMs: number;
}

export interface ObservedCladeStat {
  readonly cladeId: string;
  readonly label: string;
  readonly count: number;
  readonly share: number;
  readonly tier: 'primary' | 'minor' | 'trace';
  readonly color: string;
  readonly ink: string;
}

export interface EmpiricalHorizonRow {
  readonly horizonId: string;
  readonly horizonLabel: string;
  readonly territoryColor: string;
  readonly worldScopes: readonly RegionalWorldScopeId[];
  readonly cohortCount: number;
  readonly totalIndividuals: number;
  readonly centroidLat: number;
  readonly centroidLon: number;
  readonly g25Centroid: G25Vector;
  readonly dateMeanYearCe: number;
  readonly dateIqrYearCe: readonly [p25: number, p75: number];
  readonly dateSpanLabel: string;
  readonly yCalledCount: number;
  readonly mtCalledCount: number;
  readonly ySubcladeStats: readonly ObservedCladeStat[];
  readonly yMacroStats: readonly ObservedCladeStat[];
  readonly yPrimary: readonly ObservedCladeStat[];
  readonly yMinor: readonly ObservedCladeStat[];
  readonly mtSubcladeStats: readonly ObservedCladeStat[];
  readonly mtMacroStats: readonly ObservedCladeStat[];
  readonly mtPrimary: readonly ObservedCladeStat[];
  readonly mtMinor: readonly ObservedCladeStat[];
  readonly lowConfidenceY: boolean;
  readonly lowConfidenceMt: boolean;
  readonly primaryCitationIds: readonly string[];
  readonly primaryDois: readonly string[];
}

export interface EmpiricalHorizonTableOptions {
  readonly region?: PrehistoricAtlasRegionId | GeoBounds;
  readonly worldScope?: RegionalWorldScopeId;
  readonly minIndividuals?: number;
}

export interface EmpiricalHorizonTableResult {
  readonly slice: PrehistoricSliceId;
  readonly sliceMeta: PrehistoricSliceMeta;
  readonly region: PrehistoricAtlasRegionId | 'custom';
  readonly rows: readonly EmpiricalHorizonRow[];
  readonly sliceTotalCohorts: number;
  readonly sliceTotalIndividuals: number;
  readonly sliceTotalY: number;
  readonly sliceTotalMt: number;
  readonly uniqueCitationIds: readonly string[];
  readonly uniqueDois: readonly string[];
}

export interface PrehistoricContactGridOptions extends EmpiricalSupportMaskOptions {
  readonly adcPenalty?: AdcPenalty;
  readonly minHorizonIndividuals?: number;
  readonly contactMinSecondaryShare?: number;
  readonly contactMaxSecondaryShare?: number;
}

export interface PrehistoricContactGridResult {
  readonly slice: PrehistoricSliceId;
  readonly region: PrehistoricAtlasRegionId | 'custom';
  readonly bounds: GeoBounds;
  readonly cols: number;
  readonly rows: number;
  readonly supportMask: EmpiricalSupportMaskResult;
  readonly horizons: readonly EmpiricalHorizonRow[];
  readonly primaryHorizonIdx: Int16Array;
  readonly secondaryHorizonIdx: Int16Array;
  readonly secondaryWeight: Uint8Array;
  readonly contactCellCount: number;
  readonly pureCoreCellCount: number;
  readonly computeMs: number;
}

export type LineageVectorKind = 'pulse_migration' | 'continuity';
export type SexBiasDirection =
  | 'male_biased'
  | 'balanced'
  | 'female_biased'
  | 'insufficient_uniparental';

export interface LineageVector {
  readonly id: string;
  readonly fromSlice: AtlasTimelineSliceId;
  readonly toSlice: AtlasTimelineSliceId;
  readonly kind: LineageVectorKind;
  readonly sourceHorizonId: string;
  readonly sourceHorizonLabel: string;
  readonly targetHorizonId: string;
  readonly targetHorizonLabel: string;
  readonly sourceCoords: readonly [lon: number, lat: number];
  readonly targetCoords: readonly [lon: number, lat: number];
  readonly controlPoint: readonly [lon: number, lat: number];
  readonly splinePoints: readonly (readonly [lon: number, lat: number])[];
  readonly distanceKm: number;
  readonly admixtureShare: number;
  readonly autosomalDistance: number;
  readonly yTurnover: number;
  readonly mtTurnover: number;
  readonly sexBiasRatio: number | null;
  readonly sexBiasDirection: SexBiasDirection;
  readonly dominantYClade: string | null;
  readonly yCladeFromShare: number;
  readonly yCladeToShare: number;
  readonly yShiftPValue: number | null;
  readonly sourceSampleCount: number;
  readonly targetSampleCount: number;
  readonly supportingSampleCount: number;
  readonly confidenceScore: number;
  readonly citationIds: readonly string[];
  readonly citationDois: readonly string[];
}

export interface ComputeLineageVectorsOptions {
  readonly fromSlice: AtlasTimelineSliceId;
  readonly toSlice: AtlasTimelineSliceId;
  readonly prehistoricCohorts?: readonly PrehistoricCohort[];
  readonly ancientCohorts?: readonly AncientCohort[];
  readonly modernPopulations?: readonly ModernPopulation[];
  readonly region?: PrehistoricAtlasRegionId | GeoBounds;
  readonly minAdmixtureShare?: number;
  readonly maxVectors?: number;
  readonly includeContinuity?: boolean;
  readonly adcPenalty?: AdcPenalty;
}

export interface LineageTransitionResult {
  readonly fromSlice: AtlasTimelineSliceId;
  readonly toSlice: AtlasTimelineSliceId;
  readonly region: PrehistoricAtlasRegionId | 'custom';
  readonly sourceClusterCount: number;
  readonly targetClusterCount: number;
  readonly vectors: readonly LineageVector[];
  readonly pulseCount: number;
  readonly continuityCount: number;
  readonly uniqueDois: readonly string[];
  readonly computeMs: number;
}

// ============================================================================
// Internal Utilities
// ============================================================================

const REGIONAL_SCOPES: readonly RegionalWorldScopeId[] = [
  'europe',
  'mena',
  'south_asia',
  'east_asia',
  'southeast_asia',
  'sub_saharan_africa',
  'americas',
];

const UINT_RE = /^\d+$/;
const INT_RE = /^-?\d+$/;
const EARTH_RADIUS_KM = 6371;
const DEG_TO_RAD = Math.PI / 180;

function nowMs(): number {
  const perf = (globalThis as { readonly performance?: { readonly now?: () => number } }).performance;
  return typeof perf?.now === 'function' ? perf.now() : Date.now();
}

function readUint32LE(bytes: Uint8Array, offset: number): number {
  return (
    (bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24)) >>>
    0
  );
}

function assertStringTable(arr: unknown, label: string): readonly string[] {
  if (!Array.isArray(arr)) {
    throw new RangeError(`Missing string table "${label}" in prehistoric atlas payload`);
  }
  for (let i = 0; i < arr.length; i++) {
    if (typeof arr[i] !== 'string') {
      throw new RangeError(`Non-string entry in prehistoric table "${label}" at index ${i}`);
    }
  }
  return arr as readonly string[];
}

function assertShareTable(arr: unknown, label: string): readonly Readonly<Record<string, number>>[] {
  if (!Array.isArray(arr)) {
    throw new RangeError(`Missing share table "${label}" in prehistoric atlas payload`);
  }
  for (let i = 0; i < arr.length; i++) {
    const entry = arr[i];
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
      throw new RangeError(`Invalid share entry in prehistoric table "${label}" at index ${i}`);
    }
    const keys = Object.keys(entry as Record<string, unknown>);
    for (let k = 0; k < keys.length; k++) {
      const val = (entry as Record<string, unknown>)[keys[k]];
      if (typeof val !== 'number' || !Number.isFinite(val) || val < 0 || val > 1.0001) {
        throw new RangeError(`Invalid frequency in prehistoric table "${label}" at index ${i}`);
      }
    }
  }
  return arr as readonly Readonly<Record<string, number>>[];
}

function parseTableIdx(tok: string, len: number, label: string): number {
  if (!UINT_RE.test(tok)) {
    throw new RangeError(`Invalid prehistoric table index "${tok}" for ${label}`);
  }
  const idx = Number(tok);
  if (!Number.isInteger(idx) || idx < 0 || idx >= len) {
    throw new RangeError(`Out-of-bounds prehistoric table index "${tok}" for ${label} (len=${len})`);
  }
  return idx;
}

function parseIntField(tok: string, label: string): number {
  if (!INT_RE.test(tok)) {
    throw new RangeError(`Invalid integer "${tok}" for ${label}`);
  }
  const val = Number(tok);
  if (!Number.isInteger(val)) {
    throw new RangeError(`Invalid integer "${tok}" for ${label}`);
  }
  return val;
}

function formatYearLabel(yearCe: number): string {
  const rounded = Math.round(yearCe / 10) * 10;
  if (rounded < 0) return `${Math.abs(rounded)} BCE`;
  if (rounded === 0) return '1 CE';
  return `${rounded} CE`;
}

function formatDateSpan(p25: number, p75: number): string {
  const lo = Math.min(p25, p75);
  const hi = Math.max(p25, p75);
  if (Math.abs(hi - lo) < 40) return `~${formatYearLabel((lo + hi) / 2)}`;
  return `${formatYearLabel(lo)} to ${formatYearLabel(hi)}`;
}

export function isPrehistoricSliceId(value: string): value is PrehistoricSliceId {
  return (PREHISTORIC_SLICE_IDS as readonly string[]).includes(value);
}

/** Resolve region bounds and canonical MapRegionId for barrier/land-mask lookups. */
export function resolvePrehistoricRegionBounds(
  regionOrBounds: PrehistoricAtlasRegionId | GeoBounds,
): {
  readonly regionName: PrehistoricAtlasRegionId | 'custom';
  readonly mapRegion: MapRegionId;
  readonly bounds: GeoBounds;
} {
  if (typeof regionOrBounds === 'string') {
    if (regionOrBounds === 'eurasia') {
      return { regionName: 'eurasia', mapRegion: 'world', bounds: EURASIA_ATLAS_BOUNDS };
    }
    const b = MAP_REGION_BOUNDS[regionOrBounds];
    if (!b) {
      throw new RangeError(`Unknown prehistoric atlas region: "${String(regionOrBounds)}"`);
    }
    return { regionName: regionOrBounds, mapRegion: regionOrBounds, bounds: b };
  }
  const { minLon, maxLon, minLat, maxLat } = regionOrBounds;
  if (
    !Number.isFinite(minLon) ||
    !Number.isFinite(maxLon) ||
    !Number.isFinite(minLat) ||
    !Number.isFinite(maxLat) ||
    maxLon <= minLon ||
    maxLat <= minLat
  ) {
    throw new RangeError('Invalid custom GeoBounds supplied to prehistoric atlas');
  }
  return { regionName: 'custom', mapRegion: 'world', bounds: regionOrBounds };
}

function pointInBounds(lon: number, lat: number, bounds: GeoBounds): boolean {
  return lon >= bounds.minLon && lon <= bounds.maxLon && lat >= bounds.minLat && lat <= bounds.maxLat;
}

// ============================================================================
// Binary Decoder (Bounded DEFLATE-Bomb Guard) & Lazy Shard Loader
// ============================================================================

/**
 * Synchronously decode a raw-DEFLATE + ZigZag-delta byte-plane Int16 Base64 prehistoric atlas
 * payload under a strict fail-closed `maxOutputLength` cap.
 */
export function decodePrehistoricAtlasPayload(
  payloadZ64: string,
  maxOutputLength: number = PREHISTORIC_ATLAS_MAX_INFLATED_BYTES,
): readonly PrehistoricCohort[] {
  if (typeof payloadZ64 !== 'string' || payloadZ64.length === 0) {
    throw new RangeError('Prehistoric atlas payload must be a non-empty Base64 string');
  }
  if (
    !Number.isInteger(maxOutputLength) ||
    maxOutputLength < 0 ||
    maxOutputLength > PREHISTORIC_ATLAS_MAX_INFLATED_BYTES
  ) {
    throw new RangeError(
      `Invalid maxOutputLength ${String(maxOutputLength)} (must be integer in [0, ${PREHISTORIC_ATLAS_MAX_INFLATED_BYTES}])`,
    );
  }

  const bytes = inflateRawBase64(payloadZ64, maxOutputLength);
  if (bytes.length < 16) {
    throw new RangeError(`Truncated prehistoric atlas header (${bytes.length} bytes)`);
  }
  const magic = readUint32LE(bytes, 0);
  if (magic !== PREHISTORIC_PAYLOAD_MAGIC) {
    throw new RangeError(`Invalid prehistoric atlas payload magic 0x${magic.toString(16)}`);
  }
  const tablesLen = readUint32LE(bytes, 4);
  const tsvLen = readUint32LE(bytes, 8);
  const rowCount = readUint32LE(bytes, 12);

  const expectedTotal = 16 + tablesLen + tsvLen + rowCount * G25_BYTES_PER_VECTOR;
  if (bytes.length !== expectedTotal) {
    throw new RangeError(
      `Prehistoric atlas payload byte length ${bytes.length} does not match header total ${expectedTotal}`,
    );
  }

  let off = 16;
  const tablesStr = decodeUtf8Bytes(bytes.subarray(off, off + tablesLen));
  off += tablesLen;
  const tsvStr = tsvLen > 0 ? decodeUtf8Bytes(bytes.subarray(off, off + tsvLen)) : '';
  off += tsvLen;
  const vecs = decodeDeltaZigZagG25Vectors(bytes, off, rowCount);

  const parsed: unknown = JSON.parse(tablesStr);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new RangeError('Invalid prehistoric atlas string-table JSON');
  }
  const rawTbl = parsed as Record<string, unknown>;
  const tHz = assertStringTable(rawTbl.hz, 'hz');
  const tHl = assertStringTable(rawTbl.hl, 'hl');
  const tHc = assertStringTable(rawTbl.hc, 'hc');
  if (tHl.length !== tHz.length || tHc.length !== tHz.length) {
    throw new RangeError('Mismatched horizon metadata table lengths in prehistoric atlas payload');
  }
  const tCountry = assertStringTable(rawTbl.c, 'c');
  const tCit = assertStringTable(rawTbl.ci, 'ci');
  const tY = assertShareTable(rawTbl.y, 'y');
  const tMt = assertShareTable(rawTbl.mt, 'mt');

  const trimmed = tsvStr.replace(/^\r?\n+|\r?\n+$/g, '');
  const lines = trimmed.length > 0 ? trimmed.split(/\r?\n/) : [];
  if (lines.length !== rowCount) {
    throw new RangeError(`Prehistoric TSV row count ${lines.length} does not match header ${rowCount}`);
  }

  const out: PrehistoricCohort[] = new Array(rowCount);
  for (let i = 0; i < rowCount; i++) {
    const f = lines[i].split('\t');
    if (f.length !== 17) {
      throw new RangeError(`Invalid prehistoric TSV column count (${f.length}) at row ${i}`);
    }
    const id = f[0];
    const rawKey = f[1];
    if (!id || !rawKey) {
      throw new RangeError(`Missing id or rawKey at prehistoric row ${i}`);
    }
    const slice = PREHISTORIC_SLICE_IDS[parseTableIdx(f[2], PREHISTORIC_SLICE_IDS.length, 'slice')];
    const worldScope = REGIONAL_SCOPES[parseTableIdx(f[3], REGIONAL_SCOPES.length, 'scope')];
    const hzIdx = parseTableIdx(f[4], tHz.length, 'horizon');
    const country = tCountry[parseTableIdx(f[5], tCountry.length, 'country')];
    const citationId = tCit[parseTableIdx(f[6], tCit.length, 'citation')];
    const n = f[7].length === 0 ? 1 : parseIntField(f[7], 'n');
    if (n < 1) throw new RangeError(`Invalid sample size ${n} at prehistoric row ${i}`);
    const lat = parseIntField(f[8], 'lat') / 1000;
    const lon = parseIntField(f[9], 'lon') / 1000;
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      throw new RangeError(`Out-of-range coordinates (${lat}, ${lon}) at prehistoric row ${i}`);
    }
    const yearMean = parseIntField(f[10], 'yearMean');
    const yearP25 = f[11].length === 0 ? yearMean : parseIntField(f[11], 'yearP25');
    const yearP75 = f[12].length === 0 ? yearMean : parseIntField(f[12], 'yearP75');
    const yCalled = f[13].length === 0 ? 0 : parseIntField(f[13], 'yCalled');
    if (yCalled < 0) throw new RangeError(`Negative yCalled at prehistoric row ${i}`);
    const yShares = f[14].length === 0 ? undefined : tY[parseTableIdx(f[14], tY.length, 'yShare')];
    const mtCalled = f[15].length === 0 ? 0 : parseIntField(f[15], 'mtCalled');
    if (mtCalled < 0) throw new RangeError(`Negative mtCalled at prehistoric row ${i}`);
    const mtShares = f[16].length === 0 ? undefined : tMt[parseTableIdx(f[16], tMt.length, 'mtShare')];

    out[i] = {
      id,
      rawKey,
      display: formatShardDisplay(rawKey),
      slice,
      worldScope,
      horizonId: tHz[hzIdx],
      horizonLabel: tHl[hzIdx],
      horizonColor: tHc[hzIdx],
      country,
      citationId,
      n,
      lat,
      lon,
      yearMean,
      yearP25,
      yearP75,
      dateRange: formatDateSpan(yearP25, yearP75),
      yCalled,
      ...(yShares ? { ySubcladeShares: yShares } : {}),
      mtCalled,
      ...(mtShares ? { mtSubcladeShares: mtShares } : {}),
      coords: vecs[i],
    };
  }

  return out;
}

let cachedShardPromise: Promise<PrehistoricAtlasShardData> | null = null;

/**
 * Lazily load and decode the prehistoric raw-DEFLATE shard via dynamic ESM import.
 * Non-atlas consumers importing the root barrel pay 0 B of shard payload.
 */
export async function loadPrehistoricAtlasShard(): Promise<PrehistoricAtlasShardData> {
  if (cachedShardPromise === null) {
    cachedShardPromise = import('./prehistoricAtlasShard.js').then(mod => ({
      cohorts: mod.getPrehistoricAtlasCohorts(),
      stats: mod.PREHISTORIC_ATLAS_SHARD_STATS,
    }));
  }
  return cachedShardPromise;
}

export function filterPrehistoricCohorts(
  cohorts: readonly PrehistoricCohort[],
  options: {
    readonly slice?: PrehistoricSliceId;
    readonly worldScope?: RegionalWorldScopeId;
    readonly region?: PrehistoricAtlasRegionId | GeoBounds;
    readonly horizonId?: string;
  } = {},
): readonly PrehistoricCohort[] {
  const bounds = options.region ? resolvePrehistoricRegionBounds(options.region).bounds : null;
  const out: PrehistoricCohort[] = [];
  for (let i = 0; i < cohorts.length; i++) {
    const c = cohorts[i];
    if (options.slice && c.slice !== options.slice) continue;
    if (options.worldScope && c.worldScope !== options.worldScope) continue;
    if (options.horizonId && c.horizonId !== options.horizonId) continue;
    if (bounds && !pointInBounds(c.lon, c.lat, bounds)) continue;
    out.push(c);
  }
  return out;
}

// ============================================================================
// Deliverable 2: Support-Radius Empirical Void Masking
// ============================================================================

interface BarrierRidge {
  readonly id: string;
  readonly impedanceKm: number;
  readonly minLon: number;
  readonly maxLon: number;
  readonly minLat: number;
  readonly maxLat: number;
  readonly pts: readonly (readonly [number, number])[];
}

const TOPOGRAPHIC_BARRIER_RIDGES: readonly BarrierRidge[] = [
  { id: 'alps', impedanceKm: 180, minLon: 5.5, maxLon: 16.5, minLat: 44.0, maxLat: 48.0, pts: [[6.0, 44.5], [7.5, 45.9], [10.0, 46.6], [13.0, 47.0], [16.0, 47.5]] },
  { id: 'pyrenees', impedanceKm: 180, minLon: -2.0, maxLon: 3.5, minLat: 42.0, maxLat: 43.6, pts: [[-1.8, 43.3], [0.5, 42.7], [3.2, 42.4]] },
  { id: 'caucasus', impedanceKm: 240, minLon: 38.5, maxLon: 49.5, minLat: 40.5, maxLat: 44.2, pts: [[39.0, 43.9], [42.5, 43.3], [45.0, 42.5], [49.0, 40.9]] },
  { id: 'carpathians', impedanceKm: 160, minLon: 17.5, maxLon: 27.0, minLat: 45.0, maxLat: 49.8, pts: [[18.0, 49.2], [22.0, 49.1], [25.5, 47.2], [26.0, 45.5], [22.5, 45.3]] },
  { id: 'zagros', impedanceKm: 160, minLon: 44.0, maxLon: 56.5, minLat: 27.0, maxLat: 38.0, pts: [[44.5, 37.5], [47.0, 34.5], [50.5, 31.5], [55.5, 27.8]] },
  { id: 'tianshan', impedanceKm: 160, minLon: 69.0, maxLon: 92.0, minLat: 39.5, maxLat: 44.5, pts: [[70.0, 40.5], [78.0, 42.1], [86.0, 43.2], [91.5, 43.4]] },
  { id: 'altai', impedanceKm: 160, minLon: 82.0, maxLon: 96.0, minLat: 45.5, maxLat: 51.5, pts: [[83.0, 50.5], [88.0, 49.0], [92.5, 46.8], [95.5, 45.8]] },
  { id: 'urals', impedanceKm: 120, minLon: 58.0, maxLon: 62.5, minLat: 52.0, maxLat: 67.5, pts: [[59.0, 52.5], [59.5, 57.5], [60.0, 62.0], [62.0, 67.0]] },
];

const ARID_TUNDRA_BIOME_IDS = new Set([
  'sahara',
  'arabian_desert',
  'taklamakan',
  'gobi',
  'karakum_kyzylkum',
  'arctic_tundra',
  'siberia_tundra',
  'atacama',
  'australian_outback',
]);

interface IndexedBiomePoly {
  readonly id: string;
  readonly minLon: number;
  readonly maxLon: number;
  readonly minLat: number;
  readonly maxLat: number;
  readonly ring: readonly GeoCoord[];
}

let cachedAridBiomePolys: readonly IndexedBiomePoly[] | null = null;

function getAridTundraBiomePolys(): readonly IndexedBiomePoly[] {
  if (cachedAridBiomePolys !== null) return cachedAridBiomePolys;
  const overlays = getNaturalMapOverlays('world', ['biomes']);
  const out: IndexedBiomePoly[] = [];
  for (let i = 0; i < overlays.biomes.length; i++) {
    const b = overlays.biomes[i];
    if (b.kind !== 'desert' && b.kind !== 'tundra' && !ARID_TUNDRA_BIOME_IDS.has(b.id)) continue;
    let minLon = Infinity;
    let maxLon = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;
    for (let j = 0; j < b.ring.length; j++) {
      const [lon, lat] = b.ring[j];
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }
    out.push({ id: b.id, minLon, maxLon, minLat, maxLat, ring: b.ring });
  }
  cachedAridBiomePolys = out;
  return out;
}

function pointInGeoRing(lon: number, lat: number, ring: readonly GeoCoord[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0];
    const yi = ring[i][1];
    const xj = ring[j][0];
    const yj = ring[j][1];
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

function findContainingAridBiomeIndex(
  lon: number,
  lat: number,
  polys: readonly IndexedBiomePoly[],
): number {
  // Fast explicit Sahara & sub-Arctic taiga/tundra guards complementing Natural Earth biome rings
  for (let i = 0; i < polys.length; i++) {
    const p = polys[i];
    if (lon < p.minLon || lon > p.maxLon || lat < p.minLat || lat > p.maxLat) continue;
    if (pointInGeoRing(lon, lat, p.ring)) return i;
  }
  if (lat >= 63.0 && lon >= 28.0 && lon <= 178.0) return 1001; // Eurasian sub-Arctic taiga / tundra
  if (lat >= 16.5 && lat <= 30.5 && lon >= -16.0 && lon <= 31.5) return 1002; // Sahara interior
  return -1;
}

function segmentsIntersect2D(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  cx: number,
  cy: number,
  dx: number,
  dy: number,
): boolean {
  const ccw = (px: number, py: number, qx: number, qy: number, rx: number, ry: number): number =>
    (ry - py) * (qx - px) - (qy - py) * (rx - px);
  const d1 = ccw(ax, ay, bx, by, cx, cy);
  const d2 = ccw(ax, ay, bx, by, dx, dy);
  const d3 = ccw(cx, cy, dx, dy, ax, ay);
  const d4 = ccw(cx, cy, dx, dy, bx, by);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

function ridgeImpedanceKm(lon1: number, lat1: number, lon2: number, lat2: number): number {
  if (Math.abs(lon1 - lon2) > 90) return 0;
  const minX = lon1 < lon2 ? lon1 : lon2;
  const maxX = lon1 > lon2 ? lon1 : lon2;
  const minY = lat1 < lat2 ? lat1 : lat2;
  const maxY = lat1 > lat2 ? lat1 : lat2;

  let penalty = 0;
  for (let i = 0; i < TOPOGRAPHIC_BARRIER_RIDGES.length; i++) {
    const r = TOPOGRAPHIC_BARRIER_RIDGES[i];
    if (maxX < r.minLon || minX > r.maxLon || maxY < r.minLat || minY > r.maxLat) continue;
    const pts = r.pts;
    for (let s = 0; s + 1 < pts.length; s++) {
      if (segmentsIntersect2D(lon1, lat1, lon2, lat2, pts[s][0], pts[s][1], pts[s + 1][0], pts[s + 1][1])) {
        penalty += r.impedanceKm;
        break;
      }
    }
  }
  return penalty;
}

function sphericalDistanceKmFromUnit(
  ux1: number,
  uy1: number,
  uz1: number,
  ux2: number,
  uy2: number,
  uz2: number,
): number {
  const dot = ux1 * ux2 + uy1 * uy2 + uz1 * uz2;
  if (dot >= 1) return 0;
  if (dot <= -1) return Math.PI * EARTH_RADIUS_KM;
  return EARTH_RADIUS_KM * Math.acos(dot);
}

function geodesicKm(lon1: number, lat1: number, lon2: number, lat2: number): number {
  const rLat1 = lat1 * DEG_TO_RAD;
  const rLat2 = lat2 * DEG_TO_RAD;
  const dLat = rLat2 - rLat1;
  const dLon = wrapLonDelta(lon2 - lon1) * DEG_TO_RAD;
  const sinLat = Math.sin(dLat * 0.5);
  const sinLon = Math.sin(dLon * 0.5);
  const a = sinLat * sinLat + Math.cos(rLat1) * Math.cos(rLat2) * sinLon * sinLon;
  return 2 * EARTH_RADIUS_KM * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

interface DeclusteredSupportAnchor {
  readonly lon: number;
  readonly lat: number;
  readonly ux: number;
  readonly uy: number;
  readonly uz: number;
  readonly weight: number;
  readonly totalN: number;
  readonly aridBiomeIdx: number;
}

function declusterSupportSites(
  sites: readonly EmpiricalSupportSite[],
  declusterDeg: number,
  aridPolys: readonly IndexedBiomePoly[],
): readonly DeclusteredSupportAnchor[] {
  const buckets = new Map<string, { lonSum: number; latSum: number; nSum: number; wSum: number; count: number }>();
  const invDeg = declusterDeg > 0 ? 1 / declusterDeg : 2;
  for (let i = 0; i < sites.length; i++) {
    const s = sites[i];
    if (!Number.isFinite(s.lon) || !Number.isFinite(s.lat)) continue;
    if (s.lat < -90 || s.lat > 90 || s.lon < -180 || s.lon > 180) continue;
    const bx = Math.round(s.lon * invDeg);
    const by = Math.round(s.lat * invDeg);
    const key = `${bx}|${by}`;
    const nVal = typeof s.n === 'number' && Number.isFinite(s.n) && s.n > 0 ? s.n : 1;
    const wVal = typeof s.weight === 'number' && Number.isFinite(s.weight) && s.weight > 0 ? s.weight : nVal;
    let b = buckets.get(key);
    if (!b) {
      b = { lonSum: 0, latSum: 0, nSum: 0, wSum: 0, count: 0 };
      buckets.set(key, b);
    }
    b.lonSum += s.lon * wVal;
    b.latSum += s.lat * wVal;
    b.nSum += nVal;
    b.wSum += wVal;
    b.count++;
  }

  const out: DeclusteredSupportAnchor[] = [];
  for (const b of buckets.values()) {
    const lon = b.lonSum / b.wSum;
    const lat = b.latSum / b.wSum;
    const rLat = lat * DEG_TO_RAD;
    const rLon = lon * DEG_TO_RAD;
    const cosLat = Math.cos(rLat);
    out.push({
      lon,
      lat,
      ux: cosLat * Math.cos(rLon),
      uy: cosLat * Math.sin(rLon),
      uz: Math.sin(rLat),
      weight: Math.min(1.5, 1 + 0.12 * Math.log(1 + b.nSum)),
      totalN: b.nSum,
      aridBiomeIdx: findContainingAridBiomeIndex(lon, lat, aridPolys),
    });
  }
  return out;
}

function defaultSupportParams(regionName: PrehistoricAtlasRegionId | 'custom'): {
  readonly cols: number;
  readonly rows: number;
  readonly sigmaKm: number;
  readonly declusterDeg: number;
} {
  if (regionName === 'world') return { cols: 144, rows: 72, sigmaKm: 480, declusterDeg: 1.2 };
  if (regionName === 'eurasia') return { cols: 120, rows: 72, sigmaKm: 340, declusterDeg: 0.9 };
  return { cols: 96, rows: 64, sigmaKm: 260, declusterDeg: 0.5 };
}

function isS5UrnfieldCremationBox(slice: SettlementEpochId, lon: number, lat: number): boolean {
  return slice === 'S5_late_bronze' && lon >= 8.0 && lon <= 20.0 && lat >= 47.0 && lat <= 53.0;
}

function evaluateSupportKernelAtPoint(
  lon: number,
  lat: number,
  anchors: readonly DeclusteredSupportAnchor[],
  mapRegion: MapRegionId,
  slice: SettlementEpochId,
  sigmaKm: number,
  minSupport: number,
  featherTop: number,
  enableBarrierImpedance: boolean,
  enableAridityDampening: boolean,
  aridPolys: readonly IndexedBiomePoly[],
): {
  readonly supportScore: number;
  readonly nearestSampleKm: number;
  readonly effectiveN: number;
  readonly voidState: SupportVoidState;
  readonly alphaSupport: number;
} {
  if (isPreSettlementUninhabitedIsland(lon, lat, slice)) {
    return {
      supportScore: 0,
      nearestSampleKm: Infinity,
      effectiveN: 0,
      voidState: SUPPORT_VOID_UNINHABITED_ISLAND,
      alphaSupport: 0,
    };
  }

  const rLat = lat * DEG_TO_RAD;
  const rLon = lon * DEG_TO_RAD;
  const cosLat = Math.cos(rLat);
  const ux = cosLat * Math.cos(rLon);
  const uy = cosLat * Math.sin(rLon);
  const uz = Math.sin(rLat);
  const cellAridIdx = enableAridityDampening ? findContainingAridBiomeIndex(lon, lat, aridPolys) : -1;
  const maxCutoffKm = sigmaKm * 4.5;

  let support = 0;
  let effN = 0;
  let nearest = Infinity;

  for (let i = 0; i < anchors.length; i++) {
    const a = anchors[i];
    const dKm = sphericalDistanceKmFromUnit(ux, uy, uz, a.ux, a.uy, a.uz);
    if (dKm > maxCutoffKm && dKm >= nearest) continue;
    if (crossesBiogeographicBarrier(lon, lat, a.lon, a.lat, mapRegion)) continue;

    let dEff = dKm;
    if (enableBarrierImpedance && dKm <= maxCutoffKm) {
      dEff += ridgeImpedanceKm(lon, lat, a.lon, a.lat);
    }
    if (dEff < nearest) nearest = dEff;
    if (dEff > maxCutoffKm) continue;

    const sigmaEff =
      enableAridityDampening && cellAridIdx >= 0 && a.aridBiomeIdx !== cellAridIdx
        ? sigmaKm * 0.55
        : sigmaKm;
    const z = dEff / sigmaEff;
    const k = Math.exp(-0.5 * z * z);
    support += a.weight * k;
    effN += a.totalN * k;
  }

  if (support >= minSupport) {
    return {
      supportScore: support,
      nearestSampleKm: nearest,
      effectiveN: effN,
      voidState: SUPPORT_VOID_SUPPORTED,
      alphaSupport: smoothstep(minSupport, featherTop, support),
    };
  }
  if (isS5UrnfieldCremationBox(slice, lon, lat) && support >= minSupport * 0.5) {
    return {
      supportScore: support,
      nearestSampleKm: nearest,
      effectiveN: effN,
      voidState: SUPPORT_VOID_CREMATION_DIP,
      alphaSupport: 0.22,
    };
  }
  return {
    supportScore: support,
    nearestSampleKm: nearest,
    effectiveN: effN,
    voidState: SUPPORT_VOID_UNSAMPLED,
    alphaSupport: 0,
  };
}

/**
 * Evaluate the barrier-aware geodesic empirical support kernel at a single `(lon, lat)` coordinate.
 */
export function evaluateEmpiricalSupportAtPoint(
  lon: number,
  lat: number,
  sites: readonly EmpiricalSupportSite[],
  slice: SettlementEpochId = 'S3_early_bronze',
  regionOrBounds: PrehistoricAtlasRegionId | GeoBounds = 'world',
  options: EmpiricalSupportMaskOptions = {},
): EmpiricalSupportPointEvaluation {
  const { regionName, mapRegion } = resolvePrehistoricRegionBounds(regionOrBounds);
  const defs = defaultSupportParams(regionName);
  const sigmaKm = options.sigmaKm ?? defs.sigmaKm;
  const minSupport = options.minSupport ?? 0.28;
  const featherTop = options.featherTop ?? minSupport * 1.65;
  const declusterDeg = options.declusterDeg ?? defs.declusterDeg;
  const enableBarrierImpedance = options.enableBarrierImpedance ?? true;
  const enableAridityDampening = options.enableAridityDampening ?? true;
  const aridPolys = enableAridityDampening ? getAridTundraBiomePolys() : [];
  const anchors = declusterSupportSites(sites, declusterDeg, aridPolys);
  const res = evaluateSupportKernelAtPoint(
    lon,
    lat,
    anchors,
    mapRegion,
    slice,
    sigmaKm,
    minSupport,
    featherTop,
    enableBarrierImpedance,
    enableAridityDampening,
    aridPolys,
  );
  return { lon, lat, ...res };
}

/**
 * Compute a deterministic geodesic + barrier-aware empirical support field over a Natural Earth
 * 1:50m land grid, masking unsampled regions (e.g. Sahara interior, sub-Arctic taiga, unsampled
 * continents) and pre-settlement uninhabited oceanic islands cleanly as honest void cells.
 */
export function computeEmpiricalSupportMask(
  sites: readonly EmpiricalSupportSite[],
  regionOrBounds: PrehistoricAtlasRegionId | GeoBounds = 'eurasia',
  slice: SettlementEpochId = 'S3_early_bronze',
  options: EmpiricalSupportMaskOptions = {},
): EmpiricalSupportMaskResult {
  const t0 = nowMs();
  const { regionName, mapRegion, bounds } = resolvePrehistoricRegionBounds(regionOrBounds);
  const defs = defaultSupportParams(regionName);
  const cols = options.cols ?? defs.cols;
  const rows = options.rows ?? defs.rows;
  if (!Number.isInteger(cols) || cols < 2 || !Number.isInteger(rows) || rows < 2) {
    throw new RangeError(`Invalid support mask grid dimensions ${cols}x${rows}`);
  }
  const sigmaKm = options.sigmaKm ?? defs.sigmaKm;
  const minSupport = options.minSupport ?? 0.28;
  const featherTop = options.featherTop ?? minSupport * 1.65;
  if (!Number.isFinite(sigmaKm) || sigmaKm <= 0) {
    throw new RangeError(`Invalid sigmaKm: ${sigmaKm}`);
  }
  if (!Number.isFinite(minSupport) || minSupport < 0) {
    throw new RangeError(`Invalid minSupport: ${minSupport}`);
  }

  const declusterDeg = options.declusterDeg ?? defs.declusterDeg;
  const enableBarrierImpedance = options.enableBarrierImpedance ?? true;
  const enableAridityDampening = options.enableAridityDampening ?? true;
  const aridPolys = enableAridityDampening ? getAridTundraBiomePolys() : [];
  const anchors = declusterSupportSites(sites, declusterDeg, aridPolys);

  const baseLand = getCachedBaseLandMask(mapRegion, cols, rows, bounds);
  const totalCells = cols * rows;
  const supportScore = new Float32Array(totalCells);
  const nearestSampleKm = new Float32Array(totalCells);
  const effectiveN = new Float32Array(totalCells);
  const voidState = new Uint8Array(totalCells);
  const alphaSupport = new Float32Array(totalCells);

  const lonSpan = bounds.maxLon - bounds.minLon;
  const latSpan = bounds.maxLat - bounds.minLat;
  const invColsM1 = 1 / (cols - 1);
  const invRowsM1 = 1 / (rows - 1);

  let supportedLandCells = 0;
  let unsampledVoidCells = 0;
  let uninhabitedIslandCells = 0;
  let cremationDipCells = 0;

  for (let r = 0; r < rows; r++) {
    const lat = bounds.maxLat - r * invRowsM1 * latSpan;
    const rowOff = r * cols;
    for (let c = 0; c < cols; c++) {
      const idx = rowOff + c;
      if (baseLand[idx] === 0) {
        nearestSampleKm[idx] = Infinity;
        voidState[idx] = SUPPORT_VOID_OCEAN;
        continue;
      }
      const lon = bounds.minLon + c * invColsM1 * lonSpan;
      const cell = evaluateSupportKernelAtPoint(
        lon,
        lat,
        anchors,
        mapRegion,
        slice,
        sigmaKm,
        minSupport,
        featherTop,
        enableBarrierImpedance,
        enableAridityDampening,
        aridPolys,
      );
      supportScore[idx] = cell.supportScore;
      nearestSampleKm[idx] = cell.nearestSampleKm;
      effectiveN[idx] = cell.effectiveN;
      voidState[idx] = cell.voidState;
      alphaSupport[idx] = cell.alphaSupport;

      if (cell.voidState === SUPPORT_VOID_SUPPORTED) supportedLandCells++;
      else if (cell.voidState === SUPPORT_VOID_UNINHABITED_ISLAND) uninhabitedIslandCells++;
      else if (cell.voidState === SUPPORT_VOID_CREMATION_DIP) cremationDipCells++;
      else unsampledVoidCells++;
    }
  }

  const settledLandTotal = supportedLandCells + unsampledVoidCells + cremationDipCells;
  return {
    region: regionName,
    slice,
    bounds,
    cols,
    rows,
    sigmaKm,
    minSupport,
    featherTop,
    supportScore,
    nearestSampleKm,
    effectiveN,
    voidState,
    alphaSupport,
    siteCount: sites.length,
    declusteredAnchorCount: anchors.length,
    supportedLandCells,
    unsampledVoidCells,
    uninhabitedIslandCells,
    cremationDipCells,
    supportedLandFraction: settledLandTotal > 0 ? supportedLandCells / settledLandTotal : 0,
    computeMs: Math.round((nowMs() - t0) * 100) / 100,
  };
}

// ============================================================================
// Deliverable 3: Empirical Horizon Culture Tables (Y-DNA + mtDNA + G25)
// ============================================================================

const Y_CLADE_SWATCHES: Readonly<Record<string, readonly [color: string, ink: string]>> = {
  'R1b-Z2103': ['#7f1d1d', '#ffffff'],
  'R1b-U152': ['#b91c1c', '#ffffff'],
  'R1b-L21': ['#ef4444', '#010133'],
  'R1b-DF27': ['#e11d48', '#ffffff'],
  'R1b-U106': ['#dc2626', '#ffffff'],
  'R1b-P312': ['#f43f5e', '#010133'],
  'R1b-L51': ['#b91c1c', '#ffffff'],
  'R1b-M269': ['#991b1b', '#ffffff'],
  'R1b-M73': ['#9f1239', '#ffffff'],
  'R1b-V88': ['#be123c', '#ffffff'],
  'R1b*': ['#dc2626', '#ffffff'],
  R1b: ['#dc2626', '#ffffff'],
  'R1a-Z93': ['#ca8a04', '#010133'],
  'R1a-M417': ['#eab308', '#010133'],
  'R1a-Z280': ['#d97706', '#010133'],
  'R1a-M458': ['#f59e0b', '#010133'],
  'R1a-Z284': ['#b45309', '#ffffff'],
  'R1a*': ['#eab308', '#010133'],
  R1a: ['#eab308', '#010133'],
  'I1-M253': ['#1d4ed8', '#ffffff'],
  I1: ['#1d4ed8', '#ffffff'],
  I2a1: ['#0369a1', '#ffffff'],
  I2a2: ['#0e7490', '#ffffff'],
  'I2a2-L699': ['#0369a1', '#ffffff'],
  'I2a1a-M26': ['#075985', '#ffffff'],
  'I2*': ['#0369a1', '#ffffff'],
  I2: ['#0369a1', '#ffffff'],
  'I*': ['#1e40af', '#ffffff'],
  G2a: ['#0f766e', '#ffffff'],
  G2b: ['#115e59', '#ffffff'],
  C1a2: ['#0d9488', '#010133'],
  C2: ['#0e7490', '#ffffff'],
  C: ['#0e7490', '#ffffff'],
  H2: ['#b45309', '#ffffff'],
  H1a: ['#92400e', '#ffffff'],
  H: ['#b45309', '#ffffff'],
  J2a: ['#7e22ce', '#ffffff'],
  'J2b-L283': ['#6d28d9', '#ffffff'],
  J2b: ['#5b21b6', '#ffffff'],
  J2: ['#7e22ce', '#ffffff'],
  J1: ['#a21caf', '#ffffff'],
  'E-V13': ['#15803d', '#ffffff'],
  'E-M78': ['#166534', '#ffffff'],
  'E-M123': ['#047857', '#ffffff'],
  'E-M81': ['#065f46', '#ffffff'],
  E1b1b: ['#15803d', '#ffffff'],
  E1b1a: ['#14532d', '#ffffff'],
  'N1c-Tat': ['#c2410c', '#ffffff'],
  'N*': ['#ea580c', '#010133'],
  N: ['#c2410c', '#ffffff'],
  Q: ['#4338ca', '#ffffff'],
  O2: ['#0369a1', '#ffffff'],
  O1a: ['#0369a1', '#ffffff'],
  O1b: ['#075985', '#ffffff'],
  O: ['#0369a1', '#ffffff'],
  T: ['#be185d', '#ffffff'],
  L: ['#0f766e', '#ffffff'],
  R2: ['#9a3412', '#ffffff'],
  D: ['#4f46e5', '#ffffff'],
  A: ['#713f12', '#ffffff'],
  B: ['#92400e', '#ffffff'],
};

const MT_CLADE_SWATCHES: Readonly<Record<string, readonly [color: string, ink: string]>> = {
  H: ['#0f766e', '#ffffff'],
  HV: ['#0e7490', '#ffffff'],
  V: ['#38bdf8', '#010133'],
  K: ['#f59e0b', '#010133'],
  J: ['#7e22ce', '#ffffff'],
  T: ['#be185d', '#ffffff'],
  N1a: ['#84cc16', '#010133'],
  N: ['#65a30d', '#010133'],
  U5a: ['#b91c1c', '#ffffff'],
  U5b: ['#991b1b', '#ffffff'],
  U4: ['#dc2626', '#ffffff'],
  U2: ['#7f1d1d', '#ffffff'],
  U3: ['#be123c', '#ffffff'],
  U6: ['#881337', '#ffffff'],
  U7: ['#e11d48', '#ffffff'],
  U8: ['#701a75', '#ffffff'],
  U: ['#991b1b', '#ffffff'],
  I: ['#1d4ed8', '#ffffff'],
  W: ['#15803d', '#ffffff'],
  X: ['#78350f', '#ffffff'],
  R: ['#c084fc', '#010133'],
  M: ['#b45309', '#ffffff'],
  D: ['#1e1b4b', '#ffffff'],
  C: ['#f43f5e', '#010133'],
  G: ['#2dd4bf', '#010133'],
  Z: ['#64748b', '#ffffff'],
  A: ['#22c55e', '#010133'],
  B: ['#facc15', '#010133'],
  F: ['#fb923c', '#010133'],
  E: ['#06b6d4', '#010133'],
  P: ['#6d28d9', '#ffffff'],
  Q: ['#a21caf', '#ffffff'],
  L0: ['#713f12', '#ffffff'],
  L1: ['#ea580c', '#010133'],
  L2: ['#065f46', '#ffffff'],
  L3: ['#0369a1', '#ffffff'],
};

/** Roll a prehistoric Y-DNA subclade key up to its canonical phylogenetic macro-haplogroup. */
export function rollupPrehistoricYCladeToMacro(clade: string): string {
  if (clade.startsWith('R1b')) return 'R1b';
  if (clade.startsWith('R1a')) return 'R1a';
  if (clade.startsWith('R2')) return 'R2';
  if (clade.startsWith('I1')) return 'I1';
  if (clade.startsWith('I2')) return 'I2';
  if (clade === 'I*') return 'I2';
  if (clade.startsWith('G')) return 'G2a';
  if (clade.startsWith('J2')) return 'J2';
  if (clade.startsWith('J1')) return 'J1';
  if (clade.startsWith('E1b1a') || clade === 'E-M2') return 'E1b1a';
  if (clade.startsWith('E')) return 'E1b1b';
  if (clade.startsWith('N1c')) return 'N1c';
  if (clade.startsWith('N')) return 'N';
  if (clade.startsWith('C')) return 'C';
  if (clade.startsWith('H')) return 'H';
  if (clade.startsWith('O')) return 'O';
  if (clade === 'Q' || clade === 'T' || clade === 'L' || clade === 'D' || clade === 'A' || clade === 'B') {
    return clade;
  }
  return 'Other';
}

/** Roll prehistoric Y-DNA subclade shares into canonical macro-clade frequencies summing to 1. */
export function rollupPrehistoricYToMacro(
  ySubcladeShares: Readonly<Record<string, number>>,
): Readonly<Record<string, number>> {
  const acc: Record<string, number> = {};
  let total = 0;
  for (const [k, v] of Object.entries(ySubcladeShares)) {
    if (!Number.isFinite(v) || v <= 0) continue;
    const m = rollupPrehistoricYCladeToMacro(k);
    acc[m] = (acc[m] ?? 0) + v;
    total += v;
  }
  if (total <= 0) return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(acc)) {
    out[k] = v / total;
  }
  return out;
}

/** Roll prehistoric mtDNA subclade shares into canonical PhyloTree Build 17 macro-clade frequencies. */
export function rollupPrehistoricMtToMacro(
  mtSubcladeShares: Readonly<Record<string, number>>,
): Readonly<Record<string, number>> {
  const acc: Record<string, number> = {};
  let total = 0;
  for (const [k, v] of Object.entries(mtSubcladeShares)) {
    if (!Number.isFinite(v) || v <= 0) continue;
    const m = normalizeMtDnaMacroClade(k) ?? 'Other';
    acc[m] = (acc[m] ?? 0) + v;
    total += v;
  }
  if (total <= 0) return {};
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(acc)) {
    out[k] = v / total;
  }
  return out;
}

function buildObservedCladeStats(
  weightedCounts: Readonly<Record<string, number>>,
  totalCalled: number,
  swatches: Readonly<Record<string, readonly [string, string]>>,
): readonly ObservedCladeStat[] {
  if (totalCalled <= 0) return [];
  const entries = Object.entries(weightedCounts)
    .filter(([, cnt]) => cnt > 0)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  const out: ObservedCladeStat[] = [];
  for (let i = 0; i < entries.length; i++) {
    const [cladeId, rawCount] = entries[i];
    const share = rawCount / totalCalled;
    const tier: 'primary' | 'minor' | 'trace' =
      share >= 0.1 ? 'primary' : share >= 0.03 ? 'minor' : 'trace';
    const sw = swatches[cladeId] ?? ['#475569', '#ffffff'];
    out.push({
      cladeId,
      label: cladeId,
      count: Math.round(rawCount),
      share: Math.round(share * 10000) / 10000,
      tier,
      color: sw[0],
      ink: sw[1],
    });
  }
  return out;
}

function weightedQuantile(pairs: readonly (readonly [value: number, weight: number])[], q: number): number {
  if (pairs.length === 0) return 0;
  const sorted = [...pairs].sort((a, b) => a[0] - b[0]);
  let totalW = 0;
  for (let i = 0; i < sorted.length; i++) totalW += sorted[i][1];
  if (totalW <= 0) return sorted[0][0];
  const target = q * totalW;
  let cum = 0;
  for (let i = 0; i < sorted.length; i++) {
    cum += sorted[i][1];
    if (cum >= target) return sorted[i][0];
  }
  return sorted[sorted.length - 1][0];
}

/**
 * Compute deterministic bottom-up empirical horizon culture tables (Y-DNA subclades and macros,
 * mtDNA subclades and macros, radiocarbon date IQR, sample size `n`, G25 centroids, and primary
 * peer-reviewed DOIs) for a prehistoric slice.
 */
export function computePrehistoricHorizonTable(
  cohorts: readonly PrehistoricCohort[],
  slice: PrehistoricSliceId,
  options: EmpiricalHorizonTableOptions = {},
): EmpiricalHorizonTableResult {
  const regionInfo = options.region
    ? resolvePrehistoricRegionBounds(options.region)
    : { regionName: 'world' as const, bounds: null };
  const minIndividuals = options.minIndividuals ?? 1;

  const filtered = filterPrehistoricCohorts(cohorts, {
    slice,
    worldScope: options.worldScope,
    region: options.region,
  });

  const byHorizon = new Map<string, PrehistoricCohort[]>();
  for (let i = 0; i < filtered.length; i++) {
    const c = filtered[i];
    let list = byHorizon.get(c.horizonId);
    if (!list) {
      list = [];
      byHorizon.set(c.horizonId, list);
    }
    list.push(c);
  }

  const rows: EmpiricalHorizonRow[] = [];
  const allCitIds = new Set<string>();
  const allDois = new Set<string>();
  let sliceTotalCohorts = 0;
  let sliceTotalIndividuals = 0;
  let sliceTotalY = 0;
  let sliceTotalMt = 0;

  for (const [horizonId, list] of byHorizon.entries()) {
    let totalN = 0;
    let latSum = 0;
    let lonSum = 0;
    let yearSum = 0;
    let yCalled = 0;
    let mtCalled = 0;
    const g25Sum = new Array<number>(G25_DIMENSIONS).fill(0);
    const ySubCounts: Record<string, number> = {};
    const yMacCounts: Record<string, number> = {};
    const mtSubCounts: Record<string, number> = {};
    const mtMacCounts: Record<string, number> = {};
    const citWeights: Record<string, number> = {};
    const scopes = new Set<RegionalWorldScopeId>();
    const yearPairs: (readonly [number, number])[] = [];

    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      totalN += c.n;
      latSum += c.lat * c.n;
      lonSum += c.lon * c.n;
      yearSum += c.yearMean * c.n;
      scopes.add(c.worldScope);
      yearPairs.push([c.yearP25, c.n * 0.5], [c.yearP75, c.n * 0.5]);
      for (let k = 0; k < G25_DIMENSIONS; k++) g25Sum[k] += c.coords[k] * c.n;
      citWeights[c.citationId] = (citWeights[c.citationId] ?? 0) + c.n;

      if (c.yCalled > 0 && c.ySubcladeShares) {
        yCalled += c.yCalled;
        for (const [clade, sh] of Object.entries(c.ySubcladeShares)) {
          const w = sh * c.yCalled;
          ySubCounts[clade] = (ySubCounts[clade] ?? 0) + w;
          const mac = rollupPrehistoricYCladeToMacro(clade);
          yMacCounts[mac] = (yMacCounts[mac] ?? 0) + w;
        }
      }
      if (c.mtCalled > 0 && c.mtSubcladeShares) {
        mtCalled += c.mtCalled;
        for (const [clade, sh] of Object.entries(c.mtSubcladeShares)) {
          const w = sh * c.mtCalled;
          mtSubCounts[clade] = (mtSubCounts[clade] ?? 0) + w;
          const mac = normalizeMtDnaMacroClade(clade) ?? 'Other';
          mtMacCounts[mac] = (mtMacCounts[mac] ?? 0) + w;
        }
      }
    }

    if (totalN < minIndividuals) continue;

    const g25Centroid = g25Sum.map(v => v / totalN) as unknown as G25Vector;
    const p25 = Math.round(weightedQuantile(yearPairs, 0.25));
    const p75 = Math.round(weightedQuantile(yearPairs, 0.75));
    const ySubcladeStats = buildObservedCladeStats(ySubCounts, yCalled, Y_CLADE_SWATCHES);
    const yMacroStats = buildObservedCladeStats(yMacCounts, yCalled, Y_CLADE_SWATCHES);
    const mtSubcladeStats = buildObservedCladeStats(mtSubCounts, mtCalled, MT_CLADE_SWATCHES);
    const mtMacroStats = buildObservedCladeStats(mtMacCounts, mtCalled, MT_CLADE_SWATCHES);

    // Select top primary citations covering >= 70% of horizon samples (up to 4)
    const sortedCits = Object.entries(citWeights).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    const primaryCitationIds: string[] = [];
    const primaryDois: string[] = [];
    let covered = 0;
    for (let i = 0; i < sortedCits.length && primaryCitationIds.length < 4; i++) {
      const [cid, w] = sortedCits[i];
      primaryCitationIds.push(cid);
      allCitIds.add(cid);
      const doi = G25_CITATIONS[cid]?.doi;
      if (doi) {
        primaryDois.push(doi);
        allDois.add(doi);
      }
      covered += w;
      if (covered / totalN >= 0.7 && primaryCitationIds.length >= 1) break;
    }

    const rep = list[0];
    rows.push({
      horizonId,
      horizonLabel: rep.horizonLabel,
      territoryColor: rep.horizonColor,
      worldScopes: [...scopes].sort(),
      cohortCount: list.length,
      totalIndividuals: totalN,
      centroidLat: Math.round((latSum / totalN) * 1000) / 1000,
      centroidLon: Math.round((lonSum / totalN) * 1000) / 1000,
      g25Centroid,
      dateMeanYearCe: Math.round(yearSum / totalN),
      dateIqrYearCe: [p25, p75],
      dateSpanLabel: formatDateSpan(p25, p75),
      yCalledCount: yCalled,
      mtCalledCount: mtCalled,
      ySubcladeStats,
      yMacroStats,
      yPrimary: ySubcladeStats.filter(s => s.tier === 'primary'),
      yMinor: ySubcladeStats.filter(s => s.tier === 'minor'),
      mtSubcladeStats,
      mtMacroStats,
      mtPrimary: mtSubcladeStats.filter(s => s.tier === 'primary'),
      mtMinor: mtSubcladeStats.filter(s => s.tier === 'minor'),
      lowConfidenceY: yCalled < 5,
      lowConfidenceMt: mtCalled < 5,
      primaryCitationIds,
      primaryDois,
    });

    sliceTotalCohorts += list.length;
    sliceTotalIndividuals += totalN;
    sliceTotalY += yCalled;
    sliceTotalMt += mtCalled;
  }

  rows.sort((a, b) => b.totalIndividuals - a.totalIndividuals || a.horizonId.localeCompare(b.horizonId));

  return {
    slice,
    sliceMeta: PREHISTORIC_SLICE_META[slice],
    region: regionInfo.regionName,
    rows,
    sliceTotalCohorts,
    sliceTotalIndividuals,
    sliceTotalY,
    sliceTotalMt,
    uniqueCitationIds: [...allCitIds].sort(),
    uniqueDois: [...allDois].sort(),
  };
}

/** Compute empirical horizon tables across all six prehistoric slices in a single pass. */
export function computeAllPrehistoricHorizonTables(
  cohorts: readonly PrehistoricCohort[],
  options: EmpiricalHorizonTableOptions = {},
): Readonly<Record<PrehistoricSliceId, EmpiricalHorizonTableResult>> {
  return {
    S1_early_neolithic: computePrehistoricHorizonTable(cohorts, 'S1_early_neolithic', options),
    S1b_middle_neolithic: computePrehistoricHorizonTable(cohorts, 'S1b_middle_neolithic', options),
    S2_late_neolithic_copper: computePrehistoricHorizonTable(cohorts, 'S2_late_neolithic_copper', options),
    S3_early_bronze: computePrehistoricHorizonTable(cohorts, 'S3_early_bronze', options),
    S4_middle_bronze: computePrehistoricHorizonTable(cohorts, 'S4_middle_bronze', options),
    S5_late_bronze: computePrehistoricHorizonTable(cohorts, 'S5_late_bronze', options),
  };
}

/**
 * Compute support-masked empirical horizon territories and primary/secondary contact-zone tensors
 * (for cartographic stipple / diagonal-band rendering) via NNLS + Shared-LU Dual Ordinary Kriging.
 */
export function computePrehistoricContactGrid(
  cohorts: readonly PrehistoricCohort[],
  slice: PrehistoricSliceId,
  regionOrBounds: PrehistoricAtlasRegionId | GeoBounds = 'eurasia',
  options: PrehistoricContactGridOptions = {},
): PrehistoricContactGridResult {
  const t0 = nowMs();
  const { regionName, mapRegion, bounds } = resolvePrehistoricRegionBounds(regionOrBounds);
  const filtered = filterPrehistoricCohorts(cohorts, { slice, region: regionOrBounds });
  const supportMask = computeEmpiricalSupportMask(filtered, regionOrBounds, slice, options);
  const table = computePrehistoricHorizonTable(filtered, slice, {
    region: regionOrBounds,
    minIndividuals: options.minHorizonIndividuals ?? 3,
  });
  const horizons = table.rows;
  const totalCells = supportMask.cols * supportMask.rows;
  const primaryHorizonIdx = new Int16Array(totalCells);
  const secondaryHorizonIdx = new Int16Array(totalCells);
  const secondaryWeight = new Uint8Array(totalCells);
  primaryHorizonIdx.fill(-1);
  secondaryHorizonIdx.fill(-1);

  if (horizons.length === 0 || filtered.length === 0) {
    return {
      slice,
      region: regionName,
      bounds,
      cols: supportMask.cols,
      rows: supportMask.rows,
      supportMask,
      horizons,
      primaryHorizonIdx,
      secondaryHorizonIdx,
      secondaryWeight,
      contactCellCount: 0,
      pureCoreCellCount: 0,
      computeMs: Math.round((nowMs() - t0) * 100) / 100,
    };
  }

  const hzIndexById = new Map<string, number>();
  const sources: SourceSample[] = horizons.map((h, idx) => {
    hzIndexById.set(h.horizonId, idx);
    return {
      id: h.horizonId,
      label: h.horizonLabel,
      group: h.horizonId,
      coords: h.g25Centroid,
    };
  });

  const prepared = prepareCentroidSimplex(sources);
  const adcPenalty: AdcPenalty = options.adcPenalty ?? 0.25;
  const contactMin = options.contactMinSecondaryShare ?? 0.2;
  const contactMax = options.contactMaxSecondaryShare ?? 0.48;

  const anchors = filtered.map(c => {
    const ownIdx = hzIndexById.get(c.horizonId);
    const fit = solveCentroidSimplex(prepared, c.coords, adcPenalty);
    const vals = new Array<number>(horizons.length).fill(0);
    for (let i = 0; i < fit.weights.length; i++) {
      vals[i] = fit.weights[i];
    }
    if (ownIdx !== undefined) {
      const dOwn = euclideanDistance(c.coords, horizons[ownIdx].g25Centroid);
      if (dOwn <= 0.03) {
        vals.fill(0);
        vals[ownIdx] = 1;
      }
    }
    return {
      lon: c.lon,
      lat: c.lat,
      values: vals,
      weight: Math.min(2.0, 1 + 0.15 * Math.log(1 + c.n)),
    };
  });

  let channelGrids: readonly Float32Array[];
  if (regionName !== 'eurasia' && regionName !== 'custom') {
    const kriged = solveMultiChannelKrigingGrids(anchors, horizons.length, mapRegion, {
      gridSize: { cols: supportMask.cols, rows: supportMask.rows },
      epoch: slice,
      farFieldIdw: true,
    });
    channelGrids = kriged.channelGrids;
  } else {
    // Native ridge- and barrier-aware multi-channel Gaussian interpolation over custom or Eurasia bounds
    const grids = horizons.map(() => new Float32Array(totalCells));
    const anchorCount = anchors.length;
    const aUx = new Float64Array(anchorCount);
    const aUy = new Float64Array(anchorCount);
    const aUz = new Float64Array(anchorCount);
    for (let i = 0; i < anchorCount; i++) {
      const rLat = anchors[i].lat * DEG_TO_RAD;
      const rLon = anchors[i].lon * DEG_TO_RAD;
      const cosLat = Math.cos(rLat);
      aUx[i] = cosLat * Math.cos(rLon);
      aUy[i] = cosLat * Math.sin(rLon);
      aUz[i] = Math.sin(rLat);
    }
    const lonSpan = bounds.maxLon - bounds.minLon;
    const latSpan = bounds.maxLat - bounds.minLat;
    const invColsM1 = 1 / (supportMask.cols - 1);
    const invRowsM1 = 1 / (supportMask.rows - 1);
    const sigma = supportMask.sigmaKm;
    const maxCut = sigma * 4.5;
    const enableRidge = options.enableBarrierImpedance ?? true;
    const chAccum = new Float64Array(horizons.length);

    for (let r = 0; r < supportMask.rows; r++) {
      const lat = bounds.maxLat - r * invRowsM1 * latSpan;
      const rLat = lat * DEG_TO_RAD;
      const cosLat = Math.cos(rLat);
      const uz = Math.sin(rLat);
      const rowOff = r * supportMask.cols;
      for (let c = 0; c < supportMask.cols; c++) {
        const idx = rowOff + c;
        const st = supportMask.voidState[idx];
        if (st !== SUPPORT_VOID_SUPPORTED && st !== SUPPORT_VOID_CREMATION_DIP) continue;
        const lon = bounds.minLon + c * invColsM1 * lonSpan;
        const rLon = lon * DEG_TO_RAD;
        const ux = cosLat * Math.cos(rLon);
        const uy = cosLat * Math.sin(rLon);
        chAccum.fill(0);
        let wTot = 0;
        for (let i = 0; i < anchorCount; i++) {
          const dKm = sphericalDistanceKmFromUnit(ux, uy, uz, aUx[i], aUy[i], aUz[i]);
          if (dKm > maxCut) continue;
          if (crossesBiogeographicBarrier(lon, lat, anchors[i].lon, anchors[i].lat, mapRegion)) continue;
          const dEff = enableRidge ? dKm + ridgeImpedanceKm(lon, lat, anchors[i].lon, anchors[i].lat) : dKm;
          if (dEff > maxCut) continue;
          const z = dEff / sigma;
          const k = anchors[i].weight * Math.exp(-0.5 * z * z);
          wTot += k;
          const vals = anchors[i].values;
          for (let ch = 0; ch < horizons.length; ch++) {
            chAccum[ch] += k * vals[ch];
          }
        }
        if (wTot > 0) {
          for (let ch = 0; ch < horizons.length; ch++) {
            grids[ch][idx] = chAccum[ch] / wTot;
          }
        }
      }
    }
    channelGrids = grids;
  }

  let contactCellCount = 0;
  let pureCoreCellCount = 0;
  for (let idx = 0; idx < totalCells; idx++) {
    const st = supportMask.voidState[idx];
    if (st !== SUPPORT_VOID_SUPPORTED && st !== SUPPORT_VOID_CREMATION_DIP) continue;

    let sumPos = 0;
    let best1 = -1;
    let val1 = -1;
    let best2 = -1;
    let val2 = -1;
    for (let ch = 0; ch < horizons.length; ch++) {
      const v = channelGrids[ch][idx];
      if (!Number.isFinite(v) || v <= 0) continue;
      sumPos += v;
      if (v > val1) {
        val2 = val1;
        best2 = best1;
        val1 = v;
        best1 = ch;
      } else if (v > val2) {
        val2 = v;
        best2 = ch;
      }
    }
    if (best1 < 0 || sumPos <= 0) continue;
    primaryHorizonIdx[idx] = best1;
    const w2 = best2 >= 0 ? val2 / sumPos : 0;
    if (best2 >= 0 && w2 >= contactMin && w2 <= contactMax) {
      secondaryHorizonIdx[idx] = best2;
      secondaryWeight[idx] = Math.round(w2 * 255);
      contactCellCount++;
    } else {
      pureCoreCellCount++;
    }
  }

  return {
    slice,
    region: regionName,
    bounds,
    cols: supportMask.cols,
    rows: supportMask.rows,
    supportMask,
    horizons,
    primaryHorizonIdx,
    secondaryHorizonIdx,
    secondaryWeight,
    contactCellCount,
    pureCoreCellCount,
    computeMs: Math.round((nowMs() - t0) * 100) / 100,
  };
}

// ============================================================================
// Deliverable 4: Deterministic T-1 -> T Empirical Migration Lineage Vectors
// ============================================================================

interface TimelineCluster {
  readonly id: string;
  readonly label: string;
  readonly slice: AtlasTimelineSliceId;
  readonly centroidLon: number;
  readonly centroidLat: number;
  readonly meanYearCe: number;
  readonly n: number;
  readonly g25Centroid: G25Vector;
  readonly yCalled: number;
  readonly yFreqs: Readonly<Record<string, number>>;
  readonly mtCalled: number;
  readonly mtFreqs: Readonly<Record<string, number>>;
  readonly citationIds: readonly string[];
  readonly citationDois: readonly string[];
}

const EPOCH_APPROX_YEAR: Readonly<Record<MapEpoch, number>> = {
  copper_bronze: -2200,
  iron_age: -500,
  migration: 400,
  medieval: 1100,
  modern: 1980,
};

function l1Turnover(
  a: Readonly<Record<string, number>>,
  b: Readonly<Record<string, number>>,
): number {
  const keys = new Set<string>([...Object.keys(a), ...Object.keys(b)]);
  let diffSum = 0;
  for (const k of keys) {
    diffSum += Math.abs((a[k] ?? 0) - (b[k] ?? 0));
  }
  return Math.min(1, Math.max(0, 0.5 * diffSum));
}

function logGammaInt(n: number): number {
  // Exact sum(ln(k)) for small integers; Stirling for large
  if (n <= 1) return 0;
  if (n <= 170) {
    let s = 0;
    for (let k = 2; k <= n; k++) s += Math.log(k);
    return s;
  }
  return n * Math.log(n) - n + 0.5 * Math.log(2 * Math.PI * n) + 1 / (12 * n);
}

function logChoose(n: number, k: number): number {
  if (k < 0 || k > n) return -Infinity;
  return logGammaInt(n) - logGammaInt(k) - logGammaInt(n - k);
}

/** One-sided Fisher exact p-value testing whether clade frequency rose in target vs baseline. */
function fisherExactIncreasePValue(
  baselineHits: number,
  baselineTotal: number,
  targetHits: number,
  targetTotal: number,
): number {
  const a = Math.max(0, Math.round(targetHits));
  const b = Math.max(0, Math.round(targetTotal) - a);
  const c = Math.max(0, Math.round(baselineHits));
  const d = Math.max(0, Math.round(baselineTotal) - c);
  const n1 = a + b;
  const n2 = c + d;
  const k = a + c;
  const n = n1 + n2;
  if (n1 <= 0 || n2 <= 0 || k <= 0 || k >= n) return 1;

  const denom = logChoose(n, n1);
  const maxA = Math.min(n1, k);
  let pSum = 0;
  for (let x = a; x <= maxA; x++) {
    const logP = logChoose(k, x) + logChoose(n - k, n1 - x) - denom;
    if (Number.isFinite(logP)) pSum += Math.exp(logP);
  }
  return Math.min(1, Math.max(0, pSum));
}

function extractTimelineClusters(
  slice: AtlasTimelineSliceId,
  prehistoricCohorts: readonly PrehistoricCohort[] | undefined,
  ancientCohorts: readonly AncientCohort[],
  modernPopulations: readonly ModernPopulation[],
  bounds: GeoBounds | null,
): readonly TimelineCluster[] {
  if (isPrehistoricSliceId(slice)) {
    if (!prehistoricCohorts || prehistoricCohorts.length === 0) return [];
    const table = computePrehistoricHorizonTable(prehistoricCohorts, slice, {
      region: bounds ?? 'world',
      minIndividuals: 3,
    });
    return table.rows.map(r => {
      const yFreqs: Record<string, number> = {};
      for (let i = 0; i < r.ySubcladeStats.length; i++) {
        yFreqs[r.ySubcladeStats[i].cladeId] = r.ySubcladeStats[i].share;
      }
      const mtFreqs: Record<string, number> = {};
      for (let i = 0; i < r.mtMacroStats.length; i++) {
        mtFreqs[r.mtMacroStats[i].cladeId] = r.mtMacroStats[i].share;
      }
      return {
        id: r.horizonId,
        label: r.horizonLabel,
        slice,
        centroidLon: r.centroidLon,
        centroidLat: r.centroidLat,
        meanYearCe: r.dateMeanYearCe,
        n: r.totalIndividuals,
        g25Centroid: r.g25Centroid,
        yCalled: r.yCalledCount,
        yFreqs,
        mtCalled: r.mtCalledCount,
        mtFreqs,
        citationIds: r.primaryCitationIds,
        citationDois: r.primaryDois,
      };
    });
  }

  if (slice === 'modern') {
    const byGroup = new Map<string, ModernPopulation[]>();
    for (let i = 0; i < modernPopulations.length; i++) {
      const m = modernPopulations[i];
      if (bounds && !pointInBounds(m.lon, m.lat, bounds)) continue;
      const scope = inferModernWorldScope(m);
      const key = `${scope}|${m.macroGroup}`;
      let list = byGroup.get(key);
      if (!list) {
        list = [];
        byGroup.set(key, list);
      }
      list.push(m);
    }

    const clusters: TimelineCluster[] = [];
    for (const [key, list] of byGroup.entries()) {
      let totalN = 0;
      let latSum = 0;
      let lonSum = 0;
      const g25 = new Array<number>(G25_DIMENSIONS).fill(0);
      const yAcc: Record<string, number> = {};
      const mtAcc: Record<string, number> = {};
      let yCalled = 0;
      let mtCalled = 0;
      const citIds = new Set<string>();
      const dois = new Set<string>();

      for (let i = 0; i < list.length; i++) {
        const m = list[i];
        const w = Math.max(1, m.n ?? 1);
        totalN += w;
        latSum += m.lat * w;
        lonSum += m.lon * w;
        for (let k = 0; k < G25_DIMENSIONS; k++) g25[k] += m.coords[k] * w;
        if (m.citationId) {
          citIds.add(m.citationId);
          const d = G25_CITATIONS[m.citationId]?.doi;
          if (d) dois.add(d);
        }
        if (m.ySubcladeShares) {
          const yw = Math.min(w, 25);
          yCalled += yw;
          for (const [cl, sh] of Object.entries(m.ySubcladeShares)) {
            yAcc[cl] = (yAcc[cl] ?? 0) + sh * yw;
          }
        }
        const mtProf = m.mtSubcladeShares ?? getCoreModernMtDnaProfile(m.id)?.shares;
        if (mtProf) {
          const mw = Math.min(w, 25);
          mtCalled += mw;
          const rolled = rollupPrehistoricMtToMacro(mtProf);
          for (const [cl, sh] of Object.entries(rolled)) {
            mtAcc[cl] = (mtAcc[cl] ?? 0) + sh * mw;
          }
        }
      }

      if (totalN < 1) continue;
      const yFreqs: Record<string, number> = {};
      if (yCalled > 0) for (const [k, v] of Object.entries(yAcc)) yFreqs[k] = v / yCalled;
      const mtFreqs: Record<string, number> = {};
      if (mtCalled > 0) for (const [k, v] of Object.entries(mtAcc)) mtFreqs[k] = v / mtCalled;

      clusters.push({
        id: `mod_${key.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
        label: list[0].macroGroup,
        slice,
        centroidLon: Math.round((lonSum / totalN) * 1000) / 1000,
        centroidLat: Math.round((latSum / totalN) * 1000) / 1000,
        meanYearCe: EPOCH_APPROX_YEAR.modern,
        n: totalN,
        g25Centroid: g25.map(v => v / totalN) as unknown as G25Vector,
        yCalled: Math.round(yCalled),
        yFreqs,
        mtCalled: Math.round(mtCalled),
        mtFreqs,
        citationIds: [...citIds].slice(0, 4),
        citationDois: [...dois].slice(0, 4),
      });
    }
    return clusters;
  }

  // Historical ancient epochs (copper_bronze, iron_age, migration, medieval)
  const mtSites = getAadrAncientMtDnaSites().filter(s => s.epoch === slice);
  const byGroup = new Map<string, AncientCohort[]>();
  for (let i = 0; i < ancientCohorts.length; i++) {
    const c = ancientCohorts[i];
    if (!cohortMatchesEpoch(c, slice)) continue;
    if (bounds && !pointInBounds(c.lon, c.lat, bounds)) continue;
    const scope = inferAncientWorldScope(c);
    const key = `${scope}|${c.parentGroup}`;
    let list = byGroup.get(key);
    if (!list) {
      list = [];
      byGroup.set(key, list);
    }
    list.push(c);
  }

  const clusters: TimelineCluster[] = [];
  for (const [key, list] of byGroup.entries()) {
    let totalN = 0;
    let latSum = 0;
    let lonSum = 0;
    const g25 = new Array<number>(G25_DIMENSIONS).fill(0);
    const yAcc: Record<string, number> = {};
    const mtAcc: Record<string, number> = {};
    let yCalled = 0;
    let mtCalled = 0;
    const citCounts: Record<string, number> = {};

    for (let i = 0; i < list.length; i++) {
      const c = list[i];
      const w = Math.max(1, c.n);
      totalN += w;
      latSum += c.lat * w;
      lonSum += c.lon * w;
      for (let k = 0; k < G25_DIMENSIONS; k++) g25[k] += c.coords[k] * w;
      citCounts[c.citationId] = (citCounts[c.citationId] ?? 0) + w;

      if (c.ySubcladeShares) {
        yCalled += w;
        for (const [cl, sh] of Object.entries(c.ySubcladeShares)) {
          yAcc[cl] = (yAcc[cl] ?? 0) + sh * w;
        }
      } else if (c.yHaplogroups.length > 0) {
        const share = 1 / c.yHaplogroups.length;
        yCalled += Math.min(w, 4);
        for (let j = 0; j < c.yHaplogroups.length; j++) {
          yAcc[c.yHaplogroups[j]] = (yAcc[c.yHaplogroups[j]] ?? 0) + share * Math.min(w, 4);
        }
      }
      if (c.mtSubcladeShares) {
        mtCalled += w;
        const rolled = rollupPrehistoricMtToMacro(c.mtSubcladeShares);
        for (const [cl, sh] of Object.entries(rolled)) {
          mtAcc[cl] = (mtAcc[cl] ?? 0) + sh * w;
        }
      }
    }

    if (totalN < 1) continue;
    const cLon = lonSum / totalN;
    const cLat = latSum / totalN;

    // Backfill empirical AADR ancient mtDNA from nearby same-epoch mtDNA sites when cohort mtShares absent
    if (mtCalled === 0) {
      for (let i = 0; i < mtSites.length; i++) {
        const ms = mtSites[i];
        if (geodesicKm(cLon, cLat, ms.lon, ms.lat) <= 450) {
          mtCalled += ms.n;
          const rolled = rollupPrehistoricMtToMacro(ms.mtSubcladeShares);
          for (const [cl, sh] of Object.entries(rolled)) {
            mtAcc[cl] = (mtAcc[cl] ?? 0) + sh * ms.n;
          }
        }
      }
    }

    const yFreqs: Record<string, number> = {};
    if (yCalled > 0) for (const [k, v] of Object.entries(yAcc)) yFreqs[k] = v / yCalled;
    const mtFreqs: Record<string, number> = {};
    if (mtCalled > 0) for (const [k, v] of Object.entries(mtAcc)) mtFreqs[k] = v / mtCalled;

    const topCits = Object.entries(citCounts)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 4)
      .map(([id]) => id);
    const topDois = topCits.map(id => G25_CITATIONS[id]?.doi).filter((d): d is string => Boolean(d));

    clusters.push({
      id: `${slice}_${key.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
      label: list[0].parentGroup,
      slice,
      centroidLon: Math.round(cLon * 1000) / 1000,
      centroidLat: Math.round(cLat * 1000) / 1000,
      meanYearCe: EPOCH_APPROX_YEAR[slice],
      n: totalN,
      g25Centroid: g25.map(v => v / totalN) as unknown as G25Vector,
      yCalled: Math.round(yCalled),
      yFreqs,
      mtCalled: Math.round(mtCalled),
      mtFreqs,
      citationIds: topCits,
      citationDois: topDois,
    });
  }
  return clusters;
}

function buildCurvedSpline(
  srcLon: number,
  srcLat: number,
  dstLon: number,
  dstLat: number,
  siblingIndex: number,
): {
  readonly controlPoint: readonly [number, number];
  readonly splinePoints: readonly (readonly [number, number])[];
} {
  const dx = wrapLonDelta(dstLon - srcLon);
  const dy = dstLat - srcLat;
  const chordDeg = Math.hypot(dx, dy);
  const midLon = srcLon + dx * 0.5;
  const midLat = srcLat + dy * 0.5;

  let ctrlLon = midLon;
  let ctrlLat = midLat;
  if (chordDeg > 1e-4) {
    const nx = -dy / chordDeg;
    const ny = dx / chordDeg;
    const sign = siblingIndex % 2 === 0 ? 1 : -1;
    const bowDeg = Math.min(3.8, Math.max(0.6, chordDeg * 0.16));
    const cand1Lon = midLon + nx * bowDeg * sign;
    const cand1Lat = Math.max(-55, Math.min(72, midLat + ny * bowDeg * sign));
    const cand2Lon = midLon - nx * bowDeg * sign;
    const cand2Lat = Math.max(-55, Math.min(72, midLat - ny * bowDeg * sign));

    // Prefer the curve side that incurs lower topographic mountain-ridge impedance
    const pen1 =
      ridgeImpedanceKm(srcLon, srcLat, cand1Lon, cand1Lat) +
      ridgeImpedanceKm(cand1Lon, cand1Lat, dstLon, dstLat);
    const pen2 =
      ridgeImpedanceKm(srcLon, srcLat, cand2Lon, cand2Lat) +
      ridgeImpedanceKm(cand2Lon, cand2Lat, dstLon, dstLat);
    if (pen2 < pen1) {
      ctrlLon = cand2Lon;
      ctrlLat = cand2Lat;
    } else {
      ctrlLon = cand1Lon;
      ctrlLat = cand1Lat;
    }
  }

  const samples = 13;
  const pts: (readonly [number, number])[] = new Array(samples);
  for (let i = 0; i < samples; i++) {
    const t = i / (samples - 1);
    const omt = 1 - t;
    let lon = omt * omt * srcLon + 2 * omt * t * ctrlLon + t * t * (srcLon + dx);
    if (lon > 180) lon -= 360;
    else if (lon < -180) lon += 360;
    const lat = Math.max(-56, Math.min(73, omt * omt * srcLat + 2 * omt * t * ctrlLat + t * t * dstLat));
    pts[i] = [Math.round(lon * 1000) / 1000, Math.round(lat * 1000) / 1000];
  }
  return {
    controlPoint: [Math.round(ctrlLon * 1000) / 1000, Math.round(ctrlLat * 1000) / 1000],
    splinePoints: pts,
  };
}

/**
 * Deterministic `T-1 -> T` empirical migration and continuity lineage solver across consecutive
 * slices (`S1 -> S1b -> S2 -> S3 -> S4 -> S5 -> iron_age -> migration -> medieval -> modern`).
 * Computes autosomal G25 admixture shares, Y-DNA vs mtDNA turnover, male/female sex-bias ratios,
 * exact one-sided Fisher support p-values, barrier-aware Bezier splines, and primary DOIs.
 */
export function computeLineageVectors(options: ComputeLineageVectorsOptions): LineageTransitionResult {
  const t0 = nowMs();
  const regionInfo = options.region
    ? resolvePrehistoricRegionBounds(options.region)
    : { regionName: 'world' as const, mapRegion: 'world' as MapRegionId, bounds: null };
  const ancientCohorts = options.ancientCohorts ?? ANCIENT_COHORTS;
  const modernPopulations = options.modernPopulations ?? MODERN_POPULATIONS;
  const minAdmixtureShare = options.minAdmixtureShare ?? 0.15;
  const maxVectors = options.maxVectors ?? 24;
  const includeContinuity = options.includeContinuity ?? true;
  const adcPenalty = options.adcPenalty ?? 0.25;

  const sources = extractTimelineClusters(
    options.fromSlice,
    options.prehistoricCohorts,
    ancientCohorts,
    modernPopulations,
    regionInfo.bounds,
  );
  const targets = extractTimelineClusters(
    options.toSlice,
    options.prehistoricCohorts,
    ancientCohorts,
    modernPopulations,
    regionInfo.bounds,
  );

  const vectors: LineageVector[] = [];
  const allDois = new Set<string>();

  for (let ti = 0; ti < targets.length; ti++) {
    const tgt = targets[ti];

    // Collect reachable T-1 candidate sources respecting biogeographic barriers and travel radius
    const reachable: { readonly cluster: TimelineCluster; readonly distKm: number }[] = [];
    for (let si = 0; si < sources.length; si++) {
      const src = sources[si];
      if (crossesBiogeographicBarrier(src.centroidLon, src.centroidLat, tgt.centroidLon, tgt.centroidLat, regionInfo.mapRegion)) {
        continue;
      }
      const dKm = geodesicKm(src.centroidLon, src.centroidLat, tgt.centroidLon, tgt.centroidLat);
      if (dKm > 4200) continue;
      reachable.push({ cluster: src, distKm: dKm });
    }
    if (reachable.length === 0) continue;

    // Closest local T-1 predecessor (<= 650 km) serves as counterfactual baseline for turnover
    let localBaseline: TimelineCluster | null = null;
    let bestLocalDist = Infinity;
    for (let i = 0; i < reachable.length; i++) {
      if (reachable[i].distKm <= 650 && reachable[i].distKm < bestLocalDist) {
        bestLocalDist = reachable[i].distKm;
        localBaseline = reachable[i].cluster;
      }
    }

    const srcPops: SourceSample[] = reachable.map(r => ({
      id: r.cluster.id,
      label: r.cluster.label,
      group: r.cluster.id,
      coords: r.cluster.g25Centroid,
    }));
    const prepared = prepareCentroidSimplex(srcPops);
    const fit = solveCentroidSimplex(prepared, tgt.g25Centroid, adcPenalty);

    let siblingIdx = 0;
    for (let s = 0; s < fit.weights.length; s++) {
      const shareVal = fit.weights[s];
      if (shareVal < minAdmixtureShare) continue;
      const entry = reachable[s];
      if (!entry) continue;
      const src = entry.cluster;
      const dKm = entry.distKm;

      const isPulse = dKm >= 250 && (localBaseline === null || localBaseline.id !== src.id);
      if (!isPulse && !includeContinuity) continue;

      const baseline = localBaseline ?? src;
      const yTurnover =
        tgt.yCalled >= 3 && baseline.yCalled >= 3 ? l1Turnover(tgt.yFreqs, baseline.yFreqs) : 0;
      const mtTurnover =
        tgt.mtCalled >= 3 && baseline.mtCalled >= 3 ? l1Turnover(tgt.mtFreqs, baseline.mtFreqs) : 0;

      // Identify strongest incoming Y-DNA subclade shared with source and elevated in target vs local baseline
      let dominantYClade: string | null = null;
      let yFrom = 0;
      let yTo = 0;
      let bestGain = -Infinity;
      for (const [clade, srcFreq] of Object.entries(src.yFreqs)) {
        if (srcFreq < 0.08) continue;
        const tgtFreq = tgt.yFreqs[clade] ?? 0;
        const baseFreq = isPulse ? (baseline.yFreqs[clade] ?? 0) : 0;
        const gain = isPulse ? tgtFreq - baseFreq : tgtFreq;
        if (tgtFreq >= 0.08 && gain > bestGain) {
          bestGain = gain;
          dominantYClade = clade;
          yFrom = isPulse ? baseFreq : srcFreq;
          yTo = tgtFreq;
        }
      }

      const yShiftPValue =
        dominantYClade && isPulse && tgt.yCalled >= 3 && baseline.yCalled >= 3
          ? Math.round(
              fisherExactIncreasePValue(
                yFrom * baseline.yCalled,
                baseline.yCalled,
                yTo * tgt.yCalled,
                tgt.yCalled,
              ) * 10000,
            ) / 10000
          : null;

      let sexBiasRatio: number | null = null;
      let sexBiasDirection: SexBiasDirection = 'insufficient_uniparental';
      if (tgt.yCalled >= 3 && baseline.yCalled >= 3 && tgt.mtCalled >= 3 && baseline.mtCalled >= 3) {
        const ratio = (yTurnover + 0.05) / (mtTurnover + 0.05);
        sexBiasRatio = Math.round(ratio * 1000) / 1000;
        if (ratio > 1.35) sexBiasDirection = 'male_biased';
        else if (ratio < 0.75) sexBiasDirection = 'female_biased';
        else sexBiasDirection = 'balanced';
      }

      const supportingN = src.n + tgt.n;
      const sampleFactor = Math.min(1, Math.log10(1 + supportingN) / 2.2);
      const fitQuality = Math.max(0, 1 - fit.distance / 0.12);
      const yBonus = dominantYClade && yTo - yFrom >= 0.15 ? 0.18 : 0;
      const confidenceScore =
        Math.round(Math.min(1, Math.max(0.05, shareVal * 0.55 + fitQuality * 0.27 + sampleFactor * 0.18 + yBonus)) * 1000) /
        1000;

      const { controlPoint, splinePoints } = buildCurvedSpline(
        src.centroidLon,
        src.centroidLat,
        tgt.centroidLon,
        tgt.centroidLat,
        siblingIdx++,
      );

      const citIds = [...new Set([...src.citationIds, ...tgt.citationIds])].slice(0, 6);
      const citDois = [...new Set([...src.citationDois, ...tgt.citationDois])].slice(0, 6);
      for (let di = 0; di < citDois.length; di++) allDois.add(citDois[di]);

      vectors.push({
        id: `${options.fromSlice}__${src.id}__to__${options.toSlice}__${tgt.id}`,
        fromSlice: options.fromSlice,
        toSlice: options.toSlice,
        kind: isPulse ? 'pulse_migration' : 'continuity',
        sourceHorizonId: src.id,
        sourceHorizonLabel: src.label,
        targetHorizonId: tgt.id,
        targetHorizonLabel: tgt.label,
        sourceCoords: [src.centroidLon, src.centroidLat],
        targetCoords: [tgt.centroidLon, tgt.centroidLat],
        controlPoint,
        splinePoints,
        distanceKm: Math.round(dKm),
        admixtureShare: Math.round(shareVal * 10000) / 10000,
        autosomalDistance: Math.round(fit.distance * 100000) / 100000,
        yTurnover: Math.round(yTurnover * 10000) / 10000,
        mtTurnover: Math.round(mtTurnover * 10000) / 10000,
        sexBiasRatio,
        sexBiasDirection,
        dominantYClade,
        yCladeFromShare: Math.round(yFrom * 10000) / 10000,
        yCladeToShare: Math.round(yTo * 10000) / 10000,
        yShiftPValue,
        sourceSampleCount: src.n,
        targetSampleCount: tgt.n,
        supportingSampleCount: supportingN,
        confidenceScore,
        citationIds: citIds,
        citationDois: citDois,
      });
    }
  }

  vectors.sort(
    (a, b) =>
      b.confidenceScore - a.confidenceScore ||
      b.admixtureShare - a.admixtureShare ||
      a.id.localeCompare(b.id),
  );
  const trimmed = maxVectors > 0 ? vectors.slice(0, maxVectors) : vectors;

  let pulseCount = 0;
  let continuityCount = 0;
  for (let i = 0; i < trimmed.length; i++) {
    if (trimmed[i].kind === 'pulse_migration') pulseCount++;
    else continuityCount++;
  }

  return {
    fromSlice: options.fromSlice,
    toSlice: options.toSlice,
    region: regionInfo.regionName,
    sourceClusterCount: sources.length,
    targetClusterCount: targets.length,
    vectors: trimmed,
    pulseCount,
    continuityCount,
    uniqueDois: [...allDois].sort(),
    computeMs: Math.round((nowMs() - t0) * 100) / 100,
  };
}

/**
 * Compute all nine consecutive empirical lineage transitions across the full ten-stage timeline
 * (`S1 -> S1b -> S2 -> S3 -> S4 -> S5 -> iron_age -> migration -> medieval -> modern`).
 */
export function computeFullTimelineLineageVectors(options: {
  readonly prehistoricCohorts: readonly PrehistoricCohort[];
  readonly ancientCohorts?: readonly AncientCohort[];
  readonly modernPopulations?: readonly ModernPopulation[];
  readonly region?: PrehistoricAtlasRegionId | GeoBounds;
  readonly minAdmixtureShare?: number;
  readonly maxVectorsPerStep?: number;
  readonly includeContinuity?: boolean;
  readonly adcPenalty?: AdcPenalty;
}): readonly LineageTransitionResult[] {
  const results: LineageTransitionResult[] = [];
  for (let i = 0; i + 1 < ATLAS_TIMELINE_SLICE_IDS.length; i++) {
    results.push(
      computeLineageVectors({
        fromSlice: ATLAS_TIMELINE_SLICE_IDS[i],
        toSlice: ATLAS_TIMELINE_SLICE_IDS[i + 1],
        prehistoricCohorts: options.prehistoricCohorts,
        ancientCohorts: options.ancientCohorts,
        modernPopulations: options.modernPopulations,
        region: options.region,
        minAdmixtureShare: options.minAdmixtureShare,
        maxVectors: options.maxVectorsPerStep ?? 18,
        includeContinuity: options.includeContinuity ?? true,
        adcPenalty: options.adcPenalty,
      }),
    );
  }
  return results;
}
