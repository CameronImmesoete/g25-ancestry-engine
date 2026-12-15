import type {
  AncientCohort,
  GeoBounds,
  GranularityMode,
  MapEpoch,
  MapRegionId,
  ModernPopulation,
  PeopleGroupBoundarySegment,
  PeopleGroupSiteRef,
  PeopleGroupTerritoryEntry,
  PeopleGroupTerritoryGrid,
  WorldScopeId,
} from './types.js';
import { ANCIENT_COHORTS, MODERN_POPULATIONS } from './datasets.js';
import { cohortMatchesEpoch } from './solver.js';
import { indexPolygons, isPointOnLand, MAP_REGION_BOUNDS, polygonsForRegion } from './worldGeo.js';
import { filterAncientByScope, filterModernByScope } from './worldScopes.js';

function nowMs(): number {
  const perf = (globalThis as { readonly performance?: { readonly now?: () => number } }).performance;
  return typeof perf?.now === 'function' ? perf.now() : Date.now();
}

export const TERRITORY_METHODOLOGY_NOTE =
  'Approximate archaeological and genetic sampling horizons derived via distance-bounded Gaussian kernel density from cited sites of this epoch. Boundaries illustrate core sampling distributions and contact zones rather than rigid historical or modern political borders.';

interface TerritorySwatch {
  readonly color: string;
  readonly ink: string;
}

