---
title: v1.7.0 AADR v66.p1 Global Scale-Up and Seven Int16 Base64 Regional Shards
audience: both
last_reviewed: 2026-12-14
review_cadence_days: 90
owner: CameronImmesoete
---

# v1.7.0 AADR v66.p1 Global Scale-Up and Seven Int16 Base64 Regional Shards

## Motivation

1. **Pure-TypeScript Int16 Base64 Vector Codec (`src/vectorCodec.ts`):** Encode every 25-component scaled Global25 vector into 50 bytes of little-endian signed 16-bit integers (`G25_INT16_SCALE = 40_000`, covering `[-0.8192, +0.819175]` with maximum per-axis quantization error `1.25e-5` or `0.00125%`) packed into a single standard Base64 blob per shard. Pure TypeScript alphabet lookup avoids `Buffer`, `window.atob`, and `node:*` imports, and fails closed on non-finite values, `|v| > 0.80`, truncated payloads, invalid characters, or non-canonical trailing padding bits. Also provides O(1) `decodeSingleG25Vector` and memoized `createLazyG25VectorDecoder`.
2. **Deterministic Audited AADR v66.p1 ETL (`scripts/build-aadr-v17-corpus.mjs`):** Scale verified, peer-reviewed, non-anomalous Global25 reference coverage across all 7 World Regions and all 5 Time Periods (`35/35` cells populated, including first-ever South Asia Migration Period coverage) by joining Harvard Reich Lab AADR `v66.p1` (`CC0-1.0`, DOI `10.7910/DVN/FFIDCW`, MD5 `548b011b4adbcd46f0ff66b957c59c3f`) with Davidski Official G25 (`Global25_PCA_ancient_scaled.txt`, `Global25_PCA_modern_scaled.txt`) and Ajeje/ilabv `G25-Ancients-Ajeje.txt` strictly at build time, while preserving all unique curated `v1.6.0` cohorts (`xmod_*` / `x_*`) and leaving all `625` core populations (`190` modern + `435` ancient), all `7` European presets, and all `18/18` `WP-2026-02` benchmarks bit-identical.
3. **Five-Layer Mechanical QC and Anomaly Rejection:**
   - **Layer 1 (AADR `ASSESSMENT`):** Dynamic column header parsing accepts only `Pass`, `MERGE_PASS`, or `PROVISIONAL_PASS` with `1240k >= 150,000` and a valid primary DOI. All `Questionable`, `CRITICAL`, and `IGNORE` records are rejected.
   - **Layer 2 (Suffix Hygiene):** Rejects kinship, contamination, low-coverage, duplicate, simulated, unpublished, and outlier-tagged samples (`contam`, `dup`, `lc`, `rel`, `father`, `mother`, `son`, `daughter`, `brother`, `sister`, `sib`, `twin`, `_o`, `-o`, `_o1`, `_oSteppe`, `qcremove`, `outlier`, `questionable`, `idiosyncratic`, `simulated`, `unpublished`, `ignore`).
   - **Layer 3 (Coverage, Norm, Geography):** Requires `1240k >= 100,000` (or `HO >= 80,000` when `1240k` is absent) for ancient samples and `HO >= 50,000` for exact-ID modern samples, finite coordinates with `vectorNorm >= 0.11` and `|v| <= 0.80`, geographic/population consistency on every AADR sample-ID join, and valid WGS84 coordinates passing strict per-country and per-`worldScope` bounding-box validation plus Natural Earth 1:50m land checks (island countries never bypass bounding-box checks).
   - **Layer 4 (Strict AADR BP Chronology):** Assigns ancient epochs exclusively from AADR `Date mean in BP` (`yearCe = 1950 - bp`) across disjoint half-open intervals: `copper_bronze` (`-3600 <= yearCe < -1200`), `iron_age` (`-1200 <= yearCe < 300`), `migration` (`300 <= yearCe < 800`), `medieval` (`800 <= yearCe <= 1550`), and `modern` (`dateMeanBp === 0`). Zero cross-epoch overlap.
   - **Layer 5 (Multivariate MAD + Nearest-Neighbor Isolation):** Groups candidates by `(worldScope, epoch, parentGroup)` (with `>= 5` samples), computes the 25D coordinate-wise median and Euclidean distance MAD, rejects any sample with `d_i > max(0.095, median(d) + 3.5 * 1.4826 * MAD)`, and rejects isolated singletons whose nearest neighbor in the same `(worldScope, epoch)` exceeds `0.15`. Rejected `749` statistical anomalies (`656` ancient MAD, `1` ancient NN, `92` modern MAD).
