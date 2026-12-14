#!/usr/bin/env node
/**
 * Deterministic generator for `src/worldGeo.ts` from public-domain Natural Earth 1:50m Land GeoJSON.
 * Source: Natural Earth (naturalearthdata.com, Public Domain / CC0).
 *
 * Usage:
 *   node scripts/build-world-geo-50m.mjs --input <path/to/ne_50m_land.geojson> [--out src/worldGeo.ts] [--dry-run]
 *   NE_50M_LAND_GEOJSON=<path/to/ne_50m_land.geojson> node scripts/build-world-geo-50m.mjs
 */

import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_OUT = path.join(REPO_ROOT, 'src', 'worldGeo.ts');

const ANTARCTICA_MAX_LAT = -58;
const MIN_ISLAND_SPAN_DEG = 0.14;
const DENSE_TOLERANCE_DEG = 0.085;
const GENERAL_TOLERANCE_DEG = 0.12;
const ARCTIC_TOLERANCE_DEG = 0.14;
const ARCTIC_LAT_THRESHOLD = 68;
const SMALL_ISLAND_MIN_SPAN_THRESHOLD = 0.35;
const SMALL_ISLAND_TOL_RATIO = 0.28;
const MIN_SIGNED_AREA2 = 1e-4;

function parseArgs(argv) {
  let input = process.env.NE_50M_LAND_GEOJSON ?? '';
  let out = DEFAULT_OUT;
  let dryRun = false;
  let restTol = GENERAL_TOLERANCE_DEG;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--input' && i + 1 < argv.length) {
      input = argv[++i];
    } else if (arg === '--out' && i + 1 < argv.length) {
      out = path.resolve(argv[++i]);
    } else if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--rest-tol' && i + 1 < argv.length) {
      const parsed = Number(argv[++i]);
      if (Number.isFinite(parsed) && parsed > 0) restTol = parsed;
    } else if (arg === '--help' || arg === '-h') {
      console.log(
        'Usage: node scripts/build-world-geo-50m.mjs --input <ne_50m_land.geojson> [--out src/worldGeo.ts] [--dry-run]',
      );
      process.exit(0);
    }
  }

  if (!input) {
    console.error('Error: provide --input <path/to/ne_50m_land.geojson> or set NE_50M_LAND_GEOJSON.');
    process.exit(1);
  }

  return { input: path.resolve(input), out, dryRun, restTol };
}

function isDenseCoastlineBand(lon, lat) {
  // Europe / Mediterranean / MENA / South Asia / East Asia / Southeast Asia
  return (
    (lon >= -26 && lon <= 48 && lat >= 27 && lat <= 70) ||
    (lon >= -18 && lon <= 72 && lat >= 11 && lat <= 45) ||
    (lon >= 58 && lon <= 168 && lat >= -22 && lat <= 56)
  );
}

function pointToleranceDeg(lon, lat, minSpan, restTol) {
  if (Math.abs(lat) > ARCTIC_LAT_THRESHOLD) {
    return ARCTIC_TOLERANCE_DEG;
  }
  const base = isDenseCoastlineBand(lon, lat) ? DENSE_TOLERANCE_DEG : restTol;
  if (minSpan < SMALL_ISLAND_MIN_SPAN_THRESHOLD) {
    return Math.min(base, Math.max(0.02, minSpan * SMALL_ISLAND_TOL_RATIO));
  }
  return base;
}

function pointToSegmentDistSq(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-18) {
    const ex = px - ax;
    const ey = py - ay;
    return ex * ex + ey * ey;
  }
  let t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const cx = ax + t * dx;
  const cy = ay + t * dy;
  const ex = px - cx;
  const ey = py - cy;
  return ex * ex + ey * ey;
}

