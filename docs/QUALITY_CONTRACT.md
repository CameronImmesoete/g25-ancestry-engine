---
title: Quality, Security, and Performance Contract
audience: both
last_reviewed: 2026-12-16
review_cadence_days: 90
owner: CameronImmesoete
---

# Quality, Security, and Performance Contract

Authoritative minimum verification floors, latency budgets, provenance requirements, and feature-expansion ratchet for `CameronImmesoete/g25-ancestry-engine`. Every threshold below is a minimum floor; never weaken, bypass, or disable any gate.

## 1. Architectural Invariants

- **100% client-side pure TypeScript:** `src/` must never import React, Next.js, DOM globals (`window`, `document`), network APIs (`fetch`, `XMLHttpRequest`, `WebSocket`), or Node builtin modules (`node:*`).
- **Zero runtime dependencies:** `package.json` `dependencies` must remain empty (`{}`). Development dependencies stay minimal and verified at `100%` `https://registry.npmjs.org/` provenance with sha512 integrity hashes.
- **Dual consumption parity:** Explicit `.js` relative ESM specifiers in `src/*.ts` keep both compiled Node ESM (`dist/*.js` + `dist/*.d.ts`) and direct bundler source imports working without hacks.
- **Apache-2.0 with mandatory attribution:** `LICENSE` (`Apache-2.0`), `NOTICE` (Section 4(d) attribution to Cam Immesoete and `https://immesoete.cam`), `CITATION.cff`, and `package.json` `"license": "Apache-2.0"` are mechanically enforced by `scripts/check-repo-policy.mjs`; duplicate license files (`LICENSE.md`, `LICENSE.txt`, `LICENCE`, `COPYING`) and `yarn.lock` remain blocked.

## 2. Scientific Provenance Floor

- Every ancient cohort in `src/datasets.ts` must carry finite 25-component G25 coordinates, sample size `n >= 1`, parent group, archaeological subgroup, date range, and a `citationId` present in `src/citations.ts`.
- Every citation record in `src/citations.ts` must carry a verified `https://doi.org/10.` URL and be referenced by at least one ancient cohort (zero orphan citations).
- Every modern anchor in `src/datasets.ts` must carry finite 25-component coordinates and valid WGS84 geographic coordinates (`-90 <= lat <= 90`, `-180 <= lon <= 180`).
- Upstream coordinate snapshots remain pinned to `MAKEDONAS/MAKEDONAS-G25` commit `4ff94ca6953b30257429405c1f1313372b09ad43` (`2026-12-08`) and Harvard Reich Lab AADR `v66.p1` (`CC0-1.0`, DOI `10.7910/DVN/FFIDCW`, MD5 `548b011b4adbcd46f0ff66b957c59c3f`) in `src/manifest.ts`. Raw external datasets are read strictly at build time and never committed into the repository.

## 3. Testing Dimensions and Minimum Floors

All dimensions below run inside `npm run check:all`:

