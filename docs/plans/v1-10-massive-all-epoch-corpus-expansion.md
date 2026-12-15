---
title: v1.10.0 Massive All-Epoch Corpus Expansion, Europe Epoch Sub-Shards, and Solver/Maps Unthrottling
audience: both
last_reviewed: 2026-12-15
review_cadence_days: 90
owner: CameronImmesoete
---

# v1.10.0 Massive All-Epoch Corpus Expansion, Europe Epoch Sub-Shards, and Solver/Maps Unthrottling

## Motivation

`v1.10.0` scales the cited AADR `v66.p1` Global25 corpus across all `7` world regions and all `5` chronological epochs while splitting the dense European extended shard into `5` independently lazy-loadable epoch sub-shards, fixing a severe cross-epoch spatial collision bug in `src/advancedMaps.ts`, and lifting solver source ceilings in `src/solver.ts` while preserving 100% bit-identical parity on every core dataset and preset benchmark.

1. **Wave A and Wave B Six-Layer QC All-Epoch Corpus Expansion (`scripts/build-aadr-v17-corpus.mjs`, `src/shard*.ts`, `src/citations.ts`):**
   - **Wave A (Primary Verified AADR + Davidski/Ajeje Expansion):** Recovers high-coverage peer-reviewed cohorts across every `(worldScope, epoch)` cell using canonical disjoint chronological boundaries (`copper_bronze`: `3600 to 800 BCE` plus explicit Chalcolithic/Eneolithic `4500 to 3600 BCE`; `iron_age`: `800 BCE to 250 CE`; `migration`: `250 to 850 CE`; `medieval`: `850 to 1600 CE`; `modern`: `dateMeanBp === 0`). Applies AADR Column 31 1st-degree kinship deduplication and a hard pedigree/cemetery ceiling of `<= 40` individuals per `(site, epoch)`.
   - **Wave B (Audited Track 2 Non-AADR Ancient Studies and Academic Moderns):** Expands sparse Migration Period, Medieval, Bronze Age, and non-European historical strata from audited peer-reviewed 2025-2026 ancient studies with Crossref-verified primary study DOIs, near-identical sibling pruning (`d_25 < 0.008`), and a strict Track 2 pedigree/cemetery cap of `<= 30` individuals per `(site, epoch)`. Track 2 academic moderns absent from AADR `v66.p1` cite their respective verified primary population-genomics reference panel DOIs (including HGDP, SGDP, Human Origins, and Estonian Biocentre panels) alongside AADR `v66.p1` HO while keeping core `ANCIENT_COHORTS`, `MODERN_POPULATIONS`, and `WP-2026-02` parity benchmarks bit-identical.
   - **Six-Layer Mechanical QC Pipeline:**
     - Layer 1: AADR `v66.p1` `ASSESSMENT` validation (`Pass`, `MERGE_PASS`, or gated `PROVISIONAL_PASS` with verified DOI).
     - Layer 2: Kinship, contamination, duplicate, low-coverage, simulated, unpublished, and outlier suffix rejection, plus Wave A (`<= 40`/site) and Track 2 (`<= 30`/site) per-cemetery pedigree caps.
     - Layer 3: SNP coverage thresholds, 25D vector norm and coordinate bounds (`|v| <= 0.80`), per-country/per-scope WGS84 bounding-box checks, and Natural Earth 1:50m land-mask validation.
     - Layer 4: Strict single-epoch chronological assignment from calibrated AADR BP dates with zero cross-epoch overlap.
     - Layer 5: Multivariate 25D coordinate-wise median and MAD anomaly rejection plus nearest-neighbor singleton isolation filtering.
     - Layer 6: Cross-source deduplication, centroid purity verification for preset promotion, Y-DNA clade consistency checks, and zero-orphan verified primary DOI citation binding.
2. **Europe Epoch Sub-Sharding and Subpath Exports (`package.json`, `src/manifest.ts`, `src/corpusShards.ts`):**
   - Splits European extended coverage into five dedicated compact TSV + Int16 Base64 sub-shards exported as independent ESM subpaths:
     - `./shardEuropeCopperBronze`
     - `./shardEuropeIronAge`
     - `./shardEuropeMigration`
     - `./shardEuropeMedieval`
     - `./shardEuropeModern`
   - Preserves `./shardEurope` intact as the backwards-compatible aggregated European shard export so existing consumers require zero breaking changes.
   - Updates `G25_ENGINE_MANIFEST` (`src/manifest.ts`) and `package.json` to version `1.10.0` with `shardArchitecture` documenting `7 regional scopes with 5 Europe epoch sub-shards (compact TSV + Int16 Base64 fixed-point)` and `coordinateSources` documenting Track 2 primary population-genomics reference panels (HGDP, SGDP, Human Origins, Estonian Biocentre) alongside AADR `v66.p1` HO.
