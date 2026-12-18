---
title: Engine v1.14.0 Plan (m38-2, Wave 5C, m21-1 mtDNA, and H2-B-15 Byte-Negative Compilation)
audience: both
last_reviewed: 2026-12-17
review_cadence_days: 90
owner: CameronImmesoete
---

# Engine v1.14.0 Architecture Plan

Delivers four net byte-negative upgrades on top of `v1.13.0` while preserving zero runtime dependencies, pure TypeScript ESM isolation in `src/`, and Apache-2.0 attribution parity.

## 1. `m38-2`: Worldwide Total-Resident 2026 CE Demographic Overhaul

- Replaces `src/alternativeModernEras.ts` 2026 CE entries with `121` simulated total-resident regional and metropolitan composites across all `7` continental scopes and Global (convex mixtures of peer-reviewed `MODERN_POPULATIONS` reference cohorts calibrated to demographic agency totals, carrying explicit `SIMULATED` disclaimers rather than newly sequenced 2026 individuals), separating `45` cosmopolitan metro hubs (`pluralityShare < 0.50` or inverse-Simpson `effectiveGroupCount >= 2.6`) from rural hinterlands.
- Registers `47` contemporary national statistical office and international demographic sources (`2022` to `2026` releases; `62` total in `PRIMARY_STATISTICAL_SOURCES` alongside `15` historical `modern_1900` sources, `0` orphans) and verifies all `738` constituent `sourceId` references exist verbatim in `MODERN_POPULATIONS` with every region's mixture weights summing to `1.0000` within `1e-6`.
- Eliminates single-`macroGroup` stamping on mixed 2026 CE hubs:
  - `src/alternativeModernEras.ts` exports `aggregateCompositeGroupShares`, `CompositeRegionTier`, and precomputed `parentGroupShares`, `subgroupShares`, `pluralityShare`, `nonPluralityShare`, `effectiveGroupCount`, and `isCosmopolitanMultiOrigin`.
  - `src/solver.ts` (`computeMapAncestryPies`) returns exact constituent-weighted global shares on `sourceBasis === 'modern'` (`distance: 0`, `isMultiOrigin`, `pluralityShare`) and memoized constituent-level linear decomposition on ancient `sourceBasis`.
  - `src/territories.ts` (`computePeopleGroupTerritories`) adds fractional multi-source KDE accumulation and metro-preserving declustering (`0.28 deg` regional / `1.0 deg` global) for `modern_2026` composites while preserving `modern_1900`, Indigenous, and ancient maps.
  - `src/advancedMaps.ts` (`computeHybridTerritoryMap`) adds cosmopolitan plurality striping (`pluralityMaxPrimaryShare = 0.50`, `pluralityMinSecondaryShare = 0.11`, default `clusterRadiusDeg = 0.25` when `modern_2026` composites are active; `0` defaults on `modern_1900`, Indigenous, and ancient maps).
  - `src/knownGroupPinning.ts` removes the unconditional `0.55` single-group fallback on modern demographic composites.

## 2. `m11-6`: Wave 5C Verified Sample Expansion

- Registers `11` net-new Crossref-verified HTTP 200 DOIs in `src/citations.ts` (`341 -> 352` `G25_CITATIONS`, `0` orphans).
- Folds `+158` verified net-new cohorts and `32` modern sample-size upgrades (`mod_saami` in core `src/datasets.ts` plus `31` in regional shards) across all `14` RFC 1951 raw-DEFLATE leaf shards, followed by convergent `m35-2` Gate 3C/3D quarantine of `6` exposed `n <= 2` outliers (`8` individuals).
- Final post-vetting corpus reaches `11,981` folded cohorts (`701` core + `11,280` shard; `3,608` modern + `8,373` ancient) covering `70,396` core-epoch individuals (`72,236` combined with `1,840` M26 prehistoric staged separately) and `2,975` Y-DNA-enriched shard cohorts (`2,652` ancient + `323` modern) with `0` residual unvetted `n <= 2` spatial bullseyes, modeled bullseyes, high-gap discordances, or K=6 anomalies across all `7 regions x 5 epochs`.
- Synchronizes `EXTENDED_CORPUS_STATS` in `src/extendedCorpus.ts` directly to `SHARD_COMBINED_STATS` from `src/corpusShards.ts` so manifest and extended stats cannot drift.

