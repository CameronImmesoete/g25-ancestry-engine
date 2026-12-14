import {
  G25_DIMENSIONS,
  type AncientCohort,
  type G25Vector,
  type GranularityMode,
  type ModernPopulation,
  type ParsedSample,
  type PcaModel,
  type PcaPoint,
  type WorldScopeId,
} from './types.js';
import { ANCIENT_COHORTS, MODERN_POPULATIONS } from './datasets.js';
import { filterAncientByScope, filterModernByScope } from './worldScopes.js';

/**
 * Pure-TypeScript exact Jacobi symmetric eigendecomposition for the 25x25
 * sample covariance matrix. Computes top 4 orthonormal principal components
 * and explained variance percentages in ~1 to 2 ms with zero dependencies.
 */
export function fitPcaModel(vectors: readonly G25Vector[]): PcaModel {
  const n = vectors.length;
  const d = G25_DIMENSIONS;

  if (n === 0) {
    throw new Error('Cannot fit PCA on an empty vector set.');
  }

  const mean = new Float64Array(d);
  for (let i = 0; i < n; i++) {
    const v = vectors[i];
    for (let k = 0; k < d; k++) mean[k] += v[k];
  }
  for (let k = 0; k < d; k++) mean[k] /= n;

  // Symmetric covariance matrix C = (1 / n) * X_c^T X_c
  const cov = new Float64Array(d * d);
  for (let i = 0; i < n; i++) {
    const v = vectors[i];
    for (let r = 0; r < d; r++) {
      const dr = v[r] - mean[r];
      const rowOff = r * d;
      for (let c = r; c < d; c++) {
        cov[rowOff + c] += dr * (v[c] - mean[c]);
      }
    }
  }
  const denom = Math.max(1, n - 1);
  for (let r = 0; r < d; r++) {
    for (let c = r; c < d; c++) {
      const val = cov[r * d + c] / denom;
      cov[r * d + c] = val;
      cov[c * d + r] = val;
    }
  }

  // Eigenvector matrix V initialized to identity (column j = eigenvector j)
  const eigVecs = new Float64Array(d * d);
  for (let i = 0; i < d; i++) eigVecs[i * d + i] = 1;

  // Cyclic Jacobi rotations until off-diagonal norm < 1e-13
  const maxSweeps = 60;
  for (let sweep = 0; sweep < maxSweeps; sweep++) {
    let maxOff = 0;
    for (let p = 0; p < d - 1; p++) {
      for (let q = p + 1; q < d; q++) {
        const apq = cov[p * d + q];
        const absApq = Math.abs(apq);
        if (absApq > maxOff) maxOff = absApq;
        if (absApq < 1e-14) continue;

        const app = cov[p * d + p];
        const aqq = cov[q * d + q];
        const tau = (aqq - app) / (2 * apq);
        const t =
          tau >= 0
            ? 1 / (tau + Math.sqrt(1 + tau * tau))
            : -1 / (-tau + Math.sqrt(1 + tau * tau));
        const c = 1 / Math.sqrt(1 + t * t);
        const s = t * c;

        cov[p * d + p] = app - t * apq;
        cov[q * d + q] = aqq + t * apq;
        cov[p * d + q] = 0;
        cov[q * d + p] = 0;

        for (let r = 0; r < d; r++) {
          if (r === p || r === q) continue;
          const arp = cov[r * d + p];
          const arq = cov[r * d + q];
          const nrp = c * arp - s * arq;
          const nrq = s * arp + c * arq;
          cov[r * d + p] = nrp;
          cov[p * d + r] = nrp;
          cov[r * d + q] = nrq;
          cov[q * d + r] = nrq;
        }

        for (let r = 0; r < d; r++) {
          const vrp = eigVecs[r * d + p];
          const vrq = eigVecs[r * d + q];
          eigVecs[r * d + p] = c * vrp - s * vrq;
          eigVecs[r * d + q] = s * vrp + c * vrq;
        }
      }
    }
    if (maxOff < 1e-13) break;
  }

  const pairs: { value: number; col: number }[] = [];
  let totalVar = 0;
  for (let i = 0; i < d; i++) {
    const val = Math.max(0, cov[i * d + i]);
    totalVar += val;
    pairs.push({ value: val, col: i });
  }
  pairs.sort((a, b) => b.value - a.value);

  const components: number[][] = [];
  const variancePct: number[] = [];

  for (let k = 0; k < 4; k++) {
    const col = pairs[k].col;
    const vec = new Array<number>(d);
    // Canonical sign convention: largest-magnitude loading is positive for deterministic axes
    let maxIdx = 0;
    for (let r = 0; r < d; r++) {
      vec[r] = eigVecs[r * d + col];
      if (Math.abs(vec[r]) > Math.abs(vec[maxIdx])) maxIdx = r;
    }
    const sign = vec[maxIdx] < 0 ? -1 : 1;
    for (let r = 0; r < d; r++) vec[r] *= sign;
    components.push(vec);
    variancePct.push(totalVar > 0 ? Number(((pairs[k].value / totalVar) * 100).toFixed(1)) : 0);
  }

  return {
    mean: Array.from(mean),
    components,
    variancePct: [variancePct[0], variancePct[1], variancePct[2], variancePct[3]],
  };
}

