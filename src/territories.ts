import type {
  AncientCohort,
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
import {
  aggregateCompositeGroupShares,
  isAlternativeModernComposite,
} from './alternativeModernEras.js';
import { ANCIENT_COHORTS, MODERN_POPULATIONS } from './datasets.js';
import { filterModernSurfaceAnchors } from './kriging.js';
import { cohortMatchesEpoch } from './solver.js';
import {
  arabianSeaBarrierSide,
  atlanticAmericasBarrierSide,
  blackSeaBarrierSide,
  caribbeanNorthAmericaBarrierSide,
  caribbeanSouthAmericaBarrierSide,
  caspianSeaBarrierSide,
  getCachedLandMaskForEpoch,
  himalayanBarrierSide,
  isEuropeanLandOutsideMena,
  isNonEuropeanMedShore,
  japanArchipelagoBarrierSide,
  MAP_REGION_BOUNDS,
  mediterraneanBarrierSide,
  redSeaBarrierSide,
  resolveSettlementEpoch,
  sahulBarrierSide,
  southAmericaNorthAmericaBarrierSide,
  wrapLonDelta,
} from './worldGeo.js';
import {
  filterAncientByScope,
  filterIndigenousModernPopulations,
  filterModernByScope,
  isExcludedNonMenaCohort,
} from './worldScopes.js';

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

/**
 * Canonical WCAG AA (>= 4.5:1 vs #ffffff) and CIELAB Delta-E2000 >= 20 bordering-pair
 * territory palette shared across `territories.ts`, `advancedMaps.ts`, and downstream UI consumers.
 */
export const CANONICAL_GROUP_SWATCHES: Readonly<Record<string, TerritorySwatch>> = {
  // Germanic subgroups (distinct cool-blue / indigo / steel / teal palette)
  Germanic: { color: '#1d4ed8', ink: '#ffffff' },
  'North Germanic': { color: '#1e40af', ink: '#ffffff' },
  'West Germanic (North Sea)': { color: '#075985', ink: '#ffffff' },
  'West Germanic (Weser-Rhine)': { color: '#0f766e', ink: '#ffffff' },
  'West Germanic (Elbe)': { color: '#4338ca', ink: '#ffffff' },
  'East Germanic': { color: '#0369a1', ink: '#ffffff' },
  // Celtic subgroups (emerald / forest / olive with >= 20 Delta-E2000 between Gaelic and Brittonic)
  Celtic: { color: '#15803d', ink: '#ffffff' },
  'Continental Celtic': { color: '#15803d', ink: '#ffffff' },
  'Insular Celtic': { color: '#047857', ink: '#ffffff' },
  'Gaulish (La Tene)': { color: '#15803d', ink: '#ffffff' },
  'Hallstatt & Central Celtic': { color: '#166534', ink: '#ffffff' },
  'Insular Celtic (Brittonic)': { color: '#4d7c0f', ink: '#ffffff' },
  'Brythonic (Britain & Wales)': { color: '#4d7c0f', ink: '#ffffff' },
  Brittonic: { color: '#4d7c0f', ink: '#ffffff' },
  'Brittonic (Welsh, Cornish & Breton)': { color: '#4d7c0f', ink: '#ffffff' },
  Gaelic: { color: '#065f46', ink: '#ffffff' },
  'Gaelic (Irish & Scottish)': { color: '#065f46', ink: '#ffffff' },
  'Gaelic & Pictish (Scotland & Ireland)': { color: '#065f46', ink: '#ffffff' },
  Celtiberian: { color: '#3f6212', ink: '#ffffff' },
  'Gallic & Gallo-Roman': { color: '#a21caf', ink: '#ffffff' },
  'Northern Gallic & Gallo-Roman': { color: '#a21caf', ink: '#ffffff' },
  'Southern Gallo-Romance (Narbonensis / Aquitania)': { color: '#c026d3', ink: '#ffffff' },
  'Italic Roman': { color: '#b45309', ink: '#ffffff' },
  'Alpine Roman': { color: '#92400e', ink: '#ffffff' },
  'Balkan & Daco-Roman': { color: '#7e22ce', ink: '#ffffff' },
  'Balkan Roman': { color: '#7e22ce', ink: '#ffffff' },
  'Daco-Roman & Paleo-Balkan': { color: '#6b21a8', ink: '#ffffff' },
  'Late Antique Anatolia': { color: '#9f1239', ink: '#ffffff' },
  'Byzantine Anatolia': { color: '#9f1239', ink: '#ffffff' },
  'Byzantine Anatolian': { color: '#9f1239', ink: '#ffffff' },
  'Anatolian IA': { color: '#9f1239', ink: '#ffffff' },
  'Anatolian IA & Hellenistic': { color: '#9f1239', ink: '#ffffff' },
  'Late Antique Greek': { color: '#be123c', ink: '#ffffff' },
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
  'Northern & Vasconic Iberia (Cantabria / Navarre / Meseta)': { color: '#854d0e', ink: '#ffffff' },
  'Mediterranean & Visigothic NE Iberia (Tarraconensis / Catalonia / Balearics)': { color: '#a16207', ink: '#ffffff' },
  'Southern & Atlantic Hispano-Roman (Baetica / Lusitania)': { color: '#9a3412', ink: '#ffffff' },
  // Slavic / Baltic / Finnic / Steppe (high-contrast crimson vs purple vs teal for W/E/S Slavic)
  Slavic: { color: '#b91c1c', ink: '#ffffff' },
  'Early Slavic': { color: '#b91c1c', ink: '#ffffff' },
  'West Slavic': { color: '#b91c1c', ink: '#ffffff' },
  'East Slavic': { color: '#7e22ce', ink: '#ffffff' },
  'South Slavic': { color: '#0f766e', ink: '#ffffff' },
  Baltic: { color: '#9f1239', ink: '#ffffff' },
  'Baltic Iron Age': { color: '#9f1239', ink: '#ffffff' },
  Finnic: { color: '#0e7490', ink: '#ffffff' },
  'Finnic / Uralic IA': { color: '#0e7490', ink: '#ffffff' },
  'Baltic-Finnic & Saami (Levanluhta)': { color: '#0e7490', ink: '#ffffff' },
  'Volga-Uralic & Proto-Ugric (Mazunino / Kushnarenkovo)': { color: '#155e75', ink: '#ffffff' },
  'Avar & Steppe': { color: '#334155', ink: '#ffffff' },
  'Avar Steppe': { color: '#334155', ink: '#ffffff' },
  'Steppe & Sarmatian-Alan': { color: '#6d28d9', ink: '#ffffff' },
  'Sarmatian & Alan (Iranic Steppe)': { color: '#6d28d9', ink: '#ffffff' },
  'Khazar & Turkic Steppe (Volga-Pontic)': { color: '#5b21b6', ink: '#ffffff' },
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
  'Medieval Scottish & Pictish': { color: '#047857', ink: '#ffffff' },
  'Medieval Welsh & Breton': { color: '#065f46', ink: '#ffffff' },
  'Medieval Western Euro': { color: '#0f766e', ink: '#ffffff' },
  'Medieval French': { color: '#a21caf', ink: '#ffffff' },
  'Medieval Central Euro': { color: '#4338ca', ink: '#ffffff' },
  'Medieval Slavic & Rus': { color: '#b91c1c', ink: '#ffffff' },
  'Medieval Iberian & Med': { color: '#b45309', ink: '#ffffff' },
  'Medieval Balkan Romance & Albanian': { color: '#7e22ce', ink: '#ffffff' },
  'Medieval Italic': { color: '#c2410c', ink: '#ffffff' },
  'Medieval Balkan & Byzantine': { color: '#7e22ce', ink: '#ffffff' },
  'Medieval Byzantine & Greek': { color: '#be123c', ink: '#ffffff' },
  'Medieval Byzantine Greek': { color: '#be123c', ink: '#ffffff' },
  'Medieval Baltic & Finnic': { color: '#0e7490', ink: '#ffffff' },
  'Late Antique Egypt & Nile': { color: '#0e7490', ink: '#ffffff' },
  'Medieval Egypt & Nile': { color: '#0e7490', ink: '#ffffff' },
  'Late Antique South Asia': { color: '#b45309', ink: '#ffffff' },
  'Late Antique South Asia (Swat Historical / Roopkund)': { color: '#b45309', ink: '#ffffff' },
  'Medieval Japan': { color: '#be123c', ink: '#ffffff' },
  'West & Central African Atlantic': { color: '#166534', ink: '#ffffff' },
  'West-Central African Atlantic (Congo Basin)': { color: '#166534', ink: '#ffffff' },
  'Medieval Southern African Forager (Late LSA)': { color: '#713f12', ink: '#ffffff' },
  'South American Lowland & Cone': { color: '#c2410c', ink: '#ffffff' },
  // Modern closed-union parent groups & key bordering subgroups (all WCAG AA >= 4.5:1 & Delta-E2000 >= 20)
  'Celtic & Insular': { color: '#15803d', ink: '#ffffff' },
  Romance: { color: '#b45309', ink: '#ffffff' },
  'Finno-Ugric & Uralic': { color: '#0e7490', ink: '#ffffff' },
  'Hellenic & Paleo-Balkan': { color: '#7e22ce', ink: '#ffffff' },
  'Anatolian & Turkic': { color: '#be123c', ink: '#ffffff' },
  Caucasian: { color: '#334155', ink: '#ffffff' },
  'Levantine & Mesopotamian': { color: '#a21caf', ink: '#ffffff' },
  Arabian: { color: '#1e3a8a', ink: '#ffffff' },
  'Iranic & Pamir': { color: '#0f766e', ink: '#ffffff' },
  'Western Iranic & Kurdish': { color: '#0f766e', ink: '#ffffff' },
  'Eastern Iranic & Pamir': { color: '#1d4ed8', ink: '#ffffff' },
  'North African & Egyptian': { color: '#166534', ink: '#ffffff' },
  'Egyptian & Coptic': { color: '#0e7490', ink: '#ffffff' },
  'Maghrebi & Amazigh': { color: '#166534', ink: '#ffffff' },
  'Indo-Aryan & Dardic': { color: '#b45309', ink: '#ffffff' },
  'Northwest Indo-Aryan & Dardic': { color: '#b45309', ink: '#ffffff' },
  'Gangetic & Eastern Indo-Aryan': { color: '#7e22ce', ink: '#ffffff' },
  'Dravidian & Peninsular': { color: '#9f1239', ink: '#ffffff' },
  'Himalayan & Munda': { color: '#0e7490', ink: '#ffffff' },
  Sinitic: { color: '#1d4ed8', ink: '#ffffff' },
  'Han & Warring States': { color: '#1d4ed8', ink: '#ffffff' },
  'Yellow River LN-BA': { color: '#1d4ed8', ink: '#ffffff' },
  'Japonic & Koreanic': { color: '#be123c', ink: '#ffffff' },
  'Yayoi & Taiwan IA': { color: '#be123c', ink: '#ffffff' },
  'Tibetic & Highland': { color: '#4f46e5', ink: '#ffffff' },
  'Tibetan Plateau IA': { color: '#4f46e5', ink: '#ffffff' },
  'Steppe Mongolic & Turkic': { color: '#0369a1', ink: '#ffffff' },
  'Xiongnu & Eastern Steppe IA': { color: '#0369a1', ink: '#ffffff' },
  'Siberian & Arctic': { color: '#334155', ink: '#ffffff' },
  'Mainland Southeast Asian': { color: '#0f766e', ink: '#ffffff' },
  'Austronesian & Island SEA': { color: '#0369a1', ink: '#ffffff' },
  'Oceanian & Papuan': { color: '#6d28d9', ink: '#ffffff' },
  'West African': { color: '#166534', ink: '#ffffff' },
  'Central & Southern Bantu': { color: '#15803d', ink: '#ffffff' },
  'East & Southern African Bantu IA': { color: '#15803d', ink: '#ffffff' },
  'East African (Cushitic & Nilotic)': { color: '#9a3412', ink: '#ffffff' },
  'East African Pastoralist & Cushitic': { color: '#9a3412', ink: '#ffffff' },
  'Southern African Forager': { color: '#713f12', ink: '#ffffff' },
  'Central & East African Forager': { color: '#14532d', ink: '#ffffff' },
  'West & Central African Forager': { color: '#166534', ink: '#ffffff' },
  'North American & Arctic': { color: '#4338ca', ink: '#ffffff' },
  Mesoamerican: { color: '#15803d', ink: '#ffffff' },
  'Andean & South American': { color: '#9f1239', ink: '#ffffff' },
  'Andean Ancient': { color: '#9f1239', ink: '#ffffff' },
  'Americas Post-1492 Admixed': { color: '#7c2d12', ink: '#ffffff' },
  Vasconic: { color: '#854d0e', ink: '#ffffff' },
  // Global macro-groups (regional ancient presets & cosmopolitan diaspora fallback)
  'East & Central Asian': { color: '#0369a1', ink: '#ffffff' },
  'South Asian': { color: '#b45309', ink: '#ffffff' },
  'North & Pan-African': { color: '#15803d', ink: '#ffffff' },
  African: { color: '#15803d', ink: '#ffffff' },
  'North & Sub-Saharan African': { color: '#15803d', ink: '#ffffff' }, // m60-allow: legacy fallback alias
  'Sub-Saharan African': { color: '#15803d', ink: '#ffffff' }, // m60-allow: legacy fallback alias
  'Indigenous Americas': { color: '#9f1239', ink: '#ffffff' },
  'West Asian & Caucasus': { color: '#7e22ce', ink: '#ffffff' },
  'West Asian & North African': { color: '#7e22ce', ink: '#ffffff' },
  'Oceanian & Southeast Asian': { color: '#0f766e', ink: '#ffffff' },
  European: { color: '#1d4ed8', ink: '#ffffff' },
};

const NAMED_GROUP_SWATCHES = CANONICAL_GROUP_SWATCHES;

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

interface RawWeightedTerritoryPoint {
  readonly id: string;
  readonly display: string;
  readonly groupWeights: readonly { readonly groupKey: string; readonly weight: number }[];
  readonly lon: number;
  readonly lat: number;
  readonly n: number;
  readonly dateRange: string;
  readonly isMetro: boolean;
  readonly isModern2026: boolean;
}

function collectTerritoryPoints(
  epoch: MapEpoch,
  granularity: GranularityMode,
  cohorts: readonly AncientCohort[],
  modern: readonly ModernPopulation[],
): readonly RawWeightedTerritoryPoint[] {
  if (epoch === 'modern') {
    const out: RawWeightedTerritoryPoint[] = new Array(modern.length);
    for (let i = 0; i < modern.length; i++) {
      const p = modern[i];
      if (isAlternativeModernComposite(p) && p.alternativeEra === 'modern_2026') {
        const agg = aggregateCompositeGroupShares(p, granularity);
        const fallbackKey = granularity === 'subgroup' ? (p.subgroup ?? p.macroGroup) : p.macroGroup;
        const groupWeights =
          agg.length > 0
            ? agg.map(g => ({ groupKey: g.key, weight: g.share }))
            : [{ groupKey: fallbackKey, weight: 1 }];
        out[i] = {
          id: p.id,
          display: p.display,
          groupWeights,
          lon: p.lon,
          lat: p.lat,
          n: p.n ?? 25,
          dateRange: '2026 CE (Total Resident)',
          isMetro: p.regionTier === 'metro',
          isModern2026: true,
        };
      } else {
        out[i] = {
          id: p.id,
          display: p.display,
          groupWeights: [
            {
              groupKey: granularity === 'subgroup' ? (p.subgroup ?? p.macroGroup) : p.macroGroup,
              weight: 1,
            },
          ],
          lon: p.lon,
          lat: p.lat,
          n: p.n ?? 25,
          dateRange: isAlternativeModernComposite(p) ? '~1900 CE' : '~2000 CE',
          isMetro: false,
          isModern2026: false,
        };
      }
    }
    return out;
  }

  const filtered = cohorts.filter(c => c.models.length > 0 && cohortMatchesEpoch(c, epoch));
  return filtered.map(c => ({
    id: c.id,
    display: c.display,
    groupWeights: [{ groupKey: granularity === 'subgroup' ? c.subgroup : c.parentGroup, weight: 1 }],
    lon: c.lon,
    lat: c.lat,
    n: c.n,
    dateRange: c.dateRange,
    isMetro: false,
    isModern2026: false,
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
  const { cols, rows } =
    options.gridSize ??
    (safeRegion === 'world' ? { cols: 200, rows: 120 } : { cols: 168, rows: 108 });
  const baseCohorts = options.cohorts ?? ANCIENT_COHORTS;
  const combinedCohorts =
    options.extraAncient && options.extraAncient.length > 0
      ? [...baseCohorts, ...options.extraAncient]
      : baseCohorts;
  const resolvedScope: WorldScopeId | undefined =
    options.worldScope ?? (safeRegion === 'mena' ? 'mena' : undefined);
  const maskNonEuropeanMed = resolvedScope === 'europe' && !options.includePeriphery;
  const maskEuropeanOutsideMena = resolvedScope === 'mena' && !options.includePeriphery;
  const scopedCohortsRaw =
    resolvedScope && resolvedScope !== 'global'
      ? filterAncientByScope(combinedCohorts, resolvedScope, Boolean(options.includePeriphery))
      : combinedCohorts;
  const cohorts = maskEuropeanOutsideMena
    ? scopedCohortsRaw.filter(c => !isExcludedNonMenaCohort(c))
    : scopedCohortsRaw;
  const baseModern = options.populations ?? MODERN_POPULATIONS;
  const rawCombinedModern =
    options.extraModern && options.extraModern.length > 0
      ? [...baseModern, ...options.extraModern]
      : baseModern;
  const settlementEpoch = resolveSettlementEpoch(epoch, rawCombinedModern);
  const combinedModern =
    epoch === 'modern'
      ? filterIndigenousModernPopulations(rawCombinedModern)
      : rawCombinedModern;
  const scopedModernUnchecked =
    resolvedScope && resolvedScope !== 'global'
      ? filterModernByScope(combinedModern, resolvedScope, Boolean(options.includePeriphery))
      : combinedModern;
  const scopedModernRaw = maskEuropeanOutsideMena
    ? scopedModernUnchecked.filter(m => !isExcludedNonMenaCohort(m))
    : scopedModernUnchecked;
  // Retain in-viewport Anatolian Turkish cohorts (Turkey sits inside MAP_REGION_BOUNDS.europe)
  // and exclude urban non-territorial diaspora minority pins from hijacking regional majority KDE.
  const modernWithAnatolia =
    epoch === 'modern' &&
    safeRegion === 'europe' &&
    options.worldScope === 'europe' &&
    !options.includePeriphery
      ? (() => {
          const seen = new Set(scopedModernRaw.map(m => m.id));
          const merged = [...scopedModernRaw];
          for (let i = 0; i < combinedModern.length; i++) {
            const m = combinedModern[i];
            if (
              !seen.has(m.id) &&
              (m.macroGroup === 'Anatolian & Turkic' ||
                m.country === 'Turkey' ||
                m.id.startsWith('m1900_eu_'))
            ) {
              seen.add(m.id);
              merged.push(m);
            }
          }
          return merged;
        })()
      : scopedModernRaw;
  const isUrbanDiaspora = (m: ModernPopulation): boolean =>
    m.subgroup === 'Jewish Diaspora' ||
    m.subgroup === 'Levantine & Jewish Diaspora' || // m60-allow: legacy fallback alias
    m.subgroup === 'Romani (European Diaspora)';
  const nonDiasporaModern = modernWithAnatolia.filter(m => !isUrbanDiaspora(m));
  let modernUnscreened: readonly ModernPopulation[] = modernWithAnatolia;
  if (epoch === 'modern' && nonDiasporaModern.length > 0) {
    const DIASPORA_RADIUS = 2.5;
    const DIASPORA_RADIUS_SQ = DIASPORA_RADIUS * DIASPORA_RADIUS;
    const nonDiasporaGrid = new Map<number, ModernPopulation[]>();
    const cellKey = (gx: number, gy: number): number => (gx + 512) * 1024 + (gy + 512);
    for (let j = 0; j < nonDiasporaModern.length; j++) {
      const o = nonDiasporaModern[j];
      const gx = Math.floor(o.lon / DIASPORA_RADIUS);
      const gy = Math.floor(o.lat / DIASPORA_RADIUS);
      const k = cellKey(gx, gy);
      let bucket = nonDiasporaGrid.get(k);
      if (!bucket) {
        bucket = [];
        nonDiasporaGrid.set(k, bucket);
      }
      bucket.push(o);
    }
    modernUnscreened = modernWithAnatolia.filter(m => {
      if (!isUrbanDiaspora(m)) return true;
      const gx = Math.floor(m.lon / DIASPORA_RADIUS);
      const gy = Math.floor(m.lat / DIASPORA_RADIUS);
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const bucket = nonDiasporaGrid.get(cellKey(gx + dx, gy + dy));
          if (!bucket) continue;
          for (let j = 0; j < bucket.length; j++) {
            const o = bucket[j];
            const dLon = o.lon - m.lon;
            const dLat = o.lat - m.lat;
            if (dLon * dLon + dLat * dLat <= DIASPORA_RADIUS_SQ) return false;
          }
        }
      }
      return true;
    });
  }
  const modernSurfaceRaw = epoch === 'modern' ? filterModernSurfaceAnchors(modernUnscreened) : modernUnscreened;
  const modern2026Anchors =
    epoch === 'modern'
      ? modernSurfaceRaw.filter(
          m => isAlternativeModernComposite(m) && m.alternativeEra === 'modern_2026',
        )
      : [];
  const extraModernIdSet =
    options.extraModern && options.extraModern.length > 0
      ? new Set(options.extraModern.map(m => m.id))
      : null;
  const coveredCountries2026 = new Set(modern2026Anchors.map(c => c.country.toLowerCase()));
  const modern =
    modern2026Anchors.length > 0
      ? modernSurfaceRaw.filter(m => {
          if (isAlternativeModernComposite(m)) return true;
          const mRec = m as { readonly isConstituentStratum?: boolean };
          if (mRec.isConstituentStratum) return true;
          const isExtra = extraModernIdSet !== null && extraModernIdSet.has(m.id);
          const mCountry = m.country.toLowerCase();
          const normCountry =
            mCountry === 'england' ||
            mCountry === 'scotland' ||
            mCountry === 'wales' ||
            mCountry === 'northern ireland' ||
            mCountry === 'uk'
              ? 'united kingdom'
              : mCountry;
          if (isExtra && normCountry.length > 0 && coveredCountries2026.has(normCountry)) {
            return false;
          }
          for (let j = 0; j < modern2026Anchors.length; j++) {
            const comp = modern2026Anchors[j];
            const dLon = wrapLonDelta(m.lon - comp.lon);
            const dLat = m.lat - comp.lat;
            const dSq = dLon * dLon + dLat * dLat;
            if (dSq <= 0.45 * 0.45) return false;
            if (isExtra && dSq <= 2.2 * 2.2) return false;
            const cCountry = comp.country.toLowerCase();
            if (
              normCountry.length > 0 &&
              (normCountry === cCountry || cCountry.includes(normCountry)) &&
              dSq <= 2.2 * 2.2
            ) {
              return false;
            }
          }
          return true;
        })
      : modernSurfaceRaw;

  const landMask = getCachedLandMaskForEpoch(safeRegion, cols, rows, bounds, settlementEpoch);
  const allPts = collectTerritoryPoints(epoch, granularity, cohorts, modern);

  const padLon = (bounds.maxLon - bounds.minLon) * 0.16;
  const padLat = (bounds.maxLat - bounds.minLat) * 0.16;
  const boundedPts =
    safeRegion === 'world'
      ? allPts
      : allPts.filter(
          p =>
            p.lon >= bounds.minLon - padLon &&
            p.lon <= bounds.maxLon + padLon &&
            p.lat >= bounds.minLat - padLat &&
            p.lat <= bounds.maxLat + padLat,
        );
  const activePts = maskNonEuropeanMed
    ? (() => {
        const euOnly = boundedPts.filter(p => !isNonEuropeanMedShore(p.lon, p.lat));
        return euOnly.length > 0 ? euOnly : boundedPts;
      })()
    : maskEuropeanOutsideMena
      ? boundedPts.filter(p => !isEuropeanLandOutsideMena(p.lon, p.lat))
      : boundedPts;

  // Build ordered group map across all primary and fractional demographic constituent channels
  const groupKeys: string[] = [];
  const groupIndexByKey = new Map<string, number>();
  const sitesByGroup: PeopleGroupSiteRef[][] = [];
  let hasModern2026 = false;
  for (const pt of activePts) {
    if (pt.isModern2026) hasModern2026 = true;
    for (let wi = 0; wi < pt.groupWeights.length; wi++) {
      const gw = pt.groupWeights[wi];
      if (gw.weight <= 0) continue;
      let idx = groupIndexByKey.get(gw.groupKey);
      if (idx === undefined) {
        idx = groupKeys.length;
        groupKeys.push(gw.groupKey);
        groupIndexByKey.set(gw.groupKey, idx);
        sitesByGroup.push([]);
      }
      if (wi === 0 || gw.weight >= 0.08) {
        sitesByGroup[idx].push({
          id: pt.id,
          display: pt.display,
          lon: pt.lon,
          lat: pt.lat,
          n: pt.n,
          dateRange: pt.dateRange,
        });
      }
    }
  }

  const gCount = groupKeys.length;
  const totalCells = cols * rows;
  const groupIndexGrid = new Int16Array(totalCells);
  groupIndexGrid.fill(-1);
  const confidenceGrid = new Float32Array(totalCells);

  if (gCount === 0) {
    const emptyLandMask = landMask.slice();
    if (maskNonEuropeanMed || maskEuropeanOutsideMena) {
      for (let r = 0; r < rows; r++) {
        const latFrac = rows > 1 ? r / (rows - 1) : 0;
        const lat = bounds.maxLat - latFrac * (bounds.maxLat - bounds.minLat);
        for (let c = 0; c < cols; c++) {
          const cellIdx = r * cols + c;
          if (!emptyLandMask[cellIdx]) continue;
          const lonFrac = cols > 1 ? c / (cols - 1) : 0;
          const lon = bounds.minLon + lonFrac * (bounds.maxLon - bounds.minLon);
          if (
            (maskNonEuropeanMed && isNonEuropeanMedShore(lon, lat)) ||
            (maskEuropeanOutsideMena && isEuropeanLandOutsideMena(lon, lat))
          ) {
            emptyLandMask[cellIdx] = 0;
          }
        }
      }
    }
    return {
      epoch,
      granularity,
      region: safeRegion,
      bounds,
      cols,
      rows,
      groupIndexGrid,
      confidenceGrid,
      channelGrids: [],
      landMask: emptyLandMask,
      groups: [],
      boundaries: [],
      methodologyNote: TERRITORY_METHODOLOGY_NOTE,
      elapsedMs: Math.max(1, Math.round(nowMs() - t0)),
    };
  }

  const midLatRad = (((bounds.minLat + bounds.maxLat) * 0.5) * Math.PI) / 180;
  const cosMidLat = Math.max(0.35, Math.cos(midLatRad));

  // Spatially decluster co-located sites per (groupKey, grid cell, metro tier) BEFORE KDE so dense urban/regional
  // sampling never swamps adjacent groups and 2026 metro hubs remain separate from rural hinterlands.
  const declusterDeg = hasModern2026
    ? safeRegion === 'world'
      ? 1.0
      : 0.28
    : safeRegion === 'world'
      ? 1.2
      : 0.5;
  const bucketMap = new Map<
    string,
    {
      gIdx: number;
      cellKey: string;
      lonSum: number;
      latSum: number;
      nSum: number;
      shareWeightedSum: number;
      count: number;
    }
  >();
  const cellNSums = new Map<string, number>();
  for (let i = 0; i < activePts.length; i++) {
    const pt = activePts[i];
    const bx = Math.round(pt.lon / declusterDeg);
    const by = Math.round(pt.lat / declusterDeg);
    const metroTag = hasModern2026 && pt.isMetro ? 1 : 0;
    const nVal = Math.max(1, pt.n);
    const cellKey = hasModern2026 ? `${bx}|${by}|${metroTag}` : `${bx}|${by}`;
    cellNSums.set(cellKey, (cellNSums.get(cellKey) ?? 0) + nVal);
    for (let wi = 0; wi < pt.groupWeights.length; wi++) {
      const gw = pt.groupWeights[wi];
      if (gw.weight <= 0) continue;
      const gIdx = groupIndexByKey.get(gw.groupKey)!;
      const bKey = `${gIdx}|${cellKey}`;
      let b = bucketMap.get(bKey);
      if (!b) {
        b = { gIdx, cellKey, lonSum: 0, latSum: 0, nSum: 0, shareWeightedSum: 0, count: 0 };
        bucketMap.set(bKey, b);
      }
      b.lonSum += pt.lon * nVal;
      b.latSum += pt.lat * nVal;
      b.nSum += nVal;
      b.shareWeightedSum += nVal * gw.weight;
      b.count += 1;
    }
  }

  const declustered = Array.from(bucketMap.values());
  const ptCount = declustered.length;
  const ptLon = new Float64Array(ptCount);
  const ptLat = new Float64Array(ptCount);
  const ptGroupIdx = new Int32Array(ptCount);
  const ptWeight = new Float64Array(ptCount);
  const ptShareMean = new Float64Array(ptCount);
  const ptCellWeight = new Float64Array(ptCount);
  const ptAtlSide = new Int8Array(ptCount);
  const ptHimSide = new Int8Array(ptCount);
  const ptSahulSide = new Int8Array(ptCount);
  const ptMedSide = new Int8Array(ptCount);
  const ptArabSide = new Int8Array(ptCount);
  const ptRedSeaSide = new Int8Array(ptCount);
  const ptBlackSeaSide = new Int8Array(ptCount);
  const ptCaribSide = new Int8Array(ptCount);
  const ptCaribSaSide = new Int8Array(ptCount);
  const ptSaNaSide = new Int8Array(ptCount);
  const ptJapSide = new Int8Array(ptCount);
  const ptCaspSide = new Int8Array(ptCount);
  let hasAtlPos = false;
  let hasAtlNeg = false;
  const checkAtlBarrier = safeRegion === 'world' || safeRegion === 'americas';
  const useHimBarrier =
    safeRegion === 'south_asia' || safeRegion === 'east_asia' || safeRegion === 'world';
  const useSahulBarrier = safeRegion === 'southeast_asia' || safeRegion === 'world';
  const useMedBarrier =
    safeRegion === 'europe' ||
    safeRegion === 'mediterranean' ||
    safeRegion === 'mena' ||
    safeRegion === 'world';
  const useArabBarrier =
    safeRegion === 'south_asia' || safeRegion === 'mena' || safeRegion === 'world';
  const useRedSeaBarrier =
    safeRegion === 'mena' || safeRegion === 'sub_saharan_africa' || safeRegion === 'world';
  const useBlackSeaBarrier =
    safeRegion === 'europe' ||
    safeRegion === 'mediterranean' ||
    safeRegion === 'mena' ||
    safeRegion === 'world';
  const useCaribBarrier = safeRegion === 'americas' || safeRegion === 'world';
  const useCaribSaBarrier = safeRegion === 'americas' || safeRegion === 'world';
  const useSaNaBarrier = safeRegion === 'americas' || safeRegion === 'world';
  const useJapBarrier = safeRegion === 'east_asia' || safeRegion === 'world';
  const useCaspBarrier = safeRegion === 'europe' || safeRegion === 'mena' || safeRegion === 'world';
  for (let i = 0; i < ptCount; i++) {
    const b = declustered[i];
    ptLon[i] = b.lonSum / b.nSum;
    ptLat[i] = b.latSum / b.nSum;
    ptGroupIdx[i] = b.gIdx;
    // Bounded weak log-n weight [1.0, 1.45] multiplied by exact fractional demographic share.
    if (hasModern2026) {
      const cellN = cellNSums.get(b.cellKey) ?? b.nSum;
      const shareMean = cellN > 0 ? b.shareWeightedSum / cellN : 1;
      const cellW = Math.min(1.45, 1 + Math.log1p(cellN) * 0.08);
      ptShareMean[i] = shareMean;
      ptCellWeight[i] = cellW;
      ptWeight[i] = cellW * shareMean;
    } else {
      ptShareMean[i] = 1;
      ptCellWeight[i] = Math.min(1.45, 1 + Math.log1p(b.nSum) * 0.08);
      ptWeight[i] = ptCellWeight[i];
    }
    if (checkAtlBarrier) {
      const side = atlanticAmericasBarrierSide(ptLon[i], ptLat[i]);
      ptAtlSide[i] = side;
      if (side === 1) hasAtlPos = true;
      else if (side === -1) hasAtlNeg = true;
    }
    if (useHimBarrier) ptHimSide[i] = himalayanBarrierSide(ptLon[i], ptLat[i]);
    if (useSahulBarrier) ptSahulSide[i] = sahulBarrierSide(ptLon[i], ptLat[i]);
    if (useMedBarrier) ptMedSide[i] = mediterraneanBarrierSide(ptLon[i], ptLat[i]);
    if (useArabBarrier) ptArabSide[i] = arabianSeaBarrierSide(ptLon[i], ptLat[i]);
    if (useRedSeaBarrier) ptRedSeaSide[i] = redSeaBarrierSide(ptLon[i], ptLat[i]);
    if (useBlackSeaBarrier) ptBlackSeaSide[i] = blackSeaBarrierSide(ptLon[i], ptLat[i]);
    if (useCaribBarrier) ptCaribSide[i] = caribbeanNorthAmericaBarrierSide(ptLon[i], ptLat[i]);
    if (useCaribSaBarrier) ptCaribSaSide[i] = caribbeanSouthAmericaBarrierSide(ptLon[i], ptLat[i]);
    if (useSaNaBarrier) ptSaNaSide[i] = southAmericaNorthAmericaBarrierSide(ptLon[i], ptLat[i]);
    if (useJapBarrier) ptJapSide[i] = japanArchipelagoBarrierSide(ptLon[i], ptLat[i]);
    if (useCaspBarrier) ptCaspSide[i] = caspianSeaBarrierSide(ptLon[i], ptLat[i]);
  }
  const useAtlBarrier = checkAtlBarrier && hasAtlPos && hasAtlNeg;

  // Tight local kernel bandwidth & maximum influence radius (degrees) scaled cleanly to map region.
  // On modern_2026, use compact Nadaraya-Watson bandwidth so multi-origin cosmopolitan hubs
  // recover their exact local census plurality rather than losing to adjacent single-group neighbors.
  const sigmaDeg = hasModern2026
    ? safeRegion === 'world'
      ? 1.4
      : 0.25
    : safeRegion === 'world'
      ? 3.8
      : granularity === 'subgroup'
        ? 1.55
        : 1.95;
  const maxReachDeg =
    safeRegion === 'world' ||
    safeRegion === 'mena' ||
    safeRegion === 'americas' ||
    safeRegion === 'sub_saharan_africa' ||
    safeRegion === 'east_asia' ||
    safeRegion === 'southeast_asia'
      ? 13.5
      : epoch === 'modern'
        ? 6.0
        : 7.5;
  const maxReachSq = maxReachDeg * maxReachDeg;
  const invTwoSigmaSq = 1 / (2 * sigmaDeg * sigmaDeg);

  const outLandMask = landMask.slice();
  const scores = new Float64Array(gCount);
  const groupSum = new Float64Array(gCount);
  const groupMax = new Float64Array(gCount);
  const groupLocalCount = new Int32Array(gCount);
  const cellCounts = new Int32Array(gCount);
  const channelGrids: Float32Array[] = Array.from({ length: gCount }, () => new Float32Array(totalCells));
  const candIndices: number[] = [];
  const candDistSq: number[] = [];

  // Coarse spatial grid index (cell size >= maxReachDeg in latitude and >= maxReachDeg / cosMidLat
  // in longitude with antimeridian wraparound for global maps) visits strictly the 3x3 neighbor cells
  // around each land pixel for exact KDE parity in O(1) amortized anchor checks per pixel.
  const wrapAntimeridian = safeRegion === 'world';
  const minLonCellDeg = maxReachDeg / cosMidLat;
  const nLonBuckets = Math.max(1, Math.floor(360 / minLonCellDeg));
  const lonBucketDeg = 360 / nLonBuckets;
  const latBucketDeg = maxReachDeg;
  const lonToBucket = (lonVal: number): number => {
    const shifted = (((lonVal + 180) % 360) + 360) % 360;
    const bx = Math.floor(shifted / lonBucketDeg);
    return bx >= nLonBuckets ? nLonBuckets - 1 : bx;
  };
  const latToBucket = (latVal: number): number => Math.floor((latVal + 90) / latBucketDeg);
  const spatialBuckets = new Map<number, number[]>();
  const spatialKey = (bx: number, by: number): number => by * 4096 + bx;
  for (let i = 0; i < ptCount; i++) {
    const key = spatialKey(lonToBucket(ptLon[i]), latToBucket(ptLat[i]));
    let list = spatialBuckets.get(key);
    if (!list) {
      list = [];
      spatialBuckets.set(key, list);
    }
    list.push(i);
  }
  const lonOffsets = nLonBuckets >= 3 ? [-1, 0, 1] : nLonBuckets === 2 ? [0, 1] : [0];

  for (let r = 0; r < rows; r++) {
    const latFrac = rows > 1 ? r / (rows - 1) : 0;
    const lat = bounds.maxLat - latFrac * (bounds.maxLat - bounds.minLat);
    const byCenter = latToBucket(lat);
    for (let c = 0; c < cols; c++) {
      const cellIdx = r * cols + c;
      if (!outLandMask[cellIdx]) continue;
      const lonFrac = cols > 1 ? c / (cols - 1) : 0;
      const lon = bounds.minLon + lonFrac * (bounds.maxLon - bounds.minLon);
      if (maskNonEuropeanMed && isNonEuropeanMedShore(lon, lat)) {
        outLandMask[cellIdx] = 0;
        continue;
      }
      if (maskEuropeanOutsideMena && isEuropeanLandOutsideMena(lon, lat)) {
        outLandMask[cellIdx] = 0;
        continue;
      }
      const cellAtlSide = useAtlBarrier ? atlanticAmericasBarrierSide(lon, lat) : 0;
      const cellHimSide = useHimBarrier ? himalayanBarrierSide(lon, lat) : 0;
      const cellSahulSide = useSahulBarrier ? sahulBarrierSide(lon, lat) : 0;
      const cellMedSide = useMedBarrier ? mediterraneanBarrierSide(lon, lat) : 0;
      const cellArabSide = useArabBarrier ? arabianSeaBarrierSide(lon, lat) : 0;
      const cellRedSeaSide = useRedSeaBarrier ? redSeaBarrierSide(lon, lat) : 0;
      const cellBlackSeaSide = useBlackSeaBarrier ? blackSeaBarrierSide(lon, lat) : 0;
      const cellCaribSide = useCaribBarrier ? caribbeanNorthAmericaBarrierSide(lon, lat) : 0;
      const cellCaribSaSide = useCaribSaBarrier ? caribbeanSouthAmericaBarrierSide(lon, lat) : 0;
      const cellSaNaSide = useSaNaBarrier ? southAmericaNorthAmericaBarrierSide(lon, lat) : 0;
      const cellJapSide = useJapBarrier ? japanArchipelagoBarrierSide(lon, lat) : 0;
      const cellCaspSide = useCaspBarrier ? caspianSeaBarrierSide(lon, lat) : 0;

      scores.fill(0);
      groupSum.fill(0);
      groupMax.fill(0);
      groupLocalCount.fill(0);
      if (hasModern2026) {
        candIndices.length = 0;
        candDistSq.length = 0;
      }
      let minDistSq = Infinity;
      const bxCenter = lonToBucket(lon);

      for (let dby = -1; dby <= 1; dby++) {
        const by = byCenter + dby;
        for (let oi = 0; oi < lonOffsets.length; oi++) {
          let bx = bxCenter + lonOffsets[oi];
          if (wrapAntimeridian) {
            if (bx < 0) bx += nLonBuckets;
            else if (bx >= nLonBuckets) bx -= nLonBuckets;
          } else if (bx < 0 || bx >= nLonBuckets) {
            continue;
          }
          const bucket = spatialBuckets.get(spatialKey(bx, by));
          if (!bucket) continue;
          for (let bi = 0; bi < bucket.length; bi++) {
            const i = bucket[bi];
            if (useAtlBarrier && cellAtlSide !== 0 && ptAtlSide[i] !== 0 && cellAtlSide !== ptAtlSide[i]) {
              continue;
            }
            if (useHimBarrier && cellHimSide !== 0 && ptHimSide[i] !== 0 && cellHimSide !== ptHimSide[i]) {
              continue;
            }
            if (useSahulBarrier && cellSahulSide !== 0 && ptSahulSide[i] !== 0 && cellSahulSide !== ptSahulSide[i]) {
              continue;
            }
            if (useMedBarrier && cellMedSide !== 0 && ptMedSide[i] !== 0 && cellMedSide !== ptMedSide[i]) {
              continue;
            }
            if (useArabBarrier && cellArabSide !== 0 && ptArabSide[i] !== 0 && cellArabSide !== ptArabSide[i]) {
              continue;
            }
            if (useRedSeaBarrier && cellRedSeaSide !== 0 && ptRedSeaSide[i] !== 0 && cellRedSeaSide !== ptRedSeaSide[i]) {
              continue;
            }
            if (useBlackSeaBarrier && cellBlackSeaSide !== 0 && ptBlackSeaSide[i] !== 0 && cellBlackSeaSide !== ptBlackSeaSide[i]) {
              continue;
            }
            if (useCaribBarrier && cellCaribSide !== 0 && ptCaribSide[i] !== 0 && cellCaribSide !== ptCaribSide[i]) {
              continue;
            }
            if (useCaribSaBarrier && cellCaribSaSide !== 0 && ptCaribSaSide[i] !== 0 && cellCaribSaSide !== ptCaribSaSide[i]) {
              continue;
            }
            if (useSaNaBarrier && cellSaNaSide !== 0 && ptSaNaSide[i] !== 0 && cellSaNaSide !== ptSaNaSide[i]) {
              continue;
            }
            if (useJapBarrier && cellJapSide !== 0 && ptJapSide[i] !== 0 && cellJapSide !== ptJapSide[i]) {
              continue;
            }
            if (useCaspBarrier && cellCaspSide !== 0 && ptCaspSide[i] !== 0 && cellCaspSide !== ptCaspSide[i]) {
              continue;
            }
            let dLon = lon - ptLon[i];
            if (wrapAntimeridian && (dLon > 180 || dLon < -180)) dLon = wrapLonDelta(dLon);
            const dx = dLon * cosMidLat;
            const dy = lat - ptLat[i];
            const dSq = dx * dx + dy * dy;
            if (dSq < minDistSq) minDistSq = dSq;
            if (dSq > maxReachSq) continue;
            if (hasModern2026) {
              candIndices.push(i);
              candDistSq.push(dSq);
            } else {
              const gIdx = ptGroupIdx[i];
              const kVal = ptWeight[i] * Math.exp(-dSq * invTwoSigmaSq);
              if (kVal > groupMax[gIdx]) groupMax[gIdx] = kVal;
              groupSum[gIdx] += kVal;
              groupLocalCount[gIdx] += 1;
            }
          }
        }
      }

      if (minDistSq > maxReachSq) continue;

      let bestIdx = -1;
      let bestScore = 0;
      let totalScore = 0;
      if (hasModern2026) {
        // Shifted-Gaussian Nadaraya-Watson kernel regression over fractional anchor shares:
        // sum_i K(x, x_i) * share_{i,g} / sum_i K(x, x_i), immune to underflow and single-group swamping.
        for (let ci = 0; ci < candIndices.length; ci++) {
          const i = candIndices[ci];
          const shifted = candDistSq[ci] - minDistSq;
          const kVal = ptCellWeight[i] * ptShareMean[i] * Math.exp(-shifted * invTwoSigmaSq);
          const gIdx = ptGroupIdx[i];
          scores[gIdx] += kVal;
        }
        for (let g = 0; g < gCount; g++) {
          const s = scores[g];
          if (s <= 0) continue;
          totalScore += s;
          if (s > bestScore) {
            bestScore = s;
            bestIdx = g;
          }
        }
      } else {
        for (let g = 0; g < gCount; g++) {
          if (groupMax[g] <= 0) continue;
          // O(1) sample-size-invariant local score: peak nearest-anchor affinity plus capped mean local KDE.
          // Immune to O(sqrt(N)) swamping so dense neighbors cannot erase adjacent groups on top of their own sites.
          const localMean = groupSum[g] / Math.max(1, groupLocalCount[g]);
          const cappedSupport = Math.min(groupMax[g] * 1.35, localMean * 1.15);
          const s = groupMax[g] * 0.72 + cappedSupport * 0.28;
          scores[g] = s;
          totalScore += s;
          if (s > bestScore) {
            bestScore = s;
            bestIdx = g;
          }
        }
      }

      if (bestIdx >= 0 && totalScore > 1e-9) {
        const invTotal = 1 / totalScore;
        for (let g = 0; g < gCount; g++) {
          if (scores[g] > 0) channelGrids[g][cellIdx] = scores[g] * invTotal;
        }
        const dominance = bestScore * invTotal;
        const proximity = Math.max(0.18, 1 - Math.sqrt(minDistSq) / maxReachDeg);
        const conf = Math.min(1, Math.max(0.12, dominance * 0.65 + proximity * 0.35));
        groupIndexGrid[cellIdx] = bestIdx;
        confidenceGrid[cellIdx] = conf;
        cellCounts[bestIdx] += 1;
      }
    }
  }

  // Extract largest-connected-component interior centroids via 4-neighbor BFS so disconnected
  // hemispheres (e.g. Northern Europe + South Africa Afrikaners) never average labels into the Sahara
  // and never let an isolated 1-site diaspora circle outrank the primary multi-site homeland.
  const cellSiteHits = new Int32Array(totalCells);
  for (let i = 0; i < ptCount; i++) {
    const sc = Math.max(
      0,
      Math.min(cols - 1, Math.round(((ptLon[i] - bounds.minLon) / Math.max(1e-9, bounds.maxLon - bounds.minLon)) * (cols - 1))),
    );
    const sr = Math.max(
      0,
      Math.min(rows - 1, Math.round(((bounds.maxLat - ptLat[i]) / Math.max(1e-9, bounds.maxLat - bounds.minLat)) * (rows - 1))),
    );
    let cellIdx = sr * cols + sc;
    if (!outLandMask[cellIdx]) {
      let bestNb = -1;
      let bestDist = Infinity;
      for (let dr = -1; dr <= 1; dr++) {
        const nr = sr + dr;
        if (nr < 0 || nr >= rows) continue;
        for (let dc = -1; dc <= 1; dc++) {
          const nc = sc + dc;
          if (nc < 0 || nc >= cols) continue;
          const nIdx = nr * cols + nc;
          if (!outLandMask[nIdx]) continue;
          const d2 = dr * dr + dc * dc;
          if (d2 < bestDist) {
            bestDist = d2;
            bestNb = nIdx;
          }
        }
      }
      if (bestNb >= 0) cellIdx = bestNb;
    }
    if (groupIndexGrid[cellIdx] === ptGroupIdx[i]) {
      cellSiteHits[cellIdx] += 1;
    }
  }

  const visited = new Uint8Array(totalCells);
  const bestCompWeight = new Float64Array(gCount);
  const bestCompLon = new Float64Array(gCount);
  const bestCompLat = new Float64Array(gCount);
  const hasCompCentroid = new Uint8Array(gCount);
  const queue = new Int32Array(totalCells);
  const compCells = new Int32Array(totalCells);

  for (let start = 0; start < totalCells; start++) {
    const gIdx = groupIndexGrid[start];
    if (gIdx < 0 || visited[start]) continue;

    let qHead = 0;
    let qTail = 0;
    let compLen = 0;
    visited[start] = 1;
    queue[qTail++] = start;

    let wSum = 0;
    let lonSum = 0;
    let latSum = 0;
    let compSites = 0;

    while (qHead < qTail) {
      const curr = queue[qHead++];
      compCells[compLen++] = curr;
      compSites += cellSiteHits[curr];
      const r = Math.floor(curr / cols);
      const c = curr - r * cols;
      const latFrac = rows > 1 ? r / (rows - 1) : 0;
      const lonFrac = cols > 1 ? c / (cols - 1) : 0;
      const lat = bounds.maxLat - latFrac * (bounds.maxLat - bounds.minLat);
      const lon = bounds.minLon + lonFrac * (bounds.maxLon - bounds.minLon);
      const conf = confidenceGrid[curr];
      const areaCos = Math.max(0.2, Math.cos((lat * Math.PI) / 180));
      const w = conf * conf * areaCos;
      wSum += w;
      lonSum += lon * w;
      latSum += lat * w;

      if (c > 0) {
        const nb = curr - 1;
        if (!visited[nb] && groupIndexGrid[nb] === gIdx) {
          visited[nb] = 1;
          queue[qTail++] = nb;
        }
      }
      if (c + 1 < cols) {
        const nb = curr + 1;
        if (!visited[nb] && groupIndexGrid[nb] === gIdx) {
          visited[nb] = 1;
          queue[qTail++] = nb;
        }
      }
      if (r > 0) {
        const nb = curr - cols;
        if (!visited[nb] && groupIndexGrid[nb] === gIdx) {
          visited[nb] = 1;
          queue[qTail++] = nb;
        }
      }
      if (r + 1 < rows) {
        const nb = curr + cols;
        if (!visited[nb] && groupIndexGrid[nb] === gIdx) {
          visited[nb] = 1;
          queue[qTail++] = nb;
        }
      }
    }

    const compScore = wSum * (1 + compSites * 2.5);
    if (compScore > bestCompWeight[gIdx]) {
      bestCompWeight[gIdx] = compScore;
      const meanLon = lonSum / wSum;
      const meanLat = latSum / wSum;
      // Verify whether arithmetic mean lands inside this component; otherwise snap to best interior cell.
      const meanC = Math.round(((meanLon - bounds.minLon) / Math.max(1e-9, bounds.maxLon - bounds.minLon)) * (cols - 1));
      const meanR = Math.round(((bounds.maxLat - meanLat) / Math.max(1e-9, bounds.maxLat - bounds.minLat)) * (rows - 1));
      const inBoundsMean =
        meanC >= 0 && meanC < cols && meanR >= 0 && meanR < rows && groupIndexGrid[meanR * cols + meanC] === gIdx;

      if (inBoundsMean) {
        bestCompLon[gIdx] = meanLon;
        bestCompLat[gIdx] = meanLat;
      } else {
        let pickLon = meanLon;
        let pickLat = meanLat;
        let bestDist = Infinity;
        for (let k = 0; k < compLen; k++) {
          const cell = compCells[k];
          const r = Math.floor(cell / cols);
          const c = cell - r * cols;
          const latFrac = rows > 1 ? r / (rows - 1) : 0;
          const lonFrac = cols > 1 ? c / (cols - 1) : 0;
          const lat = bounds.maxLat - latFrac * (bounds.maxLat - bounds.minLat);
          const lon = bounds.minLon + lonFrac * (bounds.maxLon - bounds.minLon);
          const dSq = ((lon - meanLon) * cosMidLat) ** 2 + (lat - meanLat) ** 2;
          // Prefer cells fully surrounded by same-group interior neighbors when snapping.
          const isInterior =
            c > 0 &&
            c + 1 < cols &&
            r > 0 &&
            r + 1 < rows &&
            groupIndexGrid[cell - 1] === gIdx &&
            groupIndexGrid[cell + 1] === gIdx &&
            groupIndexGrid[cell - cols] === gIdx &&
            groupIndexGrid[cell + cols] === gIdx;
          const penalty = isInterior ? dSq * 0.72 : dSq;
          if (penalty < bestDist) {
            bestDist = penalty;
            pickLon = lon;
            pickLat = lat;
          }
        }
        bestCompLon[gIdx] = pickLon;
        bestCompLat[gIdx] = pickLat;
      }
      hasCompCentroid[gIdx] = 1;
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
    if (hasCompCentroid[idx]) {
      centroidLon = bestCompLon[idx];
      centroidLat = bestCompLat[idx];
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
    channelGrids,
    landMask: outLandMask,
    groups,
    boundaries,
    methodologyNote: TERRITORY_METHODOLOGY_NOTE,
    elapsedMs: Math.max(1, Math.round(nowMs() - t0)),
  };
}
