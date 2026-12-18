---
title: Agent Control, CLI, and Local MCP Server Guide
audience: both
last_reviewed: 2026-12-17
review_cadence_days: 90
owner: CameronImmesoete
---

# Agent Control, CLI, and Local MCP Server Guide

`g25-ancestry-engine` exposes three local-first control surfaces for operators, researchers, and AI coding agents:

1. **Zero-Dependency Node CLI (`bin/g25-cli.mjs` / `g25-engine`):** deterministic command-line access (`23` commands, sharing `bin/shard-loader.mjs` and `bin/path-jail.mjs`, with `--allowed-root` / `G25_ALLOWED_ROOT` Windows-safe `fs.realpathSync.native` path jail, `--scope <worldScope>` across all `8` World Scopes, `--include-periphery`, `identifiability`, `chronology`, `duo-phase`, `atlas`, `trait-map`, and lazy `--extended` viewport-aware regional and Europe epoch sub-shard loading across `11,981` combined folded cohorts and `70,396` core-epoch individuals) to reference catalogs, admixture modeling across `35` presets, source identifiability and `qpAdm` R export, ghost subtraction, closest populations, 5-epoch Net Greater declustered Ordinary Kriging across `9` regions, People Groups territories, RGB Blend, Hybrid Territory, Predominant Y-DNA, Multi-Epoch Migration Atlas, IntCal20 radiocarbon chronology, geographic ancestry pies, global multi-select Y-DNA heatmaps, first-derivative migration flows, `15` evolutionary Trait Maps, verified historical figures, GEDmatch conversion, known-ancestry G25 estimation, local full-genome analysis (`180` traits), and two-genome KING kinship / Mendelian duo phasing.
2. **Zero-Dependency Local STDIO MCP Server (`bin/g25-mcp.mjs`):** JSON-RPC 2.0 Model Context Protocol (`2024-11-05`) server exposing `17` typed tools over STDIO (supporting both NDJSON and multi-header `Content-Length:` framing via an `O(N)` chunk accumulator with `MAX_PENDING_REQUESTS = 64` `stdin.pause()`/`resume()` backpressure, fail-closed `G25_ALLOWED_ROOT` native realpath path jail rejecting unset roots or external paths with `PATH_OUTSIDE_ALLOWED_ROOT` and single-fd `O_NOFOLLOW` bounded file reads, `scope` across all `8` World Scopes, `includePeriphery`, `g25_identifiability`, `g25_chronology`, `g25_duo_phase`, `g25_migration_atlas`, `g25_trait_map`, `9` regional map viewports, and lazy scope-targeted regional shard loading via `extended: true` across `11,981` cohorts and `3,608` modern populations) with zero external npm dependencies.
3. **Browser Agent Mode (`immesoete.cam/tools/g25/`):** structured in-tab control via `window.__G25_AGENT__`, WebMCP (`navigator.modelContext`), and a client-side Bring Your Own Key (BYOK) agent console running on the visitor's own credentials.

## 1. Local Installation and Build

Requires Node `>=22.18.0` (matching `.node-version`).

```bash
git clone https://github.com/CameronImmesoete/g25-ancestry-engine.git
cd g25-ancestry-engine
npm ci
npm run build
```

Verify the full local quality, security, and leak gate before distributing or linking binaries:

```bash
npm run check:all
```

Optional: link the package locally to put `g25-engine` on your `PATH`, or invoke the scripts directly with `node`:

```bash
npm link
g25-engine help
# Or run directly without linking:
node bin/g25-cli.mjs help
```

## 2. Node CLI Reference (`g25-engine` / `node bin/g25-cli.mjs`)

Every command accepts `--json` for structured JSON output and returns exit code `0` on success or exit code `1` with structured JSON error output on `stderr` when `--json` is set.

