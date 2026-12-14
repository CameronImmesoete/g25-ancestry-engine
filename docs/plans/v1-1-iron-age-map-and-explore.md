---
title: v1.1.0 Iron Age Map Mode, Map Explore, and Deep Y-DNA Subclades
audience: both
last_reviewed: 2026-12-14
review_cadence_days: 180
owner: CameronImmesoete
---

# v1.1.0 Iron Age Map Mode, Map Explore, and Deep Y-DNA Subclades

## Objectives

1. **Higher-density geographic corpus:** Expand `MODERN_POPULATIONS` from `94` to `172` regional anchors (with explicit `n` where present in the pinned `MAKEDONAS-G25` `4ff94ca6` snapshot) and expand `ANCIENT_COHORTS` from `135` (`n = 1,508`) to `169` (`n = 2,249`, `61` Germanic cohorts across `5` subgroups), adding verified archaeological site `(lat, lon)` coordinates to every ancient cohort while maintaining `100%` Crossref-verified peer-reviewed DOI coverage and zero orphan citations.
2. **Iron Age Kriging map mode (`computeEpochKrigingHeatmap`):** Support Ordinary Kriging genetic distance interpolation over either Modern populations or geolocated Iron Age (~0 CE) sites with `Parent Groups` vs. `Subgroups` granularity and optional group exclusions, deduplicating coincident cemetery coordinates cleanly so the dual covariance matrix stays well-conditioned.
3. **Composable Group-Mix Synthesis (`buildCompositeGroupVector`):** Build exact unit-normalized 25D synthetic target vectors from arbitrary percentage combinations of Iron Age groups (parent or subgroup) or Modern groups for instant Kriging affinity mapping.
4. **Geographic Ancestry Pie Solver (`computeMapAncestryPies`):** Compute deterministic multi-point ancestry breakdowns across visible Modern or Iron Age map points using group centroids and a fast 4-run deterministic simplex solver.
5. **Deep Y-DNA Haplogroup Tree, Key & Frequency Kriging (`src/haplogroups.ts`):** Ship both `Macro` (`11` lineages) and `Deep Subclades` (`24` lineages, including explicit SNP synonyms such as `R1b-U106 / S21 / M405` Germanic, `R1b-U152 / S28` Alpine/Gaulish/Italic, `R1b-L21 / S145` Insular Celtic, `R1b-DF27` Iberian, `R1b-Z2103` Steppe/East Balkan, `I1-M253`, `I2a-L621`, `R1a-Z284/M458/Z280/Z93`, `E-V13`, `J2b-L283`, `G2a`, `N1c-Tat`) with per-point pie slices and Ordinary Kriging clade frequency heatmaps.

## Backward Compatibility

- Every v1.0.0 cohort ID (`135`), modern ID (`94`), prehistoric preset cohort (`15`), and public export (`computeKrigingHeatmap`, `fitAdmixture`, `computeGhostProfile`, `fitPcaModel`) remains intact with exact `18/18` `WP-2026-02` benchmark parity.
