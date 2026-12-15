import type { AncientCohort, G25Vector, MapRegionId, WorldScopeId } from './types.js';
import { ANCIENT_COHORTS } from './datasets.js';
import { euclideanDistance } from './solver.js';
import { MAP_REGION_BOUNDS } from './worldGeo.js';
import { filterAncientByScope } from './worldScopes.js';

function nowMs(): number {
  const perf = (globalThis as { readonly performance?: { readonly now?: () => number } }).performance;
  return typeof perf?.now === 'function' ? perf.now() : Date.now();
}

/** Parsed calendar year span in astronomical BCE/CE notation (negative for BCE, positive for CE). */
export interface ParsedDateRange {
  readonly midCe: number;
  readonly minCe: number;
  readonly maxCe: number;
}

/** Single radiocarbon-dated burial site inside a selected chronological window. */
export interface RadiocarbonSiteEntry {
  readonly id: string;
  readonly display: string;
  readonly country: string;
  readonly lat: number;
  readonly lon: number;
  readonly midCe: number;
  readonly minCe: number;
  readonly maxCe: number;
  readonly dateRange: string;
  readonly parentGroup: string;
  readonly subgroup: string;
  readonly n: number;
  readonly yHaplogroups: readonly string[];
  readonly citationId: string;
}

/** One 100-year bin across the continuous -4500 to 1600 CE radiocarbon histogram. */
export interface RadiocarbonHistogramBin {
  readonly startCe: number;
  readonly endCe: number;
  readonly siteCount: number;
  readonly individualCount: number;
}

/** Scientific taphonomic or calibration-curve note tied to a chronological interval. */
export interface TaphonomicNote {
  readonly id: string;
  readonly title: string;
  readonly startCe: number;
  readonly endCe: number;
  readonly activeInWindow: boolean;
  readonly summary: string;
}

export interface RadiocarbonWindowOptions {
  readonly includePeriphery?: boolean;
  readonly region?: MapRegionId;
  readonly cohorts?: readonly AncientCohort[];
  readonly extraAncient?: readonly AncientCohort[];
}

export interface RadiocarbonWindowResult {
  readonly centerYearCe: number;
  readonly halfWindowYears: number;
  readonly windowStartCe: number;
  readonly windowEndCe: number;
  readonly worldScope: WorldScopeId;
  readonly calibrationCurve: 'IntCal20';
  readonly sites: readonly RadiocarbonSiteEntry[];
  readonly densityHistogram: readonly RadiocarbonHistogramBin[];
  readonly taphonomicNotes: readonly TaphonomicNote[];
  readonly totalScopedSites: number;
  readonly totalScopedIndividuals: number;
  readonly elapsedMs: number;
}

export interface ClosestAncientTimelineOptions {
  readonly topK?: number;
  readonly worldScope?: WorldScopeId;
  readonly includePeriphery?: boolean;
  readonly cohorts?: readonly AncientCohort[];
  readonly extraAncient?: readonly AncientCohort[];
}

export interface ClosestAncientTimelineMatch {
  readonly id: string;
  readonly rawKey: string;
  readonly display: string;
  readonly country: string;
  readonly lat: number;
  readonly lon: number;
  readonly midCe: number;
  readonly dateRange: string;
  readonly parentGroup: string;
  readonly subgroup: string;
  readonly n: number;
  readonly distance: number;
  readonly yHaplogroups: readonly string[];
  readonly citationId: string;
}

export interface ClosestAncientTimelineBin {
  readonly binIndex: number;
  readonly startCe: number;
  readonly endCe: number;
  readonly label: string;
  readonly totalSitesInBin: number;
  readonly matches: readonly ClosestAncientTimelineMatch[];
}

export interface ClosestAncientTimelineResult {
  readonly topK: number;
  readonly worldScope: WorldScopeId;
  readonly bins: readonly ClosestAncientTimelineBin[];
  readonly overallClosest: ClosestAncientTimelineMatch | null;
  readonly totalEvaluatedSites: number;
  readonly scientificDisclosure: string;
  readonly elapsedMs: number;
}

/** Start year (CE) of the continuous radiocarbon scrubber and 100-year density histogram. */
export const RADIOCARBON_HISTOGRAM_MIN_CE = -4500 as const;

/** End year (CE) of the continuous radiocarbon scrubber and 100-year density histogram. */
export const RADIOCARBON_HISTOGRAM_MAX_CE = 1600 as const;