| Command | Purpose | Key Flags |
|---|---|---|
| `help` | Print command summary | `--json` |
| `catalog` | Query world scopes, epochs, groups, trait maps, modern populations, ancient cohorts, or extended corpus stats | `--kind`, `--scope`, `--epoch`, `--query`, `--limit`, `--extended` |
| `list-epochs` | List all 5 map epochs and cohort counts | `--scope`, `--extended`, `--json` |
| `list-groups` | List comparison groups | `--epoch iron_age`, `--granularity parent\|subgroup`, `--scope`, `--include-periphery`, `--extended` |
| `list-haplogroups` | List Macro (`11` Europe / `22` Global) or Deep Subclade (`25` Europe / `39` Global) Y-DNA keys | `--granularity macro\|subclade`, `--scope`, `--include-periphery` |
| `list-traits` | List `180` verified SNP trait markers (`10` domains, `34` subgroups) | `--category physical\|nutrition_fitness\|sleep_neuro\|pharmacogenomics\|health_awareness` |
| `list-historical` | List all `14` verified peer-reviewed sequenced historical figures | `--json` |
| `territories` | Compute People Groups territorial horizons across all `5` epochs | `--epoch`, `--granularity parent\|subgroup`, `--region`, `--scope`, `--include-periphery`, `--extended` |
| `admixture` | Run 16-run simplex admixture fit across all `35` presets | `--target`, `--scope`, `--preset`, `--granularity`, `--adc`, `--exclude`, `--add`, `--include-periphery` |
| `ghost` | Subtract one component and refit residual ghost | `--target`, `--subtract`, `--scope`, `--preset`, `--granularity`, `--adc` |
| `closest` | Rank closest modern and/or ancient populations | `--target`, `--period all\|modern\|ancient`, `--scope`, `--limit`, `--query`, `--extended` |
| `kriging` | Net Greater declustered Ordinary Kriging distance summary (top 12 anchors + contour count) | `--target`, `--epoch`, `--region`, `--scope`, `--max-dist`, `--include-periphery`, `--include-grid`, `--extended` |
| `pies` | Geographic ancestry pie breakdowns (parent or subgroup on all 5 epochs) | `--epoch`, `--basis`, `--region`, `--scope`, `--granularity`, `--adc`, `--include-periphery`, `--limit` |
| `ydna` | Single- or multi-clade Net Greater global Y-DNA Kriging frequency summary | `--clades`, `--epoch`, `--granularity`, `--region`, `--scope`, `--include-periphery`, `--extended` |
| `migration` | First-derivative temporal migration flow (`t1 -> t2`) | `--from`, `--to`, `--group` + `--basis` + `--adc` OR `--clades`, `--granularity`, `--region`, `--scope`, `--include-periphery` |
| `trait-map` | Geographic & temporal Trait Map Kriging surface and group breakdown (`15` traits) | `--trait`, `--epoch`, `--region`, `--scope`, `--granularity`, `--include-periphery`, `--include-grid`, `--extended`, `--limit` |
| `gedmatch` | Convert pasted Eurogenes K13/K15/K36 output to simulated G25 | `--input` OR `--file`, `--kit`, `--allowed-root` |
| `estimate-ancestry` | Estimate weighted-average G25 from known ancestry percentages or dialects | `--input`, `--label`, `--extended` |
| `genome` | Local 23andMe/AncestryDNA/MyHeritage genome analysis (40 MB cap) | `--file` OR `--demo`, `--allowed-root` |
| `identifiability` | Gram `kappa(A)`, collinear pairs, 5-pt ADC sparkline, Frank-Wolfe missing ghosts, and `qpAdm` R script | `--target`, `--preset`, `--granularity`, `--adc`, `--exclude`, `--add`, `--max-ghosts`, `--right-outgroups`, `--extended` |
| `chronology` | IntCal20 radiocarbon window (`61`-bin histogram + Urnfield/Hallstatt notes) and optional `12`-bin burial timeline | `--center-year`, `--half-window`, `--target`, `--top-k`, `--scope`, `--region`, `--limit`, `--extended` |
| `duo-phase` | Local 2-file KING kinship, shared IBS segments, Mendelian duo phasing + parental G25 ghosts, mtDNA macro scan, admixture clock, and sex-bias index | `--primary` OR `--primary-demo`, `--relative` OR `--relative-demo`, `--primary-label`, `--relative-label`, `--allowed-root` |
| `atlas` | Multi-epoch autosomal/Y-DNA migration arrow atlas or Hybrid Territory / RGB Blend / Predominant Y-DNA summary | `--mode`, `--kind`, `--step-mode`, `--from`, `--to`, `--epoch`, `--basis`, `--keys`, `--granularity`, `--region`, `--scope`, `--max-arrows`, `--extended` |

### Admixture Modeling and Ghost Subtraction

`--target` accepts a modern population ID (such as `mod_de_ni`), an ancient cohort ID (such as `ger_n_dk_zealand`), or a 25D Global25 CSV line.