4. **Real Sequenced Ancient Y-DNA and 100% Crossref-Verified Primary DOIs (`src/citations.ts`):** Maps AADR `v66.p1` curated Y-DNA calls (`manual`, `terminal mutation`, `ISOGG`) onto the canonical `39` global `HAPLOGROUP_SUBCLADE_KEY` IDs across `3,015` ancient shard records (`1,726` Europe, `400` East Asia, `379` Americas, `305` MENA, `91` South Asia, `73` SE Asia & Oceania, `41` Sub-Saharan Africa), with strict derived-clade gating on `A-M13`, `H-M69` (excluding European Neolithic `H2-P96`), and `M-P256` (restricted to derived Oceanian clades in `southeast_asia`) plus rejection of contradictory Yfull terminal-vs-ISOGG calls. Adds `161` live Crossref-verified primary-study DOIs plus `aadr_v66` (`10.7910/DVN/FFIDCW`), scaling `G25_CITATIONS` from `89` to `251` entries (`286` deduplicated unique DOIs across all four citation tables, `0` orphans, `0` HTML entities, accurate preprint journal labels, and deduplicated published DOIs).
5. **Seven Lazy Regional Shards, Fail-Closed Manifest Loader, and Viewport-Aware CLI/MCP (`src/shard*.ts`, `src/corpusShards.ts`, `src/extendedCorpus.ts`, `bin/g25-cli.mjs`, `bin/g25-mcp.mjs`):** Splits the extended corpus into 7 flat regional TypeScript shards under `src/` with a lightweight vector-free manifest (`CORPUS_SHARD_MANIFEST`, with per-region `totalIndividuals` summing cleanly to `47,753`) and fail-closed dynamic loader (`loadRegionShard(scope)` throwing `RangeError` on invalid scopes and evicting rejected dynamic imports from cache). `src/index.ts` stays completely free of shard and extended-corpus imports, `src/extendedCorpus.ts` aggregates all 7 shards for backwards compatibility, and CLI/MCP load the exact regional shard(s) covering the requested map viewport (including both `europe` and `mena` for `mediterranean` and all 7 shards for `world`).

## Seven Regions by Five Epochs Scale-Up Matrix (Core + Extended Combined)

| World Region | Copper & Bronze (`v1.6` -> `v1.7`) | Iron Age (`v1.6` -> `v1.7`) | Migration (`v1.6` -> `v1.7`) | Medieval (`v1.6` -> `v1.7`) | Modern (`v1.6` -> `v1.7`) |
|---|---:|---:|---:|---:|---:|
| `europe` | 430 -> 2,013 | 417 -> 1,497 | 384 -> 833 | 381 -> 1,024 | 599 -> 1,417 |
| `mena` | 111 -> 440 | 98 -> 332 | 41 -> 90 | 25 -> 90 | 633 -> 1,391 |
| `south_asia` | 19 -> 89 | 20 -> 138 | 0 -> 8 | 6 -> 29 | 452 -> 730 |
| `east_asia` | 110 -> 457 | 140 -> 545 | 26 -> 127 | 68 -> 199 | 300 -> 1,405 |
| `southeast_asia` | 8 -> 12 | 6 -> 38 | 1 -> 53 | 4 -> 71 | 191 -> 426 |
| `sub_saharan_africa` | 4 -> 13 | 4 -> 27 | 3 -> 17 | 5 -> 51 | 180 -> 315 |
| `americas` | 18 -> 59 | 12 -> 105 | 27 -> 89 | 65 -> 488 | 81 -> 131 |
| **Total (`global`)** | **700 -> 3,083** | **697 -> 2,682** | **482 -> 1,217** | **554 -> 1,952** | **2,436 -> 5,815** |

