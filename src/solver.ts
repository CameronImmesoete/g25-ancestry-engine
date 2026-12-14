import {
  G25_DIMENSIONS,
  type AdcPenalty,
  type AdmixtureDiffResult,
  type AdmixtureFitResult,
  type AncientCohort,
  type CustomPresetSourcesResult,
  type DistanceMatch,
  type G25Vector,
  type GhostOutcome,
  type GranularityMode,
  type GroupCatalogEntry,
  type GroupShare,
  type GroupShareDelta,
  type ModelPresetId,
  type ModernPopulation,
  type ReferenceEntry,
  type SourceSample,
} from './types.js';
import { ANCIENT_COHORTS, G25_MODEL_PRESETS, MODERN_POPULATIONS } from './datasets.js';
import { foldSearchText, formatG25Line } from './parser.js';

const SLOT_COUNT = 500;
const ENSEMBLE_RUNS = 16;
export const MAX_SOLVER_SOURCES = 500;

/** Exact Euclidean distance between two 25-dimensional G25 vectors. */
export function euclideanDistance(a: readonly number[], b: readonly number[]): number {
  let sumSq = 0;
  for (let k = 0; k < G25_DIMENSIONS; k++) {
    const d = a[k] - b[k];
    sumSq += d * d;
  }
  return Math.sqrt(sumSq);
}

/** FNV-1a 32-bit deterministic seed derived solely from the numeric target coordinates. */
function hashTargetSeed(target: readonly number[], adc: number): number {
  let hash = 0x811c9dc5;
  const key = `${adc.toFixed(2)}|${target.map(v => v.toFixed(6)).join(',')}`;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** SplitMix32 deterministic PRNG written from scratch for reproducible ensemble runs. */
function createSeededRng(initialSeed: number): () => number {
  let state = initialSeed >>> 0;
  return () => {
    state = (state + 0x9e3779b9) >>> 0;
    let z = state;
    z = Math.imul(z ^ (z >>> 16), 0x85ebca6b) >>> 0;
    z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35) >>> 0;
    return ((z ^ (z >>> 16)) >>> 0) / 4294967296;
  };
}

/**
 * Single deterministic 500-slot simplex optimization run with optional distance-penalty
 * (ADC) regularization via an appended augmented penalty coordinate (exact Euclidean form).
 */