```bash
# Inspect epochs and Iron Age subgroups
node bin/g25-cli.mjs list-epochs --json
node bin/g25-cli.mjs list-groups --epoch iron_age --granularity subgroup

# Subgroup admixture fit with custom group removal and addition
node bin/g25-cli.mjs admixture \
  --target mod_de_ni \
  --preset european_iron_age \
  --granularity subgroup \
  --adc 0 \
  --exclude Hellenic,Anatolian \
  --json

# Subtract a component to compute residual Ghost G25 coordinates
node bin/g25-cli.mjs ghost \
  --target mod_de_ni \
  --subtract Slavic \
  --preset european_iron_age \
  --granularity parent \
  --json

# Rank closest ancient cohorts matching Denmark
node bin/g25-cli.mjs closest \
  --target mod_de_ni \
  --period ancient \
  --query Denmark \
  --limit 10 \
  --json
```

### Multi-Select Y-DNA Frequency Heatmaps

```bash
# List deep subclade keys with colors and synonyms
node bin/g25-cli.mjs list-haplogroups --granularity subclade --json

# Combine Germanic-associated deep subclades across Modern Europe
node bin/g25-cli.mjs ydna \
  --clades I1-M253,R1b-U106,I2a2a-M223,R1a-Z284 \
  --epoch modern \
  --granularity subclade \
  --region europe \
  --json
```

### First-Derivative Temporal Migration Flows

Compute `deltaZ(x, y) = Z(toEpoch) - Z(fromEpoch)` and curved migration expansion vectors for either an autosomal ancestry group or a Y-DNA clade combination:

```bash
# Autosomal group expansion from Iron Age to Modern Europe
node bin/g25-cli.mjs migration \
  --from iron_age \
  --to modern \
  --group "North Germanic" \
  --basis iron_age \
  --granularity subgroup \
  --region europe \
  --json

# Multi-clade Y-DNA expansion from Copper & Bronze Age to Modern Europe
node bin/g25-cli.mjs migration \
  --from copper_bronze \
  --to modern \
  --clades I1-M253,R1b-U106 \
  --granularity subclade \
  --region europe \
  --json
```

### GEDmatch Eurogenes K13 / K15 / K36 Simulated G25 Conversion

GEDmatch does not expose an unauthenticated public API and prohibits automated kit scraping. Paste your own exported K13, K15, or K36 output table or Vahaduo CSV line locally:

```bash
# Convert a single-line Eurogenes K13 CSV locally
node bin/g25-cli.mjs gedmatch \
  --input "A123456,44.12,25.43,12.10,6.55,6.20,1.10,1.20,0.80,0.90,0.60,0.40,0.30,0.30" \
  --kit A123456 \
  --json

# Or read a saved local text export
node bin/g25-cli.mjs gedmatch --file ./eurogenes-k13.txt --kit A123456 --json
```

### Local Raw Genome Painting, Y-DNA Scan, and Trait Calls

All raw DNA parsing runs strictly in local memory with zero network calls and a hard `40 MB` file size cap:

```bash
# Run a synthetic demo profile (nw_european_m223 | balkan_ev13 | admixed_eur_eas | admixed_eur_afr)
node bin/g25-cli.mjs genome --demo nw_european_m223 --json

# Analyze a local 23andMe, AncestryDNA, MyHeritage, or generic TSV export on your machine
node bin/g25-cli.mjs genome --file ./raw-dna-export.txt --json

# Inspect available verified trait markers
node bin/g25-cli.mjs list-traits --category nutrition_fitness --json
```

## 3. Local STDIO MCP Server (`bin/g25-mcp.mjs`)

`bin/g25-mcp.mjs` speaks MCP JSON-RPC 2.0 (`protocolVersion: "2024-11-05"`) over `stdin`/`stdout` with zero runtime dependencies. It accepts both newline-delimited JSON (NDJSON) and LSP-style `Content-Length:` headers, and reserves `stdout` exclusively for protocol frames.

### Exposed MCP Tools (`17`)