/** Iterative Douglas-Peucker over an open polyline slice [0..pts.length-1]. */
function dpSimplifyPolyline(pts, minSpan, restTol) {
  const n = pts.length;
  const keep = new Uint8Array(n);
  keep[0] = 1;
  keep[n - 1] = 1;

  const stack = [[0, n - 1]];
  while (stack.length > 0) {
    const [start, end] = stack.pop();
    if (end <= start + 1) continue;
    const [ax, ay] = pts[start];
    const [bx, by] = pts[end];
    let bestIdx = -1;
    let bestRatio = 1;

    for (let i = start + 1; i < end; i++) {
      const [px, py] = pts[i];
      const tol = pointToleranceDeg(px, py, minSpan, restTol);
      const dSq = pointToSegmentDistSq(px, py, ax, ay, bx, by);
      const ratio = dSq / (tol * tol);
      if (ratio > bestRatio) {
        bestRatio = ratio;
        bestIdx = i;
      }
    }

    if (bestIdx !== -1) {
      keep[bestIdx] = 1;
      stack.push([start, bestIdx], [bestIdx, end]);
    }
  }

  const out = [];
  for (let i = 0; i < n; i++) {
    if (keep[i]) out.push(pts[i]);
  }
  return out;
}

function farthestPointFromSegment(pts) {
  if (pts.length <= 2) return null;
  const [ax, ay] = pts[0];
  const [bx, by] = pts[pts.length - 1];
  let bestIdx = -1;
  let bestDistSq = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const dSq = pointToSegmentDistSq(pts[i][0], pts[i][1], ax, ay, bx, by);
    if (dSq > bestDistSq) {
      bestDistSq = dSq;
      bestIdx = i;
    }
  }
  return bestIdx !== -1 ? pts[bestIdx] : null;
}

function roundCoord(v) {
  const r = Math.round(v * 100) / 100;
  return r === 0 ? 0 : r;
}

/** Simplify a closed GeoJSON outer ring via diameter-split Douglas-Peucker and 2-decimal rounding. */
function simplifyClosedRing(ring, minSpan, restTol) {
  if (!Array.isArray(ring) || ring.length < 4) return null;
  const last = ring.length - 1;
  const isClosed = ring[0][0] === ring[last][0] && ring[0][1] === ring[last][1];
  const open = isClosed ? ring.slice(0, last) : ring.slice();
  const m = open.length;
  if (m < 3) return null;

  // Approximate polygon diameter endpoints so closed-ring splitting never anchors inside a narrow bay
  let idxA = 0;
  let maxDistSq = -1;
  const [x0, y0] = open[0];
  for (let i = 1; i < m; i++) {
    const dx = open[i][0] - x0;
    const dy = open[i][1] - y0;
    const dSq = dx * dx + dy * dy;
    if (dSq > maxDistSq) {
      maxDistSq = dSq;
      idxA = i;
    }
  }

  let idxB = (idxA + Math.floor(m / 2)) % m;
  maxDistSq = -1;
  const [xa, ya] = open[idxA];
  for (let i = 0; i < m; i++) {
    if (i === idxA) continue;
    const dx = open[i][0] - xa;
    const dy = open[i][1] - ya;
    const dSq = dx * dx + dy * dy;
    if (dSq > maxDistSq) {
      maxDistSq = dSq;
      idxB = i;
    }
  }

  const firstIdx = Math.min(idxA, idxB);
  const secondIdx = Math.max(idxA, idxB);

  const half1 = open.slice(firstIdx, secondIdx + 1);
  const half2 = open.slice(secondIdx).concat(open.slice(0, firstIdx + 1));

  let simp1 = dpSimplifyPolyline(half1, minSpan, restTol);
  let simp2 = dpSimplifyPolyline(half2, minSpan, restTol);

  // Preserve narrow islands by retaining the widest flank vertex on each side if both halves collapsed
  if (simp1.length === 2 && simp2.length === 2) {
    const mid1 = farthestPointFromSegment(half1);
    const mid2 = farthestPointFromSegment(half2);
    if (mid1) simp1 = [half1[0], mid1, half1[half1.length - 1]];
    if (mid2) simp2 = [half2[0], mid2, half2[half2.length - 1]];
  }

  const combined = simp1.concat(simp2.slice(1));

  const flat = [];
  let prevX = Number.NaN;
  let prevY = Number.NaN;
  for (let i = 0; i < combined.length; i++) {
    const rx = roundCoord(combined[i][0]);
    const ry = roundCoord(combined[i][1]);
    if (rx === prevX && ry === prevY) continue;
    flat.push(rx, ry);
    prevX = rx;
    prevY = ry;
  }

  if (flat.length >= 4 && (flat[0] !== flat[flat.length - 2] || flat[1] !== flat[flat.length - 1])) {
    flat.push(flat[0], flat[1]);
  }
  if (flat.length < 8) return null;

  let area2 = 0;
  for (let i = 0; i < flat.length - 2; i += 2) {
    area2 += flat[i] * flat[i + 3] - flat[i + 2] * flat[i + 1];
  }
  if (Math.abs(area2) < MIN_SIGNED_AREA2) return null;

  return flat;
}

