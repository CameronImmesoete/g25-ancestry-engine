---
title: Engine v2.3.1 Cycle 4 Adversarial Hardening (H4-A-01 to H4-A-18)
audience: both
last_reviewed: 2026-12-18
review_cadence_days: 90
owner: CameronImmesoete
---

# Engine v2.3.1: Cycle 4 Adversarial Hardening (`H4-A-01` to `H4-A-18`)

## Objective

Resolve all 17 verified engine defects (`5` `P0`, `11` `P1`, `1` `P2`) plus CLI/MCP compliance exposure from the Cycle 4 Probe Alpha audit across all seven `v2.1.0`/`v2.2.0` lazy modules and `bin/` agent-control surfaces with zero eager First-Load JS regression (`0 B`), zero runtime dependencies, and full `--disallow-code-generation-from-strings` compatibility.

## Implemented Fixes

1. **`H4-A-01..04` (`src/parsers.ts`):** Structural header and 5-column split-allele precedence over vendor comment guesses; bare `\r`, `XY`/`25`/`0` chromosome, `rs000...` normalization, `A-` half-call, VCF `FILTER` (`PASS`/`.`), and `ArrayBuffer` parity; `Object.create(null)` `panelGenotypes`, expanded `FORBIDDEN_KEYS`, and `coordFallback` sanitization; `64 KiB` chunked host `TextDecoder({ stream: true })` (pure-TS fallback intact) and zero-allocation TSV hot path (`< 2.0x` of `src/genome.ts`).
2. **`H4-A-05..07` (`src/openBasisPane.ts`, `bin/shard-loader.mjs`, `bin/g25-{cli,mcp}.mjs`):** Scale-invariant Gram normalization in `jacobiEvalsDesc` and relative condition floor (`lMax * 1e-12`); trailing `Infinity`/`NaN` rejection, `#eigvals`/`.eval` numeric population ID disambiguation, `sqrt_eval` positive-mass guard, `[-1e-9, 0)` roundoff clamping, and `totalVariance` overflow rejection; hoisted `sqrt(distSq)`, zero-ADC `workH` skip, fast code-unit tie-break sorting in `aggShares`, and per-group centroid folding for `> 1,000`-sample `.evec` files in CLI and MCP.
3. **`H4-A-08..09` (`src/frameMigration.ts`):** Finite LU pivot check, `1e12` rate caps, positive finite solution check, `gamma` mean-rescaling inside `estimateFrameMigration`, scale-invariant default bootstrap seed hashing, and `underdeterminedNullspaceDim` + full-`rMax` Gram spectrum auditing preventing underdetermined `d >= 4` models from reporting `well_identified`.
4. **`H4-A-10..12` (`src/sexBiasedMobility.ts`):** Median-bias-corrected bootstrap 95% CIs on `fstY`, `fstMt`, and `log2(m_f / m_m)` plus centered `pValueSexAsymmetry`; canonical country normalization (`United Kingdom`, `USA`, `Russia`, `China`), `round(n * 0.5)` male `yN` scaling, and tightened `Y_MACRO_RULES`; `O(K)` multivariate hypergeometric and sequential binomial count resampling eliminating `O(sum(n))` string pools.
5. **`H4-A-13..14` (`src/phylotreeAuditor.ts`):** Exact VCF `FORMAT` `GT` column parsing, VCF `FILTER` enforcement, and VCF insertion decoding (`${bp}.1${alt.slice(1)}`); terminal branch-defining `C->T`/`G->A` deamination stability check, automatic HSD `Range` masking, conservative basal `H` tie-breaking under masked/empty HVR1, and decoded node-name whitespace normalization.
6. **`H4-A-15..16` (`src/rsidExplorerNonClinical.ts`, `src/licenseMeta.ts`):** Genotype-level clinical/disease/PGx text and `impact === 'elevated'` firewall excluding `16` additional clinical loci and `mthfr_folate`; registration of all `6` omitted subpaths (`./knownGroupPinning`, `./haplogroups`, `./gedmatch`, `./worldScopes`, `./parsers`, `./license-meta`/`./licenseMeta`), expanded forbidden SPDX patterns (`CC BY-NC 4.0`, `CC-BY-SA-4.0`, `MPL-2.0`, `UNLICENSED`), and strict HTTPS `sourceUrl` validation.
7. **`H4-A-17..18` (`bin/g25-mcp.mjs`, `bin/g25-cli.mjs`, `bin/path-jail.mjs`):** Inline `genotypes` cap (`<= 2,000` keys, `<= 256 KB`, 1 to 4 char string values), `2 MB` inline UTF-8 caps across MCP tools, fail-closed `-32600` guard for colonless headers exceeding `MAX_HEADER_BYTES`, CLI `--enforce-chronology=false` (`Object.hasOwn`), MCP `enforceChronology: null` default retention, Windows `\\.\` and NTFS ADS `::$DATA` path-jail blocking, and CLI/MCP exposure for `--non-clinical` / `nonClinicalOnly` and `license-meta` / `license_meta`.

## Verification Gates

- `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage >= 85%`, `check:policy`, `check:leaks`)
- `node --disallow-code-generation-from-strings` dynamic import verification across all compiled lazy modules
- Byte budgets: `0 B` eager root FLJS regression, prior `59` modules `<= 2,875,391 B`, Studio 11 combined `<= 120,000 B`, `v2.2` combined `<= 85,000 B`
- `gitleaks protect --staged --no-banner` (`0` findings)