## 3. `m21-1`: Engine Maternal mtDNA Corpus & 5-Mode Mirror API

- Extracts `10,758` real `PASS` ancient mtDNA individuals across `1,925` dated archaeological sites from Harvard Reich Lab AADR `v66.p1` (strictly requiring `Pass`/`MERGE_PASS` or clean `PROVISIONAL_PASS >= 50k` SNPs, zero `mtcontam`/`CRITICAL`/`FAIL` warnings, valid published DOIs, and valid WGS84 coordinates outside the Caspian Sea) paired with `190` core `MODERN_POPULATIONS` baselines mapped to `47` distinct peer-reviewed regional mtDNA frequency profiles (`35/35` non-zero region-by-epoch cells), compiled into `src/mtdnaBaselines.ts` via bounded RFC 1951 raw-DEFLATE.
- Adds `src/mtdna.ts` (exported via `src/index.ts` and `./mtdna` subpath) with `30` canonical macro-clades (`L0` through `L3`, `M`, `N`, `R`, `H`, `V`, `U`, `K`, `J`, `T`, `HV`, `W`, `X`, `I`, `A`, `B`, `C`, `D`, `F`, `G`, `Z`, `P`, `Q`, `E`, `O`, `S`, and `Other`), `69` PhyloTree Build 17 deep subclades, `15` ancestral clusters, globally unique WCAG AA (`>= 4.5:1`) swatches, and `44` Crossref-verified DOIs in `MTDNA_CITATIONS` (`0` orphans; `506` unique DOIs across all six exported citation tables).
- Delivers all `5` maternal mirror map modes plus sex-biased contrast:
  1. Haplogroups (`computeMtDnaMapPoints`, `computeMultiMtDnaKriging`, `computeMtDnaKriging` at `macro`)
  2. Subclades (`subclade` and `ancestral` granularities)
  3. Diversity H (`computeMtDnaDiversityIndex`, `computeMtDnaDiversityMap` bounded strictly in `0 <= H <= 1`)
  4. Era Shift (`computeMtDnaEraShiftMap`, `computeMigrationFlow` with `kind: 'mtdna'`, `computeMultiEpochMigrationAtlas` with `kind: 'mtdna'`)
  5. Dominance (`computePredominantMtdnaMap` in `src/advancedMaps.ts` plus `computeSexBiasedContrastMap`)
- Extends `src/shardDecode.ts` backwards-compatibly with optional `tables.mt` and trailing TSV column support.

## 4. `H2-B-15` / `m29-2`: Net Byte-Negative Static Payload Compilation

- Implements lossless fixed-point Delta-ZigZag unsigned LEB128 Varint polygon encoding and fail-closed decoding (`encodeDeltaZigZagVarintPolygons`, `decodeDeltaZigZagVarintPolygons`, `DELTA_ZIGZAG_POLY_MAGIC`) in `src/vectorCodec.ts`.
- Compiles `src/worldGeo.ts` (`WORLD_LAND_POLYGONS`: `229,922 B -> 77,572 B`), `src/traitsCatalog.ts` (`271,840 B -> 63,824 B`), `src/naturalOverlays.ts` (`28,347 B -> 20,124 B`), and `src/epochDensity.ts` (`23,864 B -> 15,083 B`) via Delta-ZigZag Varint and RFC 1951 raw-DEFLATE with explicit tight `maxOutputBytes` bounds (`H2-B-10` DEFLATE-bomb guard) across all decoders including `src/datasets.ts` and `src/shardDecode.ts`.
- Verified SHA-256 bit-exact round-trip parity across all four compiled modules, shrinking total compiled `dist/*.js` from `3,157,220 B` (`v1.13.0`) to `3,037,346 B` (`-119,874 B` net byte-negative) and total `dist/` (JS + `.d.ts`) from `3,351,972 B` to `3,256,463 B` (`-95,509 B` net byte-negative) even after adding `m38-2`, Wave 5C, and `m21-1` mtDNA.
