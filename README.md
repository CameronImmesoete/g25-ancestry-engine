# g25-ancestry-engine

Pure TypeScript, zero-runtime-dependency, 100% client-side Global25 (G25) population genetics statistical engine and cited reference corpus. Powers the interactive [G25 Ancestry Workbench](https://immesoete.cam/tools/g25/) and empirical simulations in [*Bell Beaker-Weighted Germanic or Gaulish Admixture?*](https://immesoete.cam/research/germanic-celtic-autosomal-limits/) on [immesoete.cam](https://immesoete.cam).

Build bold.

## Capabilities

- **Seven First-Class World Regions, Closed-Union Taxonomy & Cited Core + Seven Compact TSV + Int16 Base64 Regional Shards (`src/worldScopes.ts`, `src/citations.ts`, `src/datasets.ts`, `src/vectorCodec.ts`, `src/shardDecode.ts`, `src/corpusShards.ts`, `src/shard*.ts`, `src/extendedCorpus.ts`, `src/historicalFigures.ts`):** Core barrel bundles `478` strictly single-epoch site-geolocated ancient cohorts across `7` world regions (`europe`, `mena`, `south_asia`, `east_asia`, `southeast_asia`, `sub_saharan_africa`, `americas`, plus `global`; `0` cross-epoch overlap: `105` Copper & Bronze Age, `159` Iron Age, `120` Migration Period, `94` Medieval, adding `37` peer-reviewed Migration Period core cohorts / `+34` net covering Gallo-Romance, Late Antique Greek, Daco-Roman, Alpine Roman, Early Slavic, and Late Antique Siberia, plus refined Iron Age Sarmatian/Dacian separation) paired with `190` modern anchor populations and `14` peer-reviewed SmartPCA-verified Historical Figures across `22` `G25_MODEL_PRESETS` (`7` European presets + `15` regional and global macro presets). Every modern population uses the strict closed-union taxonomy (`31` `ModernParentGroup`, `54` `ModernSubgroup`, zero duplicate or vague labels). Optional lazy regional shards (`g25-ancestry-engine/corpusShards` via `loadRegionShard(scope)` and `CORPUS_SHARD_MANIFEST`, plus backwards-compatible `g25-ancestry-engine/extendedCorpus`) encode `7,477` extended modern and `10,413` single-epoch ancient cohorts across `7` compact tab-delimited TSV + Int16 Base64 regional shards with prefix interning, zero-byte deterministic ID derivation, and integer-scaled `1e-3` deg coordinates (`2,070.0 KB` / `2.021 MiB` combined across all 7 compiled `dist/shard*.js` files, `dist/shardEurope.js` `1,052.2 KB`, max vector quantization error `1.25e-5`), scaling the combined corpus to `18,558` populations (`7,667` modern + `10,891` ancient, `n = 50,353` sequenced individuals, `35/35` non-zero region-by-epoch cells, `3,768` real sequenced ancient Y-DNA shard records) backed by `269` Crossref-verified primary DOIs in `G25_CITATIONS` (`378` unique DOIs across all five exported citation tables including `TRAIT_MAP_CITATIONS`, zero orphans) and audited by a 5-layer AADR `v66.p1` QC, per-country/per-scope WGS84 bounding-box + Natural Earth 1:50m land-mask, and multivariate MAD statistical anomaly pipeline (`scripts/build-aadr-v17-corpus.mjs`).
- **Linear-Time G25 Parser (`src/parser.ts`):** Handles comma, semicolon, tab, and whitespace delimiters, UTF-8 BOM, Unicode minus signs, European decimal commas, strict 25-dimension validation, unscaled-norm warnings, input size/line/sample caps, and linear two-pointer cell stripping immune to ReDoS.
- **Deterministic Simplex Admixture, Custom Groups, Composite Mixes & Ghost Solver (`src/solver.ts`):** 16-run 500-slot coordinate-descent simplex solver (`w_i >= 0`, `sum(w_i) = 1`) with `Parent Groups` vs. `Subgroups` granularity across all `5` epochs (including Modern `ModernParentGroup` vs. `ModernSubgroup`), scope-aware and periphery-aware group catalogs (`listModernGroups`, `listAvailableGroups`, `listEpochGroups`, `listPeripheryEpochGroups`, `buildCustomPresetSources`, `compareAdmixtureFits`), arbitrary percentage group-mix synthesis (`buildCompositeGroupVector`), cross-epoch geographic ancestry pie breakdowns (`computeMapAncestryPies`), configurable `ADC` distance penalty, generalized Ghost subtraction (`(1 - p) * ghost + removed = target`), Closest Populations Euclidean distance ranking, and optional `extraModern`/`extraAncient` hooks for combined core + extended corpora.
- **25D Jacobi PCA (`src/pca.ts`):** Exact cyclic Jacobi symmetric eigensolver over all 25 Global25 dimensions returning the top 4 orthonormal principal components, variance percentages, projections, and scope-aware `buildPcaPoints` (`worldScope` + `granularity`) for native regional or combined global PCA.
- **1:50m Natural Earth Geography & Net Greater Declustered Ordinary Kriging (`src/kriging.ts`, `src/worldGeo.ts`):** Pure TypeScript spherical-variogram Ordinary Kriging (Matheron, 1963) paired with deterministic Net Greater co-location envelope collapse (`collapseCoLocatedAnchors`, preventing co-located diaspora anchors from cratering local clines while preserving every anchor with `isClusterWinner`, `clusterRank`, and `coLocatedSiblings`), Marching Squares contour extraction over simplified public-domain Natural Earth 1:50m coastlines across all `9` `MapRegionId` viewports and all `5` epochs, latitude-band indexed land masks, 32-entry LRU Kriging memoization cache (`clearKrigingCache`), and sample-size-weighted IRLS Huber M-estimator spatial declustering (`MAX_KRIGING_ANCHORS = 180`) keeping full-corpus solves under `300 ms` per shard.
- **Global Y-DNA Haplogroup & Deep Subclade Explorer (`src/haplogroups.ts`):** Dual `Macro` (`22` global lineages, `11` Europe default) and `Deep Subclades` (`39` global lineages, `25` Europe default, adding native MENA, South Asian `H-M69`/`L-M20`/`R2-M479`, East/SE Asian `O1a-M119`/`O1b-M268`/`O2-M122`/`C2-M217`/`D1a-M174`, Oceanian `C1-F3393`/`M-P256`, Sub-Saharan African `E-M2`/`A-M13`/`B-M60`, and Indigenous Americas `Q-M3` clades with `karmin2015` and `poznik2016` citations, periphery key expansion, and WCAG AA colors), per-point pie slices, and single- or multi-select Net Greater Ordinary Kriging clade frequency heatmaps (`computeMultiHaplogroupKriging`) across all `5` epochs.
- **Geographic & Temporal Trait Maps (`src/traitMaps.ts`):** `15` canonical peer-reviewed evolutionary and phenotypic Trait Maps (`TRAIT_MAP_CATALOG`, including `SLC24A5`, `SLC45A2`, `HERC2`, `MC1R`, `LCT`, `FADS1`, `EDAR`, `ADH1B`, `ABCC11`, `EPAS1`, `ACKR1` Duffy-null, `ACTN3`, and `APOE` e4) supporting Net Greater Ordinary Kriging surfaces (`computeTraitMapSurface`), geolocated point annotations (`computeTraitMapPoints`), and Parent/Subgroup frequency breakdowns with chronological epoch deltas (`computeTraitGroupBreakdown`) across all `5` epochs and all `7` world regions.
- **First-Derivative Temporal Migration Flow Vectors (`src/migration.ts`):** Computes `deltaZ(x, y) = Z(toEpoch) - Z(fromEpoch)` change surfaces across all `5` epochs and `9` viewports for both autosomal ancestry groups and Y-DNA clades, paired with magnitude-scaled quadratic Bezier flow vectors from source cores to net-expansion destinations and a diverging color ramp (`sampleDeltaColor`).
- **GEDmatch Kit + Eurogenes K13/K15/K36 Local Converter (`src/gedmatch.ts`):** Parses pasted GEDmatch heritage tables and Vahaduo CSV strings strictly locally (zero GEDmatch network calls or scraping) and projects component percentages onto deterministic simulated Global25 vectors with explicit approximation disclaimers.
- **100% Local Full-Genome Chromosome Painting, Y-SNP Calling, & 180-Marker Hierarchical Traits (`src/genome.ts`, `src/traitsCatalog.ts`, `src/traitCitations.ts`):** Parses raw 23andMe, AncestryDNA, and MyHeritage/FTDNA microarray files strictly in local RAM (`1.5M`-line cap, retaining only panel rsIDs, zero server upload), runs an EM-prior log-space Forward-Backward/Viterbi HMM across `93` live-verified NIH gnomAD/1000G Phase 3 Ancestry Informative Markers spanning `chr1` through `chr22`, scans `28` verified GRCh37 `chrY` ISOGG markers (with minus-strand complement normalization for non-palindromic Y-SNPs), and evaluates `180` clean-room peer-reviewed Traits, Wellness, Endocrine, Anthropometric, Pharmacogenomics, and ClinVar Health Awareness markers across `10` parent domains and `34` child subgroups backed by `82` Crossref-verified primary DOIs (`TRAIT_CATALOG_CITATIONS`, zero orphans), Notable/Yes-first hierarchy grouping (`groupTraitCallsHierarchy`), palindromic strand-sensitivity flagging (`isPalindromic`), transparent scientific limitation notes (`TRAIT_SCIENTIFIC_LIMITATION_NOTES`, including `adult_penile_length`), and direct external reference links to NCBI dbSNP and SNPedia.
- **People Groups Territorial Boundary Engine (`src/territories.ts`):** Computes distance-bounded Gaussian kernel territorial sampling horizons, separating boundary polylines, visual centroids, and WCAG AA swatches across all `5` strictly separated epochs and `9` regions in both `Groups` (`parent`) and `Subgroups` (`subgroup`, using closed-union `ModernSubgroup` for Modern) views.
- **Full Agent Control (`bin/g25-cli.mjs`, `bin/g25-mcp.mjs`, `bin/shard-loader.mjs`, `docs/AGENT_CONTROL.md`):** Zero-dependency `19`-command `--json` CLI (`g25-engine`, adding `trait-map`, `--include-periphery`, `--scope`, `estimate-ancestry`, and lazy `--extended` support) and zero-dependency `13`-tool JSON-RPC 2.0 STDIO MCP server (`g25-mcp`, adding `g25_trait_map`, `includePeriphery`, `scope`, `g25_estimate_ancestry`, and lazy `extended: true` support) sharing `bin/shard-loader.mjs` and exposing all engine capabilities locally to GitHub Copilot CLI, VS Code Copilot, Claude Desktop, and Codex.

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

const target = MODERN_POPULATIONS.find(p => p.id === 'mod_de_ni') ?? MODERN_POPULATIONS[0];
const { sources, groupOrder } = buildPresetSources('european_iron_age', 'subgroup');
const fit = fitAdmixture(sources, target.coords, target.display, 0, groupOrder);
const ghost = computeGhostProfile(sources, fit, target.coords, 'Gaulish', 0);
const pca = fitPcaModel(MODERN_POPULATIONS.map(p => p.coords));
const heatmap = computeKrigingHeatmap(target.coords, 'europe', 0.1);
```

Subpath exports are available for tree-shaking: `./types`, `./manifest`, `./citations`, `./datasets`, `./worldScopes`, `./vectorCodec`, `./shardDecode`, `./corpusShards`, `./shardEurope`, `./shardMena`, `./shardSouthAsia`, `./shardEastAsia`, `./shardSoutheastAsia`, `./shardSubSaharanAfrica`, `./shardAmericas`, `./extendedCorpus`, `./parser`, `./solver`, `./pca`, `./worldGeo`, `./kriging`, `./haplogroups`, `./migration`, `./gedmatch`, `./traitCitations`, `./traitsCatalog`, `./genome`, `./traitMaps`, `./historicalFigures`, `./territories`, and `./ancestryEstimator`. Import `'g25-ancestry-engine/corpusShards'` (`loadRegionShard(scope)`, `CORPUS_SHARD_MANIFEST`) to load only a single regional compact TSV + Int16 Base64 shard on demand, or import `'g25-ancestry-engine/extendedCorpus'` for the full `18,558`-population combined corpus (`ALL_MODERN_POPULATIONS`, `ALL_ANCIENT_COHORTS`, `EXTENDED_CORPUS_STATS`). For local CLI and MCP server workflows, see [`docs/AGENT_CONTROL.md`](docs/AGENT_CONTROL.md).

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