/** Width in years of each continuous radiocarbon density histogram bin (61 bins total). */
export const RADIOCARBON_HISTOGRAM_STEP_YEARS = 100 as const;

/** Start year (CE) of the 12-bin closest ancient burial timeline. */
export const TIMELINE_MIN_CE = -4500 as const;

/** End year (CE) of the 12-bin closest ancient burial timeline. */
export const TIMELINE_MAX_CE = 1500 as const;

/** Width in years of each closest ancient burial timeline bin (12 bins total). */
export const TIMELINE_BIN_YEARS = 500 as const;

/** Explicit anti-reification scientific disclosure for closest ancient burial timelines. */
export const CLOSEST_ANCIENT_TIMELINE_DISCLOSURE =
  'Autosomal geometric similarity does not prove direct genealogical descent. Shared ancestral drift, parallel admixture from related source populations, and uneven radiocarbon sampling density can place distant burials near a modern G25 profile without direct ancestor-descendant continuity.';

const TAPHONOMIC_INTERVALS: readonly Omit<TaphonomicNote, 'activeInWindow'>[] = [
  {
    id: 'urnfield_cremation_gap',
    title: 'Urnfield Cremation Gap (1300 to 800 BCE)',
    startCe: -1300,
    endCe: -800,
    summary:
      'Widespread cremation burial rites across Central and Western Europe during the Late Bronze Age Urnfield horizon destroy endogenous skeletal DNA, producing a genuine taphonomic dip in sequenced ancient burials rather than demographic depopulation.',
  },
  {
    id: 'hallstatt_calibration_plateau',
    title: 'Hallstatt Radiocarbon Calibration Plateau (800 to 400 BCE)',
    startCe: -800,
    endCe: -400,
    summary:
      'A flat segment in the IntCal20 atmospheric radiocarbon calibration curve between 800 and 400 BCE compresses calibrated 14C dates across four centuries, widening chronological uncertainty intervals for Early Iron Age Hallstatt and contemporary sites.',
  },
];

const RANGE_DATE_RE =
  /^(?:~|c\.?|ca\.?|circa|cal\.?|approx\.?)?\s*(?:(?:cal\.?\s*)?(AD)\s+)?(\d{1,5})\s*(?:cal\.?\s*)?(BCE|BC|CE|AD|BP)?\s*(?:\bto\b|-)\s*(?:~|c\.?|ca\.?|circa|cal\.?|approx\.?)?\s*(?:(?:cal\.?\s*)?(AD)\s+)?(\d{1,5})\s*(?:cal\.?\s*)?(BCE|BC|CE|AD|BP)?$/i;

const SINGLE_DATE_RE =
  /^(?:~|c\.?|ca\.?|circa|cal\.?|approx\.?)?\s*(?:(?:cal\.?\s*)?(AD)\s+)?(\d{1,5})\s*(?:cal\.?\s*)?(BCE|BC|CE|AD|BP)?$/i;

const SIGNED_RANGE_DATE_RE =
  /^(?:~|c\.?|ca\.?|circa|cal\.?|approx\.?)?\s*(-\d{1,5})\s*(?:\bto\b|-)\s*(?:~|c\.?|ca\.?|circa|cal\.?|approx\.?)?\s*([+-]?\d{1,5})$/i;

const SIGNED_SINGLE_DATE_RE =
  /^(?:~|c\.?|ca\.?|circa|cal\.?|approx\.?)?\s*(-\d{1,5})$/i;

function convertYearWithEra(yearNum: number, eraToken: string): number | null {
  if (!Number.isFinite(yearNum) || yearNum < 0 || yearNum > 50000) return null;
  const era = eraToken.trim().toUpperCase();
  if (era === 'BCE' || era === 'BC') return -yearNum;
  if (era === 'CE' || era === 'AD') return yearNum;
  if (era === 'BP') return 1950 - yearNum;
  return null;
}

/**
 * Deterministic parser for archaeological date ranges and single calibrated dates.
 * Handles formats such as "2500 to 1800 BCE", "2500-2000 calBCE", "2500 cal BCE",
 * "1200 calCE", "2500 calBP", "-2500 to -1800", "-500", "50 BCE to 150 CE",
 * "1348 CE", "~500 CE", and "2500 BP".
 */