function runSingleSlotSimplex(
  sources: readonly SourceSample[],
  target: G25Vector,
  adcPenalty: AdcPenalty,
  rng: () => number,
): Float64Array {
  const n = sources.length;
  const weights = new Float64Array(n);
  if (n === 0) return weights;
  if (n === 1) {
    weights[0] = 1;
    return weights;
  }

  const dim = adcPenalty > 0 ? G25_DIMENSIONS + 1 : G25_DIMENSIONS;
  const invSlots = 1 / SLOT_COUNT;

  // Build shifted per-slot step vectors: (x_i - target) / SLOT_COUNT
  const shifted: Float64Array[] = new Array(n);
  for (let i = 0; i < n; i++) {
    const src = sources[i].coords;
    const row = new Float64Array(dim);
    let distSq = 0;
    for (let k = 0; k < G25_DIMENSIONS; k++) {
      const diff = src[k] - target[k];
      row[k] = diff * invSlots;
      distSq += diff * diff;
    }
    if (adcPenalty > 0) {
      // Appended penalty column shrinks weights on far sources proportionally to adcPenalty * ||x_i - y||
      row[G25_DIMENSIONS] = Math.sqrt(distSq) * adcPenalty * 0.5 * invSlots;
    }
    shifted[i] = row;
  }

  const slots = new Int32Array(SLOT_COUNT);
  const proposal = new Int32Array(SLOT_COUNT);
  const residual = new Float64Array(dim);
  const candidate = new Float64Array(dim);

  const pickDifferent = (current: number): number => {
    let idx = Math.floor(rng() * n);
    if (idx === current) idx = (idx + 1) % n;
    return idx;
  };

  for (let s = 0; s < SLOT_COUNT; s++) {
    const chosen = Math.floor(rng() * n);
    slots[s] = chosen;
    const vec = shifted[chosen];
    for (let k = 0; k < dim; k++) residual[k] += vec[k];
  }

  let bestObj = 0;
  for (let k = 0; k < dim; k++) bestObj += residual[k] * residual[k];

  const stochasticRounds = Math.min(48, Math.max(4, Math.ceil(n / 3)));
  for (let round = 0; round < stochasticRounds; round++) {
    for (let s = 0; s < SLOT_COUNT; s++) {
      proposal[s] = pickDifferent(slots[s]);
    }
    for (let s = 0; s < SLOT_COUNT; s++) {
      const prevVec = shifted[slots[s]];
      const nextVec = shifted[proposal[s]];
      let nextObj = 0;
      for (let k = 0; k < dim; k++) {
        const val = residual[k] - prevVec[k] + nextVec[k];
        candidate[k] = val;
        nextObj += val * val;
      }
      if (nextObj < bestObj) {
        slots[s] = proposal[s];
        residual.set(candidate);
        bestObj = nextObj;
      }
    }
  }

  // Deterministic active-set slot polish to exact discrete local minimum
  const counts = new Int32Array(n);
  for (let s = 0; s < SLOT_COUNT; s++) counts[slots[s]] += 1;

  const active: { idx: number; count: number }[] = [];
  for (let i = 0; i < n; i++) {
    if (counts[i] > 0) active.push({ idx: i, count: counts[i] });
  }
  active.sort((a, b) => b.count - a.count);

  const QUANT = 1e16;
  let currentScore = Math.round(bestObj * QUANT);
  let improved = true;
  let guard = 0;

  while (improved && guard < 400) {
    improved = false;
    guard += 1;
    for (let i = active.length - 1; i >= 0; i--) {
      if (active[i].count <= 0) continue;
      const fromVec = shifted[active[i].idx];
      for (let j = 0; j < active.length; j++) {
        if (i === j) continue;
        const toVec = shifted[active[j].idx];
        let nextObj = 0;
        for (let k = 0; k < dim; k++) {
          const val = residual[k] - fromVec[k] + toVec[k];
          candidate[k] = val;
          nextObj += val * val;
        }
        const nextScore = Math.round(nextObj * QUANT);
        if (nextScore < currentScore) {
          active[i].count -= 1;
          active[j].count += 1;
          residual.set(candidate);
          currentScore = nextScore;
          improved = true;
          break;
        }
      }
    }
  }

  for (let i = 0; i < active.length; i++) {
    weights[active[i].idx] = active[i].count * invSlots;
  }
  return weights;
}

/**
 * Solve deterministic G25 admixture proportions by averaging 16 seeded 500-slot simplex runs.
 * Identical inputs always yield bit-identical outputs.
 */
