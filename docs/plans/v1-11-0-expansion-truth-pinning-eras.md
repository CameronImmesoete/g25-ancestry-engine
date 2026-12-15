---
title: Engine v1.11.0 Plan for Wave 3 Expansion, Cartographic Truth, Global Pinning, RGB Affinity, Overlays, Eras, and Apache-2.0 Attribution
audience: both
last_reviewed: 2026-12-15
review_cadence_days: 90
owner: CameronImmesoete
---

# Engine `v1.11.0` Plan (`user/CameronImmesoete/v111-expansion-truth-pinning-eras`)

## Objectives

1. **Wave 2 & Wave 3 Peer-Reviewed Corpus Expansion (`m11-2`, `m11-3`):** Ingest all `215` Poseidon Community Archive packages (`21,212` rows, `8,181` Y-DNA), clean DOI-backed `Akbari2026Published` rows (zero unpublished/simulated), and `45` audited 2020-2026 studies to reach `26,368` clean cohorts (`62,644` individuals, `6,001` real Y-DNA calls, `320` primary / `431` unique DOIs, `0` orphans) across `14` leaf sub-shards each `<= 330.8 KB` raw.
2. **Cartographic Truth & Taxonomy Reconciliation (`m12-2`, `m12-11`, `m12-12`, `m12-18`):** Fix `territories.ts` `O(sqrt(N))` swamping and Sahara centroid drift via `0.5` deg declustered `O(1)` KDE + interior BFS centroids, weight Y-DNA maps by sample size, add `Ancestral Groups` as 3rd Y-DNA granularity, add `Gallic & Gallo-Roman` parent in Migration, and split `Continental Celtic` vs `Insular Celtic` (`Brythonic` vs `Gaelic & Pictish`).
3. **`56/56` Global Known Group Pinning (`m12-6`), Migration Default (`m12-7`), & Flexible 1-to-4 RGB Blend with Affinity Default (`m12-17`, `m12-19`):** Enforce conservative peer-reviewed lower-bound pins covering `100%` (`56/56`) of all `7` world regions x `4` epochs x `2` granularities, default all source panels to `migration`, and default `computeRgbBlendMap` (1 to 4 channels) to vivid continuous G25 genetic `affinity` with `admixture` (`%`) preserved as an alt toggle.
4. **Overlays, Alternative Modern Eras, & Lazy `367` Famous Historical Figures (`m12-3`, `m12-4`, `m12-5`, `m12-15`):** Ship HYDE 3.3 density (`src/epochDensity.ts`), Natural Earth 1:50m overlays (`src/naturalOverlays.ts`), `modern_1900`/`modern_2026` eras (`src/alternativeModernEras.ts` with demographic maintenance manifest), and lazy `367` Famous Historical Figures (`src/historicalFiguresExtended.ts`, `0 B` core FLJS) with prominent `SIMULATED BASED ON KNOWN ANCESTRY` badge on all unsequenced icons.
5. **Apache-2.0 Attribution & Monthly Maintenance (`m12-14`, `m12-16`):** Ship `LICENSE` (`Apache-2.0`), mandatory Section 4(d) `NOTICE`, `CITATION.cff`, monthly single-PR `.github/dependabot.yml`, and permanently codify blind multi-pass cartographic truth audits and modern-era maintenance points in `docs/QUALITY_CONTRACT.md`.

## Verification

- `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage` `82/82` with `>= 85%` coverage, `check:policy`, `check:leaks`)
- Independent adversarial code review (`mode: "sync"`) + `post_review_report.py` stamp + squash merge + `repo_bootstrap.py audit`.
