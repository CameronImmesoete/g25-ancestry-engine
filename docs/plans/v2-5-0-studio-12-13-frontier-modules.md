---
title: Engine v2.5.0 Studio 12 and 13 Frontier Genetics Modules Plan
audience: both
last_reviewed: 2026-12-19
review_cadence_days: 90
owner: CameronImmesoete
---

# Engine v2.5.0 Studio 12 and 13 Frontier Genetics Modules Plan

## Goal

Ship `open-human-genetics-engine v2.5.0` adding all `8` hardened Studio 12 and Studio 13 frontier genetics modules (`m63-2`, `m63-5`, `m69-2`, `m69-3`) as strictly lazy zero-dependency pure-TypeScript subpath exports (`94 -> 110` exports, `0 B` eager root FLJS), alongside surgical fix `H8-A-02` removing embargoed DOI `10.1038/s41586-026-10358-1` from `src/rsidExplorerShard.ts`.

## Modules Delivered

### Studio 12 (`4` Lazy Modules)

1. **`src/ancientPathogens.ts` (`./ancient-pathogens`, `./ancientPathogens`, `N12-GEN-01`):** `10` ancient Eurasian pathogen taxa + `12` epoch-region bins (`37,000 BP` to Medieval), exact binomial Wilson 95% CIs (`computeWilsonCi95`), logistic zoonotic inflection curve (`evaluateZoonoticInflectionCurve`), and strict `OD-N12-04` Option A non-medical historical archaeology guard (`ANCIENT_PATHOGENS_GUARD`).
2. **`src/geneLanguageEntropy.ts` (`./gene-language-entropy`, `./geneLanguageEntropy`, `N12-GEN-02`):** `12` curated global gene-language cases aligned with Glottolog `5.4`, normalized Shannon structural entropy (`computeNormalizedShannonEntropy`), homozygosity logit shift (`predictEntropyUnderIsolationShift`), and `D_GL = d_L - d_G` contact regime classifier (`computeGeneLanguageDiscordance`).
3. **`src/ghostAncestors.ts` (`./ghost-ancestors`, `./ghostAncestors`, `N12-GEN-03`):** Clean-room first-principles diploid autosomal recombination survival (`3,537 cM`, `computeGhostAncestorCurve`), Fibonacci X-chromosome counts, Chang (1999) fixed-point universal ancestor solver (`solveChangUniversalAncestorFraction`), and super-ghost equilibrium (`computeSuperGhostEquilibrium`, `25` generation points + `6` population/fragmentation benchmarks).
4. **`src/paleodietCnv.ts` (`./paleodiet-cnv`, `./paleodietCnv`, `N12-GEN-04`):** `8` IsoArcH bone-collagen `delta13C`/`delta15N` paleodiet envelopes, two-endmember `C3/C4` mixing (`computeC4DietFraction`), 2D Mahalanobis ranking (`rankPaleodietEnvelopes`), `8` `AMY1` structural copy-number trajectories (`computeAmy1ExpansionRatePerGen`), and `4`-vendor DTC microarray CNV blind-spot audit.

### Studio 13 (`4` Lazy Modules)

5. **`src/recombinationAtlas.ts` (`./recombination-atlas`, `./recombinationAtlas`, `N13-GEN-01`):** Complete 22-autosome deCODE Genetics (*Nature* 2025) sex-specific CO/NCO recombination profiles (`4,400 cM` female, `2,800 cM` male, `3,537 cM` sex-avg), `5`-bin maternal-age CGER curve, and exponential ancestry-tract persistence (`computeAncestryTractPersistence`).
6. **`src/pangenomeBias.ts` (`./pangenome-bias`, `./pangenomeBias`, `N13-GEN-02`):** `4` reference-build benchmarks (`GRCh37`, `GRCh38`, `HPRC1`, `HPRC2`), `5` superpopulation ascertainment rows, `6` challenging structural loci, linear blind-spot and unreliable-region reduction helpers (`computeLinearReferenceBlindSpot`, `computeUnreliableReductionRatio`, `computeAscertainmentGap`), and `OD-N13-02` Option A `GRCh37/hg19` coordinate policy.
7. **`src/domesticateComigration.ts` (`./domesticate-comigration`, `./domesticateComigration`, `N13-GEN-03`):** `10` Eurasian ancient sheep and dog co-migration corridors, turnover concordance `C_HD` and decoupling `delta_HD` (`computeHumanDomesticateConcordance`), and `OD-N13-03` Option A annual static snapshot descriptor.
8. **`src/adnaTaphonomy.ts` (`./adna-taphonomy`, `./adnaTaphonomy`, `N13-GEN-04`):** Arrhenius depurination kinetics calibrated to Allentoft (2012) (`computeArrheniusPreservation` with mineral adsorption protection), `7`-region `M64` sampling-deficit crosswalk, and `4` `sedaDNA` depositional regimes (`computeSedaDnaEnrichmentRatio`).

## Provenance, `H8-A-02`, & Agent Control Parity

- **Commercial-Safe `licenseMeta` (`src/licenseMeta.ts`):** Added `Studio1213CanonicalDatasetId` and `STUDIO_12_13_LICENSE_ENTRIES` (`28` total datasets, `100%` `commercialSafe: true`, `Apache-2.0`/`CC-BY-4.0`/`CC0-1.0` only) and packed static registry tuples losslessly via `inflateRawBase64`, dropping `v2.2` combined lazy JS from `83,181 B` to `79,711 B <= 85,000 B`.
- **`H8-A-02` Embargo Cleanup (`src/rsidExplorerShard.ts`, `src/ohgeDecode.ts`, `tests/rsidExplorer.test.mjs`):** Replaced embargoed DOI `10.1038/s41586-026-10358-1` (`akbari_2026`) on `rs1800562` and `rs1050152` with Mathieson 2015 (`10.1038/nature16152`), pruned `rsidExplorerShard` to `170` zero-orphan DOIs (`64,464` Base64 chars / `65,016 B` compiled `dist/rsidExplorerShard.js <= 65,536 B`), exported `EMBARGOED_DOI_SET`, and added an explicit `EMBARGOED_DOI_SET` assertion in `tests/rsidExplorer.test.mjs`.
- **CLI & MCP Parity (`bin/shard-loader.mjs`, `bin/g25-cli.mjs`, `bin/g25-mcp.mjs`):** Exposed `8` lazy read-only CLI commands (`32 -> 40`) and `8` lazy read-only MCP tools with transparent `g25_*` aliases (`26 -> 34`).

## Verification Gates

- `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage >= 85%`, `check:policy`, `check:leaks`)
- `tests/studio12And13.test.mjs` (`24/24` golden vectors, hostile inputs, `110` exports, `148` rows, `21` unique DOIs, `0 B` eager FLJS, `M60` terminology, `licenseMeta`, CLI/MCP parity)
- `node --disallow-code-generation-from-strings --test tests/studio12And13.test.mjs tests/rsidExplorer.test.mjs tests/ohgeV1AndM64.test.mjs`
- `npm pack --dry-run` verifying compiled `dist/` and all `94` `.ohge` shards ship
- `gitleaks protect --staged --no-banner`
- Independent `code-review-swarm` (`CODE >= 95/100 PASS`, `PROSE >= 95/100 PASS`, `0` Critical/High/Medium)
