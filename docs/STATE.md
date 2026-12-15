---
title: Repository State and Operations Ledger
audience: both
last_reviewed: 2026-12-15
review_cadence_days: 90
owner: CameronImmesoete
---

# Repository State and Operations Ledger

Living summary of the shipped library architecture, verification gates, and governance posture for `CameronImmesoete/g25-ancestry-engine`. See [`docs/QUALITY_CONTRACT.md`](QUALITY_CONTRACT.md) for authoritative quality, security, coverage, and performance floors.

## System Architecture

```mermaid
flowchart LR
    subgraph Engine["src/ (Zero-Dependency Pure TypeScript ESM)"]
      types["types.ts, manifest.ts & worldScopes.ts (8 WorldScopeIds, closed-union taxonomy)"]
      corpus["citations.ts (308 DOIs), datasets.ts (668 Int16+residual core <=330KB, 22 presets), vectorCodec.ts, shardDecode.ts & corpusShards.ts (12 compact TSV + Int16 Base64 shards incl. 5 Europe epoch sub-shards <500KB each, +24,604)"]
      parser["parser.ts & ancestryEstimator.ts (Linear CSV / BOM / Euro comma / ancestry mix estimator)"]
      solver["solver.ts & identifiability.ts (16-run simplex MAX_SOLVER_SOURCES=1000 + precomputed-Gram exact simplex QP & Pies LRU + ensembleSpread + ADC + Ghost + Gram kappa + Frank-Wolfe + qpAdm R export)"]
      pca["pca.ts (10-axis 25D cyclic Jacobi eigensolver + Stress-1/Spearman/dHidden + Prim MST)"]
      kriging["kriging.ts & worldGeo.ts (1:50m 9-region Geo + Net Greater Huber declustered Shared-LU Dual Kriging + LRU Caches)"]
      haplo["haplogroups.ts (22 macro + 39 global subclades, Europe 11/25 default + periphery + Net Greater Kriging)"]
      mig["migration.ts, territories.ts, advancedMaps.ts & chronology.ts (deltaZ Flow + Epoch-Filtered MAX_INBOUNDS_NNLS_SITES=720 RGB Blend + Hybrid Territories + Predominant Y-DNA + Multi-Epoch Atlas + IntCal20 Chronology)"]
      ged["gedmatch.ts & historicalFigures.ts (GEDmatch K13/K15/K36 + 14 Figures)"]
      gen["traitCitations.ts (82 DOIs), traitsCatalog.ts (180 Traits), genome.ts (93 AIM HMM + 28 chrY), duoPhasing.ts (KING + Duo Phasing + mtDNA + Clock + Sex-Bias) & traitMaps.ts (15 Trait Maps)"]
      barrel["index.ts (Public barrel + independent lazy subpaths ./advancedMaps ./chronology ./identifiability ./duoPhasing ./corpusShards)"]
    end

    subgraph Agents["bin/ (Zero-Dependency Local Agent Control)"]
      loader["shard-loader.mjs & path-jail.mjs (Regional shard lazy loader + Windows-safe realpathSync.native path jail)"]
      cli["g25-cli.mjs (23 --json CLI commands + --allowed-root, --scope, --include-periphery & lazy --extended)"]
      mcp["g25-mcp.mjs (STDIO JSON-RPC 2.0 MCP server, 17 tools + G25_ALLOWED_ROOT jail, scope, includePeriphery & lazy extended)"]
    end

    subgraph Gates["Local Verification Gates (npm run check:all)"]
      lint["check-code-hygiene.mjs (SAST + acyclicity)"]
      tsc["tsc --noEmit & clean ESM dist/ build"]
      tests["tests/engine.test.mjs & vectorCodec.test.mjs (unit, fuzz, perf, parity, mutation, coverage)"]
      policy["check-repo-policy.mjs (four-way + anti-license + prose)"]
      leaks["check-public-leaks.mjs (zero leaks + npmjs provenance)"]
    end

    subgraph Consumers["Downstream Consumers"]
      web["immesoete.cam/tools/g25/ & WP-2026-02"]
      node["Node >=22.18 ESM / TypeScript bundlers"]
    end

    types --> corpus --> solver --> kriging
    types --> parser --> solver
    types --> pca
    solver --> barrel
    pca --> barrel
    kriging --> barrel
    barrel --> tsc --> tests
    lint --> tests --> policy --> leaks
    barrel --> web
    tsc --> node
```