const NAMED_GROUP_SWATCHES: Readonly<Record<string, TerritorySwatch>> = {
  // Germanic subgroups (distinct cool-blue / indigo / steel / teal / gold-slate palette)
  Germanic: { color: '#1d4ed8', ink: '#ffffff' },
  'North Germanic': { color: '#1e40af', ink: '#ffffff' },
  'West Germanic (North Sea)': { color: '#075985', ink: '#ffffff' },
  'West Germanic (Weser-Rhine)': { color: '#0f766e', ink: '#ffffff' },
  'West Germanic (Elbe)': { color: '#4338ca', ink: '#ffffff' },
  'East Germanic': { color: '#0369a1', ink: '#ffffff' },
  // Celtic subgroups (warm emerald / forest / olive)
  Celtic: { color: '#15803d', ink: '#ffffff' },
  'Gaulish (La Tene)': { color: '#15803d', ink: '#ffffff' },
  'Hallstatt & Central Celtic': { color: '#166534', ink: '#ffffff' },
  'Insular Celtic (Brittonic)': { color: '#047857', ink: '#ffffff' },
  Celtiberian: { color: '#3f6212', ink: '#ffffff' },
  // Italic / Roman / Med (terracotta / amber / burgundy)
  Italic: { color: '#b45309', ink: '#ffffff' },
  'Latin & Italic': { color: '#b45309', ink: '#ffffff' },
  Etruscan: { color: '#92400e', ink: '#ffffff' },
  'Sicani & Insular Italic': { color: '#c2410c', ink: '#ffffff' },
  Hellenic: { color: '#be123c', ink: '#ffffff' },
  'Classical & Hellenistic Greek': { color: '#be123c', ink: '#ffffff' },
  'Paleo-Balkan': { color: '#7e22ce', ink: '#ffffff' },
  Illyrian: { color: '#7e22ce', ink: '#ffffff' },
  Thracian: { color: '#9333ea', ink: '#ffffff' },
  'Dacian / North Paleo-Balkan': { color: '#6b21a8', ink: '#ffffff' },
  Iberian: { color: '#a16207', ink: '#ffffff' },
  // Slavic / Baltic / Finnic
  Slavic: { color: '#b91c1c', ink: '#ffffff' },
  'Early Slavic': { color: '#b91c1c', ink: '#ffffff' },
  Baltic: { color: '#9f1239', ink: '#ffffff' },
  'Baltic Iron Age': { color: '#9f1239', ink: '#ffffff' },
  Finnic: { color: '#0e7490', ink: '#ffffff' },
  'Finnic / Uralic IA': { color: '#0e7490', ink: '#ffffff' },
  // Copper & Bronze Age cultures
  'Funnelbeaker (TRB)': { color: '#0f766e', ink: '#ffffff' },
  'Globular Amphora': { color: '#0e7490', ink: '#ffffff' },
  'Corded Ware': { color: '#1d4ed8', ink: '#ffffff' },
  'Bell Beaker': { color: '#b45309', ink: '#ffffff' },
  'Yamnaya Steppe': { color: '#991b1b', ink: '#ffffff' },
  'Unetice & Nordic BA': { color: '#1e3a8a', ink: '#ffffff' },
  'Aegean BA': { color: '#be123c', ink: '#ffffff' },
  // Medieval groups
  'Viking / Norse': { color: '#1e40af', ink: '#ffffff' },
  'Medieval Insular': { color: '#047857', ink: '#ffffff' },
  'Medieval Western Euro': { color: '#0f766e', ink: '#ffffff' },
  'Medieval Central Euro': { color: '#4338ca', ink: '#ffffff' },
  'Medieval Slavic & Rus': { color: '#b91c1c', ink: '#ffffff' },
  'Medieval Iberian & Med': { color: '#b45309', ink: '#ffffff' },
  'Medieval Italic': { color: '#c2410c', ink: '#ffffff' },
  'Medieval Balkan & Byzantine': { color: '#7e22ce', ink: '#ffffff' },
  'Medieval Baltic & Finnic': { color: '#0e7490', ink: '#ffffff' },
  // Modern closed-union parent groups (all WCAG AA >= 4.5:1 vs #ffffff)
  'Celtic & Insular': { color: '#15803d', ink: '#ffffff' },
  Romance: { color: '#b45309', ink: '#ffffff' },
  'Finno-Ugric & Uralic': { color: '#0e7490', ink: '#ffffff' },
  'Hellenic & Paleo-Balkan': { color: '#7e22ce', ink: '#ffffff' },
  'Anatolian & Turkic': { color: '#be123c', ink: '#ffffff' },
  Caucasian: { color: '#6b21a8', ink: '#ffffff' },
  'Levantine & Mesopotamian': { color: '#a21caf', ink: '#ffffff' },
  Arabian: { color: '#9a3412', ink: '#ffffff' },
  'Iranic & Pamir': { color: '#0f766e', ink: '#ffffff' },
  'North African & Egyptian': { color: '#166534', ink: '#ffffff' },
  'Indo-Aryan & Dardic': { color: '#b45309', ink: '#ffffff' },
  'Dravidian & Peninsular': { color: '#9f1239', ink: '#ffffff' },
  'Himalayan & Munda': { color: '#0e7490', ink: '#ffffff' },
  Sinitic: { color: '#1d4ed8', ink: '#ffffff' },
  'Japonic & Koreanic': { color: '#be123c', ink: '#ffffff' },
  'Tibetic & Highland': { color: '#4f46e5', ink: '#ffffff' },
  'Steppe Mongolic & Turkic': { color: '#0369a1', ink: '#ffffff' },
  'Siberian & Arctic': { color: '#334155', ink: '#ffffff' },
  'Mainland Southeast Asian': { color: '#0f766e', ink: '#ffffff' },
  'Austronesian & Island SEA': { color: '#0369a1', ink: '#ffffff' },
  'Oceanian & Papuan': { color: '#6d28d9', ink: '#ffffff' },
  'West African': { color: '#166534', ink: '#ffffff' },
  'Central & Southern Bantu': { color: '#15803d', ink: '#ffffff' },
  'East African (Cushitic & Nilotic)': { color: '#b45309', ink: '#ffffff' },
  'Southern African Forager': { color: '#713f12', ink: '#ffffff' },
  'North American & Arctic': { color: '#4338ca', ink: '#ffffff' },
  Mesoamerican: { color: '#15803d', ink: '#ffffff' },
  'Andean & South American': { color: '#9f1239', ink: '#ffffff' },
  // Global macro-groups (regional ancient presets)
  'East & Central Asian': { color: '#0369a1', ink: '#ffffff' },
  'South Asian': { color: '#b45309', ink: '#ffffff' },
  'North & Sub-Saharan African': { color: '#15803d', ink: '#ffffff' },
  'Indigenous Americas': { color: '#9f1239', ink: '#ffffff' },
  'West Asian & Caucasus': { color: '#7e22ce', ink: '#ffffff' },
  'Oceanian & Southeast Asian': { color: '#0f766e', ink: '#ffffff' },
};