| Dimension | Enforcement | Minimum Floor |
|---|---|---|
| Static analysis & SAST | `scripts/check-code-hygiene.mjs` + `tsc --noEmit` | `0` forbidden patterns, `0` explicit `any`, `0` circular imports, `0` TS errors |
| Unit & integration | `tests/vectorCodec.test.mjs`, `tests/engine.test.mjs`, `tests/ancestryEstimator.test.mjs`, `tests/overlays-eras.test.mjs` against compiled `dist/` | All `53` modules + barrel + `./worldScopes`, `./vectorCodec`, `./inflateRaw`, `./shardDecode`, `./traitCitations`, `./traitMaps`, `./corpusShards`, `./shardEurope`, `./shardEuropeCopperBronze`, `./shardEuropeIronAge`, `./shardEuropeMigration`, `./shardEuropeMedieval`, `./shardEuropeModern`, `./shardMena`, `./shardMenaAncient`, `./shardMenaModern`, `./shardSouthAsia`, `./shardSouthAsiaAncient`, `./shardSouthAsiaModern`, `./shardEastAsia`, `./shardEastAsiaAncient`, `./shardEastAsiaModern`, `./shardSoutheastAsia`, `./shardSubSaharanAfrica`, `./shardAmericas`, `./extendedCorpus`, `./ancestryEstimator`, `./advancedMaps`, `./chronology`, `./identifiability`, `./duoPhasing`, `./knownGroupPinning`, `./epochDensity`, `./naturalOverlays`, `./alternativeModernEras`, and `./historicalFiguresExtended` subpaths + end-to-end RFC 1951 inflateRaw -> binary shard decode -> parse -> estimate -> fit + ensembleSpread (`MAX_SOLVER_SOURCES = 1000`, `includeExtendedForActiveGroups`) -> identifiability/Frank-Wolfe/qpAdm -> ghost -> 10-axis PCA/diagnostics/Prim MST -> Net Greater Kriging -> Epoch-Filtered RGB Blend / Hybrid Territory / Predominant Y-DNA / Multi-Epoch Atlas (`MAX_INBOUNDS_NNLS_SITES = 720`) -> IntCal20 Chronology -> Trait Maps -> Territories -> Migration -> GEDmatch -> Local Genome + KING Duo Phasing + mtDNA + Admixture Clock + Sex-Bias Index -> Historical Figures -> `23`-command CLI & `17`-tool STDIO MCP + `G25_ALLOWED_ROOT` native realpath path jail |
| Empirical benchmark parity | `tests/engine.test.mjs` | Exact parity across all `18` `WP-2026-02` benchmark rows (13 real cohorts + 5 synthetic Bell Beaker sweep rows) plus v1.8.0 Migration Period, Iron Age, and Net Greater Warsaw cluster benchmarks, v1.9.0 synthetic Frank-Wolfe missing-ghost recovery and Parent-Offspring KING (`phi ~ 0.25`, `> 95%` Mendelian AIM phase accuracy) benchmarks, v1.10.0 Europe 5-epoch sub-shard isolation, epoch-filtered `capExtraTargetsForViewport` retention, and `buildCustomPresetSources` default bit-identical parity + stratified enrichment benchmarks, v1.11.0 `56/56` global Known Group Pinning and RGB Blend `affinity` benchmarks, and v1.12.0 RFC 1951 raw-DEFLATE round-trip / corrupt-stream rejection and Wave 4 regional recovery checks |
| Contract & schema | `tests/engine.test.mjs`, `tests/vectorCodec.test.mjs` | `506` core (`108` CB, `159` IA, `131` Migration, `108` Medieval) + `14,070` sharded (`14,576` total) strictly single-epoch ancient cohorts across `4` ancient epochs & `7` world regions (`0` cross-epoch or core-vs-shard overlap, `35/35` non-zero region-by-epoch cells, `4,430` real sequenced ancient Y-DNA shard records), `190` core + `12,502` sharded (`12,692` total) closed-union modern populations (`31` `ModernParentGroup`, `54` `ModernSubgroup`, `0` legacy/vague labels, `27,268` combined, `n = 63,696`, `1,633` empirical modern Y-DNA shard records, `6,063` combined Y-DNA), `332` `G25_CITATIONS` + `17` Y-DNA + `82` traits catalog + `10` trait maps + `13` historical-figure citation entries (`443` unique Crossref-verified DOIs across all five exported citation tables, zero orphans), `14` core + `353` lazy Historical Figures (`367` total), `8` `WORLD_SCOPES`, `35` model presets, `22` global macro + `39` global subclade Y-DNA key entries (Europe default `11`/`25`, WCAG `>= 4.5:1`), `93` AIMs (`chr1..chr22`), `28` `chrY` Y-SNPs, `23` PhyloTree Build 17 mtDNA macro-clades, `180` cited traits across `10` domains and `34` subgroups, `15` Trait Maps, `61`-bin IntCal20 radiocarbon histogram & `12`-bin burial timeline, `Int16` Base64 & ZigZag-delta max error `<= 1.25e-5` + `0`-ULP exact core micro-residual restoration, `dist/datasets.js <= 330 KB`, `14` compiled RFC 1951 raw-DEFLATE leaf `dist/shard*.js` files `<= 1.85 MB` combined raw (`1,631,190` bytes / `1.631 MB` leaf raw, `1,635,357` bytes all `18` shard files, `1,200 KB` gz `<= 1.25 MiB`) with every individual shard strictly `< 200 KB` raw (`< 200,000` bytes; largest `176,938` bytes / `172.8 KB`; thin aggregators `< 4 KB`), all `7` explicit `xmod_*` regional canary IDs verified verbatim (`SHARD_CANARY_ID`) and decoded, `MAX_INBOUNDS_NNLS_SITES = 720`, `MAX_SOLVER_SOURCES = 1000`, `package.json` subpath & `bin` exports, and `G25_ALLOWED_ROOT` `PATH_OUTSIDE_ALLOWED_ROOT` fail-closed path jail without existence oracle |
| Property-based & fuzz | `tests/engine.test.mjs` | ReDoS 40k-quote guard, payload caps, prototype-pollution keys, randomized simplex conservation (`w_i >= 0`, `sum = 1`), ADC penalty monotonicity |
| Determinism & idempotency | `tests/engine.test.mjs` | Bit-identical repeated runs of parser, simplex solver, ghost subtraction, Jacobi PCA, and Ordinary Kriging |
| Mutation / false-green | `tests/engine.test.mjs` | Injected faults verified to fail `check-code-hygiene.mjs`, `check-repo-policy.mjs`, and `check-public-leaks.mjs` |
| Code coverage | `node --test --experimental-test-coverage` | `>= 85%` lines and `>= 85%` functions across compiled `dist/` |
| Public leak & supply chain | `scripts/check-public-leaks.mjs` + `gitleaks` | `0` leaks, `0` source maps, `100%` `https://registry.npmjs.org/` lockfile provenance |

