---
title: Engine v2.4.1 Cycle 7 Probe Alpha Hardening Plan
audience: both
last_reviewed: 2026-12-19
review_cadence_days: 90
owner: CameronImmesoete
---

# Engine v2.4.1 Cycle 7 Probe Alpha Hardening Plan

## Goal

Ship surgical release `open-human-genetics-engine v2.4.1` (`m28-17`) closing all `7` verified findings (`H7-A-01` through `H7-A-07`: `4` `P1` + `3` `P2`) from the post-merge audit of `v2.4.0` while preserving `0 B` eager root First-Load JavaScript (`FLJS`), `dependencies: {}`, `prior59 <= 2,875,391 B`, `m64 lazy JS <= 110 KB`, `v2.2 lazy JS <= 85 KB`, Studio 11 lazy JS `<= 120 KB`, and total Tier 1B `.ohge` shards `<= 950 KB`.

## Fixes Implemented

1. **`H7-A-01` (`P1`, 25D Coordinate Deduplication):** Added post-pooling 25D coordinate deduplication against all `13,304` `v2.3.2` vectors inside `scripts/build-m64-ohge-shards.mjs`, removing `102` exact half-LSB (`maxAxis <= 1e-4`, `498` individuals) and `6` partial-overlap SiteMean (`d <= 0.002`, `157` individuals) Track A duplicates. Recompiled Track A (`46` shards, `3,029` strictly net-new cohorts, `7,363` individuals, `328,828 B` raw) and locked with a permanent 25D dedup gate in `tests/ohgeV1AndM64.test.mjs`.
2. **`H7-A-02` (`P1`, Unified Diaspora Quarantine & Hawaii Re-Geocoding):** Quarantined dispersed `Uzbekistan | Tashkent | Dungan`, Americas non-indigenous 1000G/GenomeAsia diaspora panels (`CEU`, `ASW`, `ACB`, `MXL`, `GenomeAsia_USA_*`), cosmopolitan Singapore diaspora panels (`GenomeAsia_Singapore_Indian`, `GenomeAsia_Singapore_Burmese`, `GenomeAsia_Singapore_Igorot`), and colonial diaspora burials (`SaintMartin_Colonial_African`, unified into a single quarantined `n=3` cohort) with `isMinorityDiasporaEnclave: true` and `excludeFromKde: true`, and re-geocoded `GenomeAsia_USA_Hawaiian` off Kansas `(39.83, -98.58)` to Honolulu `(21.307, -157.858)`.
3. **`H7-A-03` (`P1`, `SharedArrayBuffer` Fallback & `AbortSignal` Isolation):** Hardened `verifyOhgeFileSha256` in `src/ohgeCrypto.ts` to skip WebCrypto on `SharedArrayBuffer` views and fall back to `sha256BytesSync` if `crypto.subtle.digest` throws; added pure-ES2022 `M64AbortSignalLike` and independent-reader abort isolation to `loadM64ShardWithReader` and `loadM64MultiShardPane` in `src/m64Loader.ts`.
4. **`H7-A-04` (`P1`, Tarball `prepack` Build Hook):** Added `"prepack": "npm run build"` to `package.json` `"scripts"` so `npm pack` always archives compiled `dist/*.js` and `dist/*.d.ts` files alongside all `94` `.ohge` shards.
5. **`H7-A-05` (`P2`, Peer-Reviewed DOI Upgrades & Preprint Gate):** Upgraded `10.1101/2020.03.25.004606` to *Nature* 2021 (`10.1038/s41586-021-03336-2`) and `10.1101/2024.05.29.596386` to *Science Advances* 2024 (`10.1126/sciadv.adq5864`), excluded the `5` unpublished preprint-only rows (`10.64898/2026.03.24.713889` and `10.21203/rs.3.rs-1993191/v1`) per `src/manifest.ts`, and pruned `src/m64Citations.ts` to `344` live-verified peer-reviewed DOIs (`+60` net-new, `0` preprints, `0` orphans; Track B `7,391` cohorts / `24,446` burials, `464,575 B` raw; `793,403 B` total raw `.ohge`).
6. **`H7-A-06` (`P2`, `.ohge` Row Validation Hardening):** Bounded pooled `rowFlags <= 7`, individual `rowFlags <= 127`, and individual `qualityWeight100` / `kinshipWeight100` to `1..100`, rejected duplicate `row.id` per shard, and aligned `M60_GUARD_RE` with `scripts/check-repo-policy.mjs` across tables, display text, and `row.id` in `src/ohgeDecode.ts`.
7. **`H7-A-07` (`P2`, Quantized `effectiveN`, `licenseMeta` Subpaths, & Whitespace Normalization):** Summed integer `eff100` values in `scripts/build-m64-ohge-shards.mjs` for `0.00` manifest-to-row parity (`6,775.96` Track A / `22,631.13` Track B), aligned `M64_LICENSE_ENTRIES[m64TrackBAadrCore]` subpaths with shipped `shards/m64/track-b-pane-pooled-meta/*` paths while retaining `CC-BY-4.0` pooled-dominance resolution, and normalized stray whitespace across all `37` display site names.

## Verification Gates

- `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage >= 85%`, `check:policy`, `check:leaks`)
- `node --disallow-code-generation-from-strings --test tests/ohgeV1AndM64.test.mjs`
- `npm pack --dry-run` verifying `dist/*.js`, `dist/*.d.ts`, and all `94` `.ohge` shards ship
- `gitleaks protect --staged --no-banner`
- Independent `code-review-swarm` (`CODE >= 95/100 PASS`, `PROSE >= 95/100 PASS`, `0` Critical/High/Medium)
