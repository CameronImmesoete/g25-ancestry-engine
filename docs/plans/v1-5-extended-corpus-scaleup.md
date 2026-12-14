---
title: v1.5.0 Tree-Shakable Extended Corpus Scale-Up and Progressive Kriging Coarsening
audience: both
last_reviewed: 2026-12-14
review_cadence_days: 90
owner: CameronImmesoete
---

# v1.5.0 Tree-Shakable Extended Corpus Scale-Up and Progressive Kriging Coarsening

## Motivation

1. **10x Cited Corpus Scale-Up Without Bloating Core Imports (`./extendedCorpus`):** Add a deterministic, audited generator (`scripts/build-extended-corpus.mjs`) that builds a separate tree-shakable subpath module (`src/extendedCorpus.ts`, exported as `g25-ancestry-engine/extendedCorpus` and intentionally omitted from `src/index.ts`). Core imports remain lightweight (`172` modern + `298` ancient cohorts), while callers opting into `./extendedCorpus` gain `4,873` combined cited populations (`2,436` modern + `2,437` ancient, `n = 36,224` individuals) spanning all `5` epochs and every world region:
   - Modern (`~2000 CE`): `172` core + `2,264` extended = `2,436` populations
   - Copper & Bronze Age (`~3600 to 1200 BCE`): `59` core + `675` extended = `734` cohorts
   - Iron Age (`~800 BCE to 300 CE`): `117` core + `566` extended = `683` cohorts
   - Migration Period (`~300 to 750 CE`): `65` core + `412` extended = `477` cohorts
   - Medieval (`~750 to 1450 CE`): `57` core + `486` extended = `543` cohorts
2. **Progressive Spatial Coarsening in Ordinary Kriging (`MAX_KRIGING_ANCHORS = 180`):** Upgrade `deduplicateScalarAnchors` in `src/kriging.ts` to keep `cellDeg = 0.04` unchanged whenever `N <= 180` (preserving bit-for-bit `v1.4.0` outputs), and progressively coarsen bin size (`0.04` to `30.0` degrees) when deduplicated buckets exceed `180`. Every input anchor stays visible in `result.anchors`, while the solved `(N+1)x(N+1)` linear system stays bounded at `<= 181 x 181` and completes in `< 100 ms` across `2,400+` anchors. Cache keys include raw anchor count and cell resolution so core and extended grids never collide.
3. **Strict Quality, Epoch, Geocoding, Outlier, and Citation Gates:** Every extended entry passes:
   - Quality gate: finite 25D coordinates, norm in `[0.06, 0.85]`, zero `low_res`, `contaminated`, `questionable`, `uncertain`, `idiosyncratic`, `_o`/`_o1.._o9`, `outlier`, `mixed_profile`, `relative`, `simulated`, `unknown`, `unprovenanced`, `dup`, or kinship tags (`1,471` rejected).
   - Core dedup gate: zero duplicate `id`, `rawKey`, normalized name, or `< 0.0005` same-country/same-epoch G25 duplicate against core cohorts (`479` rejected).
   - Strict single-epoch gate: explicit calendar dates (`_BCE`/`_CE`) and BP dates checked first, profile parentheticals stripped before epoch assignment, rejecting Paleolithic/Mesolithic/Early-Middle Neolithic, Early Modern/Colonial, `LBIA`, `Early-Late_Medieval`, and cross-epoch spanning labels (`1,281` rejected, `0` cross-epoch overlaps). European preset `models` tags apply strictly to cohorts matching that preset's `parentOrder` and `subgroupOrder` and passing centroid consistency (`0` preset cohorts `> 0.085` from their assigned group while `> 0.04` closer to another group), while global cohorts carry explicit `epoch` tags with `models: []` so European admixture presets stay unpolluted.
   - Natural Earth land-mask geocoding gate: parentheticals stripped before whole-token country-scoped subregion lookup (`<= 12` deg normal countries, `<= 25` deg vast countries), every mainland marker checked against Natural Earth 1:50m land polygons (`7` rejected), with micro-spiral de-stacking (`0.08` to `0.22` degrees).
   - Statistical G25 centroid outlier gate: European preset cohorts rejected at `d > 0.14` from core group centroids and global cohorts rejected at `d > 0.22` from trimmed subgroup centroids (`242` rejected).
   - Verified citations: `15` additional Crossref-verified DOIs (`mallick2024aadr`, `byrska2022`, `bergstrom2020`, `mallick2016`, `lazaridis2014`, plus `10` regional primary aDNA papers) bring `G25_CITATIONS` to `78` DOIs (`116` unique DOIs across all four citation tables) with `100%` citation coverage and `0` orphans.
4. **Composable Corpus APIs, CLI `--extended`, and MCP `extended: true`:** Add `cohortMatchesEpoch`, `buildPcaPoints`, and optional `extraModern` / `extraAncient` inputs across `solver.ts`, `pca.ts`, `kriging.ts`, `territories.ts`, `migration.ts`, and `haplogroups.ts` without mutating core arrays. Expose lazy-loaded `--extended` support in `bin/g25-cli.mjs` (`catalog`, `list-epochs`, `list-groups`, `closest`, `kriging`, `territories`) and `extended?: boolean` in `bin/g25-mcp.mjs` (`g25_catalog`, `g25_closest`, `g25_kriging_summary`).

## Verification Plan

- `npm run check:all` passes all 6 chained local gates (`lint`, `typecheck`, `build`, `test:coverage >= 85%`, `check:policy`, `check:leaks`) with `0` errors and `0` warnings.
- Extended corpus contract tests verify `>= 1,000` extended modern populations, `>= 1,800` extended ancient cohorts, `>= 300` cohorts in every ancient epoch, `0` cross-epoch overlaps, `0` duplicate IDs or `rawKey`s, `0` quality-tag leaks, `0` unverified or orphan citations across `G25_CITATIONS`, `0` invalid coordinates, and `computeMs < 500 ms` Kriging over the full `ALL_MODERN_POPULATIONS` and `ALL_ANCIENT_COHORTS` sets.
- Smoke checks validate CLI `--extended` and MCP `extended: true` lazy loading.
