---
title: Agent Control, CLI, and Local MCP Server Guide
audience: both
last_reviewed: 2026-12-14
review_cadence_days: 90
owner: CameronImmesoete
---

# Agent Control, CLI, and Local MCP Server Guide

`g25-ancestry-engine` exposes three local-first control surfaces for operators, researchers, and AI coding agents:

1. **Zero-Dependency Node CLI (`bin/g25-cli.mjs` / `g25-engine`):** deterministic command-line access (`19` commands, sharing `bin/shard-loader.mjs`, with `--scope <worldScope>` across all `8` World Scopes, `--include-periphery` adjacent regional group/clade/anchor expansion, `trait-map`, and lazy `--extended` viewport-aware regional shard loading across `18,558` combined populations; when paired with a regional `--scope` or `--region`, only the required compact TSV + Int16 Base64 shard(s) are loaded) to reference catalogs, admixture modeling across `22` presets, ghost subtraction, closest populations, 5-epoch Net Greater declustered Ordinary Kriging across `9` regions, People Groups territories, geographic ancestry pies, global multi-select Y-DNA heatmaps, first-derivative migration flows, `15` evolutionary Trait Maps, verified historical figures, GEDmatch conversion, known-ancestry G25 estimation, and local full-genome analysis (`180` traits).
2. **Zero-Dependency Local STDIO MCP Server (`bin/g25-mcp.mjs`):** JSON-RPC 2.0 Model Context Protocol (`2024-11-05`) server exposing `13` typed tools over STDIO (supporting both NDJSON and `Content-Length:` framing, `scope` across all `8` World Scopes, `includePeriphery`, `g25_trait_map`, `9` regional map viewports, and lazy scope-targeted regional shard loading via `extended: true` on catalog, closest, Kriging, territories, Y-DNA, Trait Maps, and ancestry estimation tools) with zero external npm dependencies.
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
| `admixture` | Run 16-run simplex admixture fit across all `22` presets | `--target`, `--scope`, `--preset`, `--granularity`, `--adc`, `--exclude`, `--add`, `--include-periphery` |
| `ghost` | Subtract one component and refit residual ghost | `--target`, `--subtract`, `--scope`, `--preset`, `--granularity`, `--adc` |
| `closest` | Rank closest modern and/or ancient populations | `--target`, `--period all\|modern\|ancient`, `--scope`, `--limit`, `--query`, `--extended` |
| `kriging` | Net Greater declustered Ordinary Kriging distance summary (top 12 anchors + contour count) | `--target`, `--epoch`, `--region`, `--scope`, `--max-dist`, `--include-periphery`, `--include-grid`, `--extended` |
| `pies` | Geographic ancestry pie breakdowns (parent or subgroup on all 5 epochs) | `--epoch`, `--basis`, `--region`, `--scope`, `--granularity`, `--adc`, `--include-periphery`, `--limit` |
| `ydna` | Single- or multi-clade Net Greater global Y-DNA Kriging frequency summary | `--clades`, `--epoch`, `--granularity`, `--region`, `--scope`, `--include-periphery`, `--extended` |
| `migration` | First-derivative temporal migration flow (`t1 -> t2`) | `--from`, `--to`, `--group` + `--basis` + `--adc` OR `--clades`, `--granularity`, `--region`, `--scope`, `--include-periphery` |
| `trait-map` | Geographic & temporal Trait Map Kriging surface and group breakdown (`15` traits) | `--trait`, `--epoch`, `--region`, `--scope`, `--granularity`, `--include-periphery`, `--include-grid`, `--extended`, `--limit` |
| `gedmatch` | Convert pasted Eurogenes K13/K15/K36 output to simulated G25 | `--input` OR `--file`, `--kit` |
| `estimate-ancestry` | Estimate weighted-average G25 from known ancestry percentages or dialects | `--input`, `--label`, `--extended` |
| `genome` | Local 23andMe/AncestryDNA/MyHeritage genome analysis (40 MB cap) | `--file` OR `--demo` |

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

