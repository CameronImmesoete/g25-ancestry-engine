---
title: v1.2.0 Multi-Epoch Explorer, I2a2a-M223 Split, Eupedia Palette, and Balkan Outlier Fix
audience: both
last_reviewed: 2026-12-14
review_cadence_days: 90
owner: CameronImmesoete
---

# v1.2.0 Multi-Epoch Explorer, I2a2a-M223 Split, Eupedia Palette, and Balkan Outlier Fix

## Motivation

1. Fix the `mod_serb` (`Serbian`) Y-DNA prefix collision bug where `mod_se` matched `mod_serb` and erroneously assigned Sweden's paternal profile (`70%` Nordic Y-DNA) to a modern Balkan anchor, plus fix non-European Y-DNA fallback routing (`mod_maya`, `mod_quechua`, East Asian, Oceania, Kurdish, Brittany).
2. Split Germanic / Funnelbeaker (TRB) `I2a2a-M223` cleanly from Sardinian Nuragic `I2a1a-M26` (`25` deep subclades).
3. Adopt conventional Eupedia Y-DNA color families (red `R1b`, yellow/gold `R1a`, blue/cyan `I1`/`I2`, green `E1b1b`, purple `J2`) with every swatch foreground verified at `>= 4.5:1` WCAG AA contrast.
4. Support multi-select Y-DNA Ordinary Kriging frequency heatmaps (`computeMultiHaplogroupKriging`) and fix `extractContours` so `contourStepOverride` renders crisp `5%` / `10%` contour intervals.
5. Expand `MapEpoch` from `2` to `5` archaeological eras (`copper_bronze`, `iron_age`, `migration`, `medieval`, `modern`) by adding `40` high-`n` Crossref-cited cohorts (`209` ancient cohorts total, `n = 3,330`, `51` primary aDNA DOIs + `14` modern Y-DNA DOIs = `65` unique DOIs) while keeping `european_iron_age` bit-identical for all existing benchmarks.

## Verification Plan

- `npm run check:all` passes all 6 chained local gates (`lint`, `typecheck`, `build`, `test:coverage`, `check:policy`, `check:leaks`) with `>= 85%` line/function coverage.
- Regression assertions prove all Balkan modern anchors have `< 20%` combined Nordic Y-DNA, `mod_serb` leads with `I2a-L621`, `I2a2a-M223` and `I2a1a-M26` are disjoint, all `36` Y-DNA swatches pass WCAG `>= 4.5:1`, all 18 `WP-2026-02` empirical benchmark rows remain unchanged, and all 5 epochs compute Kriging heatmaps, cross-epoch Ancestry Pies, Group-Mix vectors, and multi-select Y-DNA maps deterministically.