export function parseDateRangeMidpointCe(dateRange: string): ParsedDateRange | null {
  if (typeof dateRange !== 'string') return null;
  const cleaned = dateRange.trim().replace(/\s+/g, ' ');
  if (cleaned.length === 0) return null;

  const signedRangeMatch = SIGNED_RANGE_DATE_RE.exec(cleaned);
  if (signedRangeMatch) {
    const rawY1 = Number(signedRangeMatch[1]);
    const rawY2 = Number(signedRangeMatch[2]);
    if (!Number.isFinite(rawY1) || !Number.isFinite(rawY2)) return null;
    const y1 = rawY1 === 0 ? 0 : rawY1;
    const y2 = rawY2 === 0 ? 0 : rawY2;
    const minCe = Math.min(y1, y2);
    const maxCe = Math.max(y1, y2);
    if (minCe < -50000 || maxCe > 2100) return null;
    const mid = (minCe + maxCe) * 0.5;
    return {
      midCe: mid === 0 ? 0 : mid,
      minCe,
      maxCe,
    };
  }

  const signedSingleMatch = SIGNED_SINGLE_DATE_RE.exec(cleaned);
  if (signedSingleMatch) {
    const rawYear = Number(signedSingleMatch[1]);
    if (!Number.isFinite(rawYear) || rawYear < -50000 || rawYear > 2100) return null;
    const year = rawYear === 0 ? 0 : rawYear;
    return {
      midCe: year,
      minCe: year,
      maxCe: year,
    };
  }

  const rangeMatch = RANGE_DATE_RE.exec(cleaned);
  if (rangeMatch) {
    const preEra1 = rangeMatch[1] ?? '';
    const num1 = Number(rangeMatch[2]);
    const postEra1 = rangeMatch[3] ?? '';
    const preEra2 = rangeMatch[4] ?? '';
    const num2 = Number(rangeMatch[5]);
    const postEra2 = rangeMatch[6] ?? '';

    let era1 = (postEra1 || preEra1).trim();
    let era2 = (postEra2 || preEra2).trim();
    if (!era1 && !era2) return null;
    if (!era1) era1 = era2;
    if (!era2) era2 = era1;

    const y1 = convertYearWithEra(num1, era1);
    const y2 = convertYearWithEra(num2, era2);
    if (y1 === null || y2 === null) return null;

    const minCe = Math.min(y1, y2);
    const maxCe = Math.max(y1, y2);
    if (minCe < -50000 || maxCe > 2100) return null;
    return {
      midCe: (minCe + maxCe) * 0.5,
      minCe,
      maxCe,
    };
  }

  const singleMatch = SINGLE_DATE_RE.exec(cleaned);
  if (singleMatch) {
    const preEra = singleMatch[1] ?? '';
    const num = Number(singleMatch[2]);
    const postEra = singleMatch[3] ?? '';
    const era = (postEra || preEra).trim();
    if (!era) return null;
    const year = convertYearWithEra(num, era);
    if (year === null || year < -50000 || year > 2100) return null;
    return {
      midCe: year,
      minCe: year,
      maxCe: year,
    };
  }

  return null;
}

function combineUniqueAncientCohorts(
  base: readonly AncientCohort[],
  extra?: readonly AncientCohort[],
): readonly AncientCohort[] {
  if (!extra || extra.length === 0) return base;
  const seen = new Set<string>();
  const out: AncientCohort[] = [];
  for (let i = 0; i < base.length; i++) {
    const c = base[i];
    if (!seen.has(c.id)) {
      seen.add(c.id);
      out.push(c);
    }
  }
  for (let i = 0; i < extra.length; i++) {
    const c = extra[i];
    if (!seen.has(c.id)) {
      seen.add(c.id);
      out.push(c);
    }
  }
  return out;
}

function formatTimelineBinLabel(startCe: number, endCe: number): string {
  if (startCe < 0 && endCe < 0) {
    return `${Math.abs(startCe)} to ${Math.abs(endCe)} BCE`;
  }
  if (startCe < 0 && endCe === 0) {
    return `${Math.abs(startCe)} BCE to 1 CE`;
  }
  if (startCe < 0 && endCe > 0) {
    return `${Math.abs(startCe)} BCE to ${endCe} CE`;
  }
  const displayStart = startCe === 0 ? 1 : startCe;
  return `${displayStart} to ${endCe} CE`;
}

/**
 * Scan cited ancient burial sites inside a continuous IntCal20 calibrated radiocarbon window
 * `[centerYearCe - halfWindowYears, centerYearCe + halfWindowYears]`, returning matching sites,
 * a 61-bin 100-year density histogram (-4500 to 1600 CE), and explicit taphonomic notes for the
 * Urnfield Cremation Gap (1300 to 800 BCE) and Hallstatt Radiocarbon Calibration Plateau (800 to 400 BCE).
 */