### Exposed MCP Tools (`13`)

| Tool | Purpose |
|---|---|
| `g25_catalog` | Query world scopes, epochs, comparison groups, Y-DNA keys, `180` traits, `15` Trait Maps, modern populations, or verified historical figures (`scope` filters any World Scope; `includePeriphery: true` expands adjacent groups/clades; `extended: true` loads only the matching regional shard or the full `18,558`-population corpus lazily) |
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
| `g25_analyze_raw_genome` | Local raw DNA QC, 22-chromosome painting, Y-DNA call, and `180`-trait scan (`<= 40 MB`) |

Replace `/path/to/g25-ancestry-engine/bin/g25-mcp.mjs` below with the absolute path to your local clone after running `npm run build`.

### GitHub Copilot CLI

Add an entry to your Copilot CLI MCP configuration (`~/.copilot/mcp-config.json`):

```json
{
  "mcpServers": {
    "g25-ancestry-engine": {
      "type": "local",
      "command": "node",
      "args": ["/path/to/g25-ancestry-engine/bin/g25-mcp.mjs"],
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
      "args": ["/path/to/g25-ancestry-engine/bin/g25-mcp.mjs"]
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
      "args": ["/path/to/g25-ancestry-engine/bin/g25-mcp.mjs"]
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
```

Or add it via the Codex CLI:

```bash
codex mcp add g25_ancestry_engine -- node /path/to/g25-ancestry-engine/bin/g25-mcp.mjs
```

## 4. Browser Agent Mode on `immesoete.cam/tools/g25/`

When using the hosted workbench at `https://immesoete.cam/tools/g25/`, browser-based agents can drive the interactive app without fragile DOM scraping through three client-side layers:

- **`window.__G25_AGENT__` JavaScript Control Surface:** exposes deterministic methods on the page window to inspect active workbench state, load a target population or G25 vector, adjust preset/granularity/ADC/group exclusions, switch map epochs or multi-selected Y-DNA clades, run migration flows, and read structured JSON results directly from the live React state.
- **WebMCP (`navigator.modelContext`):** registers browser-native tool schemas matching the 13 local MCP tools so WebMCP-capable browser assistants can discover and execute G25 workbench operations in-tab.
- **BYOK Client-Side Agent Console:** lets visitors bring their own LLM provider API key (for example `YOUR_API_KEY` entered interactively in the browser panel). Credentials stay strictly in ephemeral client-side session memory, are never logged or proxied by `immesoete.cam`, and tool calls execute locally in the visitor's browser tab against `window.__G25_AGENT__`.

## 5. Privacy, Copyright, and Non-Medical Scope

- **100% Local Privacy Boundary:** Both `bin/g25-cli.mjs` and `bin/g25-mcp.mjs` execute strictly in local Node memory with zero outbound network calls, zero telemetry, and zero uploads. Raw genome reads are limited to regular local files up to `40 MB`. Never commit raw DNA exports, personal kit numbers, or API keys to Git.
- **Copyright and License:** All rights reserved; not open source; no license granted. No `LICENSE` file is included by design.
- **Scientific and Non-Medical Boundaries:**
  - Global25 admixture models, ghost profiles, Ordinary Kriging heatmaps, and migration vectors are exploratory population-genetics summaries of cited reference averages.
  - GEDmatch K13/K15/K36 conversions yield deterministic **simulated G25** approximations and are not identical to official Eurogenes Global25 coordinates.
  - Y-DNA subclade maps trace only a single direct paternal line and never define nationality, language, or total ancestry.
  - Raw genome chromosome painting and SNP trait/pharmacogenomics annotations are educational literature summaries only. They are not clinical genetic tests, medical diagnoses, or treatment advice. Consult a qualified clinician or genetic counselor for medical decisions.
