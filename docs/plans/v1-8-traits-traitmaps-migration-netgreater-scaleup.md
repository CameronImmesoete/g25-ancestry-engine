---
title: v1.8.0 Hierarchical Traits, Trait Maps, Migration Refinements, Net Greater Kriging, and Compact TSV Corpus Scale-Up
audience: both
last_reviewed: 2026-12-14
review_cadence_days: 90
owner: CameronImmesoete
---

# v1.8.0 Hierarchical Traits, Trait Maps, Migration Refinements, Net Greater Kriging, and Compact TSV Corpus Scale-Up

## Motivation

1. **180-Marker Hierarchical Traits Catalog and Genome Hardening (`src/traitCitations.ts`, `src/traitsCatalog.ts`, `src/genome.ts`):** Expands the clean-room local microarray trait panel from `45` to `180` unique rsIDs grouped cleanly across `10` parent domains and `34` child subgroups, backed by `82` Crossref-verified primary DOIs (`TRAIT_CATALOG_CITATIONS`, zero orphans). Adds `groupTraitCallsHierarchy` for Notable/Yes-first sorting across domains, subgroups, and calls, `TRAIT_SCIENTIFIC_LIMITATION_NOTES` (including a cited transparency note for `adult_penile_length` explaining why zero fake SNPs are emitted), explicit `isPalindromic` flagging on every `TraitCall`, and minus-strand `complementBase` normalization for non-palindromic `chrY` markers in `scanYdnaFromGenome`.
2. **15 Geographic and Temporal Evolutionary Trait Maps (`src/traitMaps.ts`):** Adds `TRAIT_MAP_CATALOG` (`15` canonical peer-reviewed sweeps and clines including `SLC24A5`, `SLC45A2`, `HERC2`, `MC1R`, `LCT`, `FADS1`, `EDAR`, `ADH1B`, `ABCC11`, `EPAS1`, `ACKR1` Duffy-null, `ACTN3`, and `APOE` e4) with `computeTraitMapPoints`, `computeTraitMapSurface` (Net Greater Ordinary Kriging over Natural Earth 1:50m coastlines), and `computeTraitGroupBreakdown` (Parent and Subgroup averages with chronological `prevEpochMeanFreq` and `deltaFromPrevEpoch`) spanning all `5` epochs and all `7` world regions.
3. **Migration Period and Iron Age Scientific Refinements (`src/datasets.ts`, `src/citations.ts`):** Expands the core ancient corpus from `435` to `478` single-epoch cohorts (`105` Copper/Bronze, `159` Iron Age, `120` Migration Period with `37` added / `+34` net Migration Period anchors covering Gallo-Romance, Late Antique Greek, Daco-Roman & Paleo-Balkan, Alpine Roman, Early Slavic strictly inside `300-800 CE`, and Late Antique Siberia & Northeast Asia, plus `94` Medieval including `med_sla_sk_blatne`, `med_sla_ua_lutsk`, and `med_sla_ru_sunghir`), while cleanly separating Iron Age Sarmatian steppe cohorts from Dacian / North Paleo-Balkan and applying cross-epoch core-vs-shard vector deduplication and centroid purity gating to reclassified extended cohorts.
4. **Net Greater Co-Location Kriging (`src/kriging.ts`, `src/haplogroups.ts`, `src/traitMaps.ts`):** Adds deterministic `collapseCoLocatedAnchors` (radius `0.55` deg, zero single-linkage chaining, full `[-90, 90]` polar grid parity and antimeridian wrapping) so co-located diaspora or minority samples (such as `mod_ashkenazi_poland` alongside `mod_polish` in Warsaw) never artificially depress regional genetic-distance, Y-DNA frequency, or Trait Map surfaces while preserving every individual anchor with `isClusterWinner`, `clusterRank`, and `coLocatedSiblings`.
5. **Massive All-Epoch All-Region AADR v66.p1 Scale-Up with Compact TSV Shard Encoding (`src/shardDecode.ts`, `scripts/build-aadr-v17-corpus.mjs`, `src/shard*.ts`, `src/corpusShards.ts`):**
   - Replaces verbose per-row JSON tuple arrays in `src/shard*.ts` with compact tab-delimited TSV template blocks (`MOD_TSV`, `ANC_TSV`) paired with repeated `rawKey` prefix interning (`T_PREFIX`), integer-scaled coordinates (`Math.round(lat * 1000)`), strict CRLF + integer parsing, preserved explicit shard canary IDs, and deterministic zero-byte ID derivation in `src/shardDecode.ts` (`decodeModernShardTsv`, `decodeAncientShardTsv`), reclaiming over `320 KB` of compiled JavaScript even after adding `3,809` new populations and eliminating all European burial-cluster folding (`europeMergeInfo: null`).
   - Lowers the SNP floor strictly for `ASSESSMENT == Pass` / `MERGE_PASS` non-outlier individuals from `100,000` to `50,000` (1240k) and `45,000` (HO), well above the `30k` SmartPCA floor, while keeping all 5 QC and statistical anomaly gates (`ASSESSMENT`, suffix and `-o` outlier rejection, vector norm bounds, per-country/per-scope WGS84 + Natural Earth 1:50m land checks, cross-epoch core-vs-shard vector deduplication, and multivariate MAD + NN isolation rejecting `841` anomalies) strictly enforced.
   - Adds repeated-suffix, case-insensitive, punctuation/leading-zero, and `CGG` skeletal-code ID normalization (all gated by geographic consistency), maps `Palau` and `Sint Maarten` plus California Channel Islands and Isle of Man, resolves `5` published AADR sites with missing coordinates, refines `classifyEpochFromBp` across Copper Age (`4500-3600 BCE` explicit Chalcolithic/Eneolithic), Late Bronze Age (`1200-800 BCE` explicit BA), Migration (`300-800 CE`), and culturally medieval historical cohorts (`800-1600 CE` excluding post-1500 colonial transplants), adds capped same-country modern prefix-group matching, and live-verifies `13` new DOIs via Crossref (`0` fallbacks, `269` zero-orphan `G25_CITATIONS`).