function ringBounds(ring) {
  let minLon = Infinity;
  let maxLon = -Infinity;
  let minLat = Infinity;
  let maxLat = -Infinity;
  for (let i = 0; i < ring.length; i++) {
    const lon = ring[i][0];
    const lat = ring[i][1];
    if (lon < minLon) minLon = lon;
    if (lon > maxLon) maxLon = lon;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  }
  return { minLon, maxLon, minLat, maxLat };
}

function buildPolygons(geojson, restTol) {
  const entries = [];
  let skippedAntarctica = 0;
  let skippedTiny = 0;
  let skippedDegenerate = 0;
  let rawOuterCount = 0;

  for (const feature of geojson.features) {
    const geom = feature?.geometry;
    if (!geom) continue;
    const polys =
      geom.type === 'Polygon'
        ? [geom.coordinates]
        : geom.type === 'MultiPolygon'
          ? geom.coordinates
          : [];

    for (const poly of polys) {
      const outer = poly[0];
      if (!outer || outer.length < 4) continue;
      rawOuterCount++;
      const b = ringBounds(outer);
      if (b.maxLat < ANTARCTICA_MAX_LAT) {
        skippedAntarctica++;
        continue;
      }
      const span = Math.max(b.maxLon - b.minLon, b.maxLat - b.minLat);
      if (span < MIN_ISLAND_SPAN_DEG) {
        skippedTiny++;
        continue;
      }
      const minSpan = Math.min(b.maxLon - b.minLon, b.maxLat - b.minLat);
      const flat = simplifyClosedRing(outer, minSpan, restTol);
      if (!flat) {
        skippedDegenerate++;
        continue;
      }
      const bboxArea = (b.maxLon - b.minLon) * (b.maxLat - b.minLat);
      entries.push({ flat, bboxArea, minLon: b.minLon, minLat: b.minLat });
    }
  }

  // Largest landmasses first for fastest ray-casting early exit in isPointOnLand
  entries.sort((a, b) => b.bboxArea - a.bboxArea || a.minLon - b.minLon || a.minLat - b.minLat);

  return {
    polygons: entries.map(e => e.flat),
    stats: {
      rawOuterCount,
      keptCount: entries.length,
      skippedAntarctica,
      skippedTiny,
      skippedDegenerate,
      totalVertices: entries.reduce((sum, e) => sum + e.flat.length / 2, 0),
    },
  };
}