// All fallback swatches pass WCAG AA (>= 4.5:1) against `#ffffff` text
const FALLBACK_PALETTE: readonly TerritorySwatch[] = [
  { color: '#1d4ed8', ink: '#ffffff' },
  { color: '#15803d', ink: '#ffffff' },
  { color: '#b45309', ink: '#ffffff' },
  { color: '#7e22ce', ink: '#ffffff' },
  { color: '#b91c1c', ink: '#ffffff' },
  { color: '#0f766e', ink: '#ffffff' },
  { color: '#a21caf', ink: '#ffffff' },
  { color: '#0369a1', ink: '#ffffff' },
  { color: '#4d7c0f', ink: '#ffffff' },
  { color: '#9f1239', ink: '#ffffff' },
  { color: '#4338ca', ink: '#ffffff' },
  { color: '#c2410c', ink: '#ffffff' },
  { color: '#0e7490', ink: '#ffffff' },
  { color: '#6d28d9', ink: '#ffffff' },
  { color: '#334155', ink: '#ffffff' },
];

function swatchForTerritory(label: string, idx: number): TerritorySwatch {
  if (Object.hasOwn(NAMED_GROUP_SWATCHES, label)) {
    return NAMED_GROUP_SWATCHES[label];
  }
  return FALLBACK_PALETTE[idx % FALLBACK_PALETTE.length];
}

const TERRITORY_LAND_MASK_CACHE = new Map<string, Uint8Array>();

function getTerritoryLandMask(region: MapRegionId, cols: number, rows: number, bounds: GeoBounds): Uint8Array {
  const key = `${region}:${cols}x${rows}:${bounds.minLon},${bounds.maxLon},${bounds.minLat},${bounds.maxLat}`;
  const cached = TERRITORY_LAND_MASK_CACHE.get(key);
  if (cached) return cached;

  const indexed = indexPolygons(polygonsForRegion(region));
  const mask = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    const latFrac = rows > 1 ? r / (rows - 1) : 0;
    const lat = bounds.maxLat - latFrac * (bounds.maxLat - bounds.minLat);
    for (let c = 0; c < cols; c++) {
      const lonFrac = cols > 1 ? c / (cols - 1) : 0;
      const lon = bounds.minLon + lonFrac * (bounds.maxLon - bounds.minLon);
      mask[r * cols + c] = isPointOnLand(lon, lat, indexed) ? 1 : 0;
    }
  }
  if (TERRITORY_LAND_MASK_CACHE.size >= 16) {
    const oldest = TERRITORY_LAND_MASK_CACHE.keys().next().value;
    if (oldest !== undefined) TERRITORY_LAND_MASK_CACHE.delete(oldest);
  }
  TERRITORY_LAND_MASK_CACHE.set(key, mask);
  return mask;
}

interface RawTerritoryPoint {
  readonly id: string;
  readonly display: string;
  readonly groupKey: string;
  readonly lon: number;
  readonly lat: number;
  readonly n: number;
  readonly dateRange: string;
}

