/**
 * Strict immutable domain types for the standalone pure-TypeScript G25 ancestry engine.
 * Zero React or Next.js dependencies so this package can be extracted verbatim.
 */

export const G25_DIMENSIONS = 25 as const;

export type G25Vector = readonly [
  number, number, number, number, number,
  number, number, number, number, number,
  number, number, number, number, number,
  number, number, number, number, number,
  number, number, number, number, number,
];

export type GranularityMode = 'parent' | 'subgroup';

export type ModelPresetId =
  | 'european_iron_age'
  | 'germanic_celtic_contact'
  | 'prehistoric_trb_cw_bb'
  | 'balkan_mediterranean_ia'
  | 'copper_bronze_europe'
  | 'migration_period_europe'
  | 'medieval_europe';

export type AdcPenalty = 0 | 0.25 | 0.5 | 1 | 2;

export type MapRegionId = 'europe' | 'mediterranean' | 'world';

export type MapEpoch = 'modern' | 'medieval' | 'migration' | 'iron_age' | 'copper_bronze';

export interface MapEpochMeta {
  readonly id: MapEpoch;
  readonly label: string;
  readonly approxDate: string;
  readonly defaultPresetId: ModelPresetId | null;
}

export type HaplogroupGranularity = 'macro' | 'subclade';

export type MapExploreMode = 'ancestry_pies' | 'mix_heatmap' | 'haplogroups';

export type ColorRampId = 'standard' | 'bold' | 'viridis';

export interface CitationRecord {
  readonly id: string;
  readonly authors: string;
  readonly year: number;
  readonly title: string;
  readonly journal: string;
  readonly doi: string;
  readonly url: string;
}

export interface AncientCohort {
  readonly id: string;
  readonly rawKey: string;
  readonly display: string;
  readonly parentGroup: string;
  readonly subgroup: string;
  readonly region: string;
  readonly period: string;
  readonly dateRange: string;
  readonly n: number;
  readonly lat: number;
  readonly lon: number;
  readonly citationId: string;
  readonly yHaplogroups: readonly string[];
  readonly ySubcladeShares?: Readonly<Record<string, number>>;
  readonly models: readonly string[];
  readonly coords: G25Vector;
}

export interface ModernPopulation {
  readonly id: string;
  readonly rawKey: string;
  readonly display: string;
  readonly country: string;
  readonly macroGroup: string;
  readonly lat: number;
  readonly lon: number;
  readonly n?: number;
  readonly ySubcladeShares?: Readonly<Record<string, number>>;
  readonly coords: G25Vector;
}

export interface ModelPreset {
  readonly id: ModelPresetId;
  readonly defaultGhostGroup: string;
  readonly parentOrder: readonly string[];
  readonly subgroupOrder: readonly string[];
}

export interface ParsedSample {
  readonly label: string;
  readonly group: string;
  readonly coords: G25Vector;
  readonly norm: number;
  readonly looksUnscaled: boolean;
}

export interface ParseError {
  readonly line: number;
  readonly code: 'invalid_number' | 'wrong_dimension' | 'non_finite' | 'empty';
  readonly token?: string;
  readonly count?: number;
}

export interface ParseResult {
  readonly samples: readonly ParsedSample[];
  readonly errors: readonly ParseError[];
  readonly unscaledWarning: boolean;
}

export interface SourceSample {
  readonly id: string;
  readonly label: string;
  readonly group: string;
  readonly coords: G25Vector;
  readonly cohort?: AncientCohort;
}

export interface GroupShare {
  readonly group: string;
  readonly share: number;
  readonly sampleCount: number;
}

export interface GroupCatalogEntry {
  readonly group: string;
  readonly parentGroup: string;
  readonly cohortCount: number;
  readonly sampleCount: number;
}

export interface CustomPresetSourcesResult {
  readonly sources: readonly SourceSample[];
  readonly groupOrder: readonly string[];
  readonly activeGroups: readonly string[];
  readonly removedGroups: readonly string[];
  readonly addedGroups: readonly string[];
}

export interface GroupShareDelta {
  readonly group: string;
  readonly baselineShare: number;
  readonly customShare: number;
  readonly deltaShare: number;
  readonly status: 'unchanged' | 'changed' | 'added' | 'removed';
}

export interface AdmixtureDiffResult {
  readonly distanceDelta: number;
  readonly deltas: readonly GroupShareDelta[];
}

export interface AdmixtureFitResult {
  readonly targetLabel: string;
  readonly distance: number;
  readonly adcPenalty: AdcPenalty;
  readonly shares: readonly GroupShare[];
  readonly sampleWeights: readonly { readonly sample: SourceSample; readonly weight: number }[];
  readonly fittedCoords: G25Vector;
}

export interface GhostProfileResult {
  readonly ok: true;
  readonly subtractedGroup: string;
  readonly subtractedShare: number;
  readonly ghostLabel: string;
  readonly ghostCoords: G25Vector;
  readonly ghostFit: AdmixtureFitResult;
}