## 4. Performance Latency Ceilings

Measured locally inside `tests/engine.test.mjs`:

| Operation | Maximum Ceiling |
|---|---|
| `parseG25Coordinates` on 40,000-quote adversarial string | `< 100 ms` |
| `fitAdmixture` (16-run 500-slot simplex on full European Iron Age subgroups, warmed) | `< 350 ms` |
| `fitPcaModel` (25D cyclic Jacobi on all 190 modern anchors) | `< 100 ms` |
| `computeKrigingHeatmap` (64x44 European grid + Natural Earth land mask + Marching Squares contours) | `< 250 ms` |
| `computeEpochKrigingHeatmap` on full regional shard or full `25,272`-population corpus (`MAX_KRIGING_ANCHORS = 180` progressive spatial coarsening) | `< 300 ms` per shard (`< 500 ms` global) |
| `computeMapAncestryPies` on full Europe shard (`3,361` modern targets over Iron Age subgroups via precomputed-Gram simplex QP, cold cache under coverage instrumentation) | `< 2500 ms` (`~60 ms` uninstrumented, `< 50 ms` LRU hit) |
| `computeHybridTerritoryMap` (subgroup), `computeRgbBlendMap` (3-ch), and `computeMigrationFlow` on full Europe shard (`11,245` shard cohorts via shared-LU dual Kriging + Gram QP, under coverage instrumentation) | `< 1500 ms` Hybrid, `< 1200 ms` RGB, `< 2500 ms` MigrationFlow (`40 to 140 ms` uninstrumented) |

## 5. Feature-Expansion Ratchet

When adding or modifying functionality:

1. **New algorithm or model preset:** Add unit, determinism, boundary, and latency assertions in `tests/engine.test.mjs`, export cleanly from `src/index.ts` and `package.json`, and update `README.md` and `docs/STATE.md`.
2. **New ancient cohorts or citations:** Verify every DOI via Crossref, add schema assertions, confirm zero orphan citations, and confirm existing benchmark rows do not drift silently.
3. **Bug, security, or leak fix:** Add a deterministic regression test plus a mutation test proving the new check fails closed on the defect class.

## 6. Standing Cartographic Truth, Dependency Maintenance, and Modern Era Governance (`v1.11.0+`)

- **Blind Multi-Pass Cartographic Truth Audits (`m12-2`):** Every release changing reference shards, territorial KDE shading (`src/territories.ts`), Known Group Pinning (`src/knownGroupPinning.ts`), Y-DNA pooling (`src/haplogroups.ts`, `src/advancedMaps.ts`), or epoch taxonomy (`src/datasets.ts`, `src/worldScopes.ts`) must pass an independent blind multi-pass cartographic audit checking (a) territorial centroid placement inside land polygons (zero desert/ocean drift), (b) spatial declustering against high-`N` sampling bias, (c) weighted Y-DNA pooling without `n=1` distortion, (d) `56/56` (`100%`) global Known Group Pinning coverage across all `7` world regions x `4` historical epochs x `2` granularities, and (e) vivid non-collapsed RGB Blend default `affinity` surfaces (`m12-19`).
- **Monthly Single-PR Dependency Maintenance (`m12-14`):** `.github/dependabot.yml` is locked to `interval: monthly`, `open-pull-requests-limit: 1`, grouped `minor`/`patch` + `security-updates`, and ignored `semver-major` updates so dependencies stay patched with at most one PR per month.
- **Alternative Modern Era Demographic Maintenance Points (`m12-5`):** `src/alternativeModernEras.ts` maintains `modern_1900` (`24` pre-displacement / turn-of-century anchors) and `modern_2026` (`41` contemporary simulated national blends backed by `34` primary national statistical offices) tracked via `ALTERNATIVE_MODERN_ERA_MAINTENANCE_MANIFEST`. Every annual national census release cycle requires reviewing `nextScheduledReviewYear` entries and keeping explicit `SIMULATED` badges on both `modern_2026` blends and unsequenced icons inside `src/historicalFiguresExtended.ts` (`SIMULATED BASED ON KNOWN ANCESTRY`).