export function fitAdmixture(
  sources: readonly SourceSample[],
  target: G25Vector,
  targetLabel = 'Target',
  adcPenalty: AdcPenalty = 0,
  orderedGroups?: readonly string[],
): AdmixtureFitResult {
  if (sources.length === 0) {
    throw new Error('At least one source sample is required to fit admixture.');
  }

  const boundedSources =
    sources.length > MAX_SOLVER_SOURCES ? sources.slice(0, MAX_SOLVER_SOURCES) : sources;
  const avgWeights = new Float64Array(boundedSources.length);
  const baseSeed = hashTargetSeed(target, adcPenalty);
  const invRuns = 1 / ENSEMBLE_RUNS;

  for (let run = 0; run < ENSEMBLE_RUNS; run++) {
    const rng = createSeededRng((baseSeed + Math.imul(run + 1, 2654435761)) >>> 0);
    const runWeights = runSingleSlotSimplex(boundedSources, target, adcPenalty, rng);
    for (let i = 0; i < boundedSources.length; i++) {
      avgWeights[i] += runWeights[i] * invRuns;
    }
  }

  // Normalize strictly to sum === 1 to guard floating-point rounding drift
  let weightSum = 0;
  for (let i = 0; i < avgWeights.length; i++) weightSum += avgWeights[i];
  if (weightSum > 0) {
    for (let i = 0; i < avgWeights.length; i++) avgWeights[i] /= weightSum;
  }

  const fitted = new Array<number>(G25_DIMENSIONS).fill(0);
  const groupTotals = new Map<string, number>();
  const groupCounts = new Map<string, number>();

  for (let i = 0; i < boundedSources.length; i++) {
    const src = boundedSources[i];
    const w = avgWeights[i];
    groupTotals.set(src.group, (groupTotals.get(src.group) ?? 0) + w);
    groupCounts.set(src.group, (groupCounts.get(src.group) ?? 0) + 1);
    if (w > 0) {
      for (let k = 0; k < G25_DIMENSIONS; k++) {
        fitted[k] += w * src.coords[k];
      }
    }
  }

  const fittedCoords = fitted as unknown as G25Vector;
  const distance = euclideanDistance(fittedCoords, target);

  let presentGroups: string[];
  if (orderedGroups) {
    const orderedSet = new Set(orderedGroups);
    presentGroups = [
      ...orderedGroups.filter(g => groupCounts.has(g)),
      ...[...groupCounts.keys()].filter(g => !orderedSet.has(g)),
    ];
  } else {
    presentGroups = [...groupCounts.keys()];
  }

  const shares: GroupShare[] = presentGroups.map(group => ({
    group,
    share: groupTotals.get(group) ?? 0,
    sampleCount: groupCounts.get(group) ?? 0,
  }));

  // Retain all exact weight > 0 entries so Ghost subtraction matches baseFit.shares to machine precision.
  const sampleWeights = boundedSources
    .map((sample, i) => ({ sample, weight: avgWeights[i] }))
    .filter(item => item.weight > 0)
    .sort((a, b) => b.weight - a.weight);

  return {
    targetLabel,
    distance,
    adcPenalty,
    shares,
    sampleWeights,
    fittedCoords,
  };
}

/**
 * Generalized Ghost / Component Subtraction profile:
 * Removes a chosen group's fitted vector contribution from the target and re-models
 * the residual ghost coordinates against the remaining source groups.
 */
export function computeGhostProfile(
  sources: readonly SourceSample[],
  baseFit: AdmixtureFitResult,
  target: G25Vector,
  subtractGroup: string,
  adcPenalty: AdcPenalty = 0,
): GhostOutcome {
  const matching = sources.filter(s => s.group === subtractGroup);
  if (matching.length === 0) {
    return { ok: false, reason: 'group_missing', share: 0 };
  }

  const remaining = sources.filter(s => s.group !== subtractGroup);
  if (remaining.length === 0) {
    return { ok: false, reason: 'no_remaining_sources', share: 1 };
  }

  const weightBySampleId = new Map<string, number>();
  for (const item of baseFit.sampleWeights) {
    weightBySampleId.set(item.sample.id, item.weight);
  }

  let groupShare = 0;
  const removedPart = new Array<number>(G25_DIMENSIONS).fill(0);
  for (const src of matching) {
    const w = weightBySampleId.get(src.id) ?? 0;
    groupShare += w;
    if (w > 0) {
      for (let k = 0; k < G25_DIMENSIONS; k++) {
        removedPart[k] += w * src.coords[k];
      }
    }
  }

  if (groupShare < 0.005) {
    return { ok: false, reason: 'share_too_small', share: groupShare };
  }
  if (groupShare > 0.98) {
    return { ok: false, reason: 'share_too_large', share: groupShare };
  }

  const denom = 1 - groupShare;
  const ghost = new Array<number>(G25_DIMENSIONS);
  for (let k = 0; k < G25_DIMENSIONS; k++) {
    ghost[k] = (target[k] - removedPart[k]) / denom;
  }
  const ghostCoords = ghost as unknown as G25Vector;
  const cleanGroup = subtractGroup.replace(/[^A-Za-z0-9]+/g, '');
  const ghostLabel = `Ghost_Minus${cleanGroup}_${baseFit.targetLabel.replace(/[\s,]+/g, '_')}`;
  const remainingOrder = baseFit.shares.map(s => s.group).filter(g => g !== subtractGroup);
  const ghostFit = fitAdmixture(remaining, ghostCoords, ghostLabel, adcPenalty, remainingOrder);

  return {
    ok: true,
    subtractedGroup: subtractGroup,
    subtractedShare: groupShare,
    ghostLabel,
    ghostCoords,
    ghostFit,
  };
}