export function computeRadiocarbonWindow(
  centerYearCe: number,
  halfWindowYears: number,
  worldScope: WorldScopeId = 'global',
  options: RadiocarbonWindowOptions = {},
): RadiocarbonWindowResult {
  const t0 = nowMs();
  const safeCenter = Number.isFinite(centerYearCe)
    ? Math.max(RADIOCARBON_HISTOGRAM_MIN_CE, Math.min(RADIOCARBON_HISTOGRAM_MAX_CE, centerYearCe))
    : 0;
  const safeHalf =
    Number.isFinite(halfWindowYears) && halfWindowYears >= 0
      ? Math.min(4000, halfWindowYears)
      : 250;
  const windowStartCe = safeCenter - safeHalf;
  const windowEndCe = safeCenter + safeHalf;

  const combined = combineUniqueAncientCohorts(
    options.cohorts ?? ANCIENT_COHORTS,
    options.extraAncient,
  );
  const scoped =
    worldScope === 'global'
      ? combined
      : filterAncientByScope(combined, worldScope, Boolean(options.includePeriphery));

  const regionBounds =
    options.region && options.region !== 'world' && Object.hasOwn(MAP_REGION_BOUNDS, options.region)
      ? MAP_REGION_BOUNDS[options.region]
      : null;

  const binCount =
    (RADIOCARBON_HISTOGRAM_MAX_CE - RADIOCARBON_HISTOGRAM_MIN_CE) /
    RADIOCARBON_HISTOGRAM_STEP_YEARS;
  const binSites = new Int32Array(binCount);
  const binIndividuals = new Int32Array(binCount);

  const sites: RadiocarbonSiteEntry[] = [];
  let totalScopedSites = 0;
  let totalScopedIndividuals = 0;

  for (let i = 0; i < scoped.length; i++) {
    const c = scoped[i];
    if (
      regionBounds &&
      (c.lon < regionBounds.minLon ||
        c.lon > regionBounds.maxLon ||
        c.lat < regionBounds.minLat ||
        c.lat > regionBounds.maxLat)
    ) {
      continue;
    }
    const parsed = parseDateRangeMidpointCe(c.dateRange);
    if (!parsed) continue;
    const sampleN = Math.max(1, Number.isFinite(c.n) ? Math.round(c.n) : 1);
    totalScopedSites += 1;
    totalScopedIndividuals += sampleN;

    if (
      parsed.midCe >= RADIOCARBON_HISTOGRAM_MIN_CE &&
      parsed.midCe <= RADIOCARBON_HISTOGRAM_MAX_CE
    ) {
      const rawIdx = Math.floor(
        (parsed.midCe - RADIOCARBON_HISTOGRAM_MIN_CE) / RADIOCARBON_HISTOGRAM_STEP_YEARS,
      );
      const binIdx = Math.max(0, Math.min(binCount - 1, rawIdx));
      binSites[binIdx] += 1;
      binIndividuals[binIdx] += sampleN;
    }

    if (parsed.midCe >= windowStartCe && parsed.midCe <= windowEndCe) {
      sites.push({
        id: c.id,
        display: c.display,
        country: c.region,
        lat: c.lat,
        lon: c.lon,
        midCe: parsed.midCe,
        minCe: parsed.minCe,
        maxCe: parsed.maxCe,
        dateRange: c.dateRange,
        parentGroup: c.parentGroup,
        subgroup: c.subgroup,
        n: sampleN,
        yHaplogroups: c.yHaplogroups,
        citationId: c.citationId,
      });
    }
  }

  sites.sort((a, b) => {
    const da = Math.abs(a.midCe - safeCenter);
    const db = Math.abs(b.midCe - safeCenter);
    if (Math.abs(da - db) > 1e-9) return da - db;
    if (b.n !== a.n) return b.n - a.n;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });

  const densityHistogram: RadiocarbonHistogramBin[] = new Array(binCount);
  for (let b = 0; b < binCount; b++) {
    const startCe = RADIOCARBON_HISTOGRAM_MIN_CE + b * RADIOCARBON_HISTOGRAM_STEP_YEARS;
    densityHistogram[b] = {
      startCe,
      endCe: startCe + RADIOCARBON_HISTOGRAM_STEP_YEARS,
      siteCount: binSites[b],
      individualCount: binIndividuals[b],
    };
  }

  const taphonomicNotes: TaphonomicNote[] = TAPHONOMIC_INTERVALS.map(note => ({
    ...note,
    activeInWindow: windowEndCe >= note.startCe && windowStartCe <= note.endCe,
  }));

  return {
    centerYearCe: safeCenter,
    halfWindowYears: safeHalf,
    windowStartCe,
    windowEndCe,
    worldScope,
    calibrationCurve: 'IntCal20',
    sites,
    densityHistogram,
    taphonomicNotes,
    totalScopedSites,
    totalScopedIndividuals,
    elapsedMs: Math.max(1, Math.round(nowMs() - t0)),
  };
}

