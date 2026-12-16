---
title: Engine v1.12.1 Plan for Systemic Elimination of Modern Singleton Heatmap Spikes and Subgroup Outliers (m20-10)
audience: both
last_reviewed: 2026-12-16
review_cadence_days: 90
owner: CameronImmesoete
---

# Engine `v1.12.1` Plan (`m20-10`: Systemic Elimination of `n=1` Modern Individual Heatmap Spikes and Extreme Modern Subgroup Outliers)

## Objectives

1. **Layer 1: Corpus Builder Audit, Reclassification, Trimmed-Mean Folding, and Convergent Subgroup MAD Gating (`scripts/build-aadr-v17-corpus.mjs`):**
   - Fix misclassified modern populations across all `7` world regions before gating: move `Euro-Argentine`, `Nicaraguan Mestizo`, `Mexican Mestizo`, `Colombian Mestizo`, `Paraguayan Mestizo`, `Salvadoran Mestizo`, `Afro-Brazilian`, `Euro-Brazilian`, `German-Brazilian`, `Italo-Brazilian`, `Luso-Brazilian`, `Japanese-Brazilian`, `Ojibwe (European-Mixed)`, and `Yupik Sireniki (European-Mixed)` into `Americas Post-1492 Admixed`; move `Balti` into `Northwest Indo-Aryan & Dardic` (`south_asia`); move `Gagauz` into `Eastern Romance (Romanian & Moldovan)` (`europe`); move `Tharu` into `Tibeto-Burman & Austroasiatic South Asia`; move `Brahui`, `Ormur`, and `Jamot_Laasi_Baloch` into `Eastern Iranic & Pamir`; move `Mursi` into `Nilotic & East African Pastoralist`; move `Kaba` and `Laka` into `Central & East Bantu`; and normalize parenthetical country labels (`India (Manipur)` -> `India`).
   - Purge corrupted cross-continent `xmod_kom` (`d = 0.788, z = 85.4` in `Central & East Bantu`), non-Americas tiny (`n <= 2`) explicitly admixed anomalies (`Reunionese Creole`, `Afro-Yemeni Shabwah`, `Afro-Mehri`, `Afro-Omani`, `Dungan European-Mixed`, `Brahui Siddi-Mixed`, etc.), and all `n <= 2` modern shard rows failing a convergent 3-pass per-subgroup and per-country MAD gate (`d > max(0.045, med + 4.5 * 1.4826 * MAD)`), reducing severe `n <= 2` subgroup outliers across all `7` world regions from `233` to `0` (`d > 0.12, z > 4.5`) while preserving all `7` explicit `SHARD_CANARY_ID` constants verbatim.
   - Fold `10,211` co-located `m17_*` `n=1` modern individuals sharing `(worldScope, groupPart, country, subgroup, rounded 1.0 deg lat/lon)` into `952` trimmed-mean multi-sample regional cohorts (trimming `270` individual `> 3.0 MAD` outliers before averaging, requiring `>= 8` sequenced males before letting pooled exact-individual Y-DNA override group-level shares, and backfilling exact truthful `n` onto `8` matching curated `xmod_*` population averages with zero fabricated counts).
   - Shrink total compiled size across all `14` leaf `dist/shard*.js` files from `1,631,226` bytes (`1.631 MB`) to `1,154,148` bytes (`1.154 MB`, `868,316` bytes / `848.0 KiB` gzipped) while retaining `63,366` truthful sequenced individuals across `18,000` combined cohorts (`701` core + `17,299` sharded: `3,412` modern + `14,588` ancient, `4,744` Y-DNA: `4,433` ancient + `311` modern, `333` primary DOIs, `0` orphans).
2. **Layer 2: Kriging and Heatmap Engine Outlier Defense (`src/kriging.ts`, `src/advancedMaps.ts`, `src/haplogroups.ts`, `src/territories.ts`, `src/traitMaps.ts`, `src/migration.ts`):**
   - Upgrade `collapseCoLocatedAnchors` (`src/kriging.ts`) to prioritize multi-sample cohorts and curated population averages (`effectiveAnchorN`, never defaulting curated `xmod_*` averages to `n=1`) ahead of lone `n <= 2` rows when seeding co-located cells, and compute a sample-size-weighted trimmed mean `surfaceValue` (dropping `> 2.5 MAD` outliers when `>= 3` anchors share a cell and excluding lone `n=1` rows when multi-sample anchors exist in the same cell) plus `surfaceWeight`.
   - Add `filterModernSurfaceAnchors` (`src/kriging.ts`) and wire it across every modern surface (`computeKrigingHeatmap`, `computeEpochKrigingHeatmap`, `computeRgbBlendMap`, `computeHybridTerritoryMap`, `computePredominantYdnaMap`, `computeMultiHaplogroupKriging`, `computePeopleGroupTerritories`, `computeTraitMapSurface`, `computeMigrationFlow`): suppress solo `n=1` `m17_*` individuals sitting within `1.0` deg of any multi-sample modern population average in the same `macroGroup` or `country`, and screen isolated solo `n=1` individuals against their `K = 6` nearest geographic neighbors (`> 3.5 MAD` and `> 0.045` G25 distance).
   - Align `Albanian` (`0.45` `Balkan Roman`) and `South Slavic` (`0.50` `Slavic`, per Olalde 2023) Migration pinning floors in `src/knownGroupPinning.ts` and use `Math.sqrt(effectiveAnchorN)` weighting for autosomal multi-channel Kriging so folded regional cohorts never swamp neighboring provincial averages.

## Verification

- `node scripts/build-aadr-v17-corpus.mjs --input-dir <dir> --write`
- `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage` with `106/106` passing, `< 50 ms` LRU cache hit, `>= 95%` lines, `check:policy`, `check:leaks = 0`)
- Explicit `m20-10` regression suite in `tests/mapMatrixAudit.test.mjs` verifying zero remaining extreme `n <= 2` (`d > 0.12, z > 4.5`) modern subgroup outliers across all `7` shards, smooth unwarped Extremadura `(39.0, -6.0)` and Southern England `(51.5, -1.0)` surfaces even under hostile synthetic `HG01527` and `HG01791` injection across Distance Heatmap, Mix Heatmap, Hybrid Territories, and Y-DNA Frequency Heatmap, and direct unit tests for `collapseCoLocatedAnchors` and `filterModernSurfaceAnchors`.