export interface GhostProfileError {
  readonly ok: false;
  readonly reason: 'group_missing' | 'no_remaining_sources' | 'share_too_small' | 'share_too_large';
  readonly share: number;
}

export type GhostOutcome = GhostProfileResult | GhostProfileError;

export interface ReferenceEntry {
  readonly id: string;
  readonly rawKey: string;
  readonly display: string;
  readonly country: string;
  readonly period: string;
  readonly dateRange: string;
  readonly kind: 'modern' | 'ancient';
  readonly groupLabel: string;
  readonly citationId?: string;
  readonly yHaplogroups?: readonly string[];
  readonly n?: number;
  readonly coords: G25Vector;
}

export interface DistanceMatch {
  readonly entry: ReferenceEntry;
  readonly distance: number;
}

export interface PcaModel {
  readonly mean: readonly number[];
  readonly components: readonly (readonly number[])[]; // 4 x 25 orthonormal eigenvectors
  readonly variancePct: readonly [number, number, number, number];
}

export interface PcaPoint {
  readonly id: string;
  readonly label: string;
  readonly subtitle: string;
  readonly group: string;
  readonly kind: 'modern' | 'ancient' | 'centroid' | 'user';
  readonly citationId?: string;
  readonly yHaplogroups?: readonly string[];
  readonly projected: readonly [number, number, number, number];
}

export interface GeoBounds {
  readonly minLon: number;
  readonly maxLon: number;
  readonly minLat: number;
  readonly maxLat: number;
}

export interface KrigingAnchor {
  readonly id: string;
  readonly display: string;
  readonly country: string;
  readonly lat: number;
  readonly lon: number;
  readonly distance: number;
  readonly rawKey: string;
  readonly coords: G25Vector;
  readonly n?: number;
  readonly group?: string;
  readonly parentGroup?: string;
  readonly subgroup?: string;
  readonly dateRange?: string;
  readonly citationId?: string;
  readonly yHaplogroups?: readonly string[];
}

export interface ContourSegment {
  readonly level: number;
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

export interface KrigingGridResult {
  readonly region: MapRegionId;
  readonly epoch?: MapEpoch;
  readonly bounds: GeoBounds;
  readonly cols: number;
  readonly rows: number;
  readonly values: Float32Array;
  readonly landMask: Uint8Array;
  readonly minDist: number;
  readonly maxDist: number;
  readonly anchors: readonly KrigingAnchor[];
  readonly contours: readonly ContourSegment[];
  readonly contourStep: number;
  readonly elapsedMs: number;
}

export interface HaplogroupKeyEntry {
  readonly id: string;
  readonly label: string;
  readonly macroGroup: string;
  readonly isMacro: boolean;
  readonly synonyms: readonly string[];
  readonly associatedLabel: string;
  readonly geographicPeak: string;
  readonly horizon: string;
  readonly color: string;
  readonly ink: string;
  readonly explanation: string;
  readonly citationIds: readonly string[];
}

export interface GroupMixEntry {
  readonly group: string;
  readonly weight: number;
}

export interface CompositeVectorResult {
  readonly coords: G25Vector;
  readonly normalizedWeights: readonly GroupMixEntry[];
  readonly label: string;
}

export interface MapPieSlice {
  readonly key: string;
  readonly share: number;
}

export interface MapAncestryPiePoint {
  readonly id: string;
  readonly display: string;
  readonly country: string;
  readonly lat: number;
  readonly lon: number;
  readonly rawKey: string;
  readonly coords: G25Vector;
  readonly n?: number;
  readonly groupLabel: string;
  readonly dateRange?: string;
  readonly citationId?: string;
  readonly yHaplogroups?: readonly string[];
  readonly distance: number;
  readonly slices: readonly MapPieSlice[];
}

export interface HaplogroupMapPoint {
  readonly id: string;
  readonly display: string;
  readonly country: string;
  readonly lat: number;
  readonly lon: number;
  readonly n?: number;
  readonly groupLabel: string;
  readonly dateRange?: string;
  readonly citationId?: string;
  readonly slices: readonly MapPieSlice[];
  readonly dominantClade: string;
  readonly dominantShare: number;
}

export interface HaplogroupKrigingResult {
  readonly cladeId: string;
  readonly cladeIds: readonly string[];
  readonly epoch: MapEpoch;
  readonly granularity: HaplogroupGranularity;
  readonly region: MapRegionId;
  readonly bounds: GeoBounds;
  readonly cols: number;
  readonly rows: number;
  readonly values: Float32Array;
  readonly landMask: Uint8Array;
  readonly minFreq: number;
  readonly maxFreq: number;
  readonly points: readonly HaplogroupMapPoint[];
  readonly contours: readonly ContourSegment[];
  readonly contourStep: number;
  readonly elapsedMs: number;
}
