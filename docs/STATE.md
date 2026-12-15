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
      corpus["citations.ts (269 DOIs), datasets.ts (668 core, 22 presets), vectorCodec.ts, shardDecode.ts & corpusShards.ts (7 compact TSV + Int16 Base64 shards, +17,890)"]
      parser["parser.ts & ancestryEstimator.ts (Linear CSV / BOM / Euro comma / ancestry mix estimator)"]
      solver["solver.ts (16-run simplex + ADC + Ghost + scope-aware & periphery-aware 5-epoch pies)"]
      pca["pca.ts (25D cyclic Jacobi eigensolver + scope-aware buildPcaPoints)"]
      kriging["kriging.ts & worldGeo.ts (1:50m 9-region Geo + Net Greater Huber declustered Kriging + LRU Cache)"]
      haplo["haplogroups.ts (22 macro + 39 global subclades, Europe 11/25 default + periphery + Net Greater Kriging)"]
      mig["migration.ts & territories.ts (deltaZ Flow Vectors + People Groups)"]
      ged["gedmatch.ts & historicalFigures.ts (GEDmatch K13/K15/K36 + 14 Figures)"]
      gen["traitCitations.ts (82 DOIs), traitsCatalog.ts (180 Traits), genome.ts (93 AIM HMM + 28 chrY) & traitMaps.ts (15 Trait Maps)"]
      barrel["index.ts (Lightweight public barrel; ./corpusShards & ./extendedCorpus lazy subpaths)"]
    end

    subgraph Agents["bin/ (Zero-Dependency Local Agent Control)"]
      loader["shard-loader.mjs (Shared regional & periphery shard lazy loader)"]
      cli["g25-cli.mjs (19 --json CLI commands + --scope, --include-periphery & lazy --extended)"]
      mcp["g25-mcp.mjs (STDIO JSON-RPC 2.0 MCP server, 13 tools + scope, includePeriphery & lazy extended)"]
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
- **Seven World Regions, 180 Hierarchical Traits, 15 Trait Maps, Migration & Iron Age Refinements, Net Greater Kriging, and Compact TSV AADR v66.p1 Scale-Up (`v1.8.0`):** Core barrel bundles `478` strictly single-epoch site-geolocated ancient cohorts across `7` world regions (`0` cross-epoch overlap: `105` Copper & Bronze Age, `159` Iron Age, `120` Migration Period adding `37` peer-reviewed cohorts / `+34` net with dedicated Gallo-Romance, Late Antique Greek, Daco-Roman, Alpine Roman, Early Slavic, and Late Antique Siberia anchors, `94` Medieval) and `190` core modern anchors (`136` Europe, `21` MENA including Ashkenazi and Sephardic Jewish anchors, `6` South Asia, `9` East Asia, `6` Southeast Asia & Oceania, `7` Sub-Saharan Africa, `5` Americas), all using frozen closed unions (`31` `ModernParentGroup` and `54` `ModernSubgroup`, zero duplicate or vague geographic labels) and `22` `G25_MODEL_PRESETS` (`7` European + `15` regional and global macro presets). Pure-TypeScript zero-dependency fixed-point vector codec (`src/vectorCodec.ts`, `G25_INT16_SCALE = 40_000`, max quantization error `1.25e-5`) paired with compact tab-delimited TSV decoding (`src/shardDecode.ts`, prefix interning, zero-byte deterministic IDs, integer-scaled `1e-3` deg coordinates) packs `7` regional shards (`src/shardEurope.ts`, `src/shardMena.ts`, `src/shardSouthAsia.ts`, `src/shardEastAsia.ts`, `src/shardSoutheastAsia.ts`, `src/shardSubSaharanAfrica.ts`, `src/shardAmericas.ts`, compiled sum `2,119,662` bytes / `2,070.0 KB` / `2.021 MiB` across all 7 `dist/shard*.js` files, `dist/shardEurope.js` `1,052.2 KB`, zero European burial-cluster folding), loaded lazily per region through fail-closed `src/corpusShards.ts` (`loadRegionShard(scope)`, `CORPUS_SHARD_MANIFEST`) and aggregated in `src/extendedCorpus.ts`. Generated deterministically by `scripts/build-aadr-v17-corpus.mjs` from Harvard Reich Lab AADR `v66.p1` (`CC0-1.0`, DOI `10.7910/DVN/FFIDCW`), Davidski Official G25, Ajeje/ilabv `G25-Ancients`, and preserved curated `v1.6.0` cohorts through a 5-layer QC pipeline (`Pass`/`MERGE_PASS` floor `50k` 1240k / `45k` HO, strict suffix/outlier rejection, ID normalization, sample-ID geographic consistency gate, per-country/per-scope WGS84 bounding-box + Natural Earth 1:50m land-mask, Copper Age 4500-3600 BCE + Late Bronze Age 1200-800 BCE + Medieval 800-1600 CE chronology, cross-epoch core-vs-shard vector deduplication, and multivariate MAD + NN anomaly rejection rejecting `841` statistical anomalies), scaling the combined corpus to `18,558` populations (`7,667` modern + `10,891` ancient, `n = 50,353` sequenced individuals, `35/35` non-zero region-by-epoch cells, `3,768` real sequenced ancient Y-DNA shard records) with `100%` citation coverage across `269` Crossref-verified primary DOIs in `G25_CITATIONS` (`378` unique DOIs across all five exported citation tables including `TRAIT_MAP_CITATIONS`, zero orphans). Includes Net Greater co-location envelope Kriging (`collapseCoLocatedAnchors` in `src/kriging.ts`, `src/haplogroups.ts`, and `src/traitMaps.ts`), `15` geographic and temporal evolutionary Trait Maps (`src/traitMaps.ts`), `180` cited traits across `10` parent domains and `34` child subgroups with Notable/Yes-first hierarchy grouping (`groupTraitCallsHierarchy`), palindromic flagging (`isPalindromic`), transparent scientific limitation notes (`TRAIT_SCIENTIFIC_LIMITATION_NOTES`, including `adult_penile_length`), minus-strand `chrY` Y-SNP complementation in `scanYdnaFromGenome` (`src/genome.ts`, `src/traitsCatalog.ts`, `src/traitCitations.ts`), shared `bin/shard-loader.mjs`, and zero-dependency local `19`-command CLI & `13`-tool STDIO MCP adapters (`bin/g25-cli.mjs`, `bin/g25-mcp.mjs`) with `trait-map`/`g25_trait_map`, `--include-periphery`/`includePeriphery`, and viewport-aware regional shard loading. Upstream coordinate provenance pinned to `MAKEDONAS/MAKEDONAS-G25` commit `4ff94ca6953b30257429405c1f1313372b09ad43` (`2026-12-08`) and AADR `v66.p1` (`10.7910/DVN/FFIDCW`).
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
