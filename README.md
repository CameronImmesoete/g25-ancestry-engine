# g25-ancestry-engine

Pure TypeScript, zero-runtime-dependency, 100% client-side Global25 (G25) population genetics statistical engine and cited reference corpus. Powers the interactive [G25 Ancestry Workbench](https://immesoete.cam/tools/g25/) and empirical simulations in [*Bell Beaker-Weighted Germanic or Gaulish Admixture?*](https://immesoete.cam/research/germanic-celtic-autosomal-limits/) on [immesoete.cam](https://immesoete.cam).

Build bold.

## Capabilities

- **Seven First-Class World Regions, Closed-Union Taxonomy & Cited Core + Seven Regional Int16 Base64 Shards (`src/worldScopes.ts`, `src/citations.ts`, `src/datasets.ts`, `src/vectorCodec.ts`, `src/corpusShards.ts`, `src/shard*.ts`, `src/extendedCorpus.ts`, `src/historicalFigures.ts`):** Core barrel bundles `435` strictly single-epoch site-geolocated ancient cohorts across `7` world regions (`europe`, `mena`, `south_asia`, `east_asia`, `southeast_asia`, `sub_saharan_africa`, `americas`, plus `global`; `0` cross-epoch overlap: `102` Copper & Bronze Age, `158` Iron Age, `86` Migration Period, `89` Medieval) paired with `190` modern anchor populations and `14` peer-reviewed SmartPCA-verified Historical Figures across `22` `G25_MODEL_PRESETS` (`7` unchanged European presets + `15` regional and global macro presets). Every modern population uses the strict closed-union taxonomy (`31` `ModernParentGroup`, `54` `ModernSubgroup`, zero duplicate or vague labels). Optional lazy regional shards (`g25-ancestry-engine/corpusShards` via `loadRegionShard(scope)` and `CORPUS_SHARD_MANIFEST`, plus backwards-compatible `g25-ancestry-engine/extendedCorpus`) pack `5,625` extended modern and `8,499` single-epoch ancient cohorts across `7` Int16 Base64 regional shards (`2,383.5 KB` combined across all 7 compiled `dist/shard*.js` files, max quantization error `1.25e-5`), scaling the combined corpus to `14,749` populations (`5,815` modern + `8,934` ancient, `n = 47,753` sequenced individuals, `35/35` non-zero region-by-epoch cells, `3,015` real sequenced ancient Y-DNA shard records) backed by `251` Crossref-verified primary DOIs in `G25_CITATIONS` (`286` unique DOIs across all four citation tables, zero orphans) and audited by a 5-layer AADR `v66.p1` QC, per-country/per-scope WGS84 bounding-box + Natural Earth 1:50m land-mask, and multivariate MAD statistical anomaly pipeline (`scripts/build-aadr-v17-corpus.mjs`).
- **Linear-Time G25 Parser (`src/parser.ts`):** Handles comma, semicolon, tab, and whitespace delimiters, UTF-8 BOM, Unicode minus signs, European decimal commas, strict 25-dimension validation, unscaled-norm warnings, input size/line/sample caps, and linear two-pointer cell stripping immune to ReDoS.
- **Deterministic Simplex Admixture, Custom Groups, Composite Mixes & Ghost Solver (`src/solver.ts`):** 16-run 500-slot coordinate-descent simplex solver (`w_i >= 0`, `sum(w_i) = 1`) with `Parent Groups` vs. `Subgroups` granularity across all `5` epochs (including Modern `ModernParentGroup` vs. `ModernSubgroup`), scope-aware group catalogs (`listModernGroups`, `listAvailableGroups`, `listEpochGroups`, `buildCustomPresetSources`, `compareAdmixtureFits`), arbitrary percentage group-mix synthesis (`buildCompositeGroupVector`), cross-epoch geographic ancestry pie breakdowns (`computeMapAncestryPies`), configurable `ADC` distance penalty, generalized Ghost subtraction (`(1 - p) * ghost + removed = target`), Closest Populations Euclidean distance ranking, and optional `extraModern`/`extraAncient` hooks for combined core + extended corpora.
- **25D Jacobi PCA (`src/pca.ts`):** Exact cyclic Jacobi symmetric eigensolver over all 25 Global25 dimensions returning the top 4 orthonormal principal components, variance percentages, projections, and scope-aware `buildPcaPoints` (`worldScope` + `granularity`) for native regional or combined global PCA.
- **1:50m Natural Earth Geography & Declustered Ordinary Kriging (`src/kriging.ts`, `src/worldGeo.ts`):** Pure TypeScript spherical-variogram Ordinary Kriging (Matheron, 1963) paired with Marching Squares contour extraction over simplified public-domain Natural Earth 1:50m coastlines across all `9` `MapRegionId` viewports and all `5` epochs, with latitude-band indexed land masks, 32-entry LRU Kriging memoization cache (`clearKrigingCache`), and sample-size-weighted IRLS Huber M-estimator spatial declustering (`MAX_KRIGING_ANCHORS = 180`) keeping full-corpus (`2,400+` anchors) solves under `100 ms` with every cohort retained in `result.anchors`.
- **Global Y-DNA Haplogroup & Deep Subclade Explorer (`src/haplogroups.ts`):** Dual `Macro` (`22` global lineages, `11` Europe default) and `Deep Subclades` (`39` global lineages, `25` Europe default, adding native MENA, South Asian `H-M69`/`L-M20`/`R2-M479`, East/SE Asian `O1a-M119`/`O1b-M268`/`O2-M122`/`C2-M217`/`D1a-M174`, Oceanian `C1-F3393`/`M-P256`, Sub-Saharan African `E-M2`/`A-M13`/`B-M60`, and Indigenous Americas `Q-M3` clades with `karmin2015` and `poznik2016` citations and WCAG AA colors), per-point pie slices, and single- or multi-select Ordinary Kriging clade frequency heatmaps (`computeMultiHaplogroupKriging`) across all `5` epochs.
- **First-Derivative Temporal Migration Flow Vectors (`src/migration.ts`):** Computes `deltaZ(x, y) = Z(toEpoch) - Z(fromEpoch)` change surfaces across all `5` epochs and `9` viewports for both autosomal ancestry groups and Y-DNA clades, paired with magnitude-scaled quadratic Bezier flow vectors from source cores to net-expansion destinations and a diverging color ramp (`sampleDeltaColor`).
- **GEDmatch Kit + Eurogenes K13/K15/K36 Local Converter (`src/gedmatch.ts`):** Parses pasted GEDmatch heritage tables and Vahaduo CSV strings strictly locally (zero GEDmatch network calls or scraping) and projects component percentages onto deterministic simulated Global25 vectors with explicit approximation disclaimers.
- **100% Local Full-Genome Chromosome Painting, Y-SNP Calling, & Public-Domain Traits (`src/genome.ts`, `src/traitsCatalog.ts`):** Parses raw 23andMe, AncestryDNA, and MyHeritage/FTDNA microarray files strictly in local RAM (`1.5M`-line cap, retaining only panel rsIDs, zero server upload), runs an EM-prior log-space Forward-Backward/Viterbi HMM across `93` live-verified NIH gnomAD/1000G Phase 3 Ancestry Informative Markers spanning `chr1` through `chr22`, scans `28` verified GRCh37 `chrY` ISOGG markers (including `I2a2a-M223` and `L801`), and evaluates `45` clean-room public-domain Traits, Wellness, Pharmacogenomics, and ClinVar Health Awareness markers backed by `13` Crossref-verified primary DOIs (with direct external reference links to NCBI dbSNP and SNPedia; zero copied non-commercial text). Includes synthetic demo genomes and `scripts/refresh-traits-snapshot.mjs` for live NIH MyVariant + Ensembl GRCh37 verification.
- **People Groups Territorial Boundary Engine (`src/territories.ts`):** Computes distance-bounded Gaussian kernel territorial sampling horizons, separating boundary polylines, visual centroids, and WCAG AA swatches across all `5` strictly separated epochs and `9` regions in both `Groups` (`parent`) and `Subgroups` (`subgroup`, using closed-union `ModernSubgroup` for Modern) views.
- **Full Agent Control (`bin/g25-cli.mjs`, `bin/g25-mcp.mjs`, `docs/AGENT_CONTROL.md`):** Zero-dependency `18`-command `--json` CLI (`g25-engine`, with `--scope`, `estimate-ancestry`, and lazy `--extended` support) and zero-dependency `12`-tool JSON-RPC 2.0 STDIO MCP server (`g25-mcp`, with `scope`, `g25_estimate_ancestry`, and lazy `extended: true` support) exposing all engine capabilities locally to GitHub Copilot CLI, VS Code Copilot, Claude Desktop, and Codex.

## Provenance and Rebuild Statement

Coordinate snapshots follow the Global25 (Eurogenes / Davidski) scaled 25-component PCA system and explicitly acknowledge [MAKEDONAS/MAKEDONAS-G25](https://codeberg.org/MAKEDONAS/MAKEDONAS-G25) at pinned commit `4ff94ca6953b30257429405c1f1313372b09ad43` (`2026-12-08`), Harvard Reich Lab AADR `v66.p1` (`CC0-1.0`, DOI `10.7910/DVN/FFIDCW`), Davidski Official Global25 scaled coordinates, and Ajeje/ilabv `G25-Ancients` joined strictly to AADR `v66.p1`, alongside workflow inspiration from [xorpde.github.io](https://xorpde.github.io/). All algorithms, dataset structures, vector codecs, and citation metadata are written from scratch in pure TypeScript with zero copied code and zero server-side execution.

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

Subpath exports are available for tree-shaking: `./types`, `./manifest`, `./citations`, `./datasets`, `./worldScopes`, `./vectorCodec`, `./corpusShards`, `./shardEurope`, `./shardMena`, `./shardSouthAsia`, `./shardEastAsia`, `./shardSoutheastAsia`, `./shardSubSaharanAfrica`, `./shardAmericas`, `./extendedCorpus`, `./parser`, `./solver`, `./pca`, `./worldGeo`, `./kriging`, `./haplogroups`, `./migration`, `./gedmatch`, `./traitsCatalog`, `./genome`, `./historicalFigures`, `./territories`, and `./ancestryEstimator`. Import `'g25-ancestry-engine/corpusShards'` (`loadRegionShard(scope)`, `CORPUS_SHARD_MANIFEST`) to load only a single regional Int16 Base64 shard on demand, or import `'g25-ancestry-engine/extendedCorpus'` for the full `14,749`-population combined corpus (`ALL_MODERN_POPULATIONS`, `ALL_ANCIENT_COHORTS`, `EXTENDED_CORPUS_STATS`). For local CLI and MCP server workflows, see [`docs/AGENT_CONTROL.md`](docs/AGENT_CONTROL.md).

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
