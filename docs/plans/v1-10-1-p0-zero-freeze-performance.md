---
title: v1.10.1 P0 Zero-Freeze Performance Hotfix (Precomputed-Gram Simplex QP and Shared-LU Dual Kriging)
audience: both
last_reviewed: 2026-12-15
review_cadence_days: 90
owner: CameronImmesoete
---

# v1.10.1 P0 Zero-Freeze Performance Hotfix

## Problem Statement

On the `v1.10.0` `25,272`-cohort corpus, clicking Map Explore tabs on the full Europe shard (`3,225` modern + `8,020` ancient) froze desktop browsers for `4.3s to 7.0s`:

1. `computeMapAncestryPies` solved each target point independently using 4-run x 500-slot stochastic coordinate descent (`~1.2 ms` per target across `3,300 to 5,400` targets).
2. `src/advancedMaps.ts` (`computeHybridTerritoryMap`, `computeRgbBlendMap`, `computePredominantYdnaMap`, `computeMultiEpochMigrationAtlas`) ran `K` separate declustering passes, `K` separate `O(N^3)` Kriging matrix solves, `K` separate land-cell `Math.sqrt` covariance passes, and `K` unused Marching Squares contour extractions, falling back to Gaussian/IDW above `20` groups or `26` clades.

## Mathematical Architecture

1. **Precomputed Mean-Centered Gram Exact Simplex QP (`src/solver.ts`):**
   - `prepareCentroidSimplex` precomputes `G = A * A^T`, panel mean `a_bar`, mean-centered `G_tilde = A_tilde * A_tilde^T`, squared norms, and spectral Lipschitz bound `L = lambda_max(2 * G_tilde)` via non-periodic Knuth-hashed power iteration with exact Gershgorin fallback once per source set (simplex invariance `||A w - y||^2 === ||A_tilde w - y_tilde||^2` reduces conditioning by ~`100x`).
   - `solveCentroidSimplex` minimizes `fitAdmixture`'s exact augmented ADC quadratic objective `||A w - y||_2^2 + (p^T w)^2` where `p_i = 0.5 * adcPenalty * ||a_i - y||_2` via exact best-vertex initialization (`sCount = 1`) and an outer polish loop alternating exact active-set KKT Newton solves (bounded naturally by Caratheodory's theorem at `<= 27` active coordinates for `D = 25 + 1`) with bounded `O(K)` pairwise Frank-Wolfe bursts on singular or oversized faces until duality gap `<= 1e-12`, followed by optimality-guarded `< 1e-5` numerical dust removal and `O(s * K)` Euclidean distance evaluation from `G_tilde`.
   - `computeMapAncestryPies` wires `prepareCentroidSimplex` + `solveCentroidSimplex` behind a bounded `24`-entry full-array dual 32-bit FNV-1a content-hashed LRU cache (`clearMapPiesCache`) that deep-clones points and slice arrays on both store and hit.

2. **Shared-LU Multi-Channel Dual Ordinary Kriging (`src/kriging.ts`, `src/advancedMaps.ts`, `src/migration.ts`):**
   - `luFactorize` / `luSolve` factorize the shared normalized `(N+1)x(N+1)` spherical-variogram covariance matrix once (`O(N^3 / 3)`). Because positive sill scaling cancels identically in Ordinary Kriging (`sum(w) = 1`), all `K` channels solve via `K` `O(N^2)` dual back-substitutions and evaluate in one geometric land-cell pass computing `cov(cell, anchor_i)` once per cell.
   - `solveMultiChannelKrigingGrids` replaces per-channel Kriging loops and removes the `20`-group and `26`-clade IDW fallback cliffs in `src/advancedMaps.ts`, retaining single-pass IDW fallback strictly for `N < 4` anchors or singular systems.
   - `solveScalarKrigingGrid` accepts optional `skipContours: true` for contourless callers such as `src/migration.ts`.

## Verification

- All 6 chained gates in `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage`, `check:policy`, `check:leaks`) pass with `0` findings.
- Unit tests verify exact objective parity across `adc = 0, 0.25, 0.5, 1, 2`, duality gap `< 1e-10`, direct primal-vs-dual Ordinary Kriging equivalence `< 1e-6`, single shared LU factorization (`luFactorizations === 1`), safe IDW fallback (`N < 4`), and sub-second latency ceilings on the full Europe shard.
