---
title: Engine v1.12.2 Plan for Pass-2 Cartographic Barriers, Void Masking, Iron Age Anatolia Unification, and Regional Regularization
audience: both
last_reviewed: 2026-12-16
review_cadence_days: 90
owner: CameronImmesoete
---

# Engine `v1.12.2` Plan (Pass-2 Blind Visual Cartographic and Scientific Remediation)

## Objectives

1. **Support-Radius Void Masking and Sea-Crossing Resistance (`src/worldGeo.ts`, `src/kriging.ts`, `src/advancedMaps.ts`):**
   - Add calibrated barrier-aware nearest-empirical-site support-radius void masking on ancient `computeHybridTerritoryMap` surfaces (`950 km` regional, `1,450 km` global), leaving unsampled Greenland, Eastern North America, West Africa, Sahara, and Oman cleanly neutral (`landMask = 0`, `primaryIdx = -1`) rather than extrapolating territories across thousands of kilometers.
   - Add `isNonEuropeanMedShore` masking when `worldScope === 'europe'` and `includePeriphery` is false so Morocco, Algeria, Tunisia, Libya, Egypt, and Syria/Levant stay masked with zero European labels while preserving Iberia, Balearics, Sardinia, Sicily, Malta, Crete, Cyprus, and Anatolia.
   - Add Mediterranean Sea (`mediterraneanBarrierSide`), Arabian Sea / Persian Gulf (`arabianSeaBarrierSide`), Caribbean / Straits of Florida (`caribbeanNorthAmericaBarrierSide`), and Darien / South-to-North America (`southAmericaNorthAmericaBarrierSide`) biogeographic barriers into `solveMultiChannelKrigingGrids` and `evaluateMultiChannelIdw`.
2. **Smooth Continuous Himalayan Barrier and Strictly SPD Per-Subset Kriging (`src/worldGeo.ts`, `src/kriging.ts`):**
   - Extend `himalayanCrestLat` smoothly across the full Pamir-Karakoram-Himalaya-Hengduan arc (`68E` to `105E`) with continuous western lowland coverage to `55E` (covering Balochistan, Makran, and Oman) and solve barrier-aware `solveMultiChannelKrigingGrids` via lazily cached, unmasked strictly positive definite (SPD) Dual Ordinary Kriging subsystems per non-crossing anchor subset (3D sphere-chord distance globally, 2D equirectangular regionally) so `0`-bridge overland corridors stay strictly SPD with zero negative eigenvalues, zero central Pakistan sawtooth oscillation, and zero Eastern Mediterranean, MENA, Gibraltar, or Mandalay inversions.
3. **Global Iron Age Anatolian Unification (`src/datasets.ts`, `src/shardEuropeIronAge.ts`, `src/knownGroupPinning.ts`, `src/advancedMaps.ts`, `src/territories.ts`, `scripts/build-aadr-v17-corpus.mjs`, `scripts/build-extended-corpus.mjs`):**
   - Canonicalize Europe Iron Age `Anatolian` / `Anatolian & East Med` cohorts and preset orders to `Anatolian IA` / `Anatolian IA & Hellenistic`, matching MENA Iron Age so Global Iron Age emits strictly one Anatolian parent group and zero self-hybrids.
4. **East China Sea / Sea of Japan / Korea Strait / La Perouse Strait Barrier (`src/worldGeo.ts`, `src/territories.ts`, `src/kriging.ts`):**
   - Add strictly two-sided `japanArchipelagoBarrierSide` separating the Japanese archipelago (Kyushu, Shikoku, Honshu, Hokkaido, Ryukyu) from Taiwan, Mainland China, Korea, Manchuria, Russian Primorye, and Sakhalin so `Medieval Japan` and `Jomon & Japanese Archipelago` stay strictly on the Japanese archipelago and center the `Medieval Japan` label over Honshu.
5. **Regional Modeling Regularization and Africa Scope Label (`src/knownGroupPinning.ts`, `src/alternativeModernEras.ts`, `src/advancedMaps.ts`, `src/worldScopes.ts`):**
   - Pin Eastern Romance modern parent models (`Romance >= 50%`, `Slavic >= 28%`, `Hellenic & Paleo-Balkan >= 10%`) so Modern and 2026 Romania retain `< 15%` Baltic share.
   - Add `mod_ashkenazi_poland` to `m1900_eu_congress_poland.replacesBaseIds`, raise high-majority composite constituent floors (`>= 72%` Slavic in 1900 Congress Poland), and suppress urban non-territorial diaspora pins adjacent to regional majorities on Modern Hybrid Territory grids so Central Poland remains cleanly Slavic without a Hellenic bullseye.
   - Strengthen East Asia Migration Tibet/Qinghai/Gansu pinning and Himalayan fallback so `Three Kingdoms Korea & Kofun Japan` never bleeds west into Tibet, Qinghai, or Sichuan.
   - Raise Southern Cone and Andean Migration floors and tighten global far-field IDW blending (`6.0` to `12.5` deg on the isolated Americas side of the Atlantic barrier) so Modern-over-Migration Patagonia and Tierra del Fuego keep `>= 60%` `South American Lowland & Cone` across both `americas` and `global` scopes.
   - Update `WORLD_SCOPES` display `label` and `shortLabel` for `id: 'sub_saharan_africa'` to `'Africa'` while keeping internal ID `'sub_saharan_africa'` unchanged.

## Verification

- `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage`, `check:policy`, `check:leaks`)
- Fail-closed `v1.12.2` Pass-2 regression suite in `tests/mapMatrixAudit.test.mjs` covering all five cartographic and scientific fixes plus the `Africa` scope label update.