| Tool | Purpose |
|---|---|
| `g25_catalog` | Query world scopes, epochs, comparison groups, Y-DNA keys, `180` traits, `15` Trait Maps, modern populations, or verified historical figures (`scope` filters any World Scope; `includePeriphery: true` expands adjacent groups/clades; `extended: true` loads only the matching regional or Europe epoch sub-shard or the full `11,981`-cohort corpus lazily) |
| `g25_admixture` | Run 16-run simplex admixture modeling with custom group edits, `includePeriphery`, and ADC |
| `g25_ghost` | Subtract one fitted group and re-model residual ghost coordinates |
| `g25_closest` | Rank closest modern and/or ancient populations with optional query filter and `extended: true` |
| `g25_kriging_summary` | Net Greater Ordinary Kriging distance summary (stats, contour count, nearest 12 anchors, optional `includePeriphery` and `extended: true`) |
| `g25_map_pies` | Cross-epoch geographic ancestry pie breakdowns with optional `includePeriphery` |
| `g25_ydna_heatmap` | Single- or multi-clade Net Greater Y-DNA Kriging frequency summary across 5 epochs with optional `includePeriphery` and `extended: true` |
| `g25_territories` | People Groups territorial sampling horizons and boundaries across all 5 epochs (`parent` or `subgroup`, optional `includePeriphery`) |
| `g25_migration_flow` | First-derivative temporal change and migration expansion vectors (with optional `includePeriphery` and `adc`) |
| `g25_trait_map` | Net Greater Ordinary Kriging geographic and temporal allele frequency surface plus Parent/Subgroup breakdown and epoch deltas for any of the `15` canonical Trait Maps |
| `g25_gedmatch_convert` | Local Eurogenes K13/K15/K36 to simulated G25 conversion |
| `g25_estimate_ancestry` | Estimate weighted-average G25 coordinates from known ancestry percentages, fractions, or regional/dialect names |
| `g25_analyze_raw_genome` | Local raw DNA QC, 22-chromosome painting, Y-DNA call, and `180`-trait scan (`<= 40 MB`, enforces `G25_ALLOWED_ROOT` path jail) |
| `g25_identifiability` | Gram `kappa(A)`, eigenvalues, collinear source pairs, 5-point ADC sensitivity sparkline, 16-run `ensembleSpread`, Frank-Wolfe missing-ghost suggestions, and ADMIXTOOLS 2 `qpAdm` R script |
| `g25_chronology` | Continuous IntCal20 radiocarbon window (`61`-bin density histogram + Urnfield/Hallstatt notes) plus optional `12`-bin closest ancient burial timeline |
| `g25_duo_phase` | Local 2-file KING kinship, shared IBS segments, Mendelian duo phasing + simulated parental G25 ghosts, `23`-clade mtDNA macro scan, admixture clock, and sex-biased admixture index (enforces `G25_ALLOWED_ROOT`) |
| `g25_migration_atlas` | Multi-epoch autosomal or Y-DNA migration arrow atlas (`full_chain` or `single_step`, homelands, Bezier arrows) plus Hybrid Territory, RGB Blend, and Predominant Y-DNA cartographic summaries |

Replace `/path/to/g25-ancestry-engine/bin/g25-mcp.mjs` below with the absolute path to your local clone after running `npm run build`. To enable local genome file reads in `g25_analyze_raw_genome` and `g25_duo_phase`, set `G25_ALLOWED_ROOT` to your local directory containing raw DNA exports (`g25-mcp.mjs` fails closed with `PATH_OUTSIDE_ALLOWED_ROOT` when `G25_ALLOWED_ROOT` is unset; synthetic demo profiles work without setting it).

### GitHub Copilot CLI

Add an entry to your Copilot CLI MCP configuration (`~/.copilot/mcp-config.json`):

```json
{
  "mcpServers": {
    "g25-ancestry-engine": {
      "type": "local",
      "command": "node",
      "args": ["/path/to/g25-ancestry-engine/bin/g25-mcp.mjs"],
      "env": { "G25_ALLOWED_ROOT": "/path/to/allowed/genomes" },
      "tools": ["*"]
    }
  }
}
```

### VS Code Copilot (`.vscode/mcp.json`)

Create or update `.vscode/mcp.json` in your workspace (or user MCP settings):

```json
{
  "servers": {
    "g25-ancestry-engine": {
      "type": "stdio",
      "command": "node",
      "args": ["/path/to/g25-ancestry-engine/bin/g25-mcp.mjs"],
      "env": { "G25_ALLOWED_ROOT": "/path/to/allowed/genomes" }
    }
  }
}
```

### Claude Desktop (`claude_desktop_config.json`)

