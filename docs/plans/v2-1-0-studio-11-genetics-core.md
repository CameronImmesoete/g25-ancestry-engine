---
title: Plan for v2.1.0 Studio 11 Frontier Genetics Engine Core
audience: both
last_reviewed: 2026-12-18
review_cadence_days: 90
owner: CameronImmesoete
---

# Plan: `open-human-genetics-engine v2.1.0` (Studio 11 Frontier Genetics Core)

## Objective

Ship four strictly lazy-importable, zero-dependency, 100% pure TypeScript frontier population-genetics and archaeogenetics modules (`N11-GEN-04`, `N11-GEN-01`, `N11-GEN-02`, `N11-GEN-03`) in `open-human-genetics-engine v2.1.0` with `0 B` eager root First-Load JS (`src/index.ts` untouched), all `59` prior core `dist/*.js` modules unchanged in byte footprint (`2,868,729 B`), combined new lazy `dist/*.js` strictly `<= 120 KB` raw, full CLI (`31` commands) and MCP (`25` tools + `g25_*` aliases) parity, live Crossref HTTP `200` primary DOIs (`0` orphans), and clean MIT attribution for PhyloTree `17.3` in `NOTICE`.

## Module Architecture

1. **`N11-GEN-04` (`src/openBasisPane.ts`, `./open-basis-pane`):**
   - EIGENSOFT `smartpca` `.evec` + `.eval` parser (BOM, `#eigvals:` header, `unit_sum` and `sqrt_eval` eigenvalue scaling) plus open arbitrary-rank PCA CSV/TSV parser (`2 <= K <= 64`).
   - Exact incremental cumulative-Gram `K = 2..25` NNLS weight-trajectory stability and cyclic-Jacobi condition-number sweep classifying fits into `rock_solid`, `moderate_drift`, or `high_pc_overfit`.
   - Analytical finite-SNP sampling-error floor `SE(M) = 0.01417 * sqrt(71400 / M)` contrasting proprietary Global25 (`0.01192` same-skeleton floor, `0.02514` Wave 6A reconstruction barrier) against open `smartpca` bases, paired with PANE split-time bounds (`de Gennaro et al. Genome Biology 2025`, DOI `10.1186/s13059-025-03491-z`).
2. **`N11-GEN-01` (`src/frameMigration.ts`, `./frame-migration`):**
   - `FRAME-Lite` (`2 <= d <= 12`) directed structured-coalescent asymmetric migration estimator (`Shen & Novembre Nature Communications 2026`, DOI `10.1038/s41467-026-74129-2`).
   - Sparse-shortcut partial-pivoting LU solver for `A(Q, gamma) t = 1` with exact implicit-adjoint gradients (`A^T u = dL/dt`), dimension-normalized log-rate smoothness penalty, L-BFGS optimization, Schur-complement identifiability rank/condition checks, asymmetry index `(M_{i->j} - M_{j->i}) / (M_{i->j} + M_{j->i})`, and seeded wild-residual bootstrap 95% CIs (`< 50 ms` warm).
3. **`N11-GEN-02` (`src/sexBiasedMobility.ts`, `./sex-biased-mobility`):**
   - Ancient patrilocality, matrilocality, and effective sex-specific mobility lab (`Guyon et al. Proc. B 2025`, DOI `10.1098/rspb.2025.0815`; `Seferidou & Atag Evol. Hum. Sci. 2026`, DOI `10.1017/ehs.2026.10046`; `Cassidy et al. Nature 2025`, DOI `10.1038/s41586-024-08409-6`).
   - Equal-depth canonical Y-DNA and mtDNA macro-clade rollup preventing resolution-mismatch artifacts, unbiased Nei haploid diversity, haploid Weir-Cockerham (1984) and Hudson/Bhatia (2013) `F_ST`, guarded Wright-Seielstad island-model `m_f / m_m`, and seeded permutation/bootstrap `p`-values and 95% CIs across M26-2 `S1..S5` and the `10,758`-burial AADR mtDNA corpus.
4. **`N11-GEN-03` (`src/phylotreeAuditor.ts` + `src/phylotreeAuditorShard.ts`, `./phylotree-auditor`):**
   - Clean-room bounded RFC 1951 raw-DEFLATE `PT17` binary shard (`21,340 B` raw `<= 38 KB`, SHA-256 bit-exact, `<= 1.55x` 4 KiB-aligned `36,864 B` ceiling) compiled at build time by `scripts/build-phylotree-auditor-shard.mjs` from MIT-licensed `genepi/phylotree-rcrs-17` tag `17.3` (`500`-branch canonical backbone covering all 30 engine mtDNA macro clades and constituent PhyloTree subclades, `787` exact weights, `118` deduplicated HaploGrep 3 `rules.csv` indel rules, and full 2-bit packed `16,569`-bp NC_012920.1 rCRS sequence).
   - Weighted and unweighted HaploGrep 3 Kulczynski quality `Q`, excluded poly-C / `16519` / `3107d` hotspot separation, lineage back-mutation (`!`) tracking, ancient-DNA `C -> T` / `G -> A` cytosine deamination audit with counterfactual damage-masked stability check (`Briggs et al. PNAS 2007`), and `chrMT` raw microarray/VCF extraction with strictly non-clinical framing.

## Verification Gates

- `npm run check:all` (`lint`, `typecheck`, `build`, `test:coverage` with `>= 90%` line/function coverage across all four new modules, `check:policy`, `check:leaks`).
- `gitleaks protect --staged --no-banner`.
- Fresh read-only independent adversarial review (`CODE >= 90/100`, `PROSE >= 90/100`, `0` CRIT/HIGH/MED).