/** Project a 25D G25 vector into the fitted 4-axis PCA coordinate space. */
export function projectG25ToPca(
  vector: G25Vector,
  model: PcaModel,
): readonly [number, number, number, number] {
  const out: [number, number, number, number] = [0, 0, 0, 0];
  for (let axis = 0; axis < 4; axis++) {
    const ev = model.components[axis];
    let dot = 0;
    for (let k = 0; k < G25_DIMENSIONS; k++) {
      dot += (vector[k] - model.mean[k]) * ev[k];
    }
    out[axis] = dot;
  }
  return out;
}

/**
 * Fit (or reuse) a 4-axis Jacobi PCA model and project combined Modern, Ancient,
 * and optional user samples without mutating core corpus exports.
 * Pass `worldScope` to fit the PCA natively on a single World Region's cohorts.
 */
export function buildPcaPoints(
  options: {
    readonly model?: PcaModel;
    readonly worldScope?: WorldScopeId;
    readonly granularity?: GranularityMode;
    readonly modern?: readonly ModernPopulation[];
    readonly ancient?: readonly AncientCohort[];
    readonly extraModern?: readonly ModernPopulation[];
    readonly extraAncient?: readonly AncientCohort[];
    readonly userSamples?: readonly ParsedSample[];
    readonly includeModern?: boolean;
    readonly includeAncient?: boolean;
  } = {},
): { readonly model: PcaModel; readonly points: readonly PcaPoint[] } {
  const includeModern = options.includeModern ?? true;
  const includeAncient = options.includeAncient ?? true;
  const granularity = options.granularity ?? 'parent';
  const baseModern = options.modern ?? MODERN_POPULATIONS;
  const baseAncient = options.ancient ?? ANCIENT_COHORTS;
  const rawModern = includeModern
    ? options.extraModern && options.extraModern.length > 0
      ? [...baseModern, ...options.extraModern]
      : baseModern
    : [];
  const rawAncient = includeAncient
    ? options.extraAncient && options.extraAncient.length > 0
      ? [...baseAncient, ...options.extraAncient]
      : baseAncient
    : [];
  const modernList =
    options.worldScope && options.worldScope !== 'global'
      ? filterModernByScope(rawModern, options.worldScope)
      : rawModern;
  const ancientList =
    options.worldScope && options.worldScope !== 'global'
      ? filterAncientByScope(rawAncient, options.worldScope)
      : rawAncient;
  const userList = options.userSamples ?? [];

  let model = options.model;
  if (!model) {
    const fitVecs: G25Vector[] = [];
    for (let i = 0; i < modernList.length; i++) fitVecs.push(modernList[i].coords);
    for (let i = 0; i < ancientList.length; i++) fitVecs.push(ancientList[i].coords);
    if (fitVecs.length === 0) {
      for (let i = 0; i < userList.length; i++) fitVecs.push(userList[i].coords);
    }
    model = fitPcaModel(fitVecs);
  }

  const points: PcaPoint[] = [];
  for (let i = 0; i < modernList.length; i++) {
    const m = modernList[i];
    points.push({
      id: m.id,
      label: m.display,
      subtitle: `${m.country} (Modern)`,
      group: granularity === 'subgroup' ? (m.subgroup ?? m.macroGroup) : m.macroGroup,
      kind: 'modern',
      citationId: m.citationId,
      projected: projectG25ToPca(m.coords, model),
    });
  }
  for (let i = 0; i < ancientList.length; i++) {
    const a = ancientList[i];
    points.push({
      id: a.id,
      label: a.display,
      subtitle: `${a.region} (${a.dateRange}, n=${a.n})`,
      group: granularity === 'subgroup' ? a.subgroup : a.parentGroup,
      kind: 'ancient',
      citationId: a.citationId,
      yHaplogroups: a.yHaplogroups,
      projected: projectG25ToPca(a.coords, model),
    });
  }
  for (let i = 0; i < userList.length; i++) {
    const u = userList[i];
    points.push({
      id: `user_${i}_${u.label}`,
      label: u.label,
      subtitle: u.group || 'User Sample',
      group: u.group || 'User Sample',
      kind: 'user',
      projected: projectG25ToPca(u.coords, model),
    });
  }

  return { model, points };
}