Add the server block under `mcpServers` in `claude_desktop_config.json` and restart Claude Desktop:

```json
{
  "mcpServers": {
    "g25-ancestry-engine": {
      "command": "node",
      "args": ["/path/to/g25-ancestry-engine/bin/g25-mcp.mjs"],
      "env": { "G25_ALLOWED_ROOT": "/path/to/allowed/genomes" }
    }
  }
}
```

### Codex CLI

Register the local STDIO MCP server in your Codex configuration (`~/.codex/config.toml`):

```toml
[mcp_servers.g25_ancestry_engine]
command = "node"
args = ["/path/to/g25-ancestry-engine/bin/g25-mcp.mjs"]
env = { G25_ALLOWED_ROOT = "/path/to/allowed/genomes" }
```

Or add it via the Codex CLI:

```bash
codex mcp add g25_ancestry_engine -- node /path/to/g25-ancestry-engine/bin/g25-mcp.mjs
```

## 4. Browser Agent Mode on `immesoete.cam/tools/g25/`

When using the hosted workbench at `https://immesoete.cam/tools/g25/`, browser-based agents can drive the interactive app without fragile DOM scraping through three client-side layers:

- **`window.__G25_AGENT__` JavaScript Control Surface:** exposes deterministic methods on the page window to inspect active workbench state, load a target population or G25 vector, adjust preset/granularity/ADC/group exclusions, switch map epochs or multi-selected Y-DNA clades, run migration flows, and read structured JSON results directly from the live React state.
- **WebMCP (`navigator.modelContext`):** registers browser-native tool schemas matching the 17 local MCP tools so WebMCP-capable browser assistants can discover and execute G25 workbench operations in-tab.
- **BYOK Client-Side Agent Console:** lets visitors bring their own LLM provider API key (for example `YOUR_API_KEY` entered interactively in the browser panel). Credentials stay strictly in ephemeral client-side session memory, are never logged or proxied by `immesoete.cam`, and tool calls execute locally in the visitor's browser tab against `window.__G25_AGENT__`.

## 5. Privacy, Path Jail, Copyright, and Non-Medical Scope

- **100% Local Privacy Boundary and Native-Realpath Path Jail (`G25_ALLOWED_ROOT` / `--allowed-root`):** Both `bin/g25-cli.mjs` and `bin/g25-mcp.mjs` execute strictly in local Node memory with zero outbound network calls, zero telemetry, and zero uploads. Raw genome reads are limited to regular local files up to `40 MB` via single-fd `O_RDONLY | O_NOFOLLOW` non-TOCTOU bounded reads (`bin/path-jail.mjs`). In `bin/g25-mcp.mjs`, `G25_ALLOWED_ROOT` fails closed (`requireAllowedRoot: true`) so `g25_analyze_raw_genome` and `g25_duo_phase` reject local file reads unless `G25_ALLOWED_ROOT` is configured and the resolved realpath sits inside that canonical directory. In `bin/g25-cli.mjs`, passing `--allowed-root <dir>` or setting `G25_ALLOWED_ROOT` enforces the same `fs.realpathSync.native` path jail across `genome`, `gedmatch --file`, and `duo-phase`, blocking directory traversal, prefix-sibling bypasses, Windows junctions, and symlinks with normalized `PATH_OUTSIDE_ALLOWED_ROOT` errors that do not reveal whether external paths exist. Never commit raw DNA exports, personal kit numbers, or API keys to Git.
- **Copyright and License:** Licensed under **Apache-2.0** (`LICENSE`) with mandatory Section 4(d) attribution preserved in `NOTICE` (crediting Cam Immesoete and `https://immesoete.cam`) and software citation metadata in `CITATION.cff`.
- **Scientific and Non-Medical Boundaries:**
  - Global25 admixture models, ghost profiles, Ordinary Kriging heatmaps, and migration vectors are exploratory population-genetics summaries of cited reference averages.
  - GEDmatch K13/K15/K36 conversions yield deterministic **simulated G25** approximations and are not identical to official Eurogenes Global25 coordinates.
  - Y-DNA subclade maps trace only a single direct paternal line and never define nationality, language, or total ancestry.
  - Raw genome chromosome painting and SNP trait/pharmacogenomics annotations are educational literature summaries only. They are not clinical genetic tests, medical diagnoses, or treatment advice. Consult a qualified clinician or genetic counselor for medical decisions.
