---
title: v1.9.0 Holy Grail Cartography, Radiocarbon Chronology, Source Identifiability, 10-Axis PCA, Duo Phasing, and Native Realpath Path Jail
audience: both
last_reviewed: 2026-12-15
review_cadence_days: 90
owner: CameronImmesoete
---

# v1.9.0 Holy Grail Cartography, Radiocarbon Chronology, Source Identifiability, 10-Axis PCA, Duo Phasing, and Native Realpath Path Jail

## Motivation

`v1.9.0` expands `g25-ancestry-engine` from `32` to `36` pure TypeScript zero-dependency modules while trimming the core dataset bundle size (`dist/datasets.js` at `302.7 KB`, below the `330 KB` ceiling) and adding four independently lazy-loadable subpath exports (`./advancedMaps`, `./chronology`, `./identifiability`, `./duoPhasing`) so downstream web apps pay zero First Load JS cost for frontier features.

1. **Holy Grail Multi-Channel Cartography and Multi-Epoch Migration Atlas (`src/advancedMaps.ts`):**
   - `computeRgbBlendMap`: 2- or 3-channel perceptual RGB ancestry blend Kriging surfaces over Natural Earth 1:50m land polygons across `parent` and `subgroup` granularity, all `5` epochs, and all `7` world regions plus Global, with Net Greater co-location envelope collapse and finite `[0, 1]` channel normalization.
   - `computeHybridTerritoryMap`: dominant-group territory maps supporting solid dominance fills, two-color striped hybrid contact zones (`secondaryShare >= 0.22` and `primaryShare - secondaryShare < 0.16`), fast single-pass multi-channel Net Greater evaluation when more than `20` groups are active, and area-weighted 4-neighbor BFS contiguous cluster centroid label anchors sorted largest-first for collision-free map typography.
   - `computePredominantYdnaMap`: predominant Y-DNA clade and two-color hatched transition zone surfaces (`secondaryShare >= 0.20` and lead margin `< 0.15`) in both `macro` and `subclade` modes with interpretive caveats.
   - `computeMultiEpochMigrationAtlas`: chronological 5-epoch migration arrow atlas (`autosomal` or `ydna`, `full_chain` or `single_step`) deriving earliest-epoch dated homeland origins, curved quadratic Bezier expansion arrows (`distanceKm`, `dateCallout`, `deltaGain`), and a combined 1:50m land-clipped peak background surface directly from cited cohorts.
2. **Continuous IntCal20 Radiocarbon Chronology and Burial Timeline (`src/chronology.ts`):**
   - `parseDateRangeMidpointCe`: deterministic calendar-year parser handling `BCE`/`BC`/`CE`/`AD`/`BP` spans, single dates, and approximate prefixes (`~`, `c.`, `ca.`, `circa`).
   - `computeRadiocarbonWindow`: continuous IntCal20 calibrated radiocarbon window scanner (`-4500` to `1600 CE`) producing matched dated burial sites, a `61`-bin 100-year density histogram, and active interval notes for the Urnfield Cremation Gap (`1300 to 800 BCE`) and Hallstatt Radiocarbon Calibration Plateau (`800 to 400 BCE`).
   - `computeClosestAncientTimeline`: ranks top-`k` closest ancient burial matches across `12` 500-year chronological bins (`-4500` to `1500 CE`) paired with an explicit anti-reification scientific disclosure (`CLOSEST_ANCIENT_TIMELINE_DISCLOSURE`).
3. **Source Identifiability, 16-Run Ensemble Spread, Frank-Wolfe Missing-Ghost Discovery, and `qpAdm` Export (`src/identifiability.ts`, `src/solver.ts`):**
   - `fitAdmixture` (`src/solver.ts`) records per-group `ensembleSpread` (`mean`, `min`, `max`, `std`) across the `16` deterministic 500-slot simplex runs without altering existing fit outputs.
   - `computeSourceIdentifiability` computes the source-panel Gram matrix condition number `kappa(A)` via exact cyclic Jacobi eigendecomposition, effective rank, collinear pair flags (`cosine >= 0.96` or `distance <= 0.025`), risk tier (`low`/`moderate`/`high`), and a 5-point `ADC` sensitivity sparkline across `[0, 0.25, 0.5, 1, 2]`.
   - `findMissingGhostCandidates` performs exact Frank-Wolfe convex-hull polytope descent over candidate ancient cohorts (`dot(r, x_k - y_hat) > 0`, exact step `alpha*`, exact `deltaDist` reduction) to surface missing source lineages.
   - `buildQpAdmRScript` emits a properly escaped, reproducible ADMIXTOOLS 2 (`admixtools::qpadm`) R script contrasting formal allele-frequency `f4`-statistics against 25D G25 geometric simplex projection.