/** Build the ordered source sample list for a preset + granularity mode (Parent vs Subgroup). */
export function buildPresetSources(
  presetId: ModelPresetId,
  granularity: GranularityMode,
  cohorts: readonly AncientCohort[] = ANCIENT_COHORTS,
): { readonly sources: readonly SourceSample[]; readonly groupOrder: readonly string[] } {
  const preset = G25_MODEL_PRESETS.find(p => p.id === presetId) ?? G25_MODEL_PRESETS[0];
  const matchedCohorts = cohorts.filter(c => c.models.includes(preset.id));
  const sources: SourceSample[] = matchedCohorts.map(cohort => {
    const group = granularity === 'parent' ? cohort.parentGroup : cohort.subgroup;
    return {
      id: cohort.id,
      label: `${group}:${cohort.rawKey}`,
      group,
      coords: cohort.coords,
      cohort,
    };
  });
  const groupOrder = granularity === 'parent' ? preset.parentOrder : preset.subgroupOrder;
  return { sources, groupOrder };
}

/**
 * Enumerate every distinct ancient comparison group available across the cited corpus
 * for the requested granularity (`parent` or `subgroup`), with cohort and sample counts.
 */
export function listAvailableGroups(
  granularity: GranularityMode,
  cohorts: readonly AncientCohort[] = ANCIENT_COHORTS,
): readonly GroupCatalogEntry[] {
  const byGroup = new Map<string, { parentGroup: string; cohortCount: number; sampleCount: number }>();
  for (let i = 0; i < cohorts.length; i++) {
    const c = cohorts[i];
    const group = granularity === 'parent' ? c.parentGroup : c.subgroup;
    const prev = byGroup.get(group);
    if (prev) {
      prev.cohortCount += 1;
      prev.sampleCount += c.n;
    } else {
      byGroup.set(group, { parentGroup: c.parentGroup, cohortCount: 1, sampleCount: c.n });
    }
  }
  return Array.from(byGroup.entries()).map(([group, stats]) => ({
    group,
    parentGroup: stats.parentGroup,
    cohortCount: stats.cohortCount,
    sampleCount: stats.sampleCount,
  }));
}

/**
 * Build a customized comparison-group source list by subtracting excluded groups from a preset
 * and/or adding any additional cited ancient groups from the corpus (deduplicated by cohort ID).
 */
