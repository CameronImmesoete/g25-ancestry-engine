---
title: Engine v2.4.0 M64 Sample Expansion and .ohge v1 Binary Shards Plan
audience: both
last_reviewed: 2026-12-19
review_cadence_days: 90
owner: CameronImmesoete
---

# Engine v2.4.0 M64 Sample Expansion and `.ohge` v1 Binary Shards Plan

## Goal

Deliver `open-human-genetics-engine v2.4.0` (`m64-4`): ship the zero-dependency, fail-closed `.ohge` v1 binary shard format and compile hardened M64 Wave A + Wave B Tier 1B pooled shards across all `7` epochs (`prehistoric`, `copper_bronze`, `iron_age`, `migration`, `medieval`, `early_modern`, `modern`) and all `7` world regions at `0 B` eager root First-Load JavaScript (`FLJS`) regression and zero runtime dependencies (`dependencies: {}`).

## Architecture Decisions

1. **Pure-TS `.ohge` v1 Codec (`src/ohgeCrypto.ts`, `src/ohgeDecode.ts`, `src/vectorCodec.ts`):**
   - Generalized `decodeDeltaZigZagVectors(bytes, byteOffset, count, dims, scale)` in `src/vectorCodec.ts` so legacy `G25\x01` (`dims = 25, scale = 40_000`) and `.ohge` v1 (`dims = 16 | 25, scale = 10_000`) share one exact 0-ULP decode loop.
   - Implemented synchronous pure-TypeScript IEEE 802.3 CRC-32 and FIPS 180-4 SHA-256 in `src/ohgeCrypto.ts` (programmatic prime-root constants, zero external deps, WebCrypto async fast-path with automatic pure-TS fallback for non-HTTPS contexts).
   - Enforced all 7 ordered fail-closed layers in `src/ohgeDecode.ts`: magic `"OHGE"`, `formatVersion = 1`, zero reserved flags, zero-dim vector flag ban (`H6-A-09`), zeroed trailing sparse bitmap padding bits with `M <= rowCount` (`H6-A-09`), pre-inflate CRC-32, bounded `maxOutputLength` (`2 MiB` pooled / `4 MiB` individual), mandatory synchronous SHA-256 inner-frame check, recursive prototype-pollution key rejection, opposite-sign BCE/CE date rejection (`H6-A-04`), expanded haplogroup placeholder rejection (`H6-A-09`, `H6-A-13`), commercial-safe SPDX allowlist, zero embargoed DOIs, closed 4-value `g25Source` enum, and `assertMatchingPaneBasis` (`H6-A-10`).
2. **Tier 1B Pooled Raw `.ohge` Shards & Lazy Subpaths (`shards/m64/`, `src/m64Manifest.ts`, `src/m64Citations.ts`, `src/m64Loader.ts`):**
   - Deterministic offline compiler `scripts/build-m64-ohge-shards.mjs` compiles `46` Track A pooled calibrated 25D G25 shards (`+3,141` cohorts / `+8,022` net-new individuals, `339,623 B`, `289` DOIs, max Int16 error `5.0e-5`) and `48` Track B pooled open-basis Stage 1 shards (`7,393` outlier-split pooled cohorts / `24,447` burials, `n_eff = 22,632.13`, `464,731 B`, `339` DOIs) totaling `94` shards and `804,354 B` raw (`<= 950 KB`).
   - Kept `G25_CITATIONS` (`380` core DOIs, pinned SHA-256) untouched in `src/citations.ts` for `0 B` eager root FLJS and published all `348` live-verified primary DOIs (`+62` net-new beyond `v2.3.2`, zero embargoed DOIs, zero empty records, zero orphans) in strictly-lazy `src/m64Citations.ts` (`./m64-citations`, `./m64-shards/citations`).
3. **Open-Basis PANE, SPDX License Provenance, and CLI/MCP Inspection:**
   - Raised `OPEN_BASIS_PANE_CONSTANTS.maxOpenPcaSamples` to `50_000` and added `unit_sum_rms_normalized` scaling in `src/openBasisPane.ts` (`H6-A-10`, Studio 11 lazy JS `119,950 B <= 120,000 B`).
   - Extended `DatasetId` with `M64DatasetId` (`6` entries in `src/licenseMeta.ts`, `v2.2` lazy JS `83,062 B <= 85,000 B`, `H6-A-14`).
   - Added read-only `m64-shards` CLI (`32` commands) and `ohge_m64_shards` / `g25_m64_shards` MCP (`26` tools).

## Verification Plan

- `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage >= 85%`, `check:policy`, `check:leaks`)
- `node --disallow-code-generation-from-strings --test tests/ohgeV1AndM64.test.mjs`
- `gitleaks protect --staged --no-banner`
- Independent whole-candidate source review (`CODE >= 95/100`, `PROSE >= 95/100`, `0` Critical/High/Medium findings)
