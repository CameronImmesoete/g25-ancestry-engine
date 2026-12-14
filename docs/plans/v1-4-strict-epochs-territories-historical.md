---
title: v1.4.0 Strict Epoch Disentangling, Replenished Cited Cohorts, Icelandic, Historical Figures, and People Groups Territories
audience: both
last_reviewed: 2026-12-14
review_cadence_days: 90
owner: CameronImmesoete
---

# v1.4.0 Strict Epoch Disentangling, Replenished Cited Cohorts, Icelandic, Historical Figures, and People Groups Territories

## Motivation

1. **Strict Chronological Epoch Separation (Zero Overlap):** Reassign all `67` previously cross-listed cohorts so every ancient cohort belongs to at most one chronological epoch preset (`copper_bronze_europe`, `european_iron_age`, `migration_period_europe`, or `medieval_europe`), eliminating confusing mixed-era defaults (such as Medieval Viking or Bronze Age Mycenaean cohorts inside Iron Age models) while keeping cross-epoch comparisons strictly opt-in.
2. **Replenished High-`n` Cited Corpus + Lusatian/Urnfield + Sintashta:** Add `89` Crossref-verified, non-low-res cohorts verbatim from `MAKEDONAS-G25` (`4ff94ca6`), bringing `ANCIENT_COHORTS` to `298` site-geolocated cohorts (`n = 4,022`, `59` Copper & Bronze Age, `117` Iron Age, `65` Migration Period, `57` Medieval) backed by `63` zero-orphan ancient DNA DOIs, including `Lusatian & Urnfield` LBA (`Knoviz`, `Unstrut`, `Kornice`, `Nowa Cerekwia`), `Lusatian (Early IA)`, and `Sintashta Steppe BA` (`Chelyabinsk` + `Orenburg`), validated by automated neighbor-distance and Y-DNA plausibility gates.
3. **Modern Icelandic & Europe Map Bounds:** Widen `MAP_REGION_BOUNDS.europe` (`minLon: -25.5`, `maxLat: 69.5`) so Iceland renders cleanly on all Europe maps, and upgrade `mod_icelandic` (`Reykjavik`, `64.15, -21.94`) with verified `Helgason et al. (2000)` Icelandic Y-DNA subclade frequencies (`helgason2000`).
4. **Verified Famous Historical Figures (`src/historicalFigures.ts`):** Bundle `14` SmartPCA-verified, peer-reviewed sequenced historical genomes (`Beethoven`, `Otzi`, `King Bela III`, `Rurikid Prince Dmitry`, `Bodzia VK157`, `Salme Ship Vikings`, `Hiddestorf HID001`, `Tollense Warriors`, `Cheddar Man`, `Loschbour Man`, `La Brana 1`, `Anzick-1`, `Mal'ta MA-1`, `Ust'-Ishim Man`) with `13` Crossref-verified DOIs and transparent scholarly disclosure for unsequenced figures (`Charlemagne`, `Richard III`, `Birka Bj 581`).
5. **People Groups Territorial Boundary Engine (`src/territories.ts`):** Add `computePeopleGroupTerritories(epoch, granularity, region)` generating distance-bounded Gaussian kernel territorial horizons, separating boundary polylines, visual centroids, and WCAG AA swatches across all `5` epochs in both `Groups` and `Subgroups` modes, plus `adcPenalty` propagation in `computeMigrationFlow` and full CLI + MCP exposure (`territories`, `list-historical`, `g25_territories`, `historical_figures`).

## Verification Plan

- `npm run check:all` passes all 6 chained local gates (`lint`, `typecheck`, `build`, `test:coverage >= 85%`, `check:policy`, `check:leaks`).
- Regression assertions prove `0` multi-epoch cohort overlaps across all `298` cohorts, `63` zero-orphan aDNA DOIs, `14` verified historical figures, Iceland inside `MAP_REGION_BOUNDS.europe`, `18/18` `WP-2026-02` parity preserved, and deterministic `computePeopleGroupTerritories` across all `5` epochs and both granularities.
