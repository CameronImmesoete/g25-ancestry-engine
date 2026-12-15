---
title: Repository State and Operations Ledger
audience: both
last_reviewed: 2026-12-14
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
      corpus["citations.ts (251 DOIs), datasets.ts (625 core, 22 presets), vectorCodec.ts & corpusShards.ts (7 Int16 Base64 shards, +14,124)"]
      parser["parser.ts & ancestryEstimator.ts (Linear CSV / BOM / Euro comma / ancestry mix estimator)"]
      solver["solver.ts (16-run simplex + ADC + Ghost + scope-aware 5-epoch pies)"]
      pca["pca.ts (25D cyclic Jacobi eigensolver + scope-aware buildPcaPoints)"]
      kriging["kriging.ts & worldGeo.ts (1:50m 9-region Geo + Huber declustered Kriging + LRU Cache)"]
      haplo["haplogroups.ts (22 macro + 39 global subclades, Europe 11/25 default + multi-select Kriging)"]
      mig["migration.ts & territories.ts (deltaZ Flow Vectors + People Groups)"]
      ged["gedmatch.ts & historicalFigures.ts (GEDmatch K13/K15/K36 + 14 Figures)"]
      gen["traitsCatalog.ts & genome.ts (93 AIM HMM + 28 chrY + 45 Traits)"]
      barrel["index.ts (Lightweight public barrel; ./corpusShards & ./extendedCorpus lazy subpaths)"]
    end

    subgraph Agents["bin/ (Zero-Dependency Local Agent Control)"]
      cli["g25-cli.mjs (18 --json CLI commands + --scope & lazy --extended)"]
      mcp["g25-mcp.mjs (STDIO JSON-RPC 2.0 MCP server, 12 tools + scope & lazy extended)"]
    end

    subgraph Gates["Local Verification Gates (npm run check:all)"]
      lint["check-code-hygiene.mjs (SAST + acyclicity)"]
      tsc["tsc --noEmit & clean ESM dist/ build"]
      tests["tests/engine.test.mjs (unit, fuzz, perf, parity, mutation, coverage)"]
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
- **Seven World Regions, AADR v66.p1 Global Scale-Up, and Seven Int16 Base64 Regional Shards (`v1.7.0`):** Core barrel bundles `435` strictly single-epoch site-geolocated ancient cohorts across `7` world regions (`0` cross-epoch overlap: `102` Copper & Bronze Age, `158` Iron Age, `86` Migration Period, `89` Medieval; all `298` European core cohorts and `7` European presets bit-identical to `v1.5.0`/`v1.6.0`) and `190` core modern anchors (`136` Europe, `21` MENA including Ashkenazi and Sephardic Jewish anchors, `6` South Asia, `9` East Asia, `6` Southeast Asia & Oceania, `7` Sub-Saharan Africa, `5` Americas), all using frozen closed unions (`31` `ModernParentGroup` and `54` `ModernSubgroup`, zero duplicate or vague geographic labels) and `22` `G25_MODEL_PRESETS` (`7` European + `15` regional and global macro presets). Pure-TypeScript zero-dependency fixed-point codec (`src/vectorCodec.ts`, `G25_INT16_SCALE = 40_000`, max quantization error `1.25e-5`) packs `7` regional shards (`src/shardEurope.ts`, `src/shardMena.ts`, `src/shardSouthAsia.ts`, `src/shardEastAsia.ts`, `src/shardSoutheastAsia.ts`, `src/shardSubSaharanAfrica.ts`, `src/shardAmericas.ts`, compiled sum `2,440,711` bytes / `2,383.5 KB` across all 7 `dist/shard*.js` files, `dist/shardEurope.js` `1,110.5 KB`), loaded lazily per region through fail-closed `src/corpusShards.ts` (`loadRegionShard(scope)`, `CORPUS_SHARD_MANIFEST`) and aggregated in `src/extendedCorpus.ts` for backwards compatibility. Generated deterministically by `scripts/build-aadr-v17-corpus.mjs` from Harvard Reich Lab AADR `v66.p1` (`CC0-1.0`, DOI `10.7910/DVN/FFIDCW`), Davidski Official G25, Ajeje/ilabv `G25-Ancients`, and preserved curated `v1.6.0` cohorts through a 5-layer QC, sample-ID geographic consistency gate, per-country/per-scope WGS84 bounding-box + Natural Earth 1:50m land-mask, and multivariate MAD statistical anomaly pipeline (`749` anomalies rejected), scaling the combined corpus to `14,749` populations (`5,815` modern + `8,934` ancient, `n = 47,753` sequenced individuals, `35/35` non-zero region-by-epoch cells, `3,015` real sequenced ancient Y-DNA shard records) with `100%` citation coverage across `251` Crossref-verified primary DOIs in `G25_CITATIONS` (`286` unique DOIs across all four citation tables, zero orphans). Includes `src/worldScopes.ts` (`8` `WORLD_SCOPES` and scope-aware APIs across solver, PCA, territories, migration, and haplogroups), global `worldScopes`-tagged Y-DNA clades (`22` macro / `39` subclade global catalog with Europe's default `11` / `25` view preserved), Natural Earth 1:50m 9-region vector land polygons with indexed ray-casting (`src/worldGeo.ts`), sample-size-weighted IRLS Huber M-estimator declustered Kriging (`MAX_KRIGING_ANCHORS = 180`, `< 300 ms` across all 7 full regional shards and full global corpus), `14` verified Historical Figures (`src/historicalFigures.ts`), People Groups territorial boundary solver (`src/territories.ts`), First-Derivative `deltaZ` Migration Flow Vectors (`src/migration.ts`), local GEDmatch K13/K15/K36 conversion (`src/gedmatch.ts`), 100% local 22-chromosome 93-AIM HMM painting + `28`-marker `chrY` ISOGG calling + `45`-marker clean-room Traits & Health catalog (`src/genome.ts`, `src/traitsCatalog.ts`), known-ancestry weighted-average G25 estimation (`src/ancestryEstimator.ts`), and zero-dependency local `18`-command CLI & `12`-tool STDIO MCP adapters (`bin/g25-cli.mjs`, `bin/g25-mcp.mjs`) with viewport-aware regional shard loading. Upstream coordinate provenance pinned to `MAKEDONAS/MAKEDONAS-G25` commit `4ff94ca6953b30257429405c1f1313372b09ad43` (`2026-12-08`) and AADR `v66.p1` (`10.7910/DVN/FFIDCW`).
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
