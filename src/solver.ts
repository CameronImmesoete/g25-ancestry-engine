import {
  G25_DIMENSIONS,
  type AdcPenalty,
  type AdmixtureDiffResult,
  type AdmixtureFitResult,
  type AncientCohort,
  type CompositeVectorResult,
  type CustomPresetSourcesResult,
  type DistanceMatch,
  type G25Vector,
  type GhostOutcome,
  type GranularityMode,
  type GroupCatalogEntry,
  type GroupMixEntry,
  type GroupShare,
  type GroupShareDelta,
  type MapAncestryPiePoint,
  type MapEpoch,
  type MapEpochMeta,
  type MapRegionId,
  type ModelPresetId,
  type ModernPopulation,
  type ReferenceEntry,
  type SourceSample,
  type WorldScopeId,
} from './types.js';
import { ANCIENT_COHORTS, G25_MODEL_PRESETS, MODERN_POPULATIONS } from './datasets.js';
import { averageVectors, foldSearchText, formatG25Line } from './parser.js';
import { MAP_REGION_BOUNDS } from './worldGeo.js';
import {
  epochToPresetIdForScope,
  filterAncientByScope,
  filterModernByScope,
  getPeripheryScopes,
  listModernGroups,
  MODERN_PARENT_GROUP_ORDER,
  MODERN_SUBGROUP_ORDER,
} from './worldScopes.js';

export { listModernGroups };

const SLOT_COUNT = 500;
const ENSEMBLE_RUNS = 16;
export const MAX_SOLVER_SOURCES = 1000;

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

export interface EnsembleGroupSpread {
  readonly group: string;
  readonly mean: number;
  readonly min: number;
  readonly max: number;
  readonly std: number;
}

