---
title: v1.6.0 Seven World Regions, 1:50m Natural Earth Geography, Declustered Kriging, and Closed-Union Taxonomy
audience: both
last_reviewed: 2026-12-14
review_cadence_days: 90
owner: CameronImmesoete
---

# v1.6.0 Seven World Regions, 1:50m Natural Earth Geography, Declustered Kriging, and Closed-Union Taxonomy

## Motivation

1. **Strict Closed-Union Tangible Modern Taxonomy (`src/types.ts`, `src/datasets.ts`, `src/worldScopes.ts`, `src/extendedCorpus.ts`):** Replace all overlapping and vague geographic labels (`British & Irish` vs. `British & Irish Isles`, `Balkan & SE Europe` vs. `Balkan & Aegean`, `Germanic & NW Europe` vs. `Northwestern Europe`, `Alpine & Central` vs. `Central Europe`, `Southern Europe`, `Eastern Europe`, `Eurasia & World`) with frozen TypeScript closed unions: `31` `ModernParentGroup` values and `54` `ModernSubgroup` values mapped deterministically across all `2,436` modern populations (`190` core + `2,246` extended). Both `parent` and `subgroup` granularities now operate cleanly on Modern ancestry pies, composite mixes, People Groups territories, and PCA projections.
2. **Seven First-Class World Regions (`WorldScopeId`, `src/worldScopes.ts`, `src/datasets.ts`, `src/extendedCorpus.ts`):** Promote `europe`, `mena`, `south_asia`, `east_asia`, `southeast_asia`, `sub_saharan_africa`, `americas`, and `global` to first-class scopes with dedicated viewports, canonical parent orders, default modern targets, and `22` `G25_MODEL_PRESETS` (`7` unchanged European presets + `15` new regional and global macro presets). Add `137` flagship Crossref-cited core regional ancient cohorts (`435` core ancient total, `0` cross-epoch overlaps) and `18` flagship non-European and Jewish diaspora modern anchors (`190` core modern total), while keeping all `7` European presets and all `18/18` `WP-2026-02` empirical benchmarks bit-identical. Promote clean non-European cohorts in `./extendedCorpus` directly into their native regional presets with per-preset centroid purity gating, while string-table interning compacts `src/extendedCorpus.ts` to `1,448.4 KB` (`dist/extendedCorpus.js` `1,613.5 KB`, well below the `1,850 KB` ceiling).
3. **1:50m Natural Earth World Geography and Declustered Ordinary Kriging (`src/worldGeo.ts`, `scripts/build-world-geo-50m.mjs`, `src/kriging.ts`):** Upgrade vector land polygons to deterministic 1:50m simplified Natural Earth coverage across all `9` `MapRegionId` viewports with latitude-band edge indexing and polygon grid acceleration, paired with sample-size-weighted IRLS Huber M-estimator spatial declustering (`MAX_KRIGING_ANCHORS = 180`) so dense sample clusters do not bias Kriging surfaces.
4. **Global Regional Y-DNA Clades and Crossref-Verified Citations (`src/haplogroups.ts`, `src/citations.ts`):** Add `11` Crossref-verified regional primary aDNA DOIs to `G25_CITATIONS` (`89` total) and `2` global Y-DNA DOIs (`karmin2015`, `poznik2016`) to `HAPLOGROUP_CITATIONS` (`17` total), reaching `129` unique DOIs across all `4` citation tables with `0` orphans. Extend `src/haplogroups.ts` with `worldScopes`-tagged global clades (`O`, `O1a-M119`, `O1b-M268`, `O2-M122`, `C`, `C1-F3393`, `C2-M217`, `D`, `D1a-M174`, `H`, `H-M69`, `L`, `L-M20`, `R2`, `R2-M479`, `E1b1a`, `E-M2`, `A`, `A-M13`, `B`, `B-M60`, `Q`, `Q-M3`, `S/M`, `M-P256`, plus `J1-M267` and `T-M184` aliases) while retaining Europe's exact default `11` macro / `25` subclade key.
5. **Scope-Aware Engine APIs, CLI `--scope`, and MCP `scope` (`src/solver.ts`, `src/pca.ts`, `src/territories.ts`, `src/migration.ts`, `bin/g25-cli.mjs`, `bin/g25-mcp.mjs`):** Export `./worldScopes` from `package.json` and `src/index.ts`, support `worldScope` in `buildPcaPoints`, `listModernGroups`, `listEpochGroups`, `buildGroupCentroids`, `computeMapAncestryPies`, `computePeopleGroupTerritories`, `computeMigrationFlow`, and `getHaplogroupKey`, and expose `--scope` / `scope` plus all `9` regional viewports in the zero-dependency CLI and STDIO MCP server.

## Corpus Counts by World Scope (Core / Combined)

| World Scope | Core Modern | Combined Modern | Core Ancient | Combined Ancient | Default Preset |
|---|---:|---:|---:|---:|---|
| `europe` | 136 | 599 | 298 | 1,612 | `european_iron_age` |
| `mena` | 21 | 633 | 45 | 275 | `mena_iron_age` |
| `south_asia` | 6 | 452 | 19 | 45 | `south_asia_iron_age` |
| `east_asia` | 9 | 300 | 34 | 344 | `east_asia_iron_age` |
| `southeast_asia` | 6 | 191 | 13 | 19 | `southeast_asia_ancient` |
| `sub_saharan_africa` | 7 | 180 | 12 | 16 | `sub_saharan_africa_ancient` |
| `americas` | 5 | 81 | 14 | 122 | `americas_ancient` |
| `global` | 190 | 2,436 | 435 | 2,433 | `global_macro_ancient` |

## Verification Plan

- `npm run check:all` passes all 6 chained local gates (`lint`, `typecheck`, `build`, `test:coverage >= 85%`, `check:policy`, `check:leaks`) with `0` errors and `0` warnings.
- Contract tests verify `0` legacy or duplicate modern macro-groups across all `2,436` modern populations (`31` parent groups, `54` subgroups), all `8` `WORLD_SCOPES` and all `22` `G25_MODEL_PRESETS` run `fitAdmixture` cleanly with `0` cross-epoch overlaps and `129` unique zero-orphan Crossref DOIs, `src/extendedCorpus.ts` and `dist/extendedCorpus.js` remain `<= 1,850 KB`, and all `18/18` `WP-2026-02` European benchmarks stay bit-identical.
