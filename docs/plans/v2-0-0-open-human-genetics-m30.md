---
title: Open Human Genetics Engine v2.0.0 Release Plan (m45-1, H3-B-07, H3-B-16, m30-1)
audience: both
last_reviewed: 2026-12-18
review_cadence_days: 90
owner: CameronImmesoete
---

# Open Human Genetics Engine v2.0.0 Release Plan

Design and verification plan for `open-human-genetics-engine` `v2.0.0`, combining four coordinated upgrades with zero backwards-compatibility breakage for downstream callers.

## 1. Zero-Breakage Rename (`m45-1`, Guided by `H3-B-13`)

- Update `package.json` and `package-lock.json` to `"name": "open-human-genetics-engine"` and `"version": "2.0.0"`, with `repository`, `homepage`, and `bugs` pointing to `https://github.com/CameronImmesoete/open-human-genetics-engine`.
- Export primary CLI and MCP binaries (`open-human-genetics`, `ohge-mcp`) alongside backwards-compatible aliases (`g25-engine`, `g25-mcp`) targeting `./bin/g25-cli.mjs` and `./bin/g25-mcp.mjs`.
- Support dual environment-variable root containment in `bin/path-jail.mjs`: `OHGE_ALLOWED_ROOT` with fallback to `G25_ALLOWED_ROOT`, failing closed with `PATH_OUTSIDE_ALLOWED_ROOT` when neither variable is set.
- Preserve every existing TypeScript symbol (`G25_ENGINE_MANIFEST`, `G25_*`) while adding `OHGE_ENGINE_MANIFEST` and `OhgeEngineManifest` aliases in `src/manifest.ts`.
- Update all engine-side headers, ETL generators (`scripts/build-aadr-v17-corpus.mjs`, `scripts/build-extended-corpus.mjs`, `scripts/build-prehistoric-atlas.mjs`, `scripts/fetch-poseidon-ydna.mjs`, `scripts/refresh-traits-snapshot.mjs`, `scripts/audit-corpus-anomalies.mjs`), attribution files (`NOTICE`, `CITATION.cff`), security and contribution docs, and tests.

## 2. MCP STDIO Transport Hardening (`H3-B-07`) and Static Gate Tightening (`H3-B-08`)

- Eliminate residual `O(N^2)` `Buffer.concat` amplification in NDJSON mode inside `attachStdioLoop` (`bin/g25-mcp.mjs`) by scanning only newly arrived chunks for `0x0a` (`\n`) while accumulating chunks (`<= 1` `Buffer.concat` per multi-megabyte frame).
- Reject duplicate or conflicting `Content-Length` headers fail-closed with JSON-RPC `-32600`.
- Allow `MAX_RPC_FRAME_BYTES + MAX_HEADER_BYTES` on the raw transport buffer so a legal maximum-size `Content-Length` JSON-RPC body is never rejected by header-length overhead, while enforcing `<= MAX_RPC_FRAME_BYTES` on both `Content-Length` bodies and NDJSON lines.
- Extend `scripts/check-code-hygiene.mjs` to validate dynamic relative `import('./...')` specifiers and update `scripts/check-public-leaks.mjs` to reject repository symlinks fail-closed via `lstatSync`.

## 3. CLI and MCP `v2.0.0` Feature Parity (`H3-B-16`)

- Derive package name and version dynamically from `G25_ENGINE_MANIFEST` inside `src/identifiability.ts` (`buildQpAdmRScript`), `bin/g25-cli.mjs`, and `bin/g25-mcp.mjs`.
- Accept `'ancestral'` Y-DNA granularity across CLI and MCP commands/tools.
- Wire `--era` / `era` (`indigenous`, `modern_1900`, `modern_2026`) into modern map surfaces (`territories`, `pies`, `kriging`, `atlas`) and add four new CLI subcommands (`demographics`, `mtdna`, `prehistoric-atlas`, `rsid-explorer`, `27` total) and four new MCP tools (`ohge_modern_demographics`, `ohge_mtdna`, `ohge_prehistoric_atlas`, `ohge_rsid_explorer` with `g25_*` / `ohge_*` alias resolution, `21` total).

## 4. Clean-Room Local Zero-Upload rsID Explorer (`m30-1`)

- Compile `194` live-verified `GRCh37/hg19` SNPs across `8` domains (`116` `TRAITS_CATALOG` delta, `4` `aim_panel_only`, `74` `net_new`; `28` palindromic) and `171` Crossref HTTP `200` primary DOIs (`0` orphans, `0` SNPedia text copied) into a strictly lazy-loaded bounded RFC 1951 raw-DEFLATE subpath (`./rsid-explorer`, `./rsidExplorer`, `./rsid-explorer-shard`, `./rsid-explorer-types`; `64,448` Base64 chars / `64,982 B` compiled shard `<= 65 KB` raw, `0 B` eager root First-Load JS).
- Enforce `4 KiB`-aligned output cap (`180,224 B`, `1.423x <= 1.55x`), SHA-256 bit-exact round-trip, null-prototype `__proto__` pollution rejection, and `1,015x` DEFLATE-bomb fail-closed rejection (`decodeRsidExplorerPayload`).
- Extend `parseRawGenomeText` (`src/genome.ts`) with optional `extraRsids` Bloom-filter retention, streaming `.vcf` parsing with `${chrom}:${posHg19}` coordinate fallback for `ID='.'`, and `toGenotypeMap`.
- Export pure client-side `analyzeRsidExplorer` and `searchRsidExplorerCalls` (`src/rsidExplorer.ts`) returning matched markers across `8` domains, explicit palindromic `A/T` and `C/G` no-auto-flip strand warnings and canary flip audit, opt-in `50`-locus clinical-awareness consent gating with zero search or `PHARMWATCH` carrier leakage, `22` Ancient DNA Map deep links, `7` deterministic educational multi-SNP haplotype interpreters (`APOE`, `LCT`/`MCM6`, `MTHFR`, `TAS2R38`, `HFE`, `HLA-DQ`, `ABO`), and `18` `OD-N5-01` Option A `PHARMWATCH` unassayed loss-of-function coverage panels with zero clinical star-allele diplotype calling.

## 5. Verification Gates

All six local gates in `npm run check:all` plus `gitleaks protect --staged --no-banner` must pass cleanly with zero weakened floors, `>= 85%` (target `>= 90%`) coverage, and independent read-only Code + Prose review before squash-merge.