export function buildCustomPresetSources(
  presetId: ModelPresetId,
  granularity: GranularityMode,
  options: {
    readonly excludedGroups?: ReadonlySet<string> | readonly string[];
    readonly addedGroups?: readonly string[];
  } = {},
  cohorts: readonly AncientCohort[] = ANCIENT_COHORTS,
): CustomPresetSourcesResult {
  const base = buildPresetSources(presetId, granularity, cohorts);
  const excludedSet =
    options.excludedGroups instanceof Set
      ? options.excludedGroups
      : new Set(options.excludedGroups ?? []);
  const addedList = options.addedGroups ?? [];

  const presetGroupSet = new Set(base.groupOrder);
  const removedGroups = base.groupOrder.filter(g => excludedSet.has(g));
  const seenCohortIds = new Set<string>();
  const sources: SourceSample[] = [];

  for (let i = 0; i < base.sources.length; i++) {
    const src = base.sources[i];
    if (excludedSet.has(src.group)) continue;
    seenCohortIds.add(src.id);
    sources.push(src);
  }

  const effectiveAdded: string[] = [];
  const addedGroupSet = new Set<string>();
  for (let i = 0; i < addedList.length; i++) {
    const groupName = addedList[i];
    if (excludedSet.has(groupName) || presetGroupSet.has(groupName) || addedGroupSet.has(groupName)) {
      continue;
    }
    const matching = cohorts.filter(
      c =>
        (granularity === 'parent' ? c.parentGroup : c.subgroup) === groupName &&
        !seenCohortIds.has(c.id),
    );
    if (matching.length === 0) continue;
    addedGroupSet.add(groupName);
    effectiveAdded.push(groupName);
    for (let j = 0; j < matching.length; j++) {
      const cohort = matching[j];
      if (seenCohortIds.has(cohort.id)) continue;
      seenCohortIds.add(cohort.id);
      sources.push({
        id: cohort.id,
        label: `${groupName}:${cohort.rawKey}`,
        group: groupName,
        coords: cohort.coords,
        cohort,
      });
    }
  }

  const groupOrder = [
    ...base.groupOrder.filter(g => !excludedSet.has(g)),
    ...effectiveAdded,
  ];
  const presentSet = new Set(sources.map(s => s.group));
  const activeGroups = groupOrder.filter(g => presentSet.has(g));

  return {
    sources,
    groupOrder,
    activeGroups,
    removedGroups,
    addedGroups: effectiveAdded,
  };
}

/**
 * Compare a customized admixture fit against its unmodified baseline fit to show exact
 * distance change and per-group weight redistribution (e.g. after removing a grabby group).
 */
export function compareAdmixtureFits(
  baseline: AdmixtureFitResult,
  customized: AdmixtureFitResult,
): AdmixtureDiffResult {
  const baseMap = new Map<string, number>();
  for (const item of baseline.shares) baseMap.set(item.group, item.share);
  const customMap = new Map<string, number>();
  for (const item of customized.shares) customMap.set(item.group, item.share);

  const orderedGroups: string[] = [];
  const seen = new Set<string>();
  for (const item of customized.shares) {
    if (!seen.has(item.group)) {
      seen.add(item.group);
      orderedGroups.push(item.group);
    }
  }
  for (const item of baseline.shares) {
    if (!seen.has(item.group)) {
      seen.add(item.group);
      orderedGroups.push(item.group);
    }
  }

  const deltas: GroupShareDelta[] = orderedGroups.map(group => {
    const inBase = baseMap.has(group);
    const inCustom = customMap.has(group);
    const baselineShare = baseMap.get(group) ?? 0;
    const customShare = customMap.get(group) ?? 0;
    const deltaShare = customShare - baselineShare;
    let status: GroupShareDelta['status'];
    if (!inBase && inCustom) status = 'added';
    else if (inBase && !inCustom) status = 'removed';
    else if (Math.abs(deltaShare) >= 0.0005) status = 'changed';
    else status = 'unchanged';
    return { group, baselineShare, customShare, deltaShare, status };
  });

  return {
    distanceDelta: customized.distance - baseline.distance,
    deltas,
  };
}

/** Serialize preset sources into editable Vahaduo-compatible CSV text. */
export function serializeSourcesToText(sources: readonly SourceSample[]): string {
  return sources.map(s => formatG25Line(s.label, s.coords, 6)).join('\n');
}