3. **Epoch-Collision Root-Cause Fix and Viewport Unthrottling (`src/advancedMaps.ts`):**
   - **Root Cause Fixed:** Previously, `capExtraTargetsForViewport` ran on the combined multi-epoch `options.extraAncient` array before filtering by `epoch`. All four ancient epochs (`copper_bronze`, `iron_age`, `migration`, `medieval`) collided inside the same `1.1` deg spatial grid cells and shared a single `320 - min(478, 200) = 120` target budget, starving Migration Period and Medieval maps to roughly `25 to 35` extra sites even when thousands of European cohorts were loaded.
   - **Fix Applied:**
     - Raises `MAX_INBOUNDS_NNLS_SITES` from `320` to `720` and tightens regional spatial declustering from `1.1` deg to `0.65` deg (`4.0` deg on `world`).
     - Filters both core `options.cohorts` and `options.extraAncient` via `cohortMatchesEpoch(c, epoch)` prior to computing `inBoundsCoreCount` and prior to spatial bucketing in `capExtraTargetsForViewport`.
     - Computes per-epoch target budget strictly as `Math.max(120, MAX_INBOUNDS_NNLS_SITES - Math.min(inBoundsCoreCount, 300))` while preserving disjoint `sourceBasis` cohorts strictly for group-centroid synthesis on cross-epoch maps.
     - Normalizes `nPrev = prev ? (prev.n ?? 1) : 0` in `capExtraTargetsForViewport` so preserved `xmod_*` averages with `undefined` `n` compare symmetrically on both sides for 100% input-order-invariant deterministic viewport selection.
     - Guards `computeRgbBlendMap` with a strict `Array.isArray(groupKeys)` check throwing `TypeError` so a string passed in position 4 fails closed instead of iterating character-by-character.
     - Preserves `< 150 ms` Kriging solve times (`MAX_KRIGING_ANCHORS = 180`) and full API compatibility for `computeRgbBlendMap`, `computeHybridTerritoryMap`, `computePredominantYdnaMap`, and `computeMultiEpochMigrationAtlas`.
4. **Solver Unthrottling, Canonical Epoch Metadata, and Optional Stratified Group Enrichment (`src/solver.ts`):**
   - Raises `MAX_SOLVER_SOURCES` from `500` to `1000` so enriched multi-group presets and custom multi-cohort models avoid premature cohort clipping.
   - Aligns `MAP_EPOCH_METADATA` labels and `approxDate` strings to the canonical ETL boundaries:
     - `copper_bronze`: `3600 to 800 BCE` (Chalcolithic `4500 to 3600 BCE`)
     - `iron_age`: `800 BCE to 250 CE`
     - `migration`: `250 to 850 CE`
     - `medieval`: `850 to 1600 CE`
     - `modern`: `~2000 CE`
   - Adds optional `includeExtendedForActiveGroups?: boolean` (default `false`) and `maxExtraPerGroup?: number` (default `12`) to `buildCustomPresetSources` with strict monotonicity:
     - When `includeExtendedForActiveGroups` is `false` (default), `base` and `addedGroups` draw strictly from `cohorts` only for bit-identical core-preset parity.
     - When `includeExtendedForActiveGroups` is `true`, active groups are enriched deterministically with water-filling stratified allocation up to `maxExtraPerGroup` highest-`n` epoch-matched cohorts from `options.extraAncient`, capped strictly within `MAX_SOLVER_SOURCES = 1000` without mid-alphabet starvation.
     - Deduplicates base sources by `seenCohortIds.has(src.id)` so duplicate IDs never emit duplicate `SourceSample` rows.
     - Restricts `PRESET_CANONICAL_EPOCH` to single-epoch presets (removing multi-epoch `germanic_celtic_contact` and `south_asia_iron_age`) so per-group `coreEpochs` governs multi-epoch presets cleanly.

## Verified Post-Fix Corpus and Bundle Metrics

- **Combined populations:** `25,272` (`668` core + `24,604` shard; `12,458` modern + `12,814` ancient across `4,127` Copper & Bronze Age, `3,030` Iron Age, `2,860` Migration Period, and `2,797` Medieval cohorts; `35/35` non-zero region-by-epoch cells).
- **Sequenced individuals:** `57,067` total (`3,806` Y-DNA enriched ancient shard records; `0` modern shard rows citing `aadr_v66`).
- **Verified citations:** `308` Crossref-verified primary entries in `G25_CITATIONS` and `417` deduplicated unique DOIs across all five exported citation tables with zero orphans.
- **Compiled shard footprint:** `2,834,020` bytes (`2.703 MiB` raw / `1.321 MiB` gzipped) combined across all `12` `dist/shard*.js` files, with the largest shard (`dist/shardEastAsia.js`) at `435,626` bytes (`425.4 KB` raw, strictly `< 500 KB`) and `dist/shardEurope.js` at `1,293` bytes (`1.3 KB`).

## Verification Plan

- Verify static hygiene, policy compliance, and zero-leak invariants on edited files (`check-code-hygiene.mjs`, `check-repo-policy.mjs`, `check-public-leaks.mjs`, and `package.json` JSON validation).
- Run full `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage >= 85%`, `check:policy`, `check:leaks`) to validate:
  - Per-epoch site counts and order-invariant determinism in `computeRgbBlendMap`, `computeHybridTerritoryMap`, and `computeMultiEpochMigrationAtlas` across all four ancient epochs and modern Europe with full shards loaded (zero epoch starvation, `< 150 ms` runtime, `TypeError` guard on non-array `groupKeys`).
  - `MAX_SOLVER_SOURCES === 1000`, aligned `MAP_EPOCH_METADATA` strings, and `buildCustomPresetSources` stratified enrichment with `includeExtendedForActiveGroups: true` (bounded superset, duplicate ID deduplication, multi-epoch `germanic_celtic_contact` subgroup enrichment including `'West Germanic (North Sea)'`), alongside 100% bit-identical core parity when `includeExtendedForActiveGroups` is omitted or `false`.
  - Clean ESM resolution of all five `./shardEurope*` subpath exports plus backwards-compatible `./shardEurope`, epoch-filtered `stats` on `loadRegionShard('global', 'medieval')`, and zero modern shard rows citing `aadr_v66`.