export interface AdmixtureFitResultWithSpread extends AdmixtureFitResult {
  readonly ensembleSpread?: readonly EnsembleGroupSpread[];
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
): AdmixtureFitResultWithSpread {
  if (sources.length === 0) {
    throw new Error('At least one source sample is required to fit admixture.');
  }

  const boundedSources =
    sources.length > MAX_SOLVER_SOURCES ? sources.slice(0, MAX_SOLVER_SOURCES) : sources;
  const avgWeights = new Float64Array(boundedSources.length);
  const baseSeed = hashTargetSeed(target, adcPenalty);
  const invRuns = 1 / ENSEMBLE_RUNS;

  const groupIndexMap = new Map<string, number>();
  const sourceGroupIdx = new Int32Array(boundedSources.length);
  for (let i = 0; i < boundedSources.length; i++) {
    const grp = boundedSources[i].group;
    let idx = groupIndexMap.get(grp);
    if (idx === undefined) {
      idx = groupIndexMap.size;
      groupIndexMap.set(grp, idx);
    }
    sourceGroupIdx[i] = idx;
  }
  const numGroups = groupIndexMap.size;
  const runGroupShares = new Float64Array(ENSEMBLE_RUNS * numGroups);

  for (let run = 0; run < ENSEMBLE_RUNS; run++) {
    const rng = createSeededRng((baseSeed + Math.imul(run + 1, 2654435761)) >>> 0);
    const runWeights = runSingleSlotSimplex(boundedSources, target, adcPenalty, rng);
    const runOffset = run * numGroups;
    let runSum = 0;
    for (let i = 0; i < boundedSources.length; i++) {
      const w = runWeights[i];
      avgWeights[i] += w * invRuns;
      runGroupShares[runOffset + sourceGroupIdx[i]] += w;
      runSum += w;
    }
    if (runSum > 0 && Math.abs(runSum - 1) > 1e-12) {
      for (let g = 0; g < numGroups; g++) {
        runGroupShares[runOffset + g] /= runSum;
      }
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

  const ensembleSpread: EnsembleGroupSpread[] = presentGroups.map(group => {
    const gIdx = groupIndexMap.get(group) ?? 0;
    let sum = 0;
    let minVal = Infinity;
    let maxVal = -Infinity;
    for (let run = 0; run < ENSEMBLE_RUNS; run++) {
      const val = runGroupShares[run * numGroups + gIdx];
      sum += val;
      if (val < minVal) minVal = val;
      if (val > maxVal) maxVal = val;
    }
    const mean = sum * invRuns;
    let sqDiffSum = 0;
    for (let run = 0; run < ENSEMBLE_RUNS; run++) {
      const diff = runGroupShares[run * numGroups + gIdx] - mean;
      sqDiffSum += diff * diff;
    }
    return {
      group,
      mean,
      min: minVal,
      max: maxVal,
      std: Math.sqrt(sqDiffSum * invRuns),
    };
  });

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
    ensembleSpread,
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

const PRESET_CANONICAL_EPOCH: Readonly<Partial<Record<ModelPresetId, Exclude<MapEpoch, 'modern'>>>> = {
  copper_bronze_europe: 'copper_bronze',
  prehistoric_trb_cw_bb: 'copper_bronze',
  mena_copper_bronze: 'copper_bronze',
  south_asia_bronze: 'copper_bronze',
  east_asia_bronze: 'copper_bronze',
  european_iron_age: 'iron_age',
  mena_iron_age: 'iron_age',
  east_asia_iron_age: 'iron_age',
  migration_period_europe: 'migration',
  mena_migration: 'migration',
  east_asia_migration: 'migration',
  medieval_europe: 'medieval',
  mena_medieval: 'medieval',
  south_asia_medieval: 'medieval',
  east_asia_medieval: 'medieval',
};

const ANCIENT_EPOCHS_LIST: readonly Exclude<MapEpoch, 'modern'>[] = [
  'copper_bronze',
  'iron_age',
  'migration',
  'medieval',
];

/**
 * Build a customized comparison-group source list by subtracting excluded groups from a preset
 * and/or adding any additional cited ancient groups from the corpus (deduplicated by cohort ID).
 * When `includeExtendedForActiveGroups` is true and `extraAncient` is provided, every active
 * preset (and added) group is enriched with up to `maxExtraPerGroup` (default 12) stratified
 * highest-`n` epoch-matched cohorts from `extraAncient` (capped strictly within `MAX_SOLVER_SOURCES`)
 * while keeping default (`includeExtendedForActiveGroups: false`) core-preset parity bit-identical.
 */
export function buildCustomPresetSources(
  presetId: ModelPresetId,
  granularity: GranularityMode,
  options: {
    readonly excludedGroups?: ReadonlySet<string> | readonly string[];
    readonly addedGroups?: readonly string[];
    readonly extraAncient?: readonly AncientCohort[];
    readonly includeExtendedForActiveGroups?: boolean;
    readonly maxExtraPerGroup?: number;
  } = {},
  cohorts: readonly AncientCohort[] = ANCIENT_COHORTS,
): CustomPresetSourcesResult {
  const includeExtended = Boolean(options.includeExtendedForActiveGroups);
  const hasExtra = Boolean(options.extraAncient && options.extraAncient.length > 0);
  const maxExtraPerGroup =
    typeof options.maxExtraPerGroup === 'number' && Number.isFinite(options.maxExtraPerGroup)
      ? Math.max(0, Math.floor(options.maxExtraPerGroup))
      : 12;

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
    if (seenCohortIds.has(src.id)) continue;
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
    const hasExtraMatch =
      includeExtended &&
      hasExtra &&
      maxExtraPerGroup > 0 &&
      (options.extraAncient ?? []).some(
        c =>
          (granularity === 'parent' ? c.parentGroup : c.subgroup) === groupName &&
          !seenCohortIds.has(c.id),
      );
    if (matching.length === 0 && !hasExtraMatch) continue;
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

  if (includeExtended && hasExtra && maxExtraPerGroup > 0) {
    const remainingBudget = Math.max(0, MAX_SOLVER_SOURCES - sources.length);
    if (remainingBudget > 0) {
      const extraAncient = options.extraAncient ?? [];
      const coreEpochsByGroup = new Map<string, Set<Exclude<MapEpoch, 'modern'>>>();
      const presentCoreGroups = new Set<string>();
      for (let i = 0; i < sources.length; i++) {
        const src = sources[i];
        presentCoreGroups.add(src.group);
        const cohort = src.cohort;
        if (!cohort) continue;
        let epSet = coreEpochsByGroup.get(src.group);
        if (!epSet) {
          epSet = new Set<Exclude<MapEpoch, 'modern'>>();
          coreEpochsByGroup.set(src.group, epSet);
        }
        if (cohort.epoch !== undefined) {
          epSet.add(cohort.epoch);
        } else {
          for (let e = 0; e < ANCIENT_EPOCHS_LIST.length; e++) {
            const ep = ANCIENT_EPOCHS_LIST[e];
            if (cohortMatchesEpoch(cohort, ep)) epSet.add(ep);
          }
        }
      }

      const extraByGroup = new Map<string, AncientCohort[]>();
      const seenExtraIds = new Set<string>();
      for (let i = 0; i < extraAncient.length; i++) {
        const c = extraAncient[i];
        if (seenCohortIds.has(c.id) || seenExtraIds.has(c.id)) continue;
        seenExtraIds.add(c.id);
        const gk = granularity === 'parent' ? c.parentGroup : c.subgroup;
        if (excludedSet.has(gk)) continue;
        let bucket = extraByGroup.get(gk);
        if (!bucket) {
          bucket = [];
          extraByGroup.set(gk, bucket);
        }
        bucket.push(c);
      }

      const groupsToEnrich: string[] = [];
      const seenEnrich = new Set<string>();
      for (let i = 0; i < base.groupOrder.length; i++) {
        const g = base.groupOrder[i];
        if (excludedSet.has(g) || seenEnrich.has(g)) continue;
        const bucket = extraByGroup.get(g);
        const hasPresetValidatedExtra =
          bucket !== undefined && bucket.some(c => c.models.includes(presetId));
        if (presentCoreGroups.has(g) || hasPresetValidatedExtra) {
          seenEnrich.add(g);
          groupsToEnrich.push(g);
        }
      }
      for (let i = 0; i < effectiveAdded.length; i++) {
        const g = effectiveAdded[i];
        if (!excludedSet.has(g) && !seenEnrich.has(g)) {
          seenEnrich.add(g);
          groupsToEnrich.push(g);
        }
      }
      for (const g of presentCoreGroups) {
        if (!excludedSet.has(g) && !seenEnrich.has(g)) {
          seenEnrich.add(g);
          groupsToEnrich.push(g);
        }
      }

      const canonicalPresetEpoch = PRESET_CANONICAL_EPOCH[presetId];
      const maxRounds = Math.min(maxExtraPerGroup, remainingBudget);
      const eligibleByGroup: {
        readonly groupName: string;
        readonly eligible: readonly AncientCohort[];
      }[] = [];

      for (let i = 0; i < groupsToEnrich.length; i++) {
        const groupName = groupsToEnrich[i];
        const rawCandidates = extraByGroup.get(groupName);
        if (!rawCandidates || rawCandidates.length === 0) continue;

        const coreEpochs = coreEpochsByGroup.get(groupName);
        let allowedEpochs: ReadonlySet<Exclude<MapEpoch, 'modern'>> | null = null;
        if (addedGroupSet.has(groupName)) {
          allowedEpochs = coreEpochs && coreEpochs.size > 0 ? coreEpochs : null;
        } else if (canonicalPresetEpoch !== undefined) {
          allowedEpochs = new Set([canonicalPresetEpoch]);
        } else if (coreEpochs && coreEpochs.size > 0) {
          allowedEpochs = coreEpochs;
        }

        const eligible: AncientCohort[] = [];
        for (let j = 0; j < rawCandidates.length; j++) {
          const c = rawCandidates[j];
          if (seenCohortIds.has(c.id)) continue;
          if (!c.models.includes(presetId) && allowedEpochs !== null) {
            if (c.epoch !== undefined) {
              if (!allowedEpochs.has(c.epoch)) continue;
            } else if (c.models.length > 0) {
              let epochOk = false;
              for (const ep of allowedEpochs) {
                if (cohortMatchesEpoch(c, ep)) {
                  epochOk = true;
                  break;
                }
              }
              if (!epochOk) continue;
            }
          }
          eligible.push(c);
        }
        if (eligible.length === 0) continue;

        eligible.sort((a, b) => {
          const nDiff = (b.n ?? 1) - (a.n ?? 1);
          if (nDiff !== 0) return nDiff;
          const pDiff =
            (b.models.includes(presetId) ? 1 : 0) - (a.models.includes(presetId) ? 1 : 0);
          if (pDiff !== 0) return pDiff;
          const mDiff = (b.models.length > 0 ? 1 : 0) - (a.models.length > 0 ? 1 : 0);
          if (mDiff !== 0) return mDiff;
          return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
        });

        eligibleByGroup.push({
          groupName,
          eligible: eligible.slice(0, maxRounds),
        });
      }

      // Stratified water-filling allocation across active groups so total sources never
      // overflow MAX_SOLVER_SOURCES or starve later groups mid-alphabet.
      const quotas = new Int32Array(eligibleByGroup.length);
      let allocated = 0;
      for (let round = 0; round < maxRounds && allocated < remainingBudget; round++) {
        let progressed = false;
        for (let gIdx = 0; gIdx < eligibleByGroup.length && allocated < remainingBudget; gIdx++) {
          if (round < eligibleByGroup[gIdx].eligible.length) {
            quotas[gIdx] += 1;
            allocated += 1;
            progressed = true;
          }
        }
        if (!progressed) break;
      }

      for (let gIdx = 0; gIdx < eligibleByGroup.length; gIdx++) {
        const { groupName, eligible } = eligibleByGroup[gIdx];
        const limit = quotas[gIdx];
        for (let j = 0; j < limit; j++) {
          const cohort = eligible[j];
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
    }
  }

  const presentSet = new Set(sources.map(s => s.group));
  const finalAdded = effectiveAdded.filter(g => presentSet.has(g));
  const orderedPresent = new Set<string>();
  const groupOrder: string[] = [];
  for (const g of base.groupOrder) {
    if (!excludedSet.has(g) && !orderedPresent.has(g)) {
      orderedPresent.add(g);
      groupOrder.push(g);
    }
  }
  for (const g of finalAdded) {
    if (!orderedPresent.has(g)) {
      orderedPresent.add(g);
      groupOrder.push(g);
    }
  }
  for (const g of presentSet) {
    if (!orderedPresent.has(g)) {
      orderedPresent.add(g);
      groupOrder.push(g);
    }
  }
  const activeGroups = groupOrder.filter(g => presentSet.has(g));

  return {
    sources,
    groupOrder,
    activeGroups,
    removedGroups,
    addedGroups: finalAdded,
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

/** Ordered metadata for all five supported geographic map epochs. */
export const MAP_EPOCH_METADATA: readonly MapEpochMeta[] = [
  { id: 'modern', label: 'Modern (~2000 CE)', approxDate: '~2000 CE', defaultPresetId: null },
  { id: 'medieval', label: 'Medieval (850 to 1600 CE)', approxDate: '850 to 1600 CE', defaultPresetId: 'medieval_europe' },
  { id: 'migration', label: 'Migration Period (250 to 850 CE)', approxDate: '250 to 850 CE', defaultPresetId: 'migration_period_europe' },
  { id: 'iron_age', label: 'Iron Age (800 BCE to 250 CE)', approxDate: '800 BCE to 250 CE', defaultPresetId: 'european_iron_age' },
  {
    id: 'copper_bronze',
    label: 'Copper & Bronze Age (3600 to 800 BCE; Chalcolithic 4500 to 3600 BCE)',
    approxDate: '3600 to 800 BCE (Chalcolithic 4500 to 3600 BCE)',
    defaultPresetId: 'copper_bronze_europe',
  },
];

/** Map any historical MapEpoch to its canonical ModelPresetId within a WorldScopeId (default: Europe). */
export function epochToPresetId(
  epoch: Exclude<MapEpoch, 'modern'>,
  worldScope: WorldScopeId = 'europe',
): ModelPresetId {
  return epochToPresetIdForScope(epoch, worldScope);
}

/** Infer an explicit regional WorldScopeId when a dedicated regional MapRegionId is passed. */
function inferRegionalScopeFromMapRegion(region: MapRegionId): WorldScopeId | undefined {
  switch (region) {
    case 'mena':
    case 'south_asia':
    case 'east_asia':
    case 'southeast_asia':
    case 'sub_saharan_africa':
    case 'americas':
      return region;
    default:
      return undefined;
  }
}

/**
 * Test whether an AncientCohort belongs to a specific chronological MapEpoch.
 * Honors explicit `cohort.epoch` when set (supporting both European preset cohorts
 * and global non-European cohorts without polluting European admixture presets),
 * falling back to `cohort.models` for core cohorts without an explicit `epoch` field.
 */
export function cohortMatchesEpoch(
  cohort: AncientCohort,
  epoch: Exclude<MapEpoch, 'modern'>,
  includePrehistoric = false,
): boolean {
  if (cohort.epoch !== undefined) {
    if (cohort.epoch === epoch) return true;
    if (
      epoch === 'iron_age' &&
      includePrehistoric &&
      cohort.models.includes('prehistoric_trb_cw_bb')
    ) {
      return true;
    }
    return false;
  }
  const presetId = epochToPresetId(epoch);
  if (epoch === 'iron_age' && includePrehistoric) {
    return (
      cohort.models.includes('european_iron_age') ||
      cohort.models.includes('prehistoric_trb_cw_bb')
    );
  }
  return cohort.models.includes(presetId);
}

/** List distinct groups available inside a specific MapEpoch (Modern or any historical era), optionally scoped to a WorldScopeId. */
export function listEpochGroups(
  epoch: MapEpoch,
  granularity: GranularityMode = 'parent',
  cohorts: readonly AncientCohort[] = ANCIENT_COHORTS,
  modern: readonly ModernPopulation[] = MODERN_POPULATIONS,
  worldScope?: WorldScopeId,
  includePeriphery = false,
): readonly GroupCatalogEntry[] {
  if (epoch === 'modern') {
    return listModernGroups(granularity, modern, worldScope ?? 'global', includePeriphery);
  }
  const effectiveScope = worldScope ?? 'europe';
  const presetId = epochToPresetId(epoch, effectiveScope);
  const preset = G25_MODEL_PRESETS.find(p => p.id === presetId);
  const order: string[] = preset
    ? [...(granularity === 'parent' ? preset.parentOrder : preset.subgroupOrder)]
    : [];
  if (includePeriphery && effectiveScope !== 'global') {
    for (const pScope of getPeripheryScopes(effectiveScope)) {
      const pPresetId = epochToPresetId(epoch, pScope);
      const pPreset = G25_MODEL_PRESETS.find(p => p.id === pPresetId);
      if (pPreset) {
        order.push(...(granularity === 'parent' ? pPreset.parentOrder : pPreset.subgroupOrder));
      }
    }
  }
  const scopedCohorts =
    effectiveScope === 'global'
      ? cohorts
      : filterAncientByScope(cohorts, effectiveScope, includePeriphery);
  const subset = scopedCohorts.filter(c => cohortMatchesEpoch(c, epoch));
  const raw = listAvailableGroups(granularity, subset);
  const byName = new Map(raw.map(item => [item.group, item]));
  const ordered: GroupCatalogEntry[] = [];
  const seen = new Set<string>();
  for (const name of order) {
    const entry = byName.get(name);
    if (entry && !seen.has(name)) {
      seen.add(name);
      ordered.push(entry);
    }
  }
  for (const entry of raw) {
    if (!seen.has(entry.group)) {
      seen.add(entry.group);
      ordered.push(entry);
    }
  }
  return ordered;
}

/**
 * List only the adjacent periphery groups for a `(epoch, granularity, worldScope)`
 * combination, excluding groups already native to `worldScope`.
 */
export function listPeripheryEpochGroups(
  epoch: MapEpoch,
  granularity: GranularityMode = 'parent',
  worldScope: WorldScopeId = 'europe',
  cohorts: readonly AncientCohort[] = ANCIENT_COHORTS,
  modern: readonly ModernPopulation[] = MODERN_POPULATIONS,
): readonly GroupCatalogEntry[] {
  if (worldScope === 'global') return [];
  const nativeSet = new Set(
    listEpochGroups(epoch, granularity, cohorts, modern, worldScope, false).map(g => g.group),
  );
  const combined = listEpochGroups(epoch, granularity, cohorts, modern, worldScope, true);
  return combined.filter(g => !nativeSet.has(g.group));
}

/**
 * Build SourceSample centroids (one representative mean vector per group) for fast
 * multi-point map ancestry pie computation or custom group-mix synthesis across all 5 epochs.
 */
export function buildGroupCentroids(
  sourceEpoch: MapEpoch,
  granularity: GranularityMode,
  options: {
    readonly presetId?: ModelPresetId;
    readonly worldScope?: WorldScopeId;
    readonly includePeriphery?: boolean;
    readonly excludedGroups?: ReadonlySet<string> | readonly string[];
    readonly addedGroups?: readonly string[];
    readonly extraModern?: readonly ModernPopulation[];
    readonly extraAncient?: readonly AncientCohort[];
  } = {},
  cohorts: readonly AncientCohort[] = ANCIENT_COHORTS,
  modern: readonly ModernPopulation[] = MODERN_POPULATIONS,
): readonly SourceSample[] {
  const excludedSet =
    options.excludedGroups instanceof Set
      ? options.excludedGroups
      : new Set(options.excludedGroups ?? []);
  const addedSet = new Set(options.addedGroups ?? []);

  if (sourceEpoch === 'modern') {
    const combinedModern =
      options.extraModern && options.extraModern.length > 0
        ? [...modern, ...options.extraModern]
        : modern;
    const baseScoped =
      options.worldScope && options.worldScope !== 'global'
        ? filterModernByScope(combinedModern, options.worldScope, Boolean(options.includePeriphery))
        : combinedModern;
    const scopedIds = new Set(baseScoped.map(m => m.id));
    const effectiveModern =
      addedSet.size > 0
        ? [
            ...baseScoped,
            ...combinedModern.filter(m => {
              if (scopedIds.has(m.id)) return false;
              const gk = granularity === 'subgroup' ? (m.subgroup ?? m.macroGroup) : m.macroGroup;
              return addedSet.has(gk) || addedSet.has(m.macroGroup);
            }),
          ]
        : baseScoped;
    const grouped = new Map<string, G25Vector[]>();
    for (let i = 0; i < effectiveModern.length; i++) {
      const m = effectiveModern[i];
      const groupKey = granularity === 'subgroup' ? (m.subgroup ?? m.macroGroup) : m.macroGroup;
      if (excludedSet.has(groupKey) || excludedSet.has(m.macroGroup)) continue;
      const list = grouped.get(groupKey);
      if (list) list.push(m.coords);
      else grouped.set(groupKey, [m.coords]);
    }
    const order: readonly string[] =
      granularity === 'subgroup' ? MODERN_SUBGROUP_ORDER : MODERN_PARENT_GROUP_ORDER;
    const out: SourceSample[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < order.length; i++) {
      const group = order[i];
      const vecs = grouped.get(group);
      if (!vecs || vecs.length === 0) continue;
      seen.add(group);
      out.push({
        id: `mod_centroid_${group}`,
        label: `${group}:Centroid`,
        group,
        coords: averageVectors(vecs),
      });
    }
    for (const [group, vecs] of grouped.entries()) {
      if (seen.has(group)) continue;
      out.push({
        id: `mod_centroid_${group}`,
        label: `${group}:Centroid`,
        group,
        coords: averageVectors(vecs),
      });
    }
    return out;
  }

  const effectiveScope = options.worldScope ?? 'europe';
  const presetId = options.presetId ?? epochToPresetId(sourceEpoch, effectiveScope);
  const combinedAncient =
    options.extraAncient && options.extraAncient.length > 0
      ? [...cohorts, ...options.extraAncient]
      : cohorts;
  const mergedAdded = options.includePeriphery && effectiveScope !== 'global'
    ? [
        ...addedSet,
        ...listPeripheryEpochGroups(
          sourceEpoch,
          granularity,
          effectiveScope,
          combinedAncient,
          modern,
        )
          .map(g => g.group)
          .filter(g => !excludedSet.has(g)),
      ]
    : Array.from(addedSet);
  const bundle = buildCustomPresetSources(
    presetId,
    granularity,
    {
      excludedGroups: excludedSet,
      addedGroups: mergedAdded,
    },
    combinedAncient,
  );
  const grouped = new Map<string, G25Vector[]>();
  for (let i = 0; i < bundle.sources.length; i++) {
    const s = bundle.sources[i];
    const list = grouped.get(s.group);
    if (list) list.push(s.coords);
    else grouped.set(s.group, [s.coords]);
  }
  const out: SourceSample[] = [];
  for (const group of bundle.activeGroups) {
    const vecs = grouped.get(group);
    if (!vecs || vecs.length === 0) continue;
    out.push({
      id: `anc_centroid_${group}`,
      label: `${group}:Centroid`,
      group,
      coords: averageVectors(vecs),
    });
  }
  return out;
}

/**
 * Construct an exact normalized 25D synthetic G25 target vector from any user-defined
 * percentage combination of Copper/Bronze, Iron Age, Migration, Medieval, or Modern groups
 * (supporting both `parent` and `subgroup` granularity on all 5 epochs, including Modern).
 */
export function buildCompositeGroupVector(
  entries: readonly GroupMixEntry[],
  sourceEpoch: MapEpoch,
  granularity: GranularityMode = 'parent',
  cohorts: readonly AncientCohort[] = ANCIENT_COHORTS,
  modern: readonly ModernPopulation[] = MODERN_POPULATIONS,
): CompositeVectorResult | null {
  const valid = entries.filter(e => Number.isFinite(e.weight) && e.weight > 0);
  if (valid.length === 0) return null;

  const vectorByGroup = new Map<string, G25Vector>();
  if (sourceEpoch === 'modern') {
    const parentGrouped = new Map<string, G25Vector[]>();
    const subgroupGrouped = new Map<string, G25Vector[]>();
    for (const m of modern) {
      const pList = parentGrouped.get(m.macroGroup);
      if (pList) pList.push(m.coords);
      else parentGrouped.set(m.macroGroup, [m.coords]);
      if (m.subgroup) {
        const sList = subgroupGrouped.get(m.subgroup);
        if (sList) sList.push(m.coords);
        else subgroupGrouped.set(m.subgroup, [m.coords]);
      }
      vectorByGroup.set(m.display, m.coords);
      vectorByGroup.set(m.id, m.coords);
    }
    const primary = granularity === 'subgroup' ? subgroupGrouped : parentGrouped;
    const secondary = granularity === 'subgroup' ? parentGrouped : subgroupGrouped;
    for (const [group, vecs] of secondary.entries()) {
      vectorByGroup.set(group, averageVectors(vecs));
    }
    for (const [group, vecs] of primary.entries()) {
      vectorByGroup.set(group, averageVectors(vecs));
    }
  } else {
    const epochCohorts = cohorts.filter(c => cohortMatchesEpoch(c, sourceEpoch));
    const epochGrouped = new Map<string, G25Vector[]>();
    for (const c of epochCohorts) {
      const g = granularity === 'parent' ? c.parentGroup : c.subgroup;
      const list = epochGrouped.get(g);
      if (list) list.push(c.coords);
      else epochGrouped.set(g, [c.coords]);
    }
    for (const [group, vecs] of epochGrouped.entries()) {
      vectorByGroup.set(group, averageVectors(vecs));
    }
    // Also permit referencing any non-epoch corpus group (e.g., cross-era mix) as fallback
    const allGrouped = new Map<string, G25Vector[]>();
    for (const c of cohorts) {
      const g = granularity === 'parent' ? c.parentGroup : c.subgroup;
      if (vectorByGroup.has(g)) continue;
      const list = allGrouped.get(g);
      if (list) list.push(c.coords);
      else allGrouped.set(g, [c.coords]);
    }
    for (const [group, vecs] of allGrouped.entries()) {
      vectorByGroup.set(group, averageVectors(vecs));
    }
  }

  const resolved: { readonly group: string; readonly weight: number; readonly coords: G25Vector }[] = [];
  let weightSum = 0;
  for (const e of valid) {
    const vec = vectorByGroup.get(e.group);
    if (!vec) continue;
    resolved.push({ group: e.group, weight: e.weight, coords: vec });
    weightSum += e.weight;
  }
  if (resolved.length === 0 || weightSum <= 0) return null;

  const coords = new Array<number>(G25_DIMENSIONS).fill(0);
  const normalizedWeights: GroupMixEntry[] = resolved.map(item => {
    const w = item.weight / weightSum;
    for (let k = 0; k < G25_DIMENSIONS; k++) {
      coords[k] += w * item.coords[k];
    }
    return { group: item.group, weight: w };
  });

  const label = normalizedWeights
    .map(item => `${Math.round(item.weight * 100)}% ${item.group}`)
    .join(' + ');

  return {
    coords: coords as unknown as G25Vector,
    normalizedWeights,
    label,
  };
}

/**
 * Compute deterministic ancestry pie breakdowns for every visible geographic point in any
 * of the 5 map epochs (`modern`, `medieval`, `migration`, `iron_age`, `copper_bronze`),
 * decomposed against any chosen reference epoch (supporting parent/subgroup granularity on Modern too).
 * Uses group centroids + deterministic 4-run simplex optimization so 100+ points run in <80 ms.
 */
export function computeMapAncestryPies(
  mapEpoch: MapEpoch,
  sourceBasis: MapEpoch,
  region: MapRegionId,
  options: {
    readonly granularity?: GranularityMode;
    readonly presetId?: ModelPresetId;
    readonly worldScope?: WorldScopeId;
    readonly includePeriphery?: boolean;
    readonly excludedGroups?: ReadonlySet<string> | readonly string[];
    readonly addedGroups?: readonly string[];
    readonly adcPenalty?: AdcPenalty;
    readonly extraModern?: readonly ModernPopulation[];
    readonly extraAncient?: readonly AncientCohort[];
  } = {},
  cohorts: readonly AncientCohort[] = ANCIENT_COHORTS,
  modern: readonly ModernPopulation[] = MODERN_POPULATIONS,
): readonly MapAncestryPiePoint[] {
  const safeRegion: MapRegionId = Object.hasOwn(MAP_REGION_BOUNDS, region) ? region : 'europe';
  const bounds = MAP_REGION_BOUNDS[safeRegion];
  const granularity = options.granularity ?? 'parent';
  const adcPenalty = options.adcPenalty ?? 0;
  const resolvedScope = options.worldScope ?? inferRegionalScopeFromMapRegion(safeRegion);
  const effectiveModern =
    options.extraModern && options.extraModern.length > 0
      ? [...modern, ...options.extraModern]
      : modern;
  const effectiveCohorts =
    options.extraAncient && options.extraAncient.length > 0
      ? [...cohorts, ...options.extraAncient]
      : cohorts;

  const centroids = buildGroupCentroids(
    sourceBasis,
    granularity,
    {
      presetId:
        options.presetId ??
        (sourceBasis === 'modern' ? undefined : epochToPresetId(sourceBasis, resolvedScope ?? 'europe')),
      worldScope: resolvedScope,
      includePeriphery: options.includePeriphery,
      excludedGroups: options.excludedGroups,
      addedGroups: options.addedGroups,
    },
    effectiveCohorts,
    effectiveModern,
  );
  if (centroids.length === 0) return [];

  const fastFit = (target: G25Vector): { distance: number; slices: readonly { key: string; share: number }[] } => {
    const runs = 4;
    const avgW = new Float64Array(centroids.length);
    const baseSeed = hashTargetSeed(target, adcPenalty);
    for (let run = 0; run < runs; run++) {
      const rng = createSeededRng((baseSeed + Math.imul(run + 1, 2654435761)) >>> 0);
      const rw = runSingleSlotSimplex(centroids, target, adcPenalty, rng);
      for (let i = 0; i < centroids.length; i++) avgW[i] += rw[i] / runs;
    }
    let wSum = 0;
    for (let i = 0; i < avgW.length; i++) wSum += avgW[i];
    const fitted = new Array<number>(G25_DIMENSIONS).fill(0);
    const slices: { key: string; share: number }[] = [];
    for (let i = 0; i < centroids.length; i++) {
      const share = wSum > 0 ? avgW[i] / wSum : 0;
      if (share > 0) {
        for (let k = 0; k < G25_DIMENSIONS; k++) fitted[k] += share * centroids[i].coords[k];
      }
      if (share >= 0.005) slices.push({ key: centroids[i].group, share });
    }
    slices.sort((a, b) => b.share - a.share);
    return { distance: euclideanDistance(fitted, target), slices };
  };

  const inBounds = (lon: number, lat: number): boolean =>
    safeRegion === 'world' ||
    (lon >= bounds.minLon && lon <= bounds.maxLon && lat >= bounds.minLat && lat <= bounds.maxLat);

  if (mapEpoch === 'modern') {
    const out: MapAncestryPiePoint[] = [];
    for (const m of effectiveModern) {
      if (!inBounds(m.lon, m.lat)) continue;
      const res = fastFit(m.coords);
      out.push({
        id: m.id,
        display: m.display,
        country: m.country,
        lat: m.lat,
        lon: m.lon,
        rawKey: m.rawKey,
        coords: m.coords,
        n: m.n,
        groupLabel: granularity === 'subgroup' ? (m.subgroup ?? m.macroGroup) : m.macroGroup,
        distance: res.distance,
        slices: res.slices,
      });
    }
    return out;
  }

  // Historical epoch map points: select cohorts tagged for the requested archaeological era
  const eraCohorts = effectiveCohorts.filter(c => cohortMatchesEpoch(c, mapEpoch));
  const out: MapAncestryPiePoint[] = [];
  for (const c of eraCohorts) {
    if (!inBounds(c.lon, c.lat)) continue;
    const res = fastFit(c.coords);
    out.push({
      id: c.id,
      display: c.display,
      country: c.region,
      lat: c.lat,
      lon: c.lon,
      rawKey: c.rawKey,
      coords: c.coords,
      n: c.n,
      groupLabel: granularity === 'parent' ? c.parentGroup : c.subgroup,
      dateRange: c.dateRange,
      citationId: c.citationId,
      yHaplogroups: c.yHaplogroups,
      distance: res.distance,
      slices: res.slices,
    });
  }
  return out;
}

/** Serialize preset sources into editable Vahaduo-compatible CSV text. */
export function serializeSourcesToText(sources: readonly SourceSample[]): string {
  return sources.map(s => formatG25Line(s.label, s.coords, 6)).join('\n');
}

/** Build the unified Modern + Ancient reference list for closest-population distance ranking. */
export function buildDefaultReferenceList(
  modern: readonly ModernPopulation[] = MODERN_POPULATIONS,
  ancient: readonly AncientCohort[] = ANCIENT_COHORTS,
  options: {
    readonly extraModern?: readonly ModernPopulation[];
    readonly extraAncient?: readonly AncientCohort[];
  } = {},
): readonly ReferenceEntry[] {
  const effectiveModern =
    options.extraModern && options.extraModern.length > 0
      ? [...modern, ...options.extraModern]
      : modern;
  const effectiveAncient =
    options.extraAncient && options.extraAncient.length > 0
      ? [...ancient, ...options.extraAncient]
      : ancient;
  const out: ReferenceEntry[] = [];
  for (const m of effectiveModern) {
    out.push({
      id: m.id,
      rawKey: m.rawKey,
      display: m.display,
      country: m.country,
      period: 'Modern',
      dateRange: 'Present',
      kind: 'modern',
      groupLabel: m.macroGroup,
      citationId: m.citationId,
      n: m.n,
      coords: m.coords,
    });
  }
  for (const a of effectiveAncient) {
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
