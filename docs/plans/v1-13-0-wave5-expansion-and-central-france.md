---
title: Wave 5A+5B Multi-Region Expansion (m11-4), Central France Recovery (m11-5), Systemic Corpus Vetting (m35-2), and Engine Performance/Security Hardening
audience: both
last_reviewed: 2026-12-17
review_cadence_days: 90
owner: CameronImmesoete
---

# Wave 5A+5B Multi-Region Expansion (m11-4), Central France Recovery (m11-5), Systemic Corpus Vetting (m35-2), and Engine Performance/Security Hardening

## Goal

Scale `g25-ancestry-engine` to `v1.13.0` with real, peer-reviewed, Crossref-cited human genome coordinates across all seven world regions and all five epochs (Wave 5A + Wave 5B), close Central France (`m11-5`) geocoding and coverage gaps, eliminate systemic `n <= 2` spatial/modeled bullseyes and country-string taxonomy misclassifications across every region and epoch (`m35-2` Gate 3D + `scripts/audit-corpus-anomalies.mjs` + `tests/corpusAnomalyAudit.test.mjs`), compress core `src/datasets.ts` with RFC 1951 raw-DEFLATE at 0-ULP parity, and land all Cycle 1 and Cycle 2 pure-engine performance, numerical-stability, antimeridian, and fail-closed MCP security upgrades while preserving `100%` of `v1.12.2..v1.12.5` cartographic barriers.

## Key Engineering Changes

1. **Wave 5A + Wave 5B Harvest, Poseidon Sync, and DOI-Verified No-Sims Ingestion (`scripts/build-aadr-v17-corpus.mjs`):**
   - Synced the `276`-package Poseidon Community Archive (`28,603` rows, `11,522` Y-DNA) at build time.
   - Repaired `U+FFFD` replacement bytes, C1 control characters, and Latin-1 `Bourgogne-Franche-Compt` truncation while folding UTF-8 diacritics before country and study matching.
   - Expanded `NON_AADR_VERIFIED_STUDIES`, `TRACK2_MODERN_LOCATIONS`, Moriopoulos 2026 No-Sims (`144` ancient / `939` individuals + `195` modern / `1,985` individuals), and `--wave5b-dir` staged additions (`298` ancient added / `851` individuals, `10` ancient `n`-upgrades / `227` individuals, `39` modern added / `716` individuals, `111` shard modern `n`-upgrades / `1,206` individuals, plus `7` core `MODERN_POPULATIONS` truthful `n`-upgrades adding `762` individuals while preserving bit-identical core coordinates).
   - Preserved `100%` of `v1.12.2..v1.12.5` cartographic barriers and `Anatolian IA` unification while extending `isTransIsthmusNorthOfPanama` western longitude to `-180.0` in `src/knownGroupPinning.ts` so Beringia/Chukotka cohorts cannot borrow Andean ancestry.
2. **Central France (`m11-5`), Scandinavian Outlier Removal, and Systemic `m35-2` Taxonomy & Gate 3D Vetting (`scripts/build-aadr-v17-corpus.mjs`, `scripts/audit-corpus-anomalies.mjs`, `tests/corpusAnomalyAudit.test.mjs`):**
   - Relocated all `16` mis-geocoded preserved French cohorts off the generic Cher centroid `(46.8, 2.5)` onto verified department coordinates and added `14` Central France departmental modern panels (`795` All-France modern individuals across `68` cohorts; `408` in Central France).
   - Fixed systemic country-string taxonomy misclassifications across all `7` scopes (Xinjiang BA Afanasievo/Chemurcheck, Ukraine Trypillia/Cucuteni, China Xiaoheyan and Tibet Copper/Bronze, Siberia Afanasievo/Sintashta/Andronovo/Tagar, Buryatia Xiongnu, Minusinsk Tashtyk Migration, Tibet/Qulongsazha Migration, Korea Three Kingdoms Yuha-ri, Fiji Migration, Post-Lapita Vanuatu Migration, Anglo/Irish-Canadian, Southern African `!Xun` and `|Gui-G||ana`, and Jharkhand/Odisha/MP Munda tribal panels).
   - Explicitly quarantined Scandinavian Iron Age Brythonic/Celtic `n=1` outliers (`CGG_2_107002` Oslo, `CGG_2_107476` Jutland, `x_iro_finland_ia_levanluhta_northwest_euro_profile`) while preserving co-located Oslo `CGG_2_107003` (`North Germanic`).
   - Wired Gate 3D (`applyM35SpatialAndDiscordanceQuarantine`) in a convergent fixed-point loop with Gate 3C (`applyHorizonK6Quarantine`) and structural sole-subgroup/promoted-subgroup protection plus documented historical enclave/horizon allowlists, auditing all `7` regions x `5` epochs across Tier 3D-A (subgroup-aware own-vs-foreign G25 gap), Tier 3D-B (`350 km` spatial MAD bullseye), and Tier 3D-C (`350 km` modeled lead-group bullseye under both `sourceBasis = epoch` and `sourceBasis = migration`).
   - Locked `m35-2` permanently in `tests/corpusAnomalyAudit.test.mjs` alongside `tests/wave5AnomalyAudit.test.mjs`.
