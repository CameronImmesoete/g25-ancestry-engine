---
title: v1.15.1 Empirical Hardening, Lazy mtDNA Isolation, and Byte-Diet Release
audience: both
last_reviewed: 2026-12-18
review_cadence_days: 90
owner: CameronImmesoete
---

# v1.15.1 Empirical Hardening, Lazy mtDNA Isolation, and Byte-Diet Release

## Objective

Harden all four computational sectors of `g25-ancestry-engine` (`modern_2026` worldwide demographics, maternal mtDNA and Y-DNA numerical correctness, `m26-2` prehistoric atlas accuracy and kernel latency, and shared WCAG/CIELAB palette alignment) while compiling five large static data modules via bounded RFC 1951 raw-DEFLATE to cut compiled `dist/*.js` size by `417,812` bytes (`-417.8 KB` / `-408.0 KiB`) below `v1.15.0` at `0`-ULP bit-exact SHA-256 parity.

## Architecture and Deliverables

1. **Worldwide 2026 Demographics and Marine Barriers (`src/alternativeModernEras.ts`, `src/worldGeo.ts`, `src/kriging.ts`, `src/territories.ts`, `src/advancedMaps.ts`):**
   - Restricted `replacesBaseIds` strictly to local same-country cohorts within `300 km` so Singapore never replaces Java (`1,225 km`) and Turkey never replaces Krasnodar (`762 km`).
   - Added and exported `redSeaBarrierSide` (keeping the Sinai bridge neutral north of `29.8N`) and `blackSeaBarrierSide` (keeping the Bosphorus and Caucasus bridges neutral), and activated `caspianSeaBarrierSide` across `europe`, `mena`, and `world` inside `src/worldGeo.ts`, 24-bit cached `getCachedCellBarrierSigs` / `evaluateMultiChannelIdw` in `src/kriging.ts`, and `src/territories.ts`.
   - Widened `MAP_REGION_BOUNDS` (`east_asia.minLon = 64`, `southeast_asia = [91..179E, -46..29N]`, `sub_saharan_africa.maxLon = 59`) so all `121/121` `modern_2026` hubs fit inside their target scopes, nudged all `17` off-land 2026 hubs and `5` off-land 1900 hubs onto Natural Earth 1:50m land, and added `snapStratumOntoLand` (`0` water strata).
   - Fixed `modern_2026` KDE/Kriging dilution (`shifted-Gaussian` Nadaraya-Watson KDE, continental `maxReachDeg = 13.5`, 1-cell coastal land-snap for `cellSiteHits`, `nuggetOverride = 0.004`, covered-country `extraModern` suppression preventing `MAX_KRIGING_ANCHORS = 180` London/Vienna coarsening, lowered `isCosmopolitanMultiOrigin` threshold to `2.45` restoring Greater Paris plurality striping, and `802` clean single-macroGroup constituent references across `52` cosmopolitan hubs).
2. **Maternal mtDNA & Y-DNA Numerical Correctness and Lazy Baselines (`src/mtdnaBaselinesRegistry.ts`, `src/mtdnaBaselines.ts`, `src/mtdna.ts`, `src/migration.ts`, `src/haplogroups.ts`):**
   - Isolated `src/mtdnaBaselines.ts` (`90.6 KB` raw) behind zero-payload `src/mtdnaBaselinesRegistry.ts` (`loadMtDnaBaselines()`, `registerMtDnaBaselines()`, `isMtDnaBaselinesLoaded()`, and subpath export `./mtdna-baselines`) so root barrel imports pay `0 B` eager baseline FLJS.
   - Hardened `src/mtdna.ts` PhyloTree Build 17 normalization: fail-closed on apostrophe clade unions (`L2'3'4'6`, `U2'3'4'7'8'9`, `R9'F`, `H1'3`), separated `U8b1a` (`U8`) from `U8b1b` (`K1a`), mapped `pre-V` to `HV0`, added `X2a`, `D4h3a`, `N-Other`, `R-Other`, and `M-Other` (`74` canonical subclades), and eliminated `resolved[0]` bias on `H1/H3` and `U5a/U5b`.
   - Fixed `computeMtDnaDiversityIndex` with a fixed tier-alphabet denominator (`ln(30)` / `ln(74)` / `ln(15)`), separate `pielouEvenness`, scale-invariant weight normalization preventing `1e308` overflow, `'mean'` mode in `collapseCoLocatedAnchors`, and `n >= 5` preference on Diversity Kriging grids.
   - Hardened `Era Shift`, `computeMtDnaKriging`, `computeMtDnaDiversityMap`, and `resolveHaplogroupCladeIds` to fail closed on empty/unknown clades and zero-site epochs (returning `0` on land cells instead of `NaN` or fabricated `+88.3%` shifts).
