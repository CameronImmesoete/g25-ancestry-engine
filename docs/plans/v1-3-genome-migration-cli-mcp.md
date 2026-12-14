---
title: v1.3.0 Local Genome Painting, Public-Domain Traits, Migration Flow Vectors, GEDmatch, and Agent Control
audience: both
last_reviewed: 2026-12-14
review_cadence_days: 90
owner: CameronImmesoete
---

# v1.3.0 Local Genome Painting, Public-Domain Traits, Migration Flow Vectors, GEDmatch, and Agent Control

## Motivation

1. **100% Local Full-Genome Analysis (`src/genome.ts`, `src/traitsCatalog.ts`):** Parse raw 23andMe, AncestryDNA, and MyHeritage/FTDNA microarray files strictly in local RAM (zero network transmission, zero server storage, `1.5M`-line cap, retaining only panel rsIDs). Run a log-space Forward-Backward/Viterbi Hidden Markov Model over `93` NIH gnomAD/1000G Phase 3 Ancestry Informative Markers spanning autosomes `chr1` through `chr22`, scan `28` verified `chrY` ISOGG diagnostic Y-SNPs (including Germanic/Funnelbeaker `I2a2a-M223` and downstream subclade `L801`), and evaluate `45` clean-room public-domain Traits, Wellness, Pharmacogenomics, and Health Awareness markers grounded in NCBI ClinVar, NHGRI-EBI GWAS Catalog, NCBI dbSNP, CPIC, and Crossref-verified primary DOIs (with direct external reference links to NCBI dbSNP and SNPedia; zero copied non-commercial text). Include deterministic synthetic demo profiles and an on-demand NIH MyVariant + Ensembl GRCh37 verification script (`scripts/refresh-traits-snapshot.mjs`).
2. **First-Derivative Temporal Migration Flow Engine (`src/migration.ts`):** Compute `deltaZ(x, y) = Z(toEpoch) - Z(fromEpoch)` Ordinary Kriging change surfaces across all `5` archaeological epochs for both autosomal ancestry groups and Y-DNA clades, paired with curved quadratic Bezier migration flow vectors connecting source cores to net-expansion sinks and a diverging RGB color ramp (`sampleDeltaColor`).
3. **GEDmatch Kit + Eurogenes K13 / K15 / K36 Local Converter (`src/gedmatch.ts`):** Parse raw GEDmatch copy-paste tables and Vahaduo CSV strings locally without scraping or contacting GEDmatch, projecting component shares onto deterministic simulated Global25 vectors with explicit approximation disclaimers.
4. **Zero-Maintenance Runtime Kriging Cache (`src/kriging.ts`):** Cache Natural Earth land-mask polygons per `(region, cols, rows)` and memoize up to `32` recent Ordinary Kriging solutions in an LRU cache (`clearKrigingCache`) so repeated epoch and multi-clade switches render in sub-millisecond time without precomputed static snapshot drift.
5. **Full Local Agent Control (`bin/g25-cli.mjs`, `bin/g25-mcp.mjs`, `docs/AGENT_CONTROL.md`):** Ship a zero-dependency `--json` CLI and a zero-dependency JSON-RPC 2.0 STDIO MCP server exposing all engine tools locally for GitHub Copilot CLI, VS Code Copilot, Claude Desktop, and Codex.

## Verification Plan

- `npm run check:all` passes all 6 chained local gates (`lint`, `typecheck`, `build`, `test:coverage`, `check:policy`, `check:leaks`) with `>= 85%` line and function coverage and zero runtime dependencies (`dependencies: {}`).
- Unit, contract, determinism, latency, and security tests cover the 22-chromosome AIM HMM painter, `chrY` ISOGG clade calling (`I2a2a-M223`, `E-V13`, etc.), 45-marker public-domain traits catalog (zero orphan DOIs, zero copied SNPedia text), `computeMigrationFlow` + `sampleDeltaColor`, GEDmatch K13/K15/K36 table and CSV parsing, Kriging cache speedup and reset determinism, CLI commands, and MCP JSON-RPC 2.0 `initialize`/`tools/list`/`tools/call` handlers.