6. **Shared Agent Shard Loader, CLI `trait-map`, MCP `g25_trait_map`, and Periphery Controls (`bin/shard-loader.mjs`, `bin/g25-cli.mjs`, `bin/g25-mcp.mjs`):** Extracts shared regional and periphery shard loading into `bin/shard-loader.mjs`, upgrades CLI to `19` commands (`trait-map` + `--include-periphery`) and STDIO MCP to `13` tools (`g25_trait_map` + `includePeriphery`).

## Seven Regions by Five Epochs Scale-Up Matrix (Core + Extended Combined)

| World Region | Copper & Bronze (`v1.7` -> `v1.8`) | Iron Age (`v1.7` -> `v1.8`) | Migration (`v1.7` -> `v1.8`) | Medieval (`v1.7` -> `v1.8`) | Modern (`v1.7` -> `v1.8`) |
|---|---:|---:|---:|---:|---:|
| `europe` | 2,013 -> 2,554 | 1,497 -> 1,513 | 833 -> 1,500 | 1,024 -> 1,521 | 1,417 -> 2,367 |
| `mena` | 440 -> 505 | 332 -> 334 | 90 -> 92 | 90 -> 95 | 1,391 -> 1,981 |
| `south_asia` | 89 -> 89 | 138 -> 140 | 8 -> 11 | 29 -> 31 | 730 -> 763 |
| `east_asia` | 457 -> 531 | 545 -> 518 | 127 -> 136 | 199 -> 208 | 1,405 -> 1,609 |
| `southeast_asia` | 12 -> 13 | 38 -> 41 | 53 -> 63 | 71 -> 75 | 426 -> 487 |
| `sub_saharan_africa` | 13 -> 13 | 27 -> 29 | 17 -> 18 | 51 -> 66 | 315 -> 329 |
| `americas` | 59 -> 72 | 105 -> 111 | 89 -> 99 | 488 -> 513 | 131 -> 131 |
| **Total (`global`)** | **3,083 -> 3,777** | **2,682 -> 2,686** | **1,217 -> 1,919** | **1,952 -> 2,509** | **5,815 -> 7,667** |

