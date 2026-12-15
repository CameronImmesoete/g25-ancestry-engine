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
      corpus["citations.ts (269 DOIs), datasets.ts (668 Int16+residual core <=330KB, 22 presets), vectorCodec.ts, shardDecode.ts & corpusShards.ts (7 compact TSV + Int16 Base64 shards, +17,890)"]
      parser["parser.ts & ancestryEstimator.ts (Linear CSV / BOM / Euro comma / ancestry mix estimator)"]
      solver["solver.ts & identifiability.ts (16-run simplex + ensembleSpread + ADC + Ghost + Gram kappa + Frank-Wolfe + qpAdm R export)"]
      pca["pca.ts (10-axis 25D cyclic Jacobi eigensolver + Stress-1/Spearman/dHidden + Prim MST)"]
      kriging["kriging.ts & worldGeo.ts (1:50m 9-region Geo + Net Greater Huber declustered Kriging + LRU Cache)"]
      haplo["haplogroups.ts (22 macro + 39 global subclades, Europe 11/25 default + periphery + Net Greater Kriging)"]
      mig["migration.ts, territories.ts, advancedMaps.ts & chronology.ts (deltaZ Flow + RGB Blend + Hybrid Territories + Predominant Y-DNA + Multi-Epoch Atlas + IntCal20 Chronology)"]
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
- **Holy Grail Cartography, Radiocarbon Chronology, Source Identifiability, 10-Axis PCA & Prim MST, Duo Phasing, mtDNA Caller, Admixture Clock, Sex-Bias Index, Int16 Core Compression & Path Jail (`v1.9.0`):** Expands `src/` to `36` pure TypeScript modules with independent lazy subpath exports (`./advancedMaps`, `./chronology`, `./identifiability`, `./duoPhasing`). Core `src/datasets.ts` encodes all `478` ancient and `190` modern 25D G25 vectors in Int16 Base64 (`CORE_ANCIENT_VECS_B64`, `CORE_MODERN_VECS_B64`) plus 6-decimal micro-residuals (`0`-ULP exact restoration, `dist/datasets.js` `302.7 KB` <= `330 KB`), alongside `7` compact TSV + Int16 Base64 regional shards (`18,558` combined populations: `7,667` modern + `10,891` ancient, `n = 50,353` sequenced individuals, `35/35` non-zero region-by-epoch cells, `3,768` real sequenced ancient Y-DNA shard records, `269` Crossref-verified primary DOIs in `G25_CITATIONS`, `378` unique DOIs across all five exported citation tables, zero orphans). `src/advancedMaps.ts` ships `computeRgbBlendMap`, `computeHybridTerritoryMap` (solid + striped contact zones with contiguous BFS centroid labels), `computePredominantYdnaMap`, and `computeMultiEpochMigrationAtlas` (`autosomal`/`ydna`, `full_chain`/`single_step`, homelands, Bezier arrows, peak surface). `src/chronology.ts` ships `parseDateRangeMidpointCe`, `computeRadiocarbonWindow` (`IntCal20`, `61` 100-year bins `-4500` to `1600 CE`, Urnfield Cremation Gap and Hallstatt Radiocarbon Calibration Plateau notes), and `computeClosestAncientTimeline` (`12` 500-year bins `-4500` to `1500 CE` with anti-reification disclosure). `src/identifiability.ts` and `src/solver.ts` add Gram `kappa(A)`, collinearity detection, 5-point `ADC` sensitivity sparklines, 16-run `ensembleSpread`, exact Frank-Wolfe `findMissingGhostCandidates`, and `buildQpAdmRScript`. `src/pca.ts` upgrades the single-pass Jacobi eigensolver to orthonormal `PC1..PC10` (`PcaModel10`, `projectG25ToPca10`), `computePcaPlaneDiagnostics` (`dHidden`, Kruskal Stress-1, Spearman `rho`), and exact non-cladistic 25D `computePrimMst`. `src/duoPhasing.ts` adds streaming two-genome KING kinship and Mendelian duo phasing with simulated parental G25 ghosts (`analyzeDuoGenomes`), `estimateAdmixtureClock` (`L_min >= 15 cM`, `t <= 12` cap), `23`-clade PhyloTree Build 17 / rCRS `callMtDnaMacroFromGenome` (with explicit 0-`chrMT` AncestryDNA warning), and `computeSexBiasedAdmixtureIndex`. Local agent adapters (`bin/g25-cli.mjs` with `23` commands, `bin/g25-mcp.mjs` with `17` tools, `bin/path-jail.mjs`, and `bin/shard-loader.mjs`) add `identifiability`/`g25_identifiability`, `chronology`/`g25_chronology`, `duo-phase`/`g25_duo_phase`, `atlas`/`g25_migration_atlas`, and Windows-safe `fs.realpathSync.native` `G25_ALLOWED_ROOT` / `--allowed-root` path jail enforcement failing closed with `PATH_OUTSIDE_ALLOWED_ROOT`. Upstream coordinate provenance remains pinned to `MAKEDONAS/MAKEDONAS-G25` commit `4ff94ca6953b30257429405c1f1313372b09ad43` (`2026-12-08`) and AADR `v66.p1` (`10.7910/DVN/FFIDCW`).
- **Governance & Copyright:** All rights reserved; not open source; no license granted (no `LICENSE` file). Squash-only merges, hardened `main` branch protection, four-way Code/Tests/Docs/Plan-STATE contract.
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
