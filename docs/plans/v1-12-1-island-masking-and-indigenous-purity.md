---
title: Engine v1.12.1 Plan for Pre-Settlement Island Masking and Indigenous Modern Purity (m20-11, m20-16)
audience: both
last_reviewed: 2026-12-16
review_cadence_days: 90
owner: CameronImmesoete
---

# Engine `v1.12.1` Plan (`m20-11`, `m20-16`: Pre-Settlement Uninhabited Island Masking and Indigenous Modern Post-1492 Purity)

## Objectives

1. **Pre-Settlement Uninhabited Island Masking (`m20-11`, `src/worldGeo.ts`, `src/kriging.ts`, `src/territories.ts`, `src/advancedMaps.ts`, `src/haplogroups.ts`, `src/traitMaps.ts`, `src/migration.ts`, `src/epochDensity.ts`):**
   - Export canonical historical settlement-horizon predicates (`SettlementEpochId`, `isPreSettlementUninhabitedIsland`, `isLandSettledInEpoch`, `applyPreSettlementIslandMask`, `resolveSettlementEpoch`) from `src/worldGeo.ts` and the public `src/index.ts` barrel.
   - Mask `13` verified late-settled oceanic boxes prior to permanent human settlement without clipping inhabited neighbors (Greenland, Scotland, Shetland, Orkney, Norway, Novaya Zemlya, Canary Islands, Australia, Tasmania, mainland Africa, mainland South America): Iceland (`medieval`, 874 CE), Faroes (`medieval`, c. 825 CE), New Zealand (`medieval`, c. 1250 to 1300 CE), Madagascar (`migration`, c. 500 to 800 CE), Azores, Madeira, Cape Verde, Mascarenes (`modern`), and Falklands, Jan Mayen, Svalbard, Franz Josef Land, and Galapagos (`modern_1900`).
   - Apply `applyPreSettlementIslandMask` consistently across all spatial map surfaces (Distance/Epoch Kriging, People Group Territories, Hybrid Territories, RGB Blend, Predominant and Multi-Clade Y-DNA, Trait Maps, Migration Flow, and HYDE 3.3 Epoch Density).
2. **Indigenous Modern Post-1492 Purity and Atlantic Ocean Barrier (`m20-16`, `src/worldScopes.ts`, `src/worldGeo.ts`, `src/kriging.ts`, `src/territories.ts`, `src/advancedMaps.ts`, `src/solver.ts`):**
   - Export `isPost1492ColonialOrAdmixed` and `filterIndigenousModernPopulations` in `src/worldScopes.ts` to exclude all `84` post-1492 colonial, settler, diaspora, and admixed cohorts across the Americas, Oceania, and Southern Africa in Indigenous mode (`modern`) while leaving `modern_1900` and `modern_2026` demographic composites (`isDemographicComposite: true` / `isConstituentStratum: true`) intact.
   - Remove `'Americas Post-1492 Admixed'` from default `americas` scope `modernParentGroups` in `WORLD_SCOPES` so Indigenous Americas catalogs exclude colonial admixture by default.
   - Add `atlanticAmericasBarrierSide` in `src/worldGeo.ts` tracing the Denmark Strait mid-channel between Iceland and East Greenland, wired into Kriging and Territory barrier checks so Afro-Eurasian cohorts never interpolate across the North or South Atlantic onto Americas or Greenland land cells.

## Verification

- `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage`, `check:policy`, `check:leaks`)
- Fail-closed `m20-11` and `m20-16` regression suites in `tests/mapMatrixAudit.test.mjs` verifying zero shaded cells on pre-settlement Iceland and New Zealand across all `8` spatial map surfaces, preservation of neighboring inhabited lands, exact classification of post-1492 colonial/settler/admixed cohorts vs. Indigenous baselines, and `100%` Indigenous Americas land cells (`0` Germanic/European/African/Admixed spillover) across all `5` source epochs in Indigenous mode while keeping `modern_1900` and `modern_2026` intact.