Combined totals: `14,749` (`v1.7.0`) -> **`18,558`** (`+3,809` records: `7,667` modern + `10,891` ancient, `n = 50,353` sequenced individuals, `3,768` real sequenced ancient Y-DNA shard records, `35/35` non-zero region-by-epoch cells).

## Compiled Regional Shard Byte Sizes (`dist/shard*.js`)

| Shard File | Export Subpath | `v1.7.0` Bytes | `v1.8.0` Bytes | `v1.8.0` KB | Y-DNA Ancient |
|---|---|---:|---:|---:|---:|
| `dist/shardEurope.js` | `./shardEurope` | 1,137,127 | 1,077,452 | 1,052.2 KB | 2,387 |
| `dist/shardEastAsia.js` | `./shardEastAsia` | 451,221 | 347,485 | 339.3 KB | 431 |
| `dist/shardMena.js` | `./shardMena` | 384,712 | 342,270 | 334.2 KB | 331 |
| `dist/shardSouthAsia.js` | `./shardSouthAsia` | 157,281 | 115,555 | 112.8 KB | 91 |
| `dist/shardAmericas.js` | `./shardAmericas` | 150,512 | 110,102 | 107.5 KB | 395 |
| `dist/shardSoutheastAsia.js` | `./shardSoutheastAsia` | 93,390 | 75,848 | 74.1 KB | 86 |
| `dist/shardSubSaharanAfrica.js` | `./shardSubSaharanAfrica` | 66,468 | 50,950 | 49.8 KB | 47 |
| **All 7 Regional Shards** | `./corpusShards` | **2,440,711** | **2,119,662** | **2,070.0 KB (2.021 MiB)** | **3,768** |

Including the shared decoder (`dist/shardDecode.js`, `9,491` bytes), total shard payload is `2,129,153` bytes (`2.031 MiB`), sitting well below the `2.35 MB` combined ceiling and `1.25 MB` Europe single-shard ceiling.

## Verification Plan

- `tests/vectorCodec.test.mjs` verifies both `Int16` Base64 vector coding (`<= 1.25e-5` per axis) and compact TSV shard decoding (`src/shardDecode.ts`, including prefix expansion, Khoisan `||` click characters, CRLF line endings, trailing empty fields, `SHARD_COORD_SCALE = 1000`, deterministic IDs, and strict fail-closed `RangeError` guards).
- `tests/engine.test.mjs` verifies all `180` traits (`10` domains, `34` subgroups, zero duplicates, `82` zero-orphan genomics DOIs, `100%` `impact` vs `isNotable` consistency, verified forward-strand polarities including `rs1385699` and `rs1049434`, Notable/Yes-first `groupTraitCallsHierarchy`, `adult_penile_length` limitation note, `isPalindromic` flagging, and `scanYdnaFromGenome` minus-strand complementation), all `15` Trait Maps across all `5` epochs and `7` regions plus viewport-unclipped group breakdowns, antimeridian co-location, and temporal deltas, Migration Period (`mod_de_rp`, `mod_fr_idf`, `mod_romanian`, `mod_gr_pel`, `mod_polish`) and Iron Age (`mod_dutch`, `mod_irish`) empirical benchmarks, Net Greater Warsaw and high-latitude `> 256` spatial grid Kriging parity, all `19` CLI commands and `13` MCP tools with `--include-periphery` / `includePeriphery` and strict empty-trait fail-closed validation, and all `35/35` sharded corpus cells with zero core-vs-shard duplicates and preserved shard canary IDs under the `2.35 MB` / `1.25 MB` byte budgets with `378` unique zero-orphan Crossref-verified DOIs across all five exported citation tables.
- `npm run check:all` passes all 6 chained local gates (`lint`, `typecheck`, `build`, `test:coverage >= 85%`, `check:policy`, `check:leaks`) with exit code `0`.
