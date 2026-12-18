import type { GeoBounds, MapRegionId } from './types.js';
import { MAP_REGION_BOUNDS } from './worldGeo.js';
import { decodeUtf8Bytes, inflateRawBase64 } from './inflateRaw.js';
import { decodeDeltaZigZagVarintPolygons } from './vectorCodec.js';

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

type RawTopoMeta = readonly [
  id: string,
  name: string,
  tier: TopographyTier,
  peakElevationM: number,
  peakName: string,
  labelLon: number,
  labelLat: number,
];

type RawRiverMeta = readonly [
  id: string,
  name: string,
  lengthKm: number,
  rank: 1 | 2,
  labelLon: number,
  labelLat: number,
];

type RawBiomeMeta = readonly [
  id: string,
  name: string,
  kind: BiomeKind,
  labelLon: number,
  labelLat: number,
];

interface NaturalOverlayMetaBundle {
  readonly t: readonly RawTopoMeta[];
  readonly r: readonly RawRiverMeta[];
  readonly b: readonly RawBiomeMeta[];
}

const NATURAL_OVERLAYS_MAX_INFLATED_BYTES = 65_536;

/**
 * Lossless Delta-ZigZag Varint geometry + metadata RFC 1951 raw-DEFLATE Base64 payload
 * for 28 topography massifs, 36 major rivers, and 16 biome dispersal barriers.
 */
const NATURAL_OVERLAYS_Z64 = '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';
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

const DECODED_OVERLAYS = ((): {
  readonly topography: readonly DecodedTopo[];
  readonly rivers: readonly DecodedRiver[];
  readonly biomes: readonly DecodedBiome[];
} => {
  const raw = inflateRawBase64(NATURAL_OVERLAYS_Z64, NATURAL_OVERLAYS_MAX_INFLATED_BYTES);
  const metaLen = (raw[0] | (raw[1] << 8) | (raw[2] << 16) | (raw[3] << 24)) >>> 0;
  const meta = JSON.parse(decodeUtf8Bytes(raw.subarray(4, 4 + metaLen))) as NaturalOverlayMetaBundle;
  const geoms = decodeDeltaZigZagVarintPolygons(raw.subarray(4 + metaLen), 100);
  let gIdx = 0;
  const topography: DecodedTopo[] = meta.t.map(t => {
    const ring = decodeCoords(geoms[gIdx++]);
    const ridge = decodeCoords(geoms[gIdx++]);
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
  const rivers: DecodedRiver[] = meta.r.map(r => {
    const coords = decodeCoords(geoms[gIdx++]);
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
  const biomes: DecodedBiome[] = meta.b.map(b => {
    const ring = decodeCoords(geoms[gIdx++]);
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
  return { topography, rivers, biomes };
})();

const DECODED_TOPOGRAPHY: readonly DecodedTopo[] = DECODED_OVERLAYS.topography;
const DECODED_RIVERS: readonly DecodedRiver[] = DECODED_OVERLAYS.rivers;
const DECODED_BIOMES: readonly DecodedBiome[] = DECODED_OVERLAYS.biomes;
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
