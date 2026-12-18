---
title: v2.2.0 Cross-App Platform Contracts (m59-3) and M60 Balanced Terminology Sweep (m60-2)
audience: both
last_reviewed: 2026-12-18
review_cadence_days: 90
owner: CameronImmesoete
---

# v2.2.0 Cross-App Platform Contracts (`m59-3`) and M60 Balanced Terminology Sweep (`m60-2`)

## Objectives

1. **Pure Browser-ESM Streaming Parsers (`src/parsers.ts`, `./parsers`):** Deliver zero-dependency, strictly lazy (`0 B` eager root FLJS), `"sideEffects": false` streaming `AsyncIterable<CallBatch>` parsers for 23andMe (v3/v4/v5 TSV), AncestryDNA (TSV), MyHeritage (CSV), FTDNA (CSV), LivingDNA (TSV), and VCF (`v4.1+`), plus `detectGenomeFormat`, bounded line/chunk buffering, structured telemetry (`parsedCalls`, `noCalls`, `skippedLines`, `malformedLines`, `buildGuess`, `chipGuess`), and `collectStreamToParsedRawGenome` parity with `src/genome.ts` without modifying existing `src/genome.ts` exports.
2. **FDA-Safe Non-Clinical rsID Explorer Allowlist (`src/rsidExplorerNonClinical.ts`, `./rsid-explorer/non-clinical`):** Provide a single canonical, strictly lazy (`0 B` eager root FLJS) non-clinical allowlist and pure predicate (`isNonClinicalRsidEntry`, `isNonClinicalHaplotype`, `loadNonClinicalRsidCatalog`, `analyzeNonClinicalRsids`) shared across downstream web and local-analysis consumers so clinical, consent-gated, CPIC/PGx, PHARMWATCH, and disease-susceptibility markers never enter non-clinical flows.
3. **Structured `DatasetLicenseMeta` Provenance Registry (`src/licenseMeta.ts`, `./license-meta`):** Export a null-prototype registry (`DATASET_LICENSE_REGISTRY`) covering every exported dataset and lazy shard verified at `100%` `commercialSafe === true` with SPDX strictly inside `MIT | Apache-2.0 | BSD-3-Clause | ISC | CC0-1.0 | CC-BY-4.0` and fail-closed rejection of non-commercial or copyleft strings.
4. **M60 Balanced Terminology & Scientific-Truth Sweep (`m60-2`):** Apply all verified `open-human-genetics-engine` `must_fix` updates and vetted `borderline` wins across source modules, docs, and rebuilt RFC-1951 compressed payloads (`src/rsidExplorerShard.ts`, `src/prehistoricAtlasShard.ts`, `src/alternativeModernEras.ts`, `src/datasets.ts`, `src/shardMenaModern.ts`), add the `./shardAfrica` alias alongside `./shardSubSaharanAfrica`, preserve internal scope IDs (`sub_saharan_africa`), shard exports, upstream `rawKey`s, derived cohort `id`s, taxonomy union keys, GEDmatch parser tables, and Category B empirical historical/demographic records while applying the coordinated M60 `BiogeographicHorizon` / `autosomalHorizonShares` migration (`'Sub-Saharan African'` -> `'African'`), and lock compliance permanently via `auditTerminologyPolicy` in `scripts/check-repo-policy.mjs` and `tests/terminologyPolicy.test.mjs`.

## Verification Gates

- `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage >= 85%` lines/functions across all `13` test suites including `tests/v22Contracts.test.mjs` and `tests/terminologyPolicy.test.mjs`, `check:policy`, `check:leaks`)
- `gitleaks protect --staged --no-banner`
- Verified `0 B` eager root FLJS impact on `dist/index.js` and `<= 2,875,391 B` ceiling preserved across the `59` prior compiled modules