/**
 * Rank a target G25 profile's top-k (default 3) closest ancient burial matches inside
 * every 500-year chronological bin from 4500 BCE to 1500 CE (12 bins total), paired with
 * an explicit anti-reification scientific disclosure.
 */
export function computeClosestAncientTimeline(
  targetCoords: G25Vector,
  options: ClosestAncientTimelineOptions = {},
): ClosestAncientTimelineResult {
  const t0 = nowMs();
  const topK =
    typeof options.topK === 'number' && Number.isFinite(options.topK)
      ? Math.max(1, Math.min(20, Math.round(options.topK)))
      : 3;
  const worldScope: WorldScopeId = options.worldScope ?? 'global';

  const combined = combineUniqueAncientCohorts(
    options.cohorts ?? ANCIENT_COHORTS,
    options.extraAncient,
  );
  const scoped =
    worldScope === 'global'
      ? combined
      : filterAncientByScope(combined, worldScope, Boolean(options.includePeriphery));

  const binCount = (TIMELINE_MAX_CE - TIMELINE_MIN_CE) / TIMELINE_BIN_YEARS;
  const buckets: ClosestAncientTimelineMatch[][] = Array.from({ length: binCount }, () => []);

  let totalEvaluatedSites = 0;
  let overallClosest: ClosestAncientTimelineMatch | null = null;

  for (let i = 0; i < scoped.length; i++) {
    const c = scoped[i];
    const parsed = parseDateRangeMidpointCe(c.dateRange);
    if (!parsed) continue;
    if (parsed.midCe < TIMELINE_MIN_CE || parsed.midCe > TIMELINE_MAX_CE) continue;

    const rawIdx = Math.floor((parsed.midCe - TIMELINE_MIN_CE) / TIMELINE_BIN_YEARS);
    const binIdx = Math.max(0, Math.min(binCount - 1, rawIdx));
    const distance = euclideanDistance(targetCoords, c.coords);
    if (!Number.isFinite(distance)) continue;

    const match: ClosestAncientTimelineMatch = {
      id: c.id,
      rawKey: c.rawKey,
      display: c.display,
      country: c.region,
      lat: c.lat,
      lon: c.lon,
      midCe: parsed.midCe,
      dateRange: c.dateRange,
      parentGroup: c.parentGroup,
      subgroup: c.subgroup,
      n: Math.max(1, Number.isFinite(c.n) ? Math.round(c.n) : 1),
      distance,
      yHaplogroups: c.yHaplogroups,
      citationId: c.citationId,
    };

    buckets[binIdx].push(match);
    totalEvaluatedSites += 1;

    if (
      overallClosest === null ||
      match.distance < overallClosest.distance ||
      (Math.abs(match.distance - overallClosest.distance) <= 1e-12 && match.n > overallClosest.n)
    ) {
      overallClosest = match;
    }
  }

  const bins: ClosestAncientTimelineBin[] = new Array(binCount);
  for (let b = 0; b < binCount; b++) {
    const startCe = TIMELINE_MIN_CE + b * TIMELINE_BIN_YEARS;
    const endCe = startCe + TIMELINE_BIN_YEARS;
    const list = buckets[b];
    list.sort((a, bItem) => {
      if (Math.abs(a.distance - bItem.distance) > 1e-12) return a.distance - bItem.distance;
      if (bItem.n !== a.n) return bItem.n - a.n;
      return a.id < bItem.id ? -1 : a.id > bItem.id ? 1 : 0;
    });
    bins[b] = {
      binIndex: b,
      startCe,
      endCe,
      label: formatTimelineBinLabel(startCe, endCe),
      totalSitesInBin: list.length,
      matches: list.slice(0, topK),
    };
  }

  return {
    topK,
    worldScope,
    bins,
    overallClosest,
    totalEvaluatedSites,
    scientificDisclosure: CLOSEST_ANCIENT_TIMELINE_DISCLOSURE,
    elapsedMs: Math.max(1, Math.round(nowMs() - t0)),
  };
}