Combined totals: `4,869` -> **`14,749`** records (`5,815` modern + `8,934` ancient, `n = 47,753` sequenced individuals).

## Compiled Regional Shard Byte Sizes (`dist/shard*.js`)

| Shard File | Export Subpath | Compiled Size (Bytes) | Compiled Size (KB) | Y-DNA Ancient |
|---|---|---:|---:|---:|
| `dist/shardEurope.js` | `./shardEurope` | 1,137,127 | 1,110.5 KB | 1,726 |
| `dist/shardEastAsia.js` | `./shardEastAsia` | 451,221 | 440.6 KB | 400 |
| `dist/shardMena.js` | `./shardMena` | 384,712 | 375.7 KB | 305 |
| `dist/shardSouthAsia.js` | `./shardSouthAsia` | 157,281 | 153.6 KB | 91 |
| `dist/shardAmericas.js` | `./shardAmericas` | 150,512 | 147.0 KB | 379 |
| `dist/shardSoutheastAsia.js` | `./shardSoutheastAsia` | 93,390 | 91.2 KB | 73 |
| `dist/shardSubSaharanAfrica.js` | `./shardSubSaharanAfrica` | 66,468 | 64.9 KB | 41 |
| **All 7 Shards Combined** | `./corpusShards` | **2,440,711** | **2,383.5 KB (2.33 MiB)** | **3,015** |

All 7 compiled shards combined sit under the `2.50 MB` total budget (`2.441 MB` decimal / `2.33 MiB` binary) and `dist/shardEurope.js` sits well under the `1.45 MB` single-shard budget (`1.137 MB` decimal / `1.08 MiB` binary).

## Verification Plan

- `tests/vectorCodec.test.mjs` verifies `Int16` Base64 round-trip precision (`<= 1.25e-5` per axis), idempotency, O(1) `decodeSingleG25Vector` across all padding remainders, lazy memoization, and fail-closed rejection of `|v| > 0.80`, `NaN`/`Infinity`, wrong dimensions, truncated payloads, invalid Base64 characters, and non-canonical padding bits.
- `tests/engine.test.mjs` verifies all 7 regional shards through `loadRegionShard(scope)` and `CORPUS_SHARD_MANIFEST`, fail-closed `RangeError` rejection of invalid/prototype scopes, non-zero counts across all 35 region-by-epoch cells, per-region `totalIndividuals` sum parity, compiled byte-size ceilings, zero core/shard duplicates, zero cross-epoch overlap, closed-union modern taxonomy (`31` parent groups, `54` subgroups), strict per-country/per-scope WGS84 bounding-box purity, zero `(n N)` display leaks, exact `1.0` `ySubcladeShares` normalization, `251` zero-orphan entity-clean Crossref-verified `G25_CITATIONS` (`286` unique DOIs across all 4 tables), `3,015` Y-DNA-enriched ancient shard records with zero `A-M13`/`H2-P96`/`M-P256` miscalls, `Iran_ShahriSokhta_BA2` South Asia routing, full-shard Ordinary Kriging latency `< 300 ms`, viewport-aware CLI/MCP shard loading, and bit-identical parity on all `625` core populations and all `18/18` `WP-2026-02` benchmarks.
- `npm run check:all` passes all 6 chained local gates (`lint`, `typecheck`, `build`, `test:coverage >= 85%`, `check:policy`, `check:leaks`) with exit code `0`.