/** Build the unified Modern + Ancient reference list for closest-population distance ranking. */
export function buildDefaultReferenceList(
  modern: readonly ModernPopulation[] = MODERN_POPULATIONS,
  ancient: readonly AncientCohort[] = ANCIENT_COHORTS,
): readonly ReferenceEntry[] {
  const out: ReferenceEntry[] = [];
  for (const m of modern) {
    out.push({
      id: m.id,
      rawKey: m.rawKey,
      display: m.display,
      country: m.country,
      period: 'Modern',
      dateRange: 'Present',
      kind: 'modern',
      groupLabel: m.macroGroup,
      coords: m.coords,
    });
  }
  for (const a of ancient) {
    out.push({
      id: a.id,
      rawKey: a.rawKey,
      display: `${a.display} (n=${a.n})`,
      country: a.region,
      period: a.period,
      dateRange: a.dateRange,
      kind: 'ancient',
      groupLabel: a.subgroup,
      citationId: a.citationId,
      yHaplogroups: a.yHaplogroups,
      n: a.n,
      coords: a.coords,
    });
  }
  return out;
}

/** Rank reference populations by Euclidean distance to target, with optional period & text filter. */
export function computeClosestPopulations(
  target: G25Vector,
  references: readonly ReferenceEntry[],
  options: { readonly period?: 'all' | 'modern' | 'ancient'; readonly query?: string; readonly limit?: number } = {},
): readonly DistanceMatch[] {
  const period = options.period ?? 'all';
  const query = options.query ? foldSearchText(options.query.trim()) : '';

  const ranked: DistanceMatch[] = [];
  for (let i = 0; i < references.length; i++) {
    const entry = references[i];
    if (period !== 'all' && entry.kind !== period) continue;
    if (query) {
      const hay = foldSearchText(
        `${entry.display} ${entry.country} ${entry.groupLabel} ${entry.period} ${(entry.yHaplogroups ?? []).join(' ')}`,
      );
      if (!hay.includes(query)) continue;
    }
    ranked.push({ entry, distance: euclideanDistance(target, entry.coords) });
  }

  ranked.sort((a, b) => a.distance - b.distance);
  return options.limit ? ranked.slice(0, options.limit) : ranked;
}

/** Format a clean plain-text admixture + closest-populations report for clipboard export. */
export function formatTextReport(
  fit: AdmixtureFitResult,
  presetName: string,
  granularity: GranularityMode,
  closestModern: readonly DistanceMatch[],
  closestAncient: readonly DistanceMatch[],
  ghost?: GhostOutcome | null,
): string {
  const lines: string[] = [];
  const activeFit = ghost && ghost.ok ? ghost.ghostFit : fit;
  lines.push(`Target: ${activeFit.targetLabel}`);
  lines.push(`Model: ${presetName} (${granularity === 'parent' ? 'Parent Groups' : 'Subgroups'}${activeFit.adcPenalty > 0 ? `, ADC ${activeFit.adcPenalty}x` : ''})`);
  lines.push(`Distance: ${(activeFit.distance * 100).toFixed(4)}% / ${activeFit.distance.toFixed(6)}`);
  lines.push('');

  const sortedShares = [...activeFit.shares]
    .filter(s => s.share >= 0.0005)
    .sort((a, b) => b.share - a.share);
  for (const s of sortedShares) {
    lines.push(`${(s.share * 100).toFixed(1)}%  ${s.group}`);
  }

  if (ghost && ghost.ok) {
    lines.push('');
    lines.push(`Subtracted Component: ${ghost.subtractedGroup} (${(ghost.subtractedShare * 100).toFixed(1)}%)`);
    lines.push(formatG25Line(ghost.ghostLabel, ghost.ghostCoords, 6));
  }

  if (closestModern.length > 0) {
    lines.push('');
    lines.push('Closest modern populations:');
    for (const m of closestModern.slice(0, 15)) {
      lines.push(`${m.distance.toFixed(6)}  ${m.entry.display} (${m.entry.country})`);
    }
  }

  if (closestAncient.length > 0) {
    lines.push('');
    lines.push('Closest ancient cohorts:');
    for (const a of closestAncient.slice(0, 15)) {
      lines.push(`${a.distance.toFixed(6)}  ${a.entry.display}`);
    }
  }

  lines.push('');
  lines.push('Generated client-side via immesoete.cam/tools/g25/');
  return lines.join('\n');
}