4. **10-Axis 25D Jacobi PCA, Projection Fidelity Diagnostics, and Non-Cladistic Prim MST (`src/pca.ts`):**
   - Extends `fitPcaModel` to emit orthonormal `PC1..PC10` (`components10`, `varianceExplained10`, `variancePct10`, `cumulativeVariance10`, `eigenvalues10`) from the existing single Jacobi eigensolver pass while maintaining 100% backwards compatibility with 4-axis `PcaModel`.
   - Adds `projectG25ToPca10`, `computePcaPlaneDiagnostics` (exact per-point residual hidden distance `dHidden`, global Kruskal Stress-1, and Spearman rank correlation `rho` for any 2D PCA plane), and `computePrimMst` (exact 25D Euclidean Prim Minimum Spanning Tree with `N - 1` edges connecting nearest geometric neighbors without imposing a bifurcating NJ/UPGMA tree onto admixed populations).
5. **Local Two-Genome KING Kinship, Mendelian Duo Phasing, Admixture Clock, mtDNA Macro Caller, and Sex-Biased Index (`src/duoPhasing.ts`):**
   - `analyzeDuoGenomes`: streaming two-file autosomal comparator computing KING kinship `phi` (Manichaikul et al. 2010), relationship classification, contiguous IBS `>= 1` shared segments (`>= 7.0 cM`, `0` IBS0 tolerance), and exact Mendelian duo phasing across the `93`-marker `AIM_PANEL` with simulated parental G25 ghosts and zero raw SNP retention.
   - `estimateAdmixtureClock`: Pool and Nielsen (2009) / Gravel (2012) exponential tract-length estimator (`t_hat = 100 / meanTractCm`) filtering Viterbi short-tract noise below `L_min >= 15 cM` and hard-gating reliability at `t <= 12` generations.
   - `callMtDnaMacroFromGenome`: clean-room `23`-clade PhyloTree Build 17 / rCRS (`NC_012920.1`) mitochondrial macro-clade caller emitting an explicit warning when AncestryDNA v2 files contain `0` `chrMT` lines.
   - `computeSexBiasedAdmixtureIndex`: compares paternal Y-DNA and maternal mtDNA biogeographic horizons against autosomal shares with educational caveats (Goldberg et al. 2017; Karmin et al. 2015).
6. **Exact Core `datasets.ts` Int16 Base64 + Micro-Residual Compression (`src/datasets.ts`):**
   - Compresses all `478` ancient and `190` modern core G25 vectors into `CORE_ANCIENT_VECS_B64` and `CORE_MODERN_VECS_B64` paired with compact 6-decimal micro-residuals, restoring bit-exact `0`-ULP coordinates at module load while cutting `dist/datasets.js` to `309,966` bytes (`302.7 KB`, below the `330 KB` ceiling).
7. **CLI/MCP Parity and Windows-Safe `realpathSync.native` Path Jail (`bin/path-jail.mjs`, `bin/g25-cli.mjs`, `bin/g25-mcp.mjs`):**
   - Expands CLI to `23` commands (`identifiability`, `chronology`, `duo-phase`, `atlas`) and STDIO MCP to `17` tools (`g25_identifiability`, `g25_chronology`, `g25_duo_phase`, `g25_migration_atlas`).
   - Adds shared `bin/path-jail.mjs` supporting `G25_ALLOWED_ROOT` (env) and `--allowed-root` (CLI) via `fs.realpathSync.native`, failing closed with `PATH_OUTSIDE_ALLOWED_ROOT` on traversal, prefix-sibling bypasses, Windows directory junctions, and symlinks with normalized error messages that do not reveal external filesystem existence.

## Verification Plan

- `tests/vectorCodec.test.mjs` verifies Int16 Base64 + 6-decimal micro-residual `0`-ULP exactness across all `478` core ancient and `190` core modern vectors plus `dist/datasets.js <= 330 KB`.
- `tests/engine.test.mjs` verifies all `v1.9.0` modules (`advancedMaps.ts`, `chronology.ts`, `identifiability.ts`, `duoPhasing.ts`, `pca.ts` 10-axis/diagnostics/Prim MST, `solver.ts` `ensembleSpread`), all `23` CLI commands and `17` MCP tools, fail-closed input validation, and `G25_ALLOWED_ROOT` / `--allowed-root` path jail invariants including identical error payloads for existing vs. non-existent out-of-root paths and Windows junction / symlink escapes.
- `npm run check:all` passes all 6 chained local gates (`lint`, `typecheck`, `build`, `test:coverage >= 85%`, `check:policy`, `check:leaks`) with exit code `0`.