## Current Shipped Posture

- **Package & Runtime:** Pure TypeScript ESM package (`"type": "module"`, Node `>=22.18.0`, `.node-version`, `package-lock.json` only). Zero runtime dependencies (`dependencies: {}`). Compiles via strict `NodeNext` `tsc` into `dist/*.js` and `dist/*.d.ts` with zero source maps, and also supports direct TypeScript source consumption by bundlers via pinned Git submodule checkout.
- **Cartographic Truth, Wave 3 Multi-Source Corpus Expansion (`26,368` Cohorts / `62,644` Individuals / `6,001` Y-DNA), `56/56` Global Known Group Pinning, Migration Default, Celtic & Gallic Split, Y-DNA Ancestral Groups, 1-to-4 RGB Blend (`Affinity` Default + `%` Alt), Overlays, `1900`/`2026` Eras, Lazy `367` Historical Figures, & Apache-2.0 Attribution (`v1.11.0`):** Expands `src/` to `52` pure TypeScript modules and splits MENA, South Asia, and East Asia into separate Ancient/Modern sub-shards alongside Europe's 5 epoch sub-shards (`14` leaf sub-shards, every leaf `<= 330.8 KB` raw, `2,915.9 KB` combined raw `<= 3.00 MiB`). Integrates the full `215`-package Poseidon Community Archive (`21,212` rows, `8,181` Y-DNA), `Akbari2026Published` matched strictly via verified DOIs (zero unpublished/simulated cohorts), and `45` audited 2020-2026 peer-reviewed studies to reach `26,368` clean cohorts (`12,250` modern + `14,118` ancient, `62,644` individuals, `6,001` real Y-DNA calls: `4,380` ancient + `1,621` modern, `320` primary DOIs / `431` unique DOIs across 5 tables, zero orphans, zero unmapped countries). Fixes `territories.ts` `O(sqrt(N))` swamping and Sahara centroid drift via `0.5` deg declustered `O(1)` KDE + interior BFS centroids, switches Y-DNA maps to sample-size-weighted pooling + `Ancestral Groups` 3rd granularity (`src/haplogroups.ts`), adds `Gallic & Gallo-Roman` and splits `Continental Celtic` vs `Insular Celtic` (`Brythonic` vs `Gaelic & Pictish`), enforces `56/56` (`100%`) global Known Group Pinning default ON (`src/knownGroupPinning.ts`) and Migration Period default (`DEFAULT_SOURCE_BASIS = 'migration'`), upgrades `computeRgbBlendMap` to `1` to `4` channels with continuous G25 genetic `affinity` as default and `admixture` (`%`) as alt toggle, ships HYDE 3.3 population density (`src/epochDensity.ts`), Natural Earth overlays (`src/naturalOverlays.ts`), `modern_1900`/`modern_2026` eras (`src/alternativeModernEras.ts`), lazy `367` Famous Historical Figures with prominent `SIMULATED BASED ON KNOWN ANCESTRY` badge (`src/historicalFiguresExtended.ts`), monthly single-PR `.github/dependabot.yml`, and `Apache-2.0` + mandatory `NOTICE` + `CITATION.cff` attribution.
- **P0 Zero-Freeze Performance Hotfix: Precomputed-Gram Exact Simplex QP & Shared-LU Multi-Channel Dual Ordinary Kriging (`v1.10.1`):** Eliminates `4.3s to 7.6s` browser freezes across full-shard Map Explore clicks with zero accuracy loss while keeping the `25,272`-population AADR `v66.p1` corpus and all `12` shards (`v1.10.0`) untouched. `src/solver.ts` adds `prepareCentroidSimplex`, `solveCentroidSimplex`, `fastFitCentroidSimplex`, and `clearMapPiesCache`, precomputing the mean-centered source Gram matrix `G_tilde = A_tilde * A_tilde^T` and non-periodic Knuth-hashed spectral Lipschitz bound (with Gershgorin fallback) once per source panel, matching `fitAdmixture`'s exact augmented ADC quadratic objective (`||A w - y||^2 + (0.5 * adc * d . w)^2`) via best-vertex initialization (`sCount = 1`) and an outer active-set KKT Newton / pairwise Frank-Wolfe polish loop to `< 1e-12` duality gap for any `K <= 1000`, guarded `< 1e-5` numerical dust removal, and a bounded `24`-entry full-array dual 32-bit FNV-1a content-hashed, deep-cloned LRU cache in `computeMapAncestryPies`. `src/kriging.ts` upgrades dense solving to reusable partial-pivoting LU (`luFactorize` / `luSolve`), adds optional `skipContours` on `solveScalarKrigingGrid`, and introduces `solveMultiChannelKrigingGrids`, sharing one scale-invariant normalized `(N+1)x(N+1)` LU factorization, `K` dual triangular back-substitutions, and one single land-cell covariance pass across all `K` channels (with weight-keyed IDW fallback strictly for `N < 4` or singular matrices, signed `aggregation: 'max'` bucket preservation, small-`N` `clusterRadiusDeg: 0` fine deduplication, and a `16`-entry LRU cache cleared by `clearKrigingCache`). `src/advancedMaps.ts` wires `solveMultiChannelKrigingGrids` across `computeRgbBlendMap`, `computeHybridTerritoryMap`, `computePredominantYdnaMap`, and per-epoch `computeMultiEpochMigrationAtlas`, removing prior `20`-group and `26`-clade IDW fallback cliffs. `src/migration.ts` passes `skipContours: true` and forwards `extraAncient`/`extraModern` cleanly to hit the shared `computeMapAncestryPies` LRU cache. On the full Europe shard (`3,225` modern + `8,020` ancient), `MigrationFlow` drops `72x` (`6,954 ms` -> `96 ms`), `AncestryPies` subgroup drops `91x` (`4,335 ms` -> `48 ms`), `MigrationArrowAtlas` drops `17x` (`2,500 ms` -> `147 ms`), `HybridTerritories` subgroup drops `13.6x` (`1,127 ms` -> `83 ms`), and `RgbBlend` drops `15.7x` (`660 ms` -> `42 ms`).
- **Massive All-Epoch Corpus Expansion, 5 Europe Epoch Sub-Shards, Epoch-Filtered Viewport Bucketing & Stratified Solver Enrichment (`v1.10.0`):** Expands `src/` to `41` pure TypeScript modules by splitting European extended data into `5` independently lazy-loadable epoch sub-shards (`./shardEuropeCopperBronze`, `./shardEuropeIronAge`, `./shardEuropeMigration`, `./shardEuropeMedieval`, `./shardEuropeModern`) behind `loadRegionShard(scope, epoch?)` while preserving thin `1.3 KB` `./shardEurope` aggregator compatibility. Core `src/datasets.ts` stays bit-identical (`478` ancient + `190` modern Int16 Base64 + 6-decimal micro-residuals, `dist/datasets.js` `302.7 KB <= 330 KB`), while the `12` compiled `dist/shard*.js` files total `2,834,020` bytes (`2,767.6 KB` / `2.703 MiB` raw, `1.321 MiB` gzipped) with every single shard tightened strictly `< 500 KB` raw (largest `dist/shardEastAsia.js` `435,626` bytes / `425.4 KB`, down from `1.25 MB`). Scales the verified cited corpus to `25,272` populations (`12,458` modern + `12,814` ancient: `4,127` Copper & Bronze Age, `3,030` Iron Age, `2,860` Migration Period, `2,797` Medieval; `n = 57,067` sequenced individuals, `35/35` non-zero region-by-epoch cells, `3,806` real sequenced ancient Y-DNA shard records, `308` Crossref-verified primary DOIs in `G25_CITATIONS`, `417` unique DOIs across all five exported citation tables, zero orphans) audited by a 6-layer AADR `v66.p1` QC pipeline. `src/advancedMaps.ts` fixes cross-epoch spatial eviction by pre-filtering core and `extraAncient` cohorts by `epoch` prior to `capExtraTargetsForViewport`, raising `MAX_INBOUNDS_NNLS_SITES` to `720` with `0.65` deg regional (`4.0` deg global) declustering. `src/solver.ts` raises `MAX_SOLVER_SOURCES` to `1000`, aligns canonical `MAP_EPOCH_METADATA` boundaries, and adds optional `includeExtendedForActiveGroups` / `maxExtraPerGroup` stratified enrichment to `buildCustomPresetSources` while keeping default core-preset output bit-identical. Retains all `v1.9.0` capabilities (`src/advancedMaps.ts` RGB Blend, Hybrid Territory, Predominant Y-DNA, Multi-Epoch Atlas; `src/chronology.ts` IntCal20 radiocarbon window and burial timeline; `src/identifiability.ts` Gram `kappa(A)`, 5-point ADC sparkline, 16-run `ensembleSpread`, Frank-Wolfe ghost discovery, and `qpAdm` R export; `src/pca.ts` orthonormal `PC1..PC10`, plane fidelity diagnostics, and 25D Prim MST; `src/duoPhasing.ts` KING kinship, Mendelian duo phasing, admixture clock, `23`-clade mtDNA caller, and sex-bias index; `bin/g25-cli.mjs` `23` commands and `bin/g25-mcp.mjs` `17` tools at `v1.10.1` with `fs.realpathSync.native` `G25_ALLOWED_ROOT` path jail). Upstream coordinate provenance remains pinned to `MAKEDONAS/MAKEDONAS-G25` commit `4ff94ca6953b30257429405c1f1313372b09ad43` (`2026-12-08`) and AADR `v66.p1` (`10.7910/DVN/FFIDCW`).
- **Governance & Licensing:** Open-source **Apache-2.0** (`LICENSE`) with mandatory Section 4(d) attribution (`NOTICE` crediting Cam Immesoete and `https://immesoete.cam`) plus `CITATION.cff`. Monthly single-PR `.github/dependabot.yml` (`open-pull-requests-limit: 1`). Squash-only merges, hardened `main` branch protection, four-way Code/Tests/Docs/Plan-STATE contract.
- **CI Policy:** Personal-local model. GitHub Actions is disabled; `npm run check:all` and `gitleaks protect --staged --no-banner` are the authoritative local gates.