function generateWorldGeoTs(polygons) {
  const polyLines = polygons.map(flat => `  [${flat.join(',')}],`).join('\n');

  return `import type { GeoBounds, MapRegionId } from './types.js';

/**
 * Public-domain Natural Earth 1:50m simplified vector land polygons.
 * Source: Natural Earth (naturalearthdata.com, Public Domain / CC0).
 * Generated deterministically via \`scripts/build-world-geo-50m.mjs\`.
 * Each polygon is stored as flat [lon0, lat0, lon1, lat1, ...] pairs rounded to 0.01 deg.
 */

export const WORLD_GEO_RESOLUTION = 'Natural Earth 50m (simplified)' as const;

export const MAP_REGION_BOUNDS: Readonly<Record<MapRegionId, GeoBounds>> = {
  europe: { minLon: -25.5, maxLon: 48, minLat: 34, maxLat: 69.5 },
  mediterranean: { minLon: -10, maxLon: 45, minLat: 27, maxLat: 48 },
  mena: { minLon: -18, maxLon: 72, minLat: 11, maxLat: 45 },
  south_asia: { minLon: 58, maxLon: 98, minLat: 5, maxLat: 39 },
  east_asia: { minLon: 72, maxLon: 149, minLat: 17, maxLat: 56 },
  // Widened to 172E to include Vanuatu (168.32E); antimeridian Polynesia (Samoa/Tonga) sits in world bounds.
  southeast_asia: { minLon: 91, maxLon: 172, minLat: -22, maxLat: 29 },
  sub_saharan_africa: { minLon: -19, maxLon: 53, minLat: -36, maxLat: 19 },
  americas: { minLon: -168, maxLon: -33, minLat: -56, maxLat: 71 },
  world: { minLon: -180, maxLon: 180, minLat: -56, maxLat: 73 },
};

/** Precompute polygon bounding boxes for fast ray-casting land mask evaluation. */
export interface IndexedPolygon {
  readonly coords: readonly number[];
  readonly minLon: number;
  readonly maxLon: number;
  readonly minLat: number;
  readonly maxLat: number;
}

interface LatBandIndex {
  readonly bins: number;
  readonly invBin: number;
  readonly offsets: Int32Array;
  /** Packed [xi, yi, yj, (xj - xi) / (yj - yi)] quadruples per latitude bin. */
  readonly edgeData: Float64Array;
}

const LAT_BANDS_SYM = Symbol('latBands');
const POLY_GRID_SYM = Symbol('polyGrid');

interface InternalIndexedPolygon extends IndexedPolygon {
  readonly [LAT_BANDS_SYM]?: LatBandIndex;
}

interface PolyLatGrid {
  readonly minLat: number;
  readonly maxLat: number;
  readonly invBin: number;
  readonly bins: number;
  readonly offsets: Int32Array;
  readonly indices: Int32Array;
}

interface InternalPolygonList extends Array<IndexedPolygon> {
  [POLY_GRID_SYM]?: PolyLatGrid;
}

const LAT_BAND_COUNT = 64;
const LAT_BAND_MIN_COORDS = 64;
const POLY_LAT_BINS = 32;
const POLY_LAT_MIN_COUNT = 32;

function buildLatBandIndex(coords: readonly number[], minLat: number, maxLat: number): LatBandIndex | undefined {
  const latSpan = maxLat - minLat;
  if (coords.length < LAT_BAND_MIN_COORDS || latSpan <= 1e-9) return undefined;
  const invBin = LAT_BAND_COUNT / latSpan;
  const counts = new Int32Array(LAT_BAND_COUNT);

  for (let i = 0, j = coords.length - 2; i < coords.length; j = i, i += 2) {
    const yi = coords[i + 1];
    const yj = coords[j + 1];
    if (yi === yj) continue;
    const lo = yi < yj ? yi : yj;
    const hi = yi < yj ? yj : yi;
    const b0 = Math.max(0, Math.min(LAT_BAND_COUNT - 1, Math.floor((lo - minLat) * invBin)));
    const b1 = Math.max(0, Math.min(LAT_BAND_COUNT - 1, Math.floor((hi - minLat) * invBin)));
    for (let b = b0; b <= b1; b++) counts[b] += 4;
  }

  const offsets = new Int32Array(LAT_BAND_COUNT + 1);
  for (let b = 0; b < LAT_BAND_COUNT; b++) {
    offsets[b + 1] = offsets[b] + counts[b];
  }
  const edgeData = new Float64Array(offsets[LAT_BAND_COUNT]);
  const cursors = offsets.slice(0, LAT_BAND_COUNT);

  for (let i = 0, j = coords.length - 2; i < coords.length; j = i, i += 2) {
    const xi = coords[i];
    const yi = coords[i + 1];
    const xj = coords[j];
    const yj = coords[j + 1];
    if (yi === yj) continue;
    const slope = (xj - xi) / (yj - yi);
    const lo = yi < yj ? yi : yj;
    const hi = yi < yj ? yj : yi;
    const b0 = Math.max(0, Math.min(LAT_BAND_COUNT - 1, Math.floor((lo - minLat) * invBin)));
    const b1 = Math.max(0, Math.min(LAT_BAND_COUNT - 1, Math.floor((hi - minLat) * invBin)));
    for (let b = b0; b <= b1; b++) {
      const pos = cursors[b];
      edgeData[pos] = xi;
      edgeData[pos + 1] = yi;
      edgeData[pos + 2] = yj;
      edgeData[pos + 3] = slope;
      cursors[b] = pos + 4;
    }
  }

  return { bins: LAT_BAND_COUNT, invBin, offsets, edgeData };
}

/** High-resolution Natural Earth 1:50m global land polygons excluding Antarctica (lat < -58). */
export const WORLD_LAND_POLYGONS: readonly (readonly number[])[] = [
${polyLines}
];

function buildPolyLatGrid(list: readonly IndexedPolygon[]): PolyLatGrid | undefined {
  if (list.length < POLY_LAT_MIN_COUNT) return undefined;
  let minLat = Infinity;
  let maxLat = -Infinity;
  for (let i = 0; i < list.length; i++) {
    if (list[i].minLat < minLat) minLat = list[i].minLat;
    if (list[i].maxLat > maxLat) maxLat = list[i].maxLat;
  }
  const span = maxLat - minLat;
  if (span <= 1e-9) return undefined;
  const invBin = POLY_LAT_BINS / span;
  const counts = new Int32Array(POLY_LAT_BINS);
  for (let i = 0; i < list.length; i++) {
    const b0 = Math.max(0, Math.min(POLY_LAT_BINS - 1, Math.floor((list[i].minLat - minLat) * invBin)));
    const b1 = Math.max(0, Math.min(POLY_LAT_BINS - 1, Math.floor((list[i].maxLat - minLat) * invBin)));
    for (let b = b0; b <= b1; b++) counts[b]++;
  }
  const offsets = new Int32Array(POLY_LAT_BINS + 1);
  for (let b = 0; b < POLY_LAT_BINS; b++) offsets[b + 1] = offsets[b] + counts[b];
  const indices = new Int32Array(offsets[POLY_LAT_BINS]);
  const cursors = offsets.slice(0, POLY_LAT_BINS);
  for (let i = 0; i < list.length; i++) {
    const b0 = Math.max(0, Math.min(POLY_LAT_BINS - 1, Math.floor((list[i].minLat - minLat) * invBin)));
    const b1 = Math.max(0, Math.min(POLY_LAT_BINS - 1, Math.floor((list[i].maxLat - minLat) * invBin)));
    for (let b = b0; b <= b1; b++) indices[cursors[b]++] = i;
  }
  return { minLat, maxLat, invBin, bins: POLY_LAT_BINS, offsets, indices };
}

export function indexPolygons(polys: readonly (readonly number[])[]): readonly IndexedPolygon[] {
  const list: InternalPolygonList = polys.map(coords => {
    let minLon = Infinity;
    let maxLon = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;
    for (let i = 0; i < coords.length; i += 2) {
      const lon = coords[i];
      const lat = coords[i + 1];
      if (lon < minLon) minLon = lon;
      if (lon > maxLon) maxLon = lon;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }
    const bands = buildLatBandIndex(coords, minLat, maxLat);
    const entry: InternalIndexedPolygon = bands
      ? { coords, minLon, maxLon, minLat, maxLat, [LAT_BANDS_SYM]: bands }
      : { coords, minLon, maxLon, minLat, maxLat };
    return entry;
  });
  const grid = buildPolyLatGrid(list);
  if (grid) list[POLY_GRID_SYM] = grid;
  return list;
}

let cachedWorldIndexed: readonly IndexedPolygon[] | null = null;
const REGION_POLYGON_CACHE = new Map<MapRegionId, readonly (readonly number[])[]>();

function getWorldIndexed(): readonly IndexedPolygon[] {
  if (!cachedWorldIndexed) {
    cachedWorldIndexed = indexPolygons(WORLD_LAND_POLYGONS);
  }
  return cachedWorldIndexed;
}

function filterPolygonsByBounds(bounds: GeoBounds): readonly (readonly number[])[] {
  const indexed = getWorldIndexed();
  const out: (readonly number[])[] = [];
  for (let i = 0; i < indexed.length; i++) {
    const p = indexed[i];
    if (
      p.maxLon >= bounds.minLon &&
      p.minLon <= bounds.maxLon &&
      p.maxLat >= bounds.minLat &&
      p.minLat <= bounds.maxLat
    ) {
      out.push(p.coords);
    }
  }
  return out;
}

/** High-detail Europe and Mediterranean land polygon subset (Natural Earth 1:50m, simplified). */
export const EUROPE_MED_LAND_POLYGONS: readonly (readonly number[])[] = filterPolygonsByBounds({
  minLon: -25.5,
  maxLon: 48,
  minLat: 27,
  maxLat: 69.5,
});

export function polygonsForRegion(region: MapRegionId): readonly (readonly number[])[] {
  const safeRegion: MapRegionId = Object.hasOwn(MAP_REGION_BOUNDS, region) ? region : 'europe';
  if (safeRegion === 'world') return WORLD_LAND_POLYGONS;
  const cached = REGION_POLYGON_CACHE.get(safeRegion);
  if (cached) return cached;
  const subset = filterPolygonsByBounds(MAP_REGION_BOUNDS[safeRegion]);
  REGION_POLYGON_CACHE.set(safeRegion, subset);
  return subset;
}

function pointInIndexedPolygon(lon: number, lat: number, poly: InternalIndexedPolygon): boolean {
  if (lon < poly.minLon || lon > poly.maxLon || lat < poly.minLat || lat > poly.maxLat) return false;
  const bands = poly[LAT_BANDS_SYM];
  let inside = false;
  if (bands) {
    const bin = Math.max(0, Math.min(bands.bins - 1, Math.floor((lat - poly.minLat) * bands.invBin)));
    const start = bands.offsets[bin];
    const end = bands.offsets[bin + 1];
    const data = bands.edgeData;
    for (let k = start; k < end; k += 4) {
      const yi = data[k + 1];
      const yj = data[k + 2];
      if ((yi > lat) !== (yj > lat) && lon < (lat - yi) * data[k + 3] + data[k]) {
        inside = !inside;
      }
    }
  } else {
    const c = poly.coords;
    for (let i = 0, j = c.length - 2; i < c.length; j = i, i += 2) {
      const xi = c[i];
      const yi = c[i + 1];
      const xj = c[j];
      const yj = c[j + 1];
      if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) {
        inside = !inside;
      }
    }
  }
  return inside;
}

/** Standard even-odd ray-casting point-in-polygon test in (lon, lat) space. */
export function isPointOnLand(lon: number, lat: number, indexed: readonly IndexedPolygon[]): boolean {
  const grid = (indexed as InternalPolygonList)[POLY_GRID_SYM];
  if (grid) {
    if (lat < grid.minLat || lat > grid.maxLat) return false;
    const bin = Math.max(0, Math.min(grid.bins - 1, Math.floor((lat - grid.minLat) * grid.invBin)));
    const start = grid.offsets[bin];
    const end = grid.offsets[bin + 1];
    const indices = grid.indices;
    for (let k = start; k < end; k++) {
      if (pointInIndexedPolygon(lon, lat, indexed[indices[k]] as InternalIndexedPolygon)) return true;
    }
    return false;
  }
  for (let p = 0; p < indexed.length; p++) {
    if (pointInIndexedPolygon(lon, lat, indexed[p] as InternalIndexedPolygon)) return true;
  }
  return false;
}
`;
}

function main() {
  const { input, out, dryRun, restTol } = parseArgs(process.argv.slice(2));
  const raw = readFileSync(input, 'utf8');
  const geojson = JSON.parse(raw);
  const { polygons, stats } = buildPolygons(geojson, restTol);
  const tsContent = generateWorldGeoTs(polygons);
  const rawBytes = Buffer.byteLength(tsContent, 'utf8');
  const gzipBytes = gzipSync(tsContent, { level: 9 }).length;

  console.log(
    JSON.stringify(
      {
        ...stats,
        rawBytes,
        rawKB: Number((rawBytes / 1024).toFixed(2)),
        gzipBytes,
        gzipKB: Number((gzipBytes / 1024).toFixed(2)),
        dryRun,
        out: path.relative(REPO_ROOT, out),
      },
      null,
      2,
    ),
  );

  if (!dryRun) {
    writeFileSync(out, tsContent, 'utf8');
  }
}

main();
