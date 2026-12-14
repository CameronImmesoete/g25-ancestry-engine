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
      corpus["citations.ts (63 aDNA DOIs) & datasets.ts (298 strict-epoch ancient + 172 modern)"]
      parser["parser.ts (Linear CSV / BOM / Euro comma / caps)"]
      solver["solver.ts (16-run simplex + ADC + Ghost + 5-epoch pies)"]
      pca["pca.ts (25D cyclic Jacobi eigensolver)"]
      kriging["kriging.ts & worldGeo.ts (5-epoch Kriging + LRU/Mask Cache)"]
      haplo["haplogroups.ts (11 macro + 25 subclades + multi-select Kriging)"]
      mig["migration.ts & territories.ts (deltaZ Flow Vectors + People Groups)"]
      ged["gedmatch.ts & historicalFigures.ts (GEDmatch K13/K15/K36 + 14 Figures)"]
      gen["traitsCatalog.ts & genome.ts (93 AIM HMM + 28 chrY + 45 Traits)"]
      barrel["index.ts (Public ESM barrel & subpath exports)"]
    end

    subgraph Agents["bin/ (Zero-Dependency Local Agent Control)"]
      cli["g25-cli.mjs (16 --json CLI commands)"]
      mcp["g25-mcp.mjs (STDIO JSON-RPC 2.0 MCP server, 11 tools)"]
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
- **Cited Zero-Overlap Corpus, Historical Figures, Territories & Local Genomics (`v1.4.0`):** `298` strictly single-epoch site-geolocated ancient cohorts (`n = 4,022`, zero cross-epoch overlap: `59` Copper & Bronze Age incl. Lusatian/Urnfield & Sintashta, `117` Iron Age, `65` Migration Period, `57` Medieval) backed by `63` Crossref-verified aDNA DOIs + `15` modern Y-DNA DOIs (incl. `helgason2000` for Reykjavik `Icelandic`) + `13` genomics/traits DOIs + `11` unique historical-figure DOIs (`102` unique DOIs, zero orphans), `172` modern anchors (with widened Europe bounds including Iceland), `14` verified Historical Figures (`src/historicalFigures.ts`), People Groups territorial boundary solver (`src/territories.ts`), cached 5-epoch Ordinary Kriging, First-Derivative `deltaZ` Migration Flow Vectors (`src/migration.ts`, with `adcPenalty`), local GEDmatch K13/K15/K36 conversion (`src/gedmatch.ts`), 100% local 22-chromosome 93-AIM HMM painting + `28`-marker `chrY` ISOGG calling + `45`-marker clean-room public-domain Traits & Health catalog (`src/genome.ts`, `src/traitsCatalog.ts`), and zero-dependency local `16`-command CLI & `11`-tool STDIO MCP adapters (`bin/g25-cli.mjs`, `bin/g25-mcp.mjs`). Upstream coordinate provenance pinned to `MAKEDONAS/MAKEDONAS-G25` commit `4ff94ca6953b30257429405c1f1313372b09ad43` (`2026-12-08`).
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
