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
      types["types.ts & manifest.ts"]
      corpus["citations.ts (78 DOIs), datasets.ts (470 core) & extendedCorpus.ts (+4,403 subpath)"]
      parser["parser.ts (Linear CSV / BOM / Euro comma / caps)"]
      solver["solver.ts (16-run simplex + ADC + Ghost + 5-epoch pies)"]
      pca["pca.ts (25D cyclic Jacobi eigensolver + buildPcaPoints)"]
      kriging["kriging.ts & worldGeo.ts (5-epoch Kriging + MAX_KRIGING_ANCHORS=180 + LRU Cache)"]
      haplo["haplogroups.ts (11 macro + 25 subclades + multi-select Kriging)"]
      mig["migration.ts & territories.ts (deltaZ Flow Vectors + People Groups)"]
      ged["gedmatch.ts & historicalFigures.ts (GEDmatch K13/K15/K36 + 14 Figures)"]
      gen["traitsCatalog.ts & genome.ts (93 AIM HMM + 28 chrY + 45 Traits)"]
      barrel["index.ts (Lightweight public barrel; ./extendedCorpus tree-shakable subpath)"]
    end

    subgraph Agents["bin/ (Zero-Dependency Local Agent Control)"]
      cli["g25-cli.mjs (17 --json CLI commands + lazy --extended)"]
      mcp["g25-mcp.mjs (STDIO JSON-RPC 2.0 MCP server, 11 tools + lazy extended)"]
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
- **Cited Zero-Overlap Core + Tree-Shakable Extended Corpus (`v1.5.0`):** Lightweight core barrel retains `298` strictly single-epoch site-geolocated ancient cohorts (`n = 4,022`, zero cross-epoch overlap: `59` Copper & Bronze Age, `117` Iron Age, `65` Migration Period, `57` Medieval) and `172` modern anchors (Iceland inside Europe bounds). Optional tree-shakable subpath `g25-ancestry-engine/extendedCorpus` (`src/extendedCorpus.ts`, generated deterministically by `scripts/build-extended-corpus.mjs`) adds `2,264` modern populations and `2,139` strictly single-epoch ancient cohorts (`675` Copper & Bronze Age, `566` Iron Age, `412` Migration Period, `486` Medieval), scaling the combined corpus to `4,873` populations (`2,436` modern + `2,437` ancient, `n = 36,224`) with `242` statistical centroid outliers rejected, `100%` citation coverage across `78` Crossref-verified DOIs in `G25_CITATIONS` (`15` modern Y-DNA DOIs + `13` genomics/traits DOIs + `10` unique historical-figure DOIs = `116` unique DOIs, zero orphans), progressive Kriging spatial coarsening (`MAX_KRIGING_ANCHORS = 180`, `< 100 ms` across `2,400+` anchors with bit-identical `v1.4.0` core outputs), optional `extraModern`/`extraAncient` corpus hooks across all solver/map/PCA modules, `14` verified Historical Figures (`src/historicalFigures.ts`), People Groups territorial boundary solver (`src/territories.ts`), First-Derivative `deltaZ` Migration Flow Vectors (`src/migration.ts`), local GEDmatch K13/K15/K36 conversion (`src/gedmatch.ts`), 100% local 22-chromosome 93-AIM HMM painting + `28`-marker `chrY` ISOGG calling + `45`-marker clean-room Traits & Health catalog (`src/genome.ts`, `src/traitsCatalog.ts`), and zero-dependency local `17`-command CLI (`--extended`) & `11`-tool STDIO MCP (`extended: true`) adapters (`bin/g25-cli.mjs`, `bin/g25-mcp.mjs`). Upstream coordinate provenance pinned to `MAKEDONAS/MAKEDONAS-G25` commit `4ff94ca6953b30257429405c1f1313372b09ad43` (`2026-12-08`).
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