## Local Verification Gate Table

| Gate | Command | Scope |
|---|---|---|
| Combined gate | `npm run check:all` | Chains `lint`, `typecheck`, `build`, `test:coverage`, `check:policy`, and `check:leaks` |
| Static hygiene & SAST | `npm run lint` | Zero React/Next/DOM/network/Node imports, zero `eval`/`any`/`console.*`, valid `.js` ESM specifiers, zero circular imports |
| Type check | `npm run typecheck` | Strict TypeScript (`NodeNext`, `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`) |
| ESM build | `npm run build` | Clean `dist/*.js` and `dist/*.d.ts` emission with zero source maps |
| Multi-dimension test & coverage | `npm run test:coverage` | Unit, integration, 18-row empirical parity benchmark, schema/contract, property/fuzz, performance budgets, determinism, mutation/false-green, and `>= 85%` line/function coverage |
| Repo governance & prose policy | `npm run check:policy` | Required four-way files, anti-license posture, zero runtime deps, `check:all` ratchet, YAML frontmatter on `docs/**/*.md`, writing style, safe-if-public doc checks |
| Public leak & provenance scan | `npm run check:leaks` | Secrets, tokens, private keys, AWS ARNs, `.env`, local OS paths, enterprise hosts, private feeds, unexpected emails, `sourceMappingURL`, and `100%` `https://registry.npmjs.org/` lockfile provenance with integrity hashes |
| Staged secret scan | `gitleaks protect --staged --no-banner` | Pre-push staged Git secret verification |
