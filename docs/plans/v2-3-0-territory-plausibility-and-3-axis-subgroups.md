---
title: Engine v2.3.0 Global Territory Plausibility (m66-2) and 3-Axis Subgroup Taxonomy (m68-1, m68-3)
audience: both
last_reviewed: 2026-12-18
review_cadence_days: 90
owner: CameronImmesoete
---

# Engine v2.3.0: P0 Global Territory Plausibility Fixes (`m66-2`) and 3-Axis Subgroups (`m68-1`, `m68-3`)

## Scope and Root Causes Addressed

1. **`m66-2` Cross-Epoch Diaspora Quarantine, Corpus Integrity, Group-Aware Kriging, and Far-Corner Guard:**
   - Replaced the modern-only 2.5-degree diaspora check in `src/territories.ts` and `src/advancedMaps.ts` with shared `isMinorityDiasporaEnclave` and `NON_TERRITORIAL_DIASPORA_SUBGROUPS` in `src/worldScopes.ts` applied symmetrically across all 5 epochs for both modern and ancient target/source surfaces and both modern and ancient automatic subgroup centroids in `src/solver.ts`. All enclaves stay queryable in corpus tables and calculators while yielding zero majority-territory hijacks across all 8 regions, 5 epochs, `modern_1900`, and `modern_2026`.
   - Fixed 13 geocoding defects (10 ancient: `a17_med_eu_767` Gorokhovets lat/lon swap, Norwich Medieval Jewish burial, 6 Balearic cohorts, and 2 Malaga Iron Age cohorts; plus 3 modern SE Serbia regional cohorts) and 73+ cohort subgroup/outlier classifications (including moving 20 Kra-Dai, Hmong-Mien, and Mainland SEA Tibeto-Burman modern cohorts from `shardEastAsiaModern.ts` into `shardSoutheastAsia.ts` and reclassifying `xmod_gyalrong` to `Tibetic & Qiangic`) across `src/datasets.ts` and 9 RFC-1951 binary leaf shards at `0`-ULP vector parity.
   - Upgraded `deduplicateMultiChannelAnchors` (`src/kriging.ts`) with dominant-channel-aware Stage-2 pre-bucketing, `maxAnchors = 240` on regional and global modern Hybrid maps, `8 + 28 * valDistSq` Ward frontier penalty, `nuggetOverride = 0.015`, tightened `world` subgroup KDE (`sigmaDeg = 2.6`, `declusterDeg = 0.65`), and a parent-coherent subgroup dominance guard in `src/advancedMaps.ts`.
   - Added a regret-gated (`<= 0.0045`) memoized `ADC >= 0.25` far-corner pincer guard in `src/solver.ts` (`computeMapAncestryPies`) eliminating Polish and West/East Slavic Iron Age `Thracian`/`Hellenic` grab (`0.00%`) without distorting admixed Greek/Levantine fits, plus backward cross-epoch `ancientGroupPins` continuity in `src/knownGroupPinning.ts`.
2. **`m68-1` Migration Period Subgroup Taxonomy (3-Axis Rubric):**
   - Split Migration Period `Early Slavic` (parent `Slavic` preserved) into `Western Early Slavic (Venethi)` (11 active cohorts, `n=15`), `Eastern Early Slavic (Antes)` (9 active cohorts, `n=23`), and `Southern Early Slavic (Sclaveni)` (31 active cohorts, `n=92`; pairwise G25 `d = 0.0211 to 0.0421`), exporting `EARLY_SLAVIC_SUBGROUP_METHODOLOGY_NOTE`.
   - Kept Migration Period `North Germanic` unified.
   - Split Migration Period `Italic Roman` (parent `Italic Roman` preserved alongside `Alpine Roman`) into `Northern Italic (Cisalpine / Annonaria)` (66 active cohorts, `n=294`) and `Southern & Imperial Italic (Suburbicaria)` (28 active cohorts, `n=70`), verified at pairwise G25 `d = 0.0497` (`d = 0.0458` on Italy-proper active cohorts, above the `0.025` split threshold).
3. **`m68-3` Iron Age Iberian 4-Subgroup Fork (3-Axis Rubric):**
   - Forked Iron Age Iberian into `Celtiberian` (9 cohorts, `n=12`, parent `Continental Celtic`), `Aquitanian (Vasconic)` (4 cohorts, `n=5`, parent `Iberian`), `Turdetani (Tartessian)` (5 cohorts, `n=5`, parent `Iberian`), and `Mediterranean Iberian` (34 cohorts, `n=55`, parent `Iberian`), verified at pairwise G25 `d = 0.0219 to 0.0302`.
   - Added WCAG AA (`>= 4.5:1`) and `CIELAB Delta-E2000 >= 20` palette entries in `CANONICAL_GROUP_SWATCHES` across all 23 explicit adjacent pairs and all 336 unique deduplicated rendered touching or co-striped border color-pairs audited in `G7` for all 13 added or modified swatches across all 9 surfaces (Europe `false/true`, MENA `false/true`, Mediterranean `europe false/true` and `mena false/true`, World) x both `knownGroupPinning` states.
4. **Permanent Fail-Closed Oracle (`tests/territoryPlausibilityAudit.test.mjs`):**
   - Added 8 automated gates (`G1..G8`) covering 188 global country/province checkpoints across both `includePeriphery` states, dot-to-surface agreement (`>= 94%`), halo label coordinate bounds, far-corner limits (`<= 5%`), `m68-1`/`m68-3` taxonomy and palette checks, and latency ceilings (`< 1500 ms`), wired into `npm test` and `npm run test:coverage`.

## Verification Plan

- `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage >= 85%`, `check:policy`, `check:leaks`)
- `gitleaks protect --staged --no-banner`
- Independent `code-review-swarm` (`CODE >= 95/100`, `PROSE >= 95/100`, `0` Critical/High/Medium)
