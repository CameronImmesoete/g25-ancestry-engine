# g25-ancestry-engine

Pure TypeScript, zero-runtime-dependency, 100% client-side Global25 (G25) population genetics statistical engine and cited reference corpus. Powers the interactive [G25 Ancestry Workbench](https://immesoete.cam/tools/g25/) and empirical simulations in [*Bell Beaker-Weighted Germanic or Gaulish Admixture?*](https://immesoete.cam/research/germanic-celtic-autosomal-limits/) on [immesoete.cam](https://immesoete.cam).

Build bold.

## Capabilities

- **Cited Zero-Overlap Reference Corpus & Historical Figures (`src/citations.ts`, `src/datasets.ts`, `src/historicalFigures.ts`):** `298` strictly single-epoch site-geolocated ancient cohorts (`n = 4,022`, zero cross-epoch overlap: `59` Copper & Bronze Age incl. Funnelbeaker TRB, Corded Ware, Bell Beaker, Yamnaya, Sintashta, & Lusatian/Urnfield; `117` Iron Age incl. `5` Germanic subgroups, `4` Celtic subgroups, & Early IA Lusatian; `65` Migration Period; `57` Medieval) backed by `63` Crossref-verified ancient DNA DOIs (`15` modern Y-DNA DOIs incl. Icelandic `Helgason 2000`, `13` genomics/traits DOIs, and `11` additional historical-figure DOIs = `102` unique DOIs, zero orphans), paired with `172` geographically anchored modern populations (including Reykjavik `Icelandic` inside Europe map bounds) and `14` peer-reviewed SmartPCA-verified Historical Figures (`Beethoven`, `Otzi`, `King Bela III`, `Rurikid Prince`, `Bodzia VK157`, `Salme Vikings`, `Hiddestorf HID001`, `Tollense Warriors`, `Cheddar Man`, `Loschbour`, `La Brana 1`, `Anzick-1`, `Mal'ta MA-1`, `Ust'-Ishim`).
- **Linear-Time G25 Parser (`src/parser.ts`):** Handles comma, semicolon, tab, and whitespace delimiters, UTF-8 BOM, Unicode minus signs, European decimal commas, strict 25-dimension validation, unscaled-norm warnings, input size/line/sample caps, and linear two-pointer cell stripping immune to ReDoS.
- **Deterministic Simplex Admixture, Custom Groups, Composite Mixes & Ghost Solver (`src/solver.ts`):** 16-run 500-slot coordinate-descent simplex solver (`w_i >= 0`, `sum(w_i) = 1`) with `Parent Groups` vs. `Subgroups` granularity, composable comparison-group add/remove customization (`listAvailableGroups`, `listEpochGroups`, `buildCustomPresetSources`, `compareAdmixtureFits`), arbitrary percentage group-mix synthesis (`buildCompositeGroupVector`), cross-epoch geographic ancestry pie breakdowns (`computeMapAncestryPies`), configurable `ADC` distance penalty, generalized Ghost subtraction (`(1 - p) * ghost + removed = target`), and Closest Populations Euclidean distance ranking.
- **25D Jacobi PCA (`src/pca.ts`):** Exact cyclic Jacobi symmetric eigensolver over all 25 Global25 dimensions returning the top 4 orthonormal principal components, variance percentages, projections, and unclipped dynamic plot bounds.
- **5-Epoch Ordinary Kriging Engine & Zero-Maintenance Runtime Cache (`src/kriging.ts`, `src/worldGeo.ts`):** Pure TypeScript spherical-variogram Ordinary Kriging (Matheron, 1963) paired with Marching Squares contour extraction over simplified public-domain Natural Earth 1:50m coastlines across **Modern (~2000 CE)** (`172` points, including Iceland inside widened Europe bounds), **Medieval (~750 to 1450 CE)** (`57` exclusive sites), **Migration Period (~300 to 750 CE)** (`65` exclusive sites), **Iron Age (~800 BCE to 350 CE)** (`117` exclusive sites), and **Copper & Bronze Age (~3600 to 1200 BCE)** (`59` exclusive sites including Funnelbeaker TRB, Corded Ware, Bell Beaker, Yamnaya, Sintashta, Unetice, and Lusatian & Urnfield), with cached land masks and a 32-entry LRU Kriging memoization cache (`clearKrigingCache`), running entirely locally with zero Pyodide or server calls.
- **Y-DNA Haplogroup & Deep Subclade Explorer (`src/haplogroups.ts`):** Dual `Macro` (`11` lineages) and `Deep Subclades` (`25` lineages, cleanly separating Germanic/Funnelbeaker `I2a2a-M223` from Sardinian Nuragic `I2a1a-M26`, with conventional Eupedia colors: red `R1b`, yellow/gold `R1a`, blue/cyan `I1`/`I2`), interpretive key, per-point pie slices, and single- or multi-select Ordinary Kriging clade frequency heatmaps (`computeMultiHaplogroupKriging`) across all `5` epochs.
- **First-Derivative Temporal Migration Flow Vectors (`src/migration.ts`):** Computes `deltaZ(x, y) = Z(toEpoch) - Z(fromEpoch)` change surfaces across all `5` epochs for both autosomal ancestry groups and Y-DNA clades, paired with magnitude-scaled quadratic Bezier flow vectors from source cores to net-expansion destinations and a diverging color ramp (`sampleDeltaColor`).
- **GEDmatch Kit + Eurogenes K13/K15/K36 Local Converter (`src/gedmatch.ts`):** Parses pasted GEDmatch heritage tables and Vahaduo CSV strings strictly locally (zero GEDmatch network calls or scraping) and projects component percentages onto deterministic simulated Global25 vectors with explicit approximation disclaimers.
- **100% Local Full-Genome Chromosome Painting, Y-SNP Calling, & Public-Domain Traits (`src/genome.ts`, `src/traitsCatalog.ts`):** Parses raw 23andMe, AncestryDNA, and MyHeritage/FTDNA microarray files strictly in local RAM (`1.5M`-line cap, retaining only panel rsIDs, zero server upload), runs an EM-prior log-space Forward-Backward/Viterbi HMM across `93` live-verified NIH gnomAD/1000G Phase 3 Ancestry Informative Markers spanning `chr1` through `chr22`, scans `28` verified GRCh37 `chrY` ISOGG markers (including `I2a2a-M223` and `L801`), and evaluates `45` clean-room public-domain Traits, Wellness, Pharmacogenomics, and ClinVar Health Awareness markers backed by `13` Crossref-verified primary DOIs (with direct external reference links to NCBI dbSNP and SNPedia; zero copied non-commercial text). Includes synthetic demo genomes and `scripts/refresh-traits-snapshot.mjs` for live NIH MyVariant + Ensembl GRCh37 verification.
- **People Groups Territorial Boundary Engine (`src/territories.ts`):** Computes distance-bounded Gaussian kernel territorial sampling horizons, separating boundary polylines, visual centroids, and WCAG AA swatches across all `5` strictly separated epochs in both `Groups` (`parent`) and `Subgroups` (`subgroup`) views.
- **Full Agent Control (`bin/g25-cli.mjs`, `bin/g25-mcp.mjs`, `docs/AGENT_CONTROL.md`):** Zero-dependency `16`-command `--json` CLI (`g25-engine`) and zero-dependency `11`-tool JSON-RPC 2.0 STDIO MCP server (`g25-mcp`) exposing all engine capabilities locally to GitHub Copilot CLI, VS Code Copilot, Claude Desktop, and Codex.

## Provenance and Rebuild Statement

Coordinate snapshots follow the Global25 (Eurogenes / Davidski) scaled 25-component PCA system and explicitly acknowledge [MAKEDONAS/MAKEDONAS-G25](https://codeberg.org/MAKEDONAS/MAKEDONAS-G25) at pinned commit `4ff94ca6953b30257429405c1f1313372b09ad43` (`2026-12-08`) alongside workflow inspiration from [xorpde.github.io](https://xorpde.github.io/). All algorithms, dataset structures, and citation metadata are written from scratch in pure TypeScript with zero copied code and zero server-side execution.

## Usage

Import either the compiled ESM package (`dist/`) or directly from `src/` in a TypeScript bundler:

```ts
import {
  MODERN_POPULATIONS,
  buildPresetSources,
  fitAdmixture,
  computeGhostProfile,
  fitPcaModel,
  computeKrigingHeatmap,
} from 'g25-ancestry-engine';

const target = MODERN_POPULATIONS.find(p => p.id === 'mod_de_ni')!;
const { sources, groupOrder } = buildPresetSources('european_iron_age', 'subgroup');
const fit = fitAdmixture(sources, target.coords, target.display, 0, groupOrder);
const ghost = computeGhostProfile(sources, fit, target.coords, 'Gaulish', 0);
const pca = fitPcaModel(MODERN_POPULATIONS.map(p => p.coords));
const heatmap = computeKrigingHeatmap(target.coords, 'europe', 0.1);
```

Subpath exports are available for tree-shaking: `./types`, `./manifest`, `./citations`, `./datasets`, `./parser`, `./solver`, `./pca`, `./worldGeo`, `./kriging`, `./haplogroups`, `./migration`, `./gedmatch`, `./traitsCatalog`, `./genome`, `./historicalFigures`, and `./territories`. For local CLI and MCP server workflows, see [`docs/AGENT_CONTROL.md`](docs/AGENT_CONTROL.md).

## Local Validation

Requires Node `>=22.18.0` (see `.node-version`). Run the full chained local gate:

```bash
npm ci
npm run check:all
```

`npm run check:all` executes:

1. `npm run lint` (`scripts/check-code-hygiene.mjs` SAST, pure-TS isolation, ESM specifier, and acyclicity checks)
2. `npm run typecheck` (`tsc --noEmit` in strict `NodeNext` mode)
3. `npm run build` (clean ESM `.js` + `.d.ts` emit to `dist/` with zero source maps)
4. `npm run test:coverage` (unit, integration, empirical benchmark, contract/schema, property/fuzz, performance budgets, determinism, mutation, and `>= 85%` coverage thresholds)
5. `npm run check:policy` (four-way governance files, YAML frontmatter, writing style, anti-license posture, zero runtime dependencies, and `check:all` ratchet)
6. `npm run check:leaks` (secret, OS path, email, source-map, and `100%` `https://registry.npmjs.org/` lockfile provenance scan)

See [`docs/QUALITY_CONTRACT.md`](docs/QUALITY_CONTRACT.md), [`docs/STATE.md`](docs/STATE.md), [`AGENTS.md`](AGENTS.md), and [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Copyright

All rights reserved; not open source; no license granted. No `LICENSE` file is included by design.