function collectTerritoryPoints(
  epoch: MapEpoch,
  granularity: GranularityMode,
  cohorts: readonly AncientCohort[],
  modern: readonly ModernPopulation[],
): readonly RawTerritoryPoint[] {
  if (epoch === 'modern') {
    return modern.map(p => ({
      id: p.id,
      display: p.display,
      groupKey: granularity === 'subgroup' ? (p.subgroup ?? p.macroGroup) : p.macroGroup,
      lon: p.lon,
      lat: p.lat,
      n: p.n ?? 25,
      dateRange: '~2000 CE',
    }));
  }

  const filtered = cohorts.filter(c => cohortMatchesEpoch(c, epoch));
  return filtered.map(c => ({
    id: c.id,
    display: c.display,
    groupKey: granularity === 'subgroup' ? c.subgroup : c.parentGroup,
    lon: c.lon,
    lat: c.lat,
    n: c.n,
    dateRange: c.dateRange,
  }));
}

/**
 * Compute approximate People Groups territorial horizons and separating boundary polylines
 * for any of the 5 epochs (`copper_bronze`, `iron_age`, `migration`, `medieval`, `modern`)
 * in either `parent` (Groups) or `subgroup` (Subgroups) resolution.
 */
export function computePeopleGroupTerritories(
  epoch: MapEpoch,
  granularity: GranularityMode,
  region: MapRegionId,
  options: {
    readonly gridSize?: { readonly cols: number; readonly rows: number };
    readonly worldScope?: WorldScopeId;
    readonly includePeriphery?: boolean;
    readonly cohorts?: readonly AncientCohort[];
    readonly populations?: readonly ModernPopulation[];
    readonly extraAncient?: readonly AncientCohort[];
    readonly extraModern?: readonly ModernPopulation[];
  } = {},
): PeopleGroupTerritoryGrid {
  const t0 = nowMs();
  const safeRegion: MapRegionId = Object.hasOwn(MAP_REGION_BOUNDS, region) ? region : 'europe';
  const bounds = MAP_REGION_BOUNDS[safeRegion];
  const { cols, rows } = options.gridSize ?? { cols: 168, rows: 108 };
  const baseCohorts = options.cohorts ?? ANCIENT_COHORTS;
  const combinedCohorts =
    options.extraAncient && options.extraAncient.length > 0
      ? [...baseCohorts, ...options.extraAncient]
      : baseCohorts;
  const cohorts =
    options.worldScope && options.worldScope !== 'global'
      ? filterAncientByScope(combinedCohorts, options.worldScope, Boolean(options.includePeriphery))
      : combinedCohorts;
  const baseModern = options.populations ?? MODERN_POPULATIONS;
  const combinedModern =
    options.extraModern && options.extraModern.length > 0
      ? [...baseModern, ...options.extraModern]
      : baseModern;
  const modern =
    options.worldScope && options.worldScope !== 'global'
      ? filterModernByScope(combinedModern, options.worldScope, Boolean(options.includePeriphery))
      : combinedModern;

  const landMask = getTerritoryLandMask(safeRegion, cols, rows, bounds);
  const allPts = collectTerritoryPoints(epoch, granularity, cohorts, modern);

  const padLon = (bounds.maxLon - bounds.minLon) * 0.16;
  const padLat = (bounds.maxLat - bounds.minLat) * 0.16;
  const activePts =
    safeRegion === 'world'
      ? allPts
      : allPts.filter(
          p =>
            p.lon >= bounds.minLon - padLon &&
            p.lon <= bounds.maxLon + padLon &&
            p.lat >= bounds.minLat - padLat &&
            p.lat <= bounds.maxLat + padLat,
        );

  // Build ordered group map
  const groupKeys: string[] = [];
  const groupIndexByKey = new Map<string, number>();
  const sitesByGroup: PeopleGroupSiteRef[][] = [];
  for (const pt of activePts) {
    let idx = groupIndexByKey.get(pt.groupKey);
    if (idx === undefined) {
      idx = groupKeys.length;
      groupKeys.push(pt.groupKey);
      groupIndexByKey.set(pt.groupKey, idx);
      sitesByGroup.push([]);
    }
    sitesByGroup[idx].push({
      id: pt.id,
      display: pt.display,
      lon: pt.lon,
      lat: pt.lat,
      n: pt.n,
      dateRange: pt.dateRange,
    });
  }

  const gCount = groupKeys.length;
  const totalCells = cols * rows;
  const groupIndexGrid = new Int16Array(totalCells);
  groupIndexGrid.fill(-1);
  const confidenceGrid = new Float32Array(totalCells);

  if (gCount === 0) {
    return {
      epoch,
      granularity,
      region: safeRegion,
      bounds,
      cols,
      rows,
      groupIndexGrid,
      confidenceGrid,
      landMask: landMask.slice(),
      groups: [],
      boundaries: [],
      methodologyNote: TERRITORY_METHODOLOGY_NOTE,
      elapsedMs: Math.max(1, Math.round(nowMs() - t0)),
    };
  }

  const midLatRad = (((bounds.minLat + bounds.maxLat) * 0.5) * Math.PI) / 180;
  const cosMidLat = Math.max(0.35, Math.cos(midLatRad));
  // Smooth kernel bandwidth & maximum influence radius (degrees) scaled cleanly to map region
  const sigmaDeg = safeRegion === 'world' ? 9.5 : granularity === 'subgroup' ? 2.45 : 3.2;
  const maxReachDeg = safeRegion === 'world' ? 24 : epoch === 'modern' ? 8.5 : 10.5;
  const maxReachSq = maxReachDeg * maxReachDeg;
  const invTwoSigmaSq = 1 / (2 * sigmaDeg * sigmaDeg);

  const scores = new Float64Array(gCount);
  const groupSum = new Float64Array(gCount);
  const groupMax = new Float64Array(gCount);
  const groupSiteInvSqrt = new Float64Array(gCount);
  for (let g = 0; g < gCount; g++) {
    groupSiteInvSqrt[g] = 1 / Math.sqrt(Math.max(1, sitesByGroup[g].length));
  }
  const cellCounts = new Int32Array(gCount);
  const lonSums = new Float64Array(gCount);
  const latSums = new Float64Array(gCount);
  const weightSums = new Float64Array(gCount);

  // Precompute per-point group index, coordinates, and log-scaled weight for fast hot loops
  const ptCount = activePts.length;
  const ptLon = new Float64Array(ptCount);
  const ptLat = new Float64Array(ptCount);
  const ptGroupIdx = new Int32Array(ptCount);
  const ptWeight = new Float64Array(ptCount);
  for (let i = 0; i < ptCount; i++) {
    const pt = activePts[i];
    ptLon[i] = pt.lon;
    ptLat[i] = pt.lat;
    ptGroupIdx[i] = groupIndexByKey.get(pt.groupKey)!;
    ptWeight[i] = 1 + Math.log1p(Math.max(1, pt.n)) * 0.12;
  }

  for (let r = 0; r < rows; r++) {
    const latFrac = rows > 1 ? r / (rows - 1) : 0;
    const lat = bounds.maxLat - latFrac * (bounds.maxLat - bounds.minLat);
    for (let c = 0; c < cols; c++) {
      const cellIdx = r * cols + c;
      if (!landMask[cellIdx]) continue;
      const lonFrac = cols > 1 ? c / (cols - 1) : 0;
      const lon = bounds.minLon + lonFrac * (bounds.maxLon - bounds.minLon);

      scores.fill(0);
      groupSum.fill(0);
      groupMax.fill(0);
      let minDistSq = Infinity;
      for (let i = 0; i < ptCount; i++) {
        const dx = (lon - ptLon[i]) * cosMidLat;
        const dy = lat - ptLat[i];
        const dSq = dx * dx + dy * dy;
        if (dSq < minDistSq) minDistSq = dSq;
        if (dSq > maxReachSq) continue;
        const gIdx = ptGroupIdx[i];
        // Blend peak nearest-site affinity (prevents dense neighbors erasing sparse local groups at their own sites)
        // with site-count-normalized KDE so regional horizons remain smooth and balanced.
        const kVal = ptWeight[i] * Math.exp(-dSq * invTwoSigmaSq);
        if (kVal > groupMax[gIdx]) groupMax[gIdx] = kVal;
        groupSum[gIdx] += kVal;
      }

      if (minDistSq > maxReachSq) continue;

      let bestIdx = -1;
      let bestScore = 0;
      let totalScore = 0;
      for (let g = 0; g < gCount; g++) {
        if (groupMax[g] <= 0) continue;
        const s = groupMax[g] * 0.78 + groupSum[g] * groupSiteInvSqrt[g] * 0.22;
        scores[g] = s;
        totalScore += s;
        if (s > bestScore) {
          bestScore = s;
          bestIdx = g;
        }
      }

      if (bestIdx >= 0 && totalScore > 1e-9) {
        const dominance = bestScore / totalScore;
        const proximity = Math.max(0.18, 1 - Math.sqrt(minDistSq) / maxReachDeg);
        const conf = Math.min(1, Math.max(0.12, dominance * 0.65 + proximity * 0.35));
        groupIndexGrid[cellIdx] = bestIdx;
        confidenceGrid[cellIdx] = conf;

        cellCounts[bestIdx] += 1;
        const w = conf * conf;
        lonSums[bestIdx] += lon * w;
        latSums[bestIdx] += lat * w;
        weightSums[bestIdx] += w;
      }
    }
  }

  // Extract clean inter-group boundary segments on the cell dual grid
  const boundaries: PeopleGroupBoundarySegment[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const gHere = groupIndexGrid[idx];
      if (gHere < 0) continue;

      // Vertical boundary between (c, r) and (c+1, r)
      if (c + 1 < cols) {
        const gRight = groupIndexGrid[idx + 1];
        if (gRight >= 0 && gRight !== gHere) {
          const x = (c + 0.5) / (cols - 1);
          const y1 = rows > 1 ? Math.max(0, (r - 0.5) / (rows - 1)) : 0;
          const y2 = rows > 1 ? Math.min(1, (r + 0.5) / (rows - 1)) : 1;
          boundaries.push({ x1: x, y1, x2: x, y2, groupA: gHere, groupB: gRight });
        }
      }

      // Horizontal boundary between (c, r) and (c, r+1)
      if (r + 1 < rows) {
        const gDown = groupIndexGrid[idx + cols];
        if (gDown >= 0 && gDown !== gHere) {
          const y = (r + 0.5) / (rows - 1);
          const x1 = cols > 1 ? Math.max(0, (c - 0.5) / (cols - 1)) : 0;
          const x2 = cols > 1 ? Math.min(1, (c + 0.5) / (cols - 1)) : 1;
          boundaries.push({ x1, y1: y, x2, y2: y, groupA: gHere, groupB: gDown });
        }
      }
    }
  }

  const groups: PeopleGroupTerritoryEntry[] = groupKeys.map((key, idx) => {
    const sites = sitesByGroup[idx];
    const totalN = sites.reduce((acc, s) => acc + s.n, 0);
    const sw = swatchForTerritory(key, idx);
    let centroidLon: number;
    let centroidLat: number;
    if (weightSums[idx] > 0) {
      centroidLon = lonSums[idx] / weightSums[idx];
      centroidLat = latSums[idx] / weightSums[idx];
    } else {
      centroidLon = sites.reduce((acc, s) => acc + s.lon, 0) / Math.max(1, sites.length);
      centroidLat = sites.reduce((acc, s) => acc + s.lat, 0) / Math.max(1, sites.length);
    }
    return {
      index: idx,
      key,
      label: key,
      color: sw.color,
      ink: sw.ink,
      siteCount: sites.length,
      totalN,
      centroidLon,
      centroidLat,
      cellCount: cellCounts[idx],
      sites,
    };
  });

  return {
    epoch,
    granularity,
    region: safeRegion,
    bounds,
    cols,
    rows,
    groupIndexGrid,
    confidenceGrid,
    landMask: landMask.slice(),
    groups,
    boundaries,
    methodologyNote: TERRITORY_METHODOLOGY_NOTE,
    elapsedMs: Math.max(1, Math.round(nowMs() - t0)),
  };
}
