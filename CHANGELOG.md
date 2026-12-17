# Changelog

All notable changes to `g25-ancestry-engine` are documented in this file.

## [1.12.2] - 2026-12-16

### Fixed

- **Support-Radius Void Masking and Sea-Crossing Resistance (`src/advancedMaps.ts`, `src/kriging.ts`, `src/worldGeo.ts`):** Added calibrated barrier-aware nearest-empirical-site support-radius void masking on ancient `computeHybridTerritoryMap` surfaces (`950 km` regional, `1,450 km` global) so unsampled Greenland, Eastern North America, West Africa, Sahara, and Oman render as neutral voids (`landMask = 0`, `primaryIdx = -1`) instead of extrapolating distant groups across thousands of kilometers. Added non-European Mediterranean shore masking when `worldScope === 'europe'` and `includePeriphery` is false (masking Morocco, Algeria, Tunisia, Libya, Egypt, and Levant while keeping Iberia, Sicily, Malta, Crete, Cyprus, and Anatolia intact), alongside Mediterranean, Arabian Sea / Persian Gulf, Caribbean / Straits of Florida, and Darien / South-to-North America sea-crossing barriers.
- **Continuous Pamir-Karakoram-Himalaya Barrier and Strictly Positive Definite Per-Subset Kriging (`src/worldGeo.ts`, `src/kriging.ts`):** Replaced the abrupt western endpoint cutoff at `66E` with a continuous Pamir-Karakoram-Himalaya-Hengduan crest trace (`68E` to `105E`, lowland side extended continuously west to `55E`), and refactored barrier-aware `solveMultiChannelKrigingGrids` to solve strictly positive definite (SPD) unmasked Dual Ordinary Kriging subsystems lazily per non-crossing anchor subset (using Euclidean 3D sphere-chord distance on `world` maps and 2D equirectangular distance regionally), eliminating negative covariance eigenvalues across `0`-bridge corridors, central Pakistan sawtooth oscillation, coastal Balochistan/Oman `Himalayan IA` wraparound, and Eastern Mediterranean / MENA / Gibraltar / Mandalay inversions.
- **Unified Global Iron Age Anatolian Taxonomy (`src/datasets.ts`, `src/shardEuropeIronAge.ts`, `src/knownGroupPinning.ts`, `src/advancedMaps.ts`, `src/territories.ts`):** Canonicalized Europe Iron Age `Anatolian` / `Anatolian & East Med` cohorts and presets to `Anatolian IA` / `Anatolian IA & Hellenistic`, matching MENA Iron Age so Global Iron Age emits strictly one Anatolian parent group and zero self-hybrid zones.
- **East China Sea / Sea of Japan / Korea Strait / La Perouse Strait Barrier (`src/worldGeo.ts`, `src/territories.ts`, `src/kriging.ts`):** Added strictly two-sided `japanArchipelagoBarrierSide` separating Kyushu, Shikoku, Honshu, Hokkaido, and Ryukyu from Taiwan, Mainland China, Korea, Russian Primorye, and Sakhalin so `Medieval Japan` and `Jomon & Japanese Archipelago` stay strictly on the Japanese archipelago with the `Medieval Japan` label centroid over Honshu.
- **Regional Modeling Regularization (`src/knownGroupPinning.ts`, `src/alternativeModernEras.ts`, `src/advancedMaps.ts`):** Added Eastern Romance modern parent-group pinning so Modern and 2026 Romania model as `Romance` / `Slavic` / `Hellenic & Paleo-Balkan` with `< 15%` Baltic; added `mod_ashkenazi_poland` to `m1900_eu_congress_poland.replacesBaseIds`, raised majority composite constituent floors (`>= 72%` Slavic in 1900 Congress Poland), and suppressed urban non-territorial diaspora pins next to regional majorities on Modern Hybrid Territory grids; tightened East Asia Migration Tibet/Qinghai/Gansu pinning and Himalayan fallback so `Three Kingdoms Korea & Kofun Japan` does not bleed west into Tibet, Qinghai, or Sichuan; raised Southern Cone and Andean Migration floors and tuned global far-field IDW blending (`6.0` to `12.5` deg on the isolated Americas side of the Atlantic barrier) so Modern-over-Migration Patagonia and Tierra del Fuego retain `>= 60%` `South American Lowland & Cone` across both `americas` and `global` scopes.

### Changed

- **Africa Scope Display Label (`src/worldScopes.ts`):** Updated `WORLD_SCOPES` entry `id: 'sub_saharan_africa'` display `label` and `shortLabel` to `'Africa'` while preserving internal ID `'sub_saharan_africa'` for backward compatibility.

## [1.12.1] - 2026-12-16

### Fixed

- Resolved ten Pass-1 blind visual scientific and cartographic fixes across modern self-group and census-weighted composite pinning, 1900 CE Thessaloniki/Anatolia territories, unified Migration `Late Antique Anatolia` / `Byzantine Anatolia`, strict radiocarbon epoch cutoffs (`<= 300 CE` Iron Age, `<= 750 CE` Migration), modern Y-DNA small-sample filtering and `G2a (P15 / M201)` labeling, trimmed-mean co-location collapse and `filterModernSurfaceAnchors` singleton suppression (`18,000` cohorts / `63,366` individuals / `4,744` Y-DNA across `14` raw-DEFLATE shards at `1.154 MB` combined), pre-settlement uninhabited island masking across `13` oceanic boxes and `8` spatial surfaces, and Indigenous post-1492 colonial filtering with Atlantic Ocean barrier isolation.

## [1.12.0] - 2026-12-15

### Added

- Wave 4 peer-reviewed sample expansion, pure TypeScript RFC 1951 raw-DEFLATE binary shard compaction (`src/inflateRaw.ts`), empirical Migration Europe taxonomy purification (3-way Iberian, Baltic-Finnic vs Volga-Uralic, Sarmatian-Alan vs Khazar, Italic/Balkan/Anatolian splits), 1900 CE European demographic composites, and the automated `m20-9` every-map matrix audit (`tests/mapMatrixAudit.test.mjs`).
