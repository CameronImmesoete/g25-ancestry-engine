---
title: v1.15.0 M26-2 Bottom-Up Empirical Prehistoric Atlas Engine Core
audience: both
last_reviewed: 2026-12-18
review_cadence_days: 90
owner: CameronImmesoete
---

# v1.15.0 M26-2 Bottom-Up Empirical Prehistoric Atlas Engine Core

## Objective

Ship the pure TypeScript, zero-runtime-dependency prehistoric and Bronze-Age archaeogenetic atlas core (`m26-2`) in `g25-ancestry-engine v1.15.0`, covering six radiocarbon-dated slices from `5500 to 1000 BCE` strictly bottom-up from peer-reviewed QC-PASS (`>= 50k` SNPs) ancient genomes with `0 B` eager payload impact on non-atlas consumers.

## Architecture and Deliverables

1. **Six Fine-Grained Prehistoric and Bronze-Age Slices (`src/prehistoricAtlasShard.ts`, `./prehistoric-atlas-shard`, leaf decoder `src/prehistoricAtlasDecode.ts`):**
   - `S1_early_neolithic` (`5500 to 4500 BCE`: `170` cohorts, `729` individuals, `368` Y-DNA, `677` mtDNA, `13` horizons)
   - `S1b_middle_neolithic` (`4500 to 3500 BCE`: `187` cohorts, `646` individuals, `335` Y-DNA, `613` mtDNA, `14` horizons)
   - `S2_late_neolithic_copper` (`3500 to 2800 BCE`: `223` cohorts, `627` individuals, `350` Y-DNA, `583` mtDNA, `17` horizons)
   - `S3_early_bronze` (`2800 to 2000 BCE`: `347` cohorts, `946` individuals, `537` Y-DNA, `837` mtDNA, `19` horizons)
   - `S4_middle_bronze` (`2000 to 1500 BCE`: `214` cohorts, `700` individuals, `329` Y-DNA, `596` mtDNA, `19` horizons)
   - `S5_late_bronze` (`1500 to 1000 BCE`: `190` cohorts, `575` individuals, `293` Y-DNA, `507` mtDNA, `18` horizons)
   - Combined lazy shard totals `1,331` folded cohorts across `4,223` deduplicated, kinship-pruned individuals (`2,212` Y-DNA, `3,813` mtDNA) backed by `156` Crossref-verified DOIs (`28` net-new prehistoric studies added to `G25_CITATIONS` for `380` total entries and `532` deduplicated six-table DOIs, `0` orphans).
   - Compiled `dist/prehistoricAtlasShard.js` uses binary magic `G25M`, axis-transposed ZigZag-delta Int16 G25 vectors, and RFC 1951 raw-DEFLATE at `134,605` bytes raw (`131.5 KiB`, strictly under the `220 KiB` ceiling) and `100,514` bytes gzipped (`98.2 KiB`, strictly under the `160 KiB` ceiling), dynamically imported via `loadPrehistoricAtlasShard()`.
2. **Support-Radius Empirical Void Masking (`computeEmpiricalSupportMask`, `evaluateEmpiricalSupportAtPoint`):**
   - Barrier-aware spherical geodesic kernel with spatial declustering, hard biogeographic ocean/mountain barriers, topographic cordillera impedance (Alps, Pyrenees, Caucasus, Carpathians, Zagros, Tian Shan, Altai, Urals), arid/tundra biome bandwidth dampening, Natural Earth 1:50m land clipping, pre-settlement uninhabited oceanic island classification across all six prehistoric slices in `src/worldGeo.ts`, and a sparse-support `SUPPORT_VOID_CREMATION_DIP` fallback state (`0.5 * minSupport <= supportScore < minSupport` inside Central European `S5` `[8..20E, 47..53N]` when local inhumation sampling drops below `minSupport`).
3. **Empirical Horizon Culture Tables and Contact-Zone Grids (`computePrehistoricHorizonTable`, `computeAllPrehistoricHorizonTables`, `computePrehistoricContactGrid`):**
   - Aggregates exact Y-DNA subclade and macro frequencies, mtDNA subclade and macro frequencies, radiocarbon date IQR, sample count `n`, 25D G25 centroids, WCAG AA clade swatches, and primary citation DOIs per horizon, verifying all nine empirical archaeogenetic accuracy benchmarks bottom-up.
4. **Deterministic `T-1 -> T` Empirical Migration Lineage Vectors (`computeLineageVectors`, `computeFullTimelineLineageVectors`):**
   - Models consecutive transitions across the ten-stage timeline (`S1 -> S1b -> S2 -> S3 -> S4 -> S5 -> iron_age -> migration -> medieval -> modern`) via simplex admixture (`solveCentroidSimplex`), Y-DNA and mtDNA L1 turnover, male/female sex-bias ratios, one-sided Fisher exact p-values, and ridge-aware 13-point Bezier splines.
5. **Anomaly Hardening and Verification (`scripts/build-prehistoric-atlas.mjs`, `tests/prehistoricAtlas.test.mjs`):**
   - Enforces `m35-2` deduplication, Col 31 1st-degree kinship DSU, QC-tag filtering, Natural Earth land/island gates, `2.5 MAD` intra-cemetery folding, horizon MAD and `350 km` `n <= 2` bullseye quarantine, and strict bounded `PREHISTORIC_ATLAS_MAX_INFLATED_BYTES` (`2 MiB`) DEFLATE-bomb rejection.

## Verification Gates

- `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage`, `check:policy`, `check:leaks`)
- `gitleaks protect --staged --no-banner`
- Independent read-only code and prose review on the final commit SHA (`CODE >= 90`, `PROSE >= 90`, zero open CRITICAL/HIGH/MEDIUM findings)
