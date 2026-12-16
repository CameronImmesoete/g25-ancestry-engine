---
title: Engine v1.12.0 Plan for Wave 4 Well-Cited Sample Expansion and Pure-TS Raw-Deflate Shard Compaction
audience: both
last_reviewed: 2026-12-16
review_cadence_days: 90
owner: CameronImmesoete
---

# Engine `v1.12.0` Plan (`user/CameronImmesoete/v112-wave4-samples-and-binary-shards`)

## Objectives

1. **Zero-Dependency Pure-TS RFC 1951 Raw-DEFLATE Shard Compaction (`m14-2`):**
   - Implement a synchronous, deterministic, zero-runtime-dependency pure-ES2022 RFC 1951 raw-DEFLATE decoder (`src/inflateRaw.ts`) supporting uncompressed (type 0), fixed Huffman (type 1), and dynamic Huffman (type 2) blocks with 9-bit lookup tables, canonical Huffman validation, output size caps, strict Base64 validation, and pure-ES2022 RFC 3629 UTF-8 decoding (`decodeUtf8Bytes`).
   - Compress all `14` leaf shard payloads (string tables, modern/ancient TSV rows, and lossless axis-transposed ZigZag-delta byte-plane Int16 vectors) inside a versioned `G25\x01` binary envelope using Node `zlib.deflateRawSync(buf, { level: 9 })` into `SHARD_PAYLOAD_Z64`, decoded transparently via `decodeCompressedShardPayload` in `src/shardDecode.ts` while preserving `100%` of public shard exports and all `7` explicit `SHARD_CANARY_ID` constants verbatim.
   - Shrink total compiled size of all `14` leaf `dist/shard*.js` files from `3,006,637` bytes (`3.007 MB`) to `1,631,190` bytes (`1.631 MB`, `-45.7%`, saving `1.375 MB`, all `18` shard files `1,635,357` bytes, combined gzipped `1,200 KB`, largest single leaf `172.8 KB`, well below the `<= 1.85 MB` target).
2. **Wave 4 Peer-Reviewed Sample Expansion Across All 7 World Regions (`m11-3`):**
   - Fix AADR `v66.p1` library/protocol suffix normalization (`.a`/`.b`/`.c`/`.d`, `.SG`/`.AG`/`.DG`/`.TW`/`.C0101`, `_noUDG`, `_d`, `_ss`, `_published`, `_merge`, `-I`, `0LS`/`OLS`, `s19_` trailing library indices, and compound merge token splitting) strictly gated by geographic consistency.
   - Fix geographic routing drops: route Guam and Northern Mariana Islands (`Political Entity = "USA"`) into `southeast_asia`, route Chukotka Old Bering Sea (`Ekven`/`Uelen`, antimeridian `lon <= -165`) into `east_asia`, fix Cuba Camaguey sign typo (`+77.84 -> -77.84`), add Menorca/Mallorca/San Nicolas island patterns, and guard epoch-restricted subgroups in Americas and Southeast Asia.
   - Bridge all `58` Poseidon Community Archive packages omitting sidecar `.bib` files via Crossref-verified DOIs, fix `2024_Wang_ViennaBasinAvarPeriod` empty country and `Bongers_SouthPeru` missing coordinates, fold extended Latin diacritics (`ø`, `ł`, `đ`, `æ`, `ß`), and add audited Wave 4 peer-reviewed ancient and modern studies (Verona LIA, Leobersdorf Avar, Burgweinting, Plock Piast, Bardonecchia/Torino, Sint-Truiden, Semigallia, Dangbuk-ri, Hanging Coffin Bo, Tibet, Guam/Mariana/Palau, Congo/Nubia/Mota/South Africa, Andean/Patagonian/Tsimshian Americas, Lebanese Zgharta/Koura/Dinniyeh, North African Berber, Northwest Indian Punjabi/Pahari, Southwest Chinese Yao/Maonan/Mulam/Gelao, Tlingit, Huichol, Hawaiian).
   - Scale the cited corpus from `26,368` cohorts (`14,118` ancient, `12,250` modern, `62,644` individuals, `6,001` Y-DNA, `320` primary / `431` unique DOIs) to `27,268` cohorts (`14,576` ancient = `506` core + `14,070` sharded, `12,692` modern = `190` core + `12,502` sharded, `63,696` individuals, `6,063` Y-DNA = `4,430` ancient + `1,633` modern, `332` primary / `443` unique Crossref-verified DOIs across 5 tables, `35` presets, `0` orphans, `0` unmapped modern groups, `0` simulated/unpublished/outlier/kinship rows).