3. **Core `datasets.ts` RFC 1951 Compression and Cycle 1 / Cycle 2 Engine Performance & Security Hardening:**
   - Compressed core `src/datasets.ts` (`511` ancient + `190` modern + `0`-ULP micro-residuals + `35` presets) via RFC 1951 raw-DEFLATE (`inflateRawBase64` + `decodeUtf8Bytes`), cutting `dist/datasets.js` from `337,421 B` to `127,178 B` (`-210,243 B` / `-62.3%`) with `5/5` SHA-256 bit-exact parity.
   - Added `wrapLonDelta` antimeridian `+/-180` continuity (`src/worldGeo.ts`, `src/kriging.ts`, `src/territories.ts`, `src/epochDensity.ts`), overflow-safe norms / `MAX_G25_COORD_ABS = 1e6` / CSV formula neutralization / finite `adcPenalty` bounds (`src/parser.ts`, `src/solver.ts`, `src/pca.ts`, `src/kriging.ts`), shared land-mask caching (`getCachedLandMaskForEpoch`), `O(1)` spatial grid bucketing (`src/territories.ts`), `precomputedBaseFit` identifiability + `computePcaPlaneStressOnly`, static Kriging cell barrier caching + precomputed spherical covariance (`src/kriging.ts`), flat typed-array two-pointer `analyzeDuoGenomes` (`src/duoPhasing.ts`), fail-closed `G25_ALLOWED_ROOT` + single-fd `O_NOFOLLOW` bounded reads (`bin/path-jail.mjs`), `O(N)` STDIO chunk accumulator with `MAX_PENDING_REQUESTS = 64` backpressure and multi-header framing (`bin/g25-mcp.mjs`), dynamic manifest counts in MCP/CLI tool schemas, and `.leak-denylist.local` + modern secret/path scanning in `scripts/check-public-leaks.mjs`.

## Measured Results (`v1.12.5` vs `v1.13.0`)

- **Total core-epoch individuals:** `63,366` -> `69,562` (`+6,196` net verified individuals across the `5` core epochs, plus `1,840` M26 prehistoric staged separately = `71,402` verified real individuals; zero world region regressed).
- **Combined cohorts:** `18,000` -> `11,829` (`701` core + `11,128` folded shard cohorts; `8,251` ancient + `3,578` modern; `2,957` Y-DNA-enriched shard cohorts; `341` `G25_CITATIONS` / `452` unique DOIs across five citation tables, zero orphans).
- **Systemic `m35-2` vetting:** `760` quarantined/trimmed entries (`120` Gate 3B mega-cemetery trims, `239` Gate 3C ancient K=6, `21` Gate 3C modern K=6, `380` Gate 3D `m35-2` [`340` ancient + `40` modern: `209` spatial bullseyes, `63` modeled bullseyes, `108` high-gap discordances; europe `156`, east_asia `158`, mena `26`, south_asia `17`, sub_saharan_africa `14`, americas `5`, southeast_asia `4`; copper_bronze `148`, iron_age `106`, migration `58`, medieval `28`, modern `40`]), leaving `0` unvetted high-gap/bullseye `n <= 2` outliers across all `7` regions x `5` epochs.
- **Compiled bytes:** `14` leaf `dist/shard*.js` files `1,154,148 B` -> `836,771 B` (`817.2 KiB` raw, `-317.4 KB` / `-27.5%`; `629,349 B` / `614.6 KiB` gzipped; largest leaf `113,603 B` / `110.9 KiB`), plus core `dist/datasets.js` `337,421 B` -> `127,178 B` (`124.2 KiB` raw, `95,212 B` / `93.0 KiB` gzipped).