3. **Bottom-Up Prehistoric Atlas Hardening and Fused-Kernel Speedup (`src/prehistoricAtlas.ts`, `src/prehistoricAtlasDecode.ts`, `src/prehistoricAtlasShard.ts`, `scripts/build-prehistoric-atlas.mjs`):**
   - Removed `5` anachronistic cohorts (`m26_s1_129`, `m26_s1_163`, `m26_s1b_313`, `m26_s2_506`, `m26_s3_910`) and clamped all `50` out-of-IQR `yearMean` values strictly inside `[yearP25, yearP75]`, re-encoding `src/prehistoricAtlasShard.ts` at `0`-ULP parity (`1,326` cohorts, `4,199` individuals, `2,201` Y-DNA, `3,790` mtDNA, `156` DOIs, `134,417 B` raw / `100,159 B` gz) with fail-closed IQR enforcement in `src/prehistoricAtlasDecode.ts`.
   - Computed `yTurnover` on matched macro phylogenetic granularity (`yMacroFreqs` vs `mtFreqs`), fixed `canonicalizeTimelineYClade` (`G2b`, `J2b`, `E-V13`, `C1a2`), made `localBaseline` ridge-aware with steppe-continuity preservation (preventing Yamnaya from adopting Maykop as its local baseline), added cross-barrier mtDNA backfill guards, rejected reverse-time transitions (`RangeError`), implemented circular `atan2` longitude averaging and wrapped decluster buckets across `+/-180`, calibrated live `S5` Urnfield cremation support (`32` cells), added `getUnsettledIslandBoxesForEpoch` micro-island snapping (`31` cells on `world 144x72`), unified contact-grid interpolation across `europe`/`eurasia`/`world`, and fused single-pass kernel evaluation with cached `cellAridIdx`, 24-bit `encodeBiogeographicBarrierMask`/`barrierMasksCross`, and allocation-free `segmentsIntersect2D` (`eurasia S1`: `301.7 -> 50.0 ms`, `eurasia S3`: `249.8 -> 73.9 ms`, `europe S5`: `166.8 -> 26.5 ms`).
4. **Canonical Palette Unification and `-417.8 KB` Bounded Raw-DEFLATE Byte-Diet (`src/territories.ts`, `src/advancedMaps.ts`, `src/citations.ts`, `src/historicalFiguresExtended.ts`, `src/knownGroupPinning.ts`, `src/alternativeModernEras.ts`, `src/traitCitations.ts`):**
   - Exported a single `CANONICAL_GROUP_SWATCHES` map from `src/territories.ts` consumed directly by `src/advancedMaps.ts`, raising all `18` bordering palette pairs to `CIELAB Delta-E2000 >= 20.9` (normal), `>= 14.0` (deuteranopia), and `>= 4.5:1` WCAG AA contrast.
   - Compiled `src/historicalFiguresExtended.ts` (`79,738 B`), `src/knownGroupPinning.ts` (`48,761 B`), `src/alternativeModernEras.ts` (`52,903 B`), `src/citations.ts` (`34,630 B`), and `src/traitCitations.ts` (`14,485 B`) through bounded `src/inflateRaw.ts` (`<= 1.5x` output ceilings, `1,015x` DEFLATE-bomb rejection, SHA-256 bit-exact parity), reducing total `dist/*.js` from `3,275,391 B` (`58` modules) to `2,857,579 B` (`59` modules, `-417,812 B` net raw reduction).

## Verification Gates

- `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage`, `check:policy`, `check:leaks`)
- `gitleaks protect --staged --no-banner`
- Independent read-only code and prose review on the final commit SHA (`CODE >= 90`, `PROSE >= 90`, zero open CRITICAL/HIGH/MEDIUM findings)
