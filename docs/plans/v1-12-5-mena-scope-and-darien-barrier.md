---
title: Engine v1.12.5 Plan for MENA Scope Exclusion, Kopet Dag Masking, and Darien Gap Barrier
audience: both
last_reviewed: 2026-12-17
review_cadence_days: 90
owner: CameronImmesoete
---

# Engine `v1.12.5` Plan (Pass-5 Blind Visual Cartographic and Scope Isolation Remediation)

## Objectives

1. **Block Non-MENA Out-of-Scope Central Asian Cohorts and Transoxiana from MENA-Only Maps (`src/worldGeo.ts`, `src/worldScopes.ts`, `src/advancedMaps.ts`, `src/migration.ts`, `src/territories.ts`):**
   - Extend `isEuropeanLandOutsideMena(lon, lat)` in `src/worldGeo.ts` with `easternCaspianKopetDagLat(lon)` tracing a smooth Kopet Dag diagonal from `(51.0, 40.5)` to `(61.2, 38.5)` and Transoxiana/Central Asia exclusion (`lon > 61.2 && lat > 34.5`) so MENA-only (`includePeriphery: false`) maps across `computeHybridTerritoryMap`, `computeRgbBlendMap`, `computePredominantYdnaMap`, `computeMultiEpochMigrationAtlas`, `computeMigrationFlow`, and `computePeopleGroupTerritories` never paint Uzbekistan, Tajikistan, or northern Afghanistan while keeping Ashgabat (`58.38, 37.95`), Mashhad (`59.61, 36.26`), Tehran (`51.39, 35.69`), Vestemin (`53.75, 36.25`), Baku, and Tbilisi unmasked (`landMask === 1`) and keeping `isEuropeanLandOutsideMena(53.00, 40.00)` at Turkmenbashi `false`.
   - Add and export `isExcludedNonMenaCohort` in `src/worldScopes.ts` (re-exported via `src/index.ts`) excluding any cohort or modern population whose `worldScope` is defined and not `'mena'`, or whose ID carries a non-MENA regional prefix (`eas_`, `sas_`, `sea_`, `eu_`, `amr_`, `ssa_`) when `worldScope` is omitted.
   - Centralize strict MENA-only target pre-filtering inside `computePiesWithSparseFallback` prior to viewport declustering (preventing European cohorts in combined shards from evicting MENA sites while retaining opted-in `addedGroups` cohorts for centroid synthesis only) and wire strict MENA-only cohort filtering and `isEuropeanLandOutsideMena` land masking across `computeHybridTerritoryMap`, `computeRgbBlendMap` (`affinity` and `admixture`), `computePredominantYdnaMap`, `computeMultiEpochMigrationAtlas` (`autosomal` and `ydna`), `computeMigrationFlow` (`ydna` and `ancestry`), and `computePeopleGroupTerritories` when `resolvedScope === 'mena'` and `includePeriphery` is false, removing `eas_mig_ca_kushan` (`worldScope: 'east_asia'`) and eliminating the forced `Sasanian Iran / Late Antique Caucasus` patch and label east of `51.0E`.
2. **Seal the Darien Gap and Caribbean-to-Northern-South-America Bleed (`src/worldGeo.ts`):**
   - Update `caribbeanSouthAmericaBarrierSide(lon, lat)` to place all of Mesoamerica, Central America (including Costa Rica and Panama west of the Darien Gap: `-118.0 <= lon < -77.6 && 7.2 <= lat <= 24.5`), Mexico, and the four Caribbean island boxes on side `+1`, and all of mainland South America east or south of the Darien Gap (`-77.6 <= lon <= -33.0 && -56.0 <= lat <= 12.5` plus `-82.0 <= lon < -77.6 && -56.0 <= lat < 7.2`) on side `-1` with zero neutral seam gap along `-77.6W`, while keeping Florida and Northern Mexico north of `24.5N` neutral (`0`) for Rio Grande continuity.
   - Stop Panama anchors `a17_mig_am_797 (-79.5, 9.0)` and `a17_mig_am_791 (-79.49, 9.01)` from interpolating across the Darien Gap into Cartagena, Barranquilla, Guajira, Maracaibo, and northern Venezuela so northern Colombia and Venezuela retain `0` `Mesoamerican & Caribbean Ancient` primary or secondary cells on both Americas and Global Migration Hybrid Territories.

## Verification

- `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage`, `check:policy`, `check:leaks`)
- `gitleaks protect --staged --no-banner`
- Fail-closed `v1.12.5` Pass-5 counterfactual, combined-shard eviction, fine-grid seam, and shock regression suite in `tests/mapMatrixAudit.test.mjs` loading full `mena` and `americas` shards to verify zero `eas_mig_ca_kushan` inclusion, zero `Late Antique Caucasus` cells or labels east of `51.0E`, preserved Ashgabat/Mashhad/Tehran/Vestemin land cells, cross-surface parity across Hybrid Territories, RGB Blend, Predominant Y-DNA, Multi-Epoch Migration Atlas, Migration Flow, and People Group Territories, combined-shard MENA retention, gapless Darien seam partitioning, and zero `Mesoamerican & Caribbean Ancient` primary or secondary cells across northern Colombia and Venezuela on both Americas and Global scopes.
