# g25-ancestry-engine

Pure TypeScript, zero-runtime-dependency, 100% client-side Global25 (G25) population genetics statistical engine and cited reference corpus. Powers the interactive [G25 Ancestry Workbench](https://immesoete.cam/tools/g25/) and empirical simulations in [*Bell Beaker-Weighted Germanic or Gaulish Admixture?*](https://immesoete.cam/research/germanic-celtic-autosomal-limits/) on [immesoete.cam](https://immesoete.cam).

Build bold.

## Capabilities

- **Cited Reference Corpus (`src/citations.ts`, `src/datasets.ts`):** `169` site-geolocated ancient European and circum-Mediterranean cohorts (`n = 2,249`, including `61` Germanic cohorts across `5` archaeological subgroups: `North Germanic`, `East Germanic`, `West Germanic (North Sea)`, `West Germanic (Weser-Rhine)`, and `West Germanic (Elbe)`) backed by `42` Crossref-verified peer-reviewed ancient DNA studies (zero orphan references), paired with `172` geographically anchored regional modern population averages and `4` curated model presets.
- **Linear-Time G25 Parser (`src/parser.ts`):** Handles comma, semicolon, tab, and whitespace delimiters, UTF-8 BOM, Unicode minus signs, European decimal commas, strict 25-dimension validation, unscaled-norm warnings, input size/line/sample caps, and linear two-pointer cell stripping immune to ReDoS.
- **Deterministic Simplex Admixture, Custom Groups, Composite Mixes & Ghost Solver (`src/solver.ts`):** 16-run 500-slot coordinate-descent simplex solver (`w_i >= 0`, `sum(w_i) = 1`) with `Parent Groups` vs. `Subgroups` granularity, composable comparison-group add/remove customization (`listAvailableGroups`, `buildCustomPresetSources`, `compareAdmixtureFits`), arbitrary percentage group-mix synthesis (`buildCompositeGroupVector`), geographic ancestry pie breakdowns (`computeMapAncestryPies`), configurable `ADC` distance penalty, generalized Ghost subtraction (`(1 - p) * ghost + removed = target`), and Closest Populations Euclidean distance ranking.
- **25D Jacobi PCA (`src/pca.ts`):** Exact cyclic Jacobi symmetric eigensolver over all 25 Global25 dimensions returning the top 4 orthonormal principal components, variance percentages, projections, and unclipped dynamic plot bounds.
- **Modern & Iron Age Ordinary Kriging Engine (`src/kriging.ts`, `src/worldGeo.ts`):** Pure TypeScript spherical-variogram Ordinary Kriging (Matheron, 1963) paired with Marching Squares contour extraction over simplified public-domain Natural Earth 1:50m coastlines across both **Modern** (`172` points) and **Iron Age (~0 CE)** (`154` geolocated sites with subgroup filtering) epochs, running entirely in the browser with zero Pyodide or server calls.
- **Y-DNA Haplogroup & Deep Subclade Explorer (`src/haplogroups.ts`):** Dual `Macro` (`11` lineages) and `Deep Subclades` (`24` lineages with explicit SNP synonyms such as `R1b-U106 / S21 / M405` Germanic, `R1b-U152 / S28` Alpine/Gaulish/Italic, `R1b-L21 / S145` Insular Celtic, `R1b-DF27` Iberian, `R1b-Z2103`, `I1-M253`, `I2a-L621`, `R1a-Z284/M458/Z280/Z93`, `E-V13`, `J2b-L283`, `G2a`, `N1c-Tat`), interpretive key, per-point pie slices, and Ordinary Kriging clade frequency heatmaps across both Modern and Iron Age maps.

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

Subpath exports are available for tree-shaking: `./types`, `./manifest`, `./citations`, `./datasets`, `./parser`, `./solver`, `./pca`, `./worldGeo`, `./kriging`, and `./haplogroups`.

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
