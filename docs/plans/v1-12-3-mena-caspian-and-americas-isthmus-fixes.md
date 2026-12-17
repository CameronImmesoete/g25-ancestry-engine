---
title: Engine v1.12.3 Plan for Pass-3 MENA European Exclusion, Caspian Barrier, and Americas Trans-Isthmus Restriction
audience: both
last_reviewed: 2026-12-16
review_cadence_days: 90
owner: CameronImmesoete
---

# Engine `v1.12.3` Plan (Pass-3 Blind Visual Cartographic and Modeling Remediation)

## Objectives

1. **MENA Scope European Landmass Exclusion and Caspian Sea Water-Crossing Barrier (`src/worldGeo.ts`, `src/kriging.ts`, `src/advancedMaps.ts`, `src/territories.ts`):**
   - Add `isEuropeanLandOutsideMena(lon, lat)` in `src/worldGeo.ts` masking European and northern Eurasian steppe landmass strictly outside MENA, Anatolia, and Transcaucasia/Greater Caucasus (`lat <= 43.8`) when `worldScope === 'mena'` and `includePeriphery` is false: Iberia, France, Italy, Sardinia, Corsica, Sicily, Malta, Greece, Crete (including eastern Crete to `26.5E`), and the Balkans west of the Dardanelles (`lon < 26.2`) north of `mediterraneanMidlineLat(lon)` (preserving Morocco, Algeria, Tunisia, Libya, Egypt, and the Canary Islands), eastern Bulgaria/Romania (`26.2 <= lon < 29.0` and `lat > 42.0`, preserving Istanbul and Western Anatolia), and Europe/Eurasian steppe north of the Black Sea, Greater Caucasus crest, and northern Caspian (`lon >= 26.2` and `lat > 43.8`).
   - Exclude sites inside `isEuropeanLandOutsideMena(site.lon, site.lat)` from the `mena` (`!includePeriphery`) site pools and clear masked `landMask` cells in `computeHybridTerritoryMap` (`src/advancedMaps.ts`) and `computePeopleGroupTerritories` (`src/territories.ts`) so Roman-era East Mediterranean migrants in Spain, Italy, and the Balkans never pull MENA surfaces or paint Europe.
   - Add `caspianSeaBarrierSide(lon, lat)` across `src/worldGeo.ts`, `src/kriging.ts` (SPD per-subset Dual Kriging and IDW fallback on `mena` and `world`), and `src/territories.ts` separating Transcaucasia/Azerbaijan/Dagestan (`-1`) from western Turkmenistan, Mangystau, and western Kazakhstan (`+1`) while preserving overland continuity across Northern Iran (`lat < 37.5`) so northern Caspian / western Kazakhstan steppe stays cleanly masked and uncontaminated by Caucasus cross-water bleed.
2. **Trans-Isthmus South American Source Exclusion and North American Self-Epoch Continuity (`src/knownGroupPinning.ts`, `src/solver.ts`):**
   - Export `TRANS_ISTHMUS_SOUTH_AMERICAN_GROUPS` (both South American ancient parent groups and all five South American ancient subgroups), `TRANS_ISTHMUS_SOUTH_AMERICAN_MODERN_GROUPS`, and `isTransIsthmusNorthOfPanama(lon, lat)` in `src/knownGroupPinning.ts`.
   - Update `computeMapAncestryPies` in `src/solver.ts` to solve ancient and modern target sites north or west of the Darien Gap and Isthmus of Panama (including `modern_1900`/`modern_2026` demographic composites with zero South American constituents) against the non-South-American centroid panel (lazily prepared once per call when `knownGroupPinning` is active and `sourceBasis !== 'modern'`) so North American, Mesoamerican, and Caribbean targets model honestly without borrowing across `6,000 km` from Peru or the Southern Cone.
   - Raise the `North American & Arctic Ancient` self-epoch and cross-epoch parent continuity floor in `src/knownGroupPinning.ts` to `0.76` across all four ancient source bases (`copper_bronze`, `iron_age`, `migration`, `medieval`) while preserving direct cross-epoch self-subgroup matching (`0.60` when `ctx.subgroup` exists in `availSet`, or symmetric `0.30` between Paleo-Eskimo `copper_bronze`/`iron_age` and Medieval Na-Dene/Aleut `Alaska Athabaskan & Beringian` panels, abstaining when absent so Arctic/Beringian and Southwest/Northeast subgroups are never forced into California/Great Basin). Western US sites (California, Nevada, Oregon) and modern-over-ancient North American sites retain `0%` `Andean Ancient` and `0%` `South American Lowland & Cone` and win cleanly as solid `North American & Arctic Ancient` territory while Peru remains `Andean Ancient`.

## Verification

- `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage`, `check:policy`, `check:leaks`)
- Fail-closed `v1.12.3` Pass-3 regression suite in `tests/mapMatrixAudit.test.mjs` covering MENA European exclusion, Caspian Sea barrier isolation, and Global/Americas trans-Isthmus South American source blocking across Iron Age and Migration maps.
