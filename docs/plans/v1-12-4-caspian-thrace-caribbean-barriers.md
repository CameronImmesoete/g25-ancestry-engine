---
title: Engine v1.12.4 Plan for Caspian Sea Cutout, MENA Thrace and Kazakh Masking, and Caribbean-South America Barrier
audience: both
last_reviewed: 2026-12-17
review_cadence_days: 90
owner: CameronImmesoete
---

# Engine `v1.12.4` Plan (Pass-4 Blind Visual Cartographic and Biogeographic Remediation)

## Objectives

1. **Caspian Sea Inland-Water Cutout (`src/worldGeo.ts`, re-exported via `src/index.ts`):**
   - Add and export the clockwise Natural Earth 1:50m `CASPIAN_SEA_POLYGON` (`37` unique vertices stored as flat `[lon0, lat0, ...]` pairs covering `46.68E..54.10E`, `36.64N..47.05N`, including Garabogazkol Lagoon, Absheron Peninsula, and Mangyshlak shorelines) and fast scalar bounding-box-guarded `isPointInCaspianSea(lon, lat)` helper.
   - Update `isPointOnLand(lon, lat, indexed)` to return `false` whenever `isPointInCaspianSea(lon, lat)` is `true`, excluding Caspian water across Kriging, Hybrid Territories, People Group Territories, RGB Blend, Predominant Y-DNA, and label land guards while keeping every coastal city and `100%` of the `18,088` unique cohorts (`18,000` empirical + `88` alternative modern era composites) on land, and memoize immutable built-in region polygon indexing inside `indexPolygons`.
2. **MENA European Thrace and Northern Kazakh Steppe Masking (`src/worldGeo.ts`):**
   - Add piecewise-linear `marmaraThraceLat(lon)` tracing `(26.2, 40.08)` -> `(26.75, 40.50)` -> `(28.0, 40.98)` -> `(29.08, 41.22)` across the Dardanelles, Sea of Marmara, and Bosphorus and update `isEuropeanLandOutsideMena(lon, lat)` so European Thrace (`26.2 <= lon < 29.08`, `lat > marmaraThraceLat(lon)`) is masked outside MENA while preserving Asian Anatolia, Troy, Canakkale, Bursa, Izmir, and Asian Istanbul.
   - Add `lon >= 51.0 && lat > 40.5` to `isEuropeanLandOutsideMena(lon, lat)` to clip the empty Mangystau and Western Kazakhstan steppe north of Turkmenistan/Kopet Dag while keeping Iran, Turkmenistan south of `40.5N`, and Azerbaijan/Georgia/Armenia/North Caucasus up to `43.8N` west of `51.0E` intact.
3. **Caribbean-to-South-America Sea-Crossing Barrier (`src/worldGeo.ts`, `src/kriging.ts`, `src/territories.ts`):**
   - Add and export `caribbeanSouthAmericaBarrierSide(lon, lat)` returning `1` for Caribbean islands (Cuba and Cayman Islands `19.2N..24.5N, -85.0W..-59.0W`, Jamaica/Hispaniola/Puerto Rico/Lesser Antilles `12.6N..19.2N, -80.0W..-59.0W`, Lucayan/Northern Bahamas `24.1N..27.6N, -79.55W..-69.5W`, and Curacao/Bonaire `11.9N..12.6N, -69.5W..-68.0W`), `-1` for mainland South America east or south of the Darien land bridge (`-82.0W..-33.0W`, `-56.0S..12.5N` where `lat < 8.5 || lon >= -77.2`), and `0` elsewhere (keeping mainland Central America, including Eastern Honduras and Nicaragua, and Panama west of `-77.2W` neutral for overland Darien continuity).
   - Wire `caribbeanSouthAmericaBarrierSide` into `crossesBiogeographicBarrier` (`src/worldGeo.ts`), SPD per-subset Dual Kriging and IDW fallback (`src/kriging.ts`), and `computePeopleGroupTerritories` (`src/territories.ts`) so Caribbean island pins cannot bleed southward across the Caribbean Sea onto South America.

## Verification

- `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage`, `check:policy`, `check:leaks`)
- `gitleaks protect --staged --no-banner`
- Fail-closed `v1.12.4` Pass-4 counterfactual regression suite in `tests/mapMatrixAudit.test.mjs` covering Caspian polygon geometry and `0/18,088` unique cohort loss (`18,000` empirical cohorts + `88` era composites), MENA European Thrace and Kazakh steppe masking with `includePeriphery: true` counterfactuals, and non-circular Caribbean-to-South-America barrier isolation across `migration` and `medieval` Kriging, IDW fallback, Hybrid Territories, and People Group Territories.