3. **Migration Europe & Global Cartography Refinements (`m20-1..3`, `m20-5`, `m20-6`):**
   - `m20-1..3`: Split Migration Europe `Italic & Roman` into `Italic Roman`, `Balkan & Daco-Roman`, and `Byzantine Anatolian`; add border-Germanic and global cited core anchors (`500` core ancient cohorts before `m20-6`) and pinning refinements (Alsace, Luxembourg vs Belgian Luxembourg, Cornwall, Medieval Europe splits); add `200x120` epoch-pure Global continuous `channelGrids` across Hybrid Territories, Predominant Y-DNA, and People Group Territories.
   - `m20-5`: Re-evaluate preset purity on folded `SiteMean` cohorts during shard generation and maintain `56/56` global Known Group Pinning coverage across both `includePeriphery: true` and `false`.
   - `m20-6`: Purify Migration Period Europe empirical taxonomy with `6` additional peer-reviewed core cohorts (`506` core ancient, `dist/datasets.js` `326.8 KB <= 330 KB`) and rebuilt `shardEuropeMigration.ts`:
     - Purify `Slavic :: Early Slavic` (mean internal spread drops from `0.0669` to `0.0401`, `maxD` from `0.2359` to `0.1116`, kept as one subgroup) by moving Volga-Uralic `Mazunino`, `Kushnarenkovo`, `Nevolino`, `Karayakupovo`, `Udmurtia`, and `Bashkortostan` cohorts out of `Early Slavic` and `Avar Steppe` (dropping `Avar Steppe` spread from `0.0708` to `0.0672` and `maxD` from `0.2871` to `0.1805`) into `Finnic :: Volga-Uralic & Proto-Ugric (Mazunino / Kushnarenkovo)` (`n=16`, spread `0.0326`) alongside `Finnic :: Baltic-Finnic & Saami (Levanluhta)` (`n=15`, spread `0.0696`, centroid separation `0.1063`).
     - Split Migration `Iberian` (previously `n=141`, spread `0.0446`) into `Northern & Vasconic Iberia (Cantabria / Navarre / Meseta)` (`n=21`, spread `0.0282`), `Mediterranean & Visigothic NE Iberia (Tarraconensis / Catalonia / Balearics)` (`n=55`, spread `0.0403`), and `Southern & Atlantic Hispano-Roman (Baetica / Lusitania)` (`n=72`, spread `0.0489`) with pairwise centroid distances `0.0242` to `0.0437` and dedicated regional pinning rules in `src/knownGroupPinning.ts`.
     - Separate Turkic `Khazar & Turkic Steppe (Volga-Pontic)` (`n=15`, centroid separation `0.1567`) out of Iranic `Sarmatian & Alan (Iranic Steppe)` (`n=49`), lowering Sarmatian-Alan internal spread from `0.0770` to `0.0576` (`maxD` `0.1876` to `0.1036`).

## Verification

- `npm run build`
- `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage` with `>= 85%` line/function coverage and `>= 90%` on `inflateRaw.ts` / `shardDecode.ts`, `check:policy`, `check:leaks`)
- Dedicated `inflateRaw` round-trip and corrupt-input unit tests in `tests/vectorCodec.test.mjs`, updated `v1.12.0` corpus/shard/DOI/byte-budget invariants, Wave 4 regional recovery checks, `m20-1..3`, `m20-5`, and `m20-6` spread, city Hybrid Territory, and pinning regression tests in `tests/engine.test.mjs`, and verified `56/56` global Known Group Pinning and RGB Blend Affinity parity.
