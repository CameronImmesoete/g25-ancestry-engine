#!/usr/bin/env node
/**
 * Zero-dependency local STDIO MCP server (JSON-RPC 2.0) for g25-ancestry-engine.
 * Uses only Node built-ins (node:fs, node:path, node:url) and ../dist/index.js.
 * Note: stdout is strictly reserved for JSON-RPC frames; never log to stdout.
 */

import { realpathSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as g25 from '../dist/index.js';
import { CORPUS_SHARD_MANIFEST, SHARD_COMBINED_STATS } from '../dist/corpusShards.js';
import { PathJailError, readLocalFileJailed } from './path-jail.mjs';
import {
  loadExtendedCorpus,
  loadExtendedCorpusForRegion,
  loadShardsModule,
  resolvePeripheryAddedGroups,
} from './shard-loader.mjs';

export const PROTOCOL_VERSION = '2024-11-05';
export const SERVER_INFO = Object.freeze({
  name: 'g25-ancestry-engine',
  version: '1.14.0',
});

export const MAX_GENOME_FILE_BYTES = 40 * 1024 * 1024;
const MAX_RPC_FRAME_BYTES = 48 * 1024 * 1024;
const MAX_HEADER_BYTES = 8 * 1024;
const DEFAULT_MAX_PENDING_REQUESTS = 64;

const FMT_TOTAL_COHORTS = CORPUS_SHARD_MANIFEST.totalCombinedCount.toLocaleString('en-US');
const FMT_TOTAL_INDIVS = CORPUS_SHARD_MANIFEST.totalIndividuals.toLocaleString('en-US');
const FMT_TOTAL_MODERN = SHARD_COMBINED_STATS.totalModernCount.toLocaleString('en-US');

const EPOCH_LIST = ['modern', 'medieval', 'migration', 'iron_age', 'copper_bronze'];
const SCOPE_LIST = [
  'europe',
  'mena',
  'south_asia',
  'east_asia',
  'southeast_asia',
  'sub_saharan_africa',
  'americas',
  'global',
];
const REGION_LIST = [
  'europe',
  'mediterranean',
  'mena',
  'south_asia',
  'east_asia',
  'southeast_asia',
  'sub_saharan_africa',
  'americas',
  'world',
];
const GRANULARITY_LIST = ['parent', 'subgroup'];
const HAPLO_GRANULARITY_LIST = ['macro', 'subclade'];
const ADC_LIST = [0, 0.25, 0.5, 1, 2];
const PERIOD_LIST = ['all', 'modern', 'ancient'];
const DEMO_PROFILE_LIST = [
  'nw_european_m223',
  'balkan_ev13',
  'admixed_eur_eas',
  'admixed_eur_afr',
];
const TRAIT_CATEGORY_LIST = [
  'physical',
  'nutrition_fitness',
  'sleep_neuro',
  'pharmacogenomics',
  'health_awareness',
];
const ATLAS_MODE_LIST = ['migration_atlas', 'hybrid_territory', 'rgb_blend', 'predominant_ydna'];
const ATLAS_KIND_LIST = ['autosomal', 'ydna'];
const ATLAS_STEP_MODE_LIST = ['full_chain', 'single_step'];

const VALID_EPOCHS = new Set(EPOCH_LIST);
const VALID_SCOPES = new Set(SCOPE_LIST);
const VALID_REGIONS = new Set(REGION_LIST);
const VALID_GRANULARITIES = new Set(GRANULARITY_LIST);
const VALID_HAPLO_GRANULARITIES = new Set(HAPLO_GRANULARITY_LIST);
const VALID_ADC = new Set(ADC_LIST);
const VALID_PERIODS = new Set(PERIOD_LIST);
const VALID_DEMO_PROFILES = new Set(DEMO_PROFILE_LIST);
const VALID_TRAIT_CATEGORIES = new Set(TRAIT_CATEGORY_LIST);
const VALID_ATLAS_MODES = new Set(ATLAS_MODE_LIST);
const VALID_ATLAS_KINDS = new Set(ATLAS_KIND_LIST);
const VALID_ATLAS_STEP_MODES = new Set(ATLAS_STEP_MODE_LIST);

function getPresetIds() {
  return g25.G25_MODEL_PRESETS.map(p => p.id);
}

function getTraitMapIds() {
  return (g25.TRAIT_MAP_CATALOG ?? []).map(t => t.id);
}

export const MCP_TOOLS = Object.freeze([
  {
    name: 'g25_catalog',
    description:
      'List engine reference catalogs: world scopes, epochs, ancient/modern comparison groups, Y-DNA haplogroups (macro or deep subclades), 180 verified traits, 15 geographic/temporal Trait Maps, modern anchor populations, or verified historical figures.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['kind'],
      properties: {
        kind: {
          type: 'string',
          enum: ['scopes', 'epochs', 'groups', 'haplogroups', 'traits', 'trait_maps', 'modern_populations', 'historical_figures'],
          description: 'Catalog type to query.',
        },
        scope: {
          type: 'string',
          enum: SCOPE_LIST,
          description: 'Optional WorldScopeId filter (europe, mena, south_asia, east_asia, southeast_asia, sub_saharan_africa, americas, global).',
        },
        epoch: {
          type: 'string',
          enum: ['all', ...EPOCH_LIST],
          description: 'Optional epoch filter when kind is "groups" (default: "iron_age").',
        },
        granularity: {
          type: 'string',
          enum: ['parent', 'subgroup', 'macro', 'subclade'],
          description: 'Granularity for "groups" (parent|subgroup) or "haplogroups" (macro|subclade).',
        },
        category: {
          type: 'string',
          enum: TRAIT_CATEGORY_LIST,
          description: 'Optional category filter when kind is "traits".',
        },
        query: {
          type: 'string',
          description: 'Optional text filter when kind is "modern_populations".',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 500,
          description: 'Optional maximum rows returned when kind is "modern_populations" (default: 190).',
        },
        includePeriphery: {
          type: 'boolean',
          description: 'When true, include adjacent regional periphery groups or Y-DNA clades for the selected scope.',
        },
        extended: {
          type: 'boolean',
          description: `When true, lazily load the optional regional-sharded extended corpus (${FMT_TOTAL_COHORTS} modern & ancient cohorts, ${FMT_TOTAL_INDIVS} individuals).`,
        },
      },
    },
  },
  {
    name: 'g25_admixture',
    description:
      'Run deterministic 16-run 500-slot simplex admixture modeling for a Global25 vector or population ID with optional WorldScopeId, adjacent periphery groups, group exclusions, additions, and ADC penalty.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['target'],
      properties: {
        target: {
          type: 'string',
          description: 'Modern/ancient population ID (e.g. "mod_de_ni") or 25D Global25 CSV line.',
        },
        scope: {
          type: 'string',
          enum: SCOPE_LIST,
          description: 'Optional WorldScopeId used to select the default regional preset when preset is omitted.',
        },
        preset: {
          type: 'string',
          enum: getPresetIds(),
          description: 'Reference model preset ID (default: scope default or "european_iron_age").',
        },
        granularity: {
          type: 'string',
          enum: GRANULARITY_LIST,
          description: 'Comparison grouping granularity (default: "parent").',
        },
        adc: {
          type: 'number',
          enum: ADC_LIST,
          description: 'Distance penalty regularization factor (default: 0).',
        },
        excludedGroups: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional group names to remove from the preset.',
        },
        addedGroups: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional additional cited ancient groups to add to the preset.',
        },
        includePeriphery: {
          type: 'boolean',
          description: 'When true, append adjacent regional periphery source groups onto the preset.',
        },
      },
    },
  },
  {
    name: 'g25_ghost',
    description:
      'Subtract one fitted source group from a target G25 profile and re-model the residual ghost coordinates against remaining source groups.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['target', 'subtractGroup'],
      properties: {
        target: {
          type: 'string',
          description: 'Modern/ancient population ID or 25D Global25 CSV line.',
        },
        subtractGroup: {
          type: 'string',
          description: 'Exact source group name to subtract from the target fit.',
        },
        scope: {
          type: 'string',
          enum: SCOPE_LIST,
          description: 'Optional WorldScopeId used to select the default regional preset when preset is omitted.',
        },
        preset: {
          type: 'string',
          enum: getPresetIds(),
          description: 'Reference model preset ID (default: scope default or "european_iron_age").',
        },
        granularity: {
          type: 'string',
          enum: GRANULARITY_LIST,
          description: 'Comparison grouping granularity (default: "parent").',
        },
        adc: {
          type: 'number',
          enum: ADC_LIST,
          description: 'Distance penalty regularization factor (default: 0).',
        },
        excludedGroups: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional group names to exclude before fitting.',
        },
        addedGroups: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional additional ancient groups to include before fitting.',
        },
      },
    },
  },
  {
    name: 'g25_closest',
    description:
      'Rank closest modern and/or ancient reference populations by exact 25D Euclidean distance to a target G25 vector or population ID.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['target'],
      properties: {
        target: {
          type: 'string',
          description: 'Modern/ancient population ID or 25D Global25 CSV line.',
        },
        scope: {
          type: 'string',
          enum: SCOPE_LIST,
          description: 'Optional WorldScopeId filter restricting candidate references.',
        },
        period: {
          type: 'string',
          enum: PERIOD_LIST,
          description: 'Filter reference corpus by period (default: "all").',
        },
        query: {
          type: 'string',
          description: 'Optional accent-folded search filter across site, country, group, or Y-DNA.',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
          description: 'Maximum number of nearest matches to return (default: 10).',
        },
        extended: {
          type: 'boolean',
          description: `When true, search across core + regional-sharded extended corpus (${FMT_TOTAL_COHORTS} cohorts, ${FMT_TOTAL_INDIVS} individuals).`,
        },
      },
    },
  },
  {
    name: 'g25_kriging_summary',
    description:
      'Run Net Greater spherical-variogram Ordinary Kriging genetic distance interpolation across any of the 5 map epochs and return compact summary statistics, contour count, and nearest 12 anchors.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['target'],
      properties: {
        target: {
          type: 'string',
          description: 'Modern/ancient population ID or 25D Global25 CSV line.',
        },
        scope: {
          type: 'string',
          enum: SCOPE_LIST,
          description: 'Optional WorldScopeId used to default the map region when region is omitted.',
        },
        epoch: {
          type: 'string',
          enum: EPOCH_LIST,
          description: 'Map epoch to interpolate over (default: "modern").',
        },
        region: {
          type: 'string',
          enum: REGION_LIST,
          description: 'Geographic map viewport (default: scope default or "europe").',
        },
        maxDistance: {
          type: 'number',
          exclusiveMinimum: 0,
          maximum: 2,
          description: 'Contour scale ceiling in G25 Euclidean distance (default: 0.1).',
        },
        granularity: {
          type: 'string',
          enum: GRANULARITY_LIST,
          description: 'Granularity for ancient group filtering (default: "parent").',
        },
        excludedGroups: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional group names to exclude from Kriging anchors.',
        },
        includePeriphery: {
          type: 'boolean',
          description: 'When true, include adjacent regional periphery shards/anchors when interpolating.',
        },
        extended: {
          type: 'boolean',
          description: 'When true, interpolate across core + extended corpus anchors using declustered spatial coarsening.',
        },
      },
    },
  },
  {
    name: 'g25_map_pies',
    description:
      'Compute geographic ancestry pie breakdowns for visible sites/populations in one epoch decomposed against any chosen source-basis epoch.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        scope: {
          type: 'string',
          enum: SCOPE_LIST,
          description: 'Optional WorldScopeId for regional preset & viewport defaults.',
        },
        mapEpoch: {
          type: 'string',
          enum: EPOCH_LIST,
          description: 'Epoch of geographic points shown on the map (default: "modern").',
        },
        sourceBasis: {
          type: 'string',
          enum: EPOCH_LIST,
          description: 'Reference epoch whose group centroids decompose each point (default: "iron_age").',
        },
        region: {
          type: 'string',
          enum: REGION_LIST,
          description: 'Geographic viewport filter (default: scope default or "europe").',
        },
        granularity: {
          type: 'string',
          enum: GRANULARITY_LIST,
          description: 'Parent vs subgroup decomposition granularity (default: "parent").',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 250,
          description: 'Maximum geographic points to return (default: 25).',
        },
        excludedGroups: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional source groups to exclude.',
        },
        addedGroups: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional extra ancient source groups to include.',
        },
        includePeriphery: {
          type: 'boolean',
          description: 'When true, include adjacent regional periphery groups in source decomposition.',
        },
        adc: {
          type: 'number',
          enum: ADC_LIST,
          description: 'Optional ADC penalty (default: 0).',
        },
      },
    },
  },
  {
    name: 'g25_ydna_heatmap',
    description:
      'Compute a single- or multi-clade Net Greater Ordinary Kriging Y-DNA frequency heatmap summary across Modern or historical archaeological epochs.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        scope: {
          type: 'string',
          enum: SCOPE_LIST,
          description: 'Optional WorldScopeId used to default the map region when region is omitted.',
        },
        cladeIds: {
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          description: 'One or more macro or deep subclade IDs (e.g. ["I1-M253", "R1b-U106"] or ["O2-M122"]).',
        },
        epoch: {
          type: 'string',
          enum: EPOCH_LIST,
          description: 'Target epoch (default: "modern").',
        },
        granularity: {
          type: 'string',
          enum: HAPLO_GRANULARITY_LIST,
          description: 'Macro vs deep subclade. Auto-inferred from cladeIds when omitted.',
        },
        region: {
          type: 'string',
          enum: REGION_LIST,
          description: 'Geographic viewport (default: scope default or "europe").',
        },
        includePeriphery: {
          type: 'boolean',
          description: 'When true, include adjacent regional periphery Y-DNA clades and shards.',
        },
        extended: {
          type: 'boolean',
          description: 'When true, include regional shard ancient/modern Y-DNA sites.',
        },
      },
    },
  },
  {
    name: 'g25_territories',
    description:
      'Compute approximate People Groups territorial sampling horizons and separating boundaries for any of the 5 epochs in parent (Groups) or subgroup (Subgroups) resolution.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        scope: { type: 'string', enum: SCOPE_LIST, description: 'Optional WorldScopeId filter and default viewport.' },
        epoch: { type: 'string', enum: EPOCH_LIST, description: 'Target epoch (default: "iron_age").' },
        granularity: { type: 'string', enum: GRANULARITY_LIST, description: 'parent or subgroup (default: "parent").' },
        region: { type: 'string', enum: REGION_LIST, description: 'Map region (default: scope default or "europe").' },
        includePeriphery: { type: 'boolean', description: 'When true, include adjacent regional periphery groups.' },
        extended: { type: 'boolean', description: 'When true, include extended corpus sites.' },
      },
    },
  },
  {
    name: 'g25_migration_flow',
    description:
      'Compute first-derivative temporal change deltaZ = Z(toEpoch) - Z(fromEpoch) and curved migration expansion vectors for an ancestry group or Y-DNA clade set.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['fromEpoch', 'toEpoch', 'kind'],
      properties: {
        scope: {
          type: 'string',
          enum: SCOPE_LIST,
          description: 'Optional WorldScopeId for regional preset & viewport defaults.',
        },
        fromEpoch: {
          type: 'string',
          enum: EPOCH_LIST,
          description: 'Earlier source epoch (t1).',
        },
        toEpoch: {
          type: 'string',
          enum: EPOCH_LIST,
          description: 'Later destination epoch (t2).',
        },
        kind: {
          type: 'string',
          enum: ['ancestry', 'ydna'],
          description: 'Whether to track an autosomal ancestry group or Y-DNA clade(s).',
        },
        group: {
          type: 'string',
          description: 'Ancestry group name (required when kind is "ancestry").',
        },
        sourceBasis: {
          type: 'string',
          enum: EPOCH_LIST,
          description: 'Source basis epoch for ancestry decomposition (defaults to fromEpoch).',
        },
        cladeIds: {
          type: 'array',
          items: { type: 'string' },
          minItems: 1,
          description: 'Y-DNA clade IDs to combine (required when kind is "ydna").',
        },
        granularity: {
          type: 'string',
          enum: ['parent', 'subgroup', 'macro', 'subclade'],
          description: 'Group or haplogroup granularity (auto-detected when omitted).',
        },
        region: {
          type: 'string',
          enum: REGION_LIST,
          description: 'Geographic viewport (default: scope default or "europe").',
        },
        maxVectors: {
          type: 'integer',
          minimum: 3,
          maximum: 24,
          description: 'Maximum migration vectors to emit (default: 12).',
        },
        includePeriphery: {
          type: 'boolean',
          description: 'When true, include adjacent regional periphery groups in source decomposition.',
        },
        adc: {
          type: 'number',
          enum: ADC_LIST,
          description: 'Optional ADC distance penalty for ancestry-kind migration flows (default: 0).',
        },
      },
    },
  },
  {
    name: 'g25_trait_map',
    description:
      'Compute a Net Greater Ordinary Kriging geographic and temporal derived allele frequency surface plus exact population group breakdown and epoch-to-epoch delta for any of the 15 canonical evolutionary Trait Maps.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        traitId: {
          type: 'string',
          enum: getTraitMapIds(),
          description: 'Canonical Trait Map ID (default: "slc24a5_light_skin"). Call g25_catalog({ kind: "trait_maps" }) to inspect all 15 IDs.',
        },
        epoch: {
          type: 'string',
          enum: EPOCH_LIST,
          description: 'Target map epoch (default: "modern").',
        },
        region: {
          type: 'string',
          enum: REGION_LIST,
          description: 'Geographic map viewport (default: scope default or "europe").',
        },
        scope: {
          type: 'string',
          enum: SCOPE_LIST,
          description: 'Optional WorldScopeId filter and default viewport.',
        },
        granularity: {
          type: 'string',
          enum: GRANULARITY_LIST,
          description: 'Population group breakdown granularity (default: "parent").',
        },
        includePeriphery: {
          type: 'boolean',
          description: 'When true, include adjacent regional periphery cohorts and groups.',
        },
        includePrehistoric: {
          type: 'boolean',
          description: 'When true, include prehistoric Copper/Bronze cohorts inside iron_age.',
        },
        extended: {
          type: 'boolean',
          description: 'When true, include regional shard cohorts alongside core anchors.',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 200,
          description: 'Maximum top geolocated trait frequency points returned (default: 15).',
        },
      },
    },
  },
  {
    name: 'g25_gedmatch_convert',
    description:
      'Parse locally pasted GEDmatch Eurogenes K13, K15, or K36 output (table or Vahaduo CSV) and convert it into a deterministic simulated 25D Global25 approximation. Never contacts GEDmatch.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['text'],
      properties: {
        text: {
          type: 'string',
          description: 'Pasted Eurogenes K13, K15, or K36 output table or single-line CSV.',
        },
        kitNumber: {
          type: 'string',
          description: 'Optional kit identifier label (kept 100% local).',
        },
      },
    },
  },
  {
    name: 'g25_estimate_ancestry',
    description:
      'Estimate weighted-average 25D Global25 coordinates from known ancestry percentages, fractions, or regional/dialect names (for example "25% Irish 75% ashkenazi jewish" or "15% Rheinland-Pfalz 35% westvlaams").',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['text'],
      properties: {
        text: {
          type: 'string',
          description: 'Free-text ancestry breakdown (percentages, fractions, or population names).',
        },
        label: {
          type: 'string',
          description: 'Optional custom output G25 label.',
        },
        extended: {
          type: 'boolean',
          description: `When true, search all ${FMT_TOTAL_MODERN} combined modern populations lazily.`,
        },
      },
    },
  },
  {
    name: 'g25_analyze_raw_genome',
    description:
      'Run 100% local full-genome analysis (QC, 22-autosome continental painting, Y-DNA SNP scan, and verified trait calls) on a local raw DNA file (max 40 MB) or synthetic demo profile. Never uploads data anywhere.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        filePath: {
          type: 'string',
          description: 'Path to a local raw DNA file (23andMe, AncestryDNA, MyHeritage/FTDNA, or TSV) on this machine. Maximum size 40 MB.',
        },
        demoProfile: {
          type: 'string',
          enum: DEMO_PROFILE_LIST,
          description: 'Synthetic demo genome profile to analyze instead of a local file.',
        },
      },
    },
  },
  {
    name: 'g25_identifiability',
    description:
      'Audit G25 source-panel identifiability: Gram matrix condition number kappa(A), eigenvalues, collinear source pairs, 5-point ADC sensitivity sparkline, 16-run ensemble spread, Frank-Wolfe missing-ghost candidates, and a reproducible ADMIXTOOLS 2 qpAdm R verification script.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      required: ['target'],
      properties: {
        target: {
          type: 'string',
          description: 'Modern/ancient/historical population ID or 25D Global25 CSV line.',
        },
        scope: {
          type: 'string',
          enum: SCOPE_LIST,
          description: 'Optional WorldScopeId used to select the default regional preset when preset is omitted.',
        },
        preset: {
          type: 'string',
          enum: getPresetIds(),
          description: 'Reference model preset ID (default: scope default or "european_iron_age").',
        },
        granularity: {
          type: 'string',
          enum: GRANULARITY_LIST,
          description: 'Comparison grouping granularity (default: "parent").',
        },
        adc: {
          type: 'number',
          enum: ADC_LIST,
          description: 'Base distance penalty regularization factor (default: 0).',
        },
        excludedGroups: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional group names to exclude from the preset.',
        },
        addedGroups: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional additional cited ancient groups to add to the preset.',
        },
        includePeriphery: {
          type: 'boolean',
          description: 'When true, append adjacent regional periphery source groups onto the preset.',
        },
        maxGhostSuggestions: {
          type: 'integer',
          minimum: 0,
          maximum: 20,
          description: 'Maximum Frank-Wolfe missing-ghost suggestions to return (default: 5).',
        },
        rightOutgroups: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional custom ADMIXTOOLS 2 qpAdm right-outgroup list.',
        },
        extended: {
          type: 'boolean',
          description: 'When true, expand the Frank-Wolfe candidate pool with extended AADR ancient cohorts.',
        },
      },
    },
  },
  {
    name: 'g25_chronology',
    description:
      'Query a continuous IntCal20 radiocarbon burial window (-4500 to 1600 CE) with a 61-bin 100-year density histogram and Urnfield/Hallstatt taphonomic notes, plus an optional 12-bin 500-year closest ancient burial timeline for a target G25 profile.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        centerYearCe: {
          type: 'integer',
          minimum: -4500,
          maximum: 1600,
          description: 'Center calendar year in BCE/CE notation (negative for BCE, default: -500).',
        },
        halfWindowYears: {
          type: 'integer',
          minimum: 0,
          maximum: 4000,
          description: 'Half-width of the radiocarbon window in years (default: 250).',
        },
        target: {
          type: 'string',
          description: 'Optional population ID or 25D G25 CSV line to compute the 12-bin closest ancient burial timeline.',
        },
        topK: {
          type: 'integer',
          minimum: 1,
          maximum: 20,
          description: 'Closest ancient matches per 500-year timeline bin when target is provided (default: 3).',
        },
        scope: {
          type: 'string',
          enum: SCOPE_LIST,
          description: 'WorldScopeId filter (default: "global").',
        },
        region: {
          type: 'string',
          enum: REGION_LIST,
          description: 'Optional MapRegionId bounding box filter for the radiocarbon window.',
        },
        includePeriphery: {
          type: 'boolean',
          description: 'When true, include adjacent regional periphery burials for regional scopes.',
        },
        extended: {
          type: 'boolean',
          description: 'When true, include regional-sharded AADR ancient cohorts lazily.',
        },
        limit: {
          type: 'integer',
          minimum: 1,
          maximum: 500,
          description: 'Maximum matched radiocarbon site entries returned in the window list (default: 50).',
        },
      },
    },
  },
  {
    name: 'g25_duo_phase',
    description:
      'Run 100% local two-genome KING kinship, contiguous IBS >= 1 shared segments (>= 7 cM), Mendelian duo phasing with simulated parental G25 ghosts, PhyloTree Build 17 mtDNA macro-clade calling, admixture clock dating, and sex-biased admixture index. Respects G25_ALLOWED_ROOT path jail.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        primaryFilePath: {
          type: 'string',
          description: 'Local raw DNA file path for primary individual (max 40 MB, subject to G25_ALLOWED_ROOT).',
        },
        relativeFilePath: {
          type: 'string',
          description: 'Local raw DNA file path for relative individual (max 40 MB, subject to G25_ALLOWED_ROOT).',
        },
        primaryDemoProfile: {
          type: 'string',
          enum: DEMO_PROFILE_LIST,
          description: 'Synthetic demo genome profile for primary individual (mutually exclusive with primaryFilePath).',
        },
        relativeDemoProfile: {
          type: 'string',
          enum: DEMO_PROFILE_LIST,
          description: 'Synthetic demo genome profile for relative individual (mutually exclusive with relativeFilePath).',
        },
        primaryLabel: {
          type: 'string',
          description: 'Optional display label for primary individual (default: "Primary").',
        },
        relativeLabel: {
          type: 'string',
          description: 'Optional display label for relative individual (default: "Relative").',
        },
      },
    },
  },
  {
    name: 'g25_migration_atlas',
    description:
      'Compute a multi-epoch autosomal or Y-DNA migration arrow atlas (verified homelands, curved Bezier expansion arrows, and land-clipped peak background surface) or a Hybrid Territory, RGB Blend, or Predominant Y-DNA cartographic summary.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        mode: {
          type: 'string',
          enum: ATLAS_MODE_LIST,
          description: 'Cartographic engine mode (default: "migration_atlas").',
        },
        kind: {
          type: 'string',
          enum: ATLAS_KIND_LIST,
          description: 'Lineage kind when mode is "migration_atlas" (default: "autosomal").',
        },
        stepMode: {
          type: 'string',
          enum: ATLAS_STEP_MODE_LIST,
          description: 'Epoch chaining mode for "migration_atlas" (default: "full_chain").',
        },
        fromEpoch: {
          type: 'string',
          enum: EPOCH_LIST,
          description: 'Source epoch when stepMode is "single_step".',
        },
        toEpoch: {
          type: 'string',
          enum: EPOCH_LIST,
          description: 'Destination epoch when stepMode is "single_step".',
        },
        epoch: {
          type: 'string',
          enum: EPOCH_LIST,
          description: 'Target map epoch for hybrid_territory, rgb_blend, or predominant_ydna modes.',
        },
        sourceBasis: {
          type: 'string',
          enum: EPOCH_LIST,
          description: 'Source basis epoch for autosomal atlas, hybrid_territory, or rgb_blend.',
        },
        keys: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional autosomal group names or Y-DNA clade IDs to track (auto-selected when omitted).',
        },
        granularity: {
          type: 'string',
          enum: ['parent', 'subgroup', 'macro', 'subclade'],
          description: 'Granularity for autosomal (parent|subgroup) or Y-DNA (macro|subclade) modes.',
        },
        region: {
          type: 'string',
          enum: REGION_LIST,
          description: 'Geographic map viewport (default: scope default or "europe").',
        },
        scope: {
          type: 'string',
          enum: SCOPE_LIST,
          description: 'Optional WorldScopeId for regional defaults.',
        },
        adc: {
          type: 'number',
          enum: ADC_LIST,
          description: 'Optional ADC distance penalty for autosomal modes (default: 0).',
        },
        excludedGroups: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional groups or clades to exclude in hybrid_territory or predominant_ydna modes.',
        },
        addedGroups: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional groups to add in hybrid_territory mode.',
        },
        maxArrows: {
          type: 'integer',
          minimum: 4,
          maximum: 60,
          description: 'Maximum migration arrows returned in migration_atlas mode (default: 28).',
        },
        includePeriphery: {
          type: 'boolean',
          description: 'When true, include adjacent regional periphery cohorts/anchors.',
        },
        includePrehistoric: {
          type: 'boolean',
          description: 'When true, include prehistoric anchors for Y-DNA modes.',
        },
        extended: {
          type: 'boolean',
          description: 'When true, lazily load regional-sharded extended corpus cohorts.',
        },
      },
    },
  },
]);

const TOOL_BY_NAME = new Map(MCP_TOOLS.map(t => [t.name, t]));

function requireEngineExport(name) {
  const val = g25[name];
  if (val === undefined) {
    throw new Error(`Engine dist/index.js does not export "${name}". Rebuild with "npm run build".`);
  }
  return val;
}

function assertObject(val, label) {
  if (!val || typeof val !== 'object' || Array.isArray(val)) {
    throw new Error(`${label} must be a JSON object.`);
  }
  return val;
}

function validateEnum(value, allowedSet, fieldName) {
  if (typeof value !== 'string' || !allowedSet.has(value)) {
    throw new Error(
      `Invalid "${fieldName}": expected one of ${Array.from(allowedSet).join(', ')}.`,
    );
  }
  return value;
}

function validateStringArray(value, fieldName) {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value) || !value.every(item => typeof item === 'string')) {
    throw new Error(`"${fieldName}" must be an array of strings.`);
  }
  return value.map(s => s.trim()).filter(s => s.length > 0);
}

function validateOptionalBoolean(value, fieldName) {
  if (value === undefined || value === null) return false;
  if (typeof value !== 'boolean') {
    throw new Error(`Invalid "${fieldName}": expected a boolean.`);
  }
  return value;
}

function validateOptionalString(value, fieldName) {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== 'string') {
    throw new Error(`Invalid "${fieldName}": expected a string.`);
  }
  return value;
}

function validateIntRange(value, fallback, min, max, fieldName) {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) {
    throw new Error(`Invalid "${fieldName}": expected an integer between ${min} and ${max}.`);
  }
  return value;
}

function validateAdc(value) {
  if (value === undefined || value === null) return 0;
  if (typeof value !== 'number' || !Number.isFinite(value) || !VALID_ADC.has(value)) {
    throw new Error(`Invalid "adc": expected one of ${ADC_LIST.join(', ')}.`);
  }
  return value;
}

function validateOptionalScope(value) {
  if (value === undefined || value === null) return null;
  return validateEnum(value, VALID_SCOPES, 'scope');
}

function validatePreset(value, scope = null) {
  const defaultPreset = scope ? g25.getWorldScope(scope).defaultPresetId : 'european_iron_age';
  const preset = value ?? defaultPreset;
  const valid = new Set(getPresetIds());
  if (typeof preset !== 'string' || !valid.has(preset)) {
    throw new Error(`Invalid "preset": expected one of ${Array.from(valid).join(', ')}.`);
  }
  return preset;
}

function resolveTarget(rawTarget, extendedCorpus = null) {
  if (typeof rawTarget !== 'string' || !rawTarget.trim()) {
    throw new Error('Required "target" must be a non-empty population ID or 25D G25 CSV line.');
  }
  const needle = rawTarget.trim();
  const lower = needle.toLowerCase();
  const modernPool = extendedCorpus ? extendedCorpus.ALL_MODERN_POPULATIONS : g25.MODERN_POPULATIONS;
  const ancientPool = extendedCorpus ? extendedCorpus.ALL_ANCIENT_COHORTS : g25.ANCIENT_COHORTS;

  const modExact = modernPool.find(
    p =>
      p.id.toLowerCase() === lower ||
      p.rawKey.toLowerCase() === lower ||
      p.display.toLowerCase() === lower,
  );
  if (modExact) {
    return {
      label: modExact.display,
      coords: modExact.coords,
      sourceKind: 'modern',
      id: modExact.id,
      looksUnscaled: false,
    };
  }

  const ancExact = ancientPool.find(
    c =>
      c.id.toLowerCase() === lower ||
      c.rawKey.toLowerCase() === lower ||
      c.display.toLowerCase() === lower,
  );
  if (ancExact) {
    return {
      label: ancExact.display,
      coords: ancExact.coords,
      sourceKind: 'ancient',
      id: ancExact.id,
      looksUnscaled: false,
    };
  }

  const histExact = (g25.HISTORICAL_FIGURES ?? []).find(
    f =>
      f.id.toLowerCase() === lower ||
      f.sampleCode.toLowerCase() === lower ||
      f.name.toLowerCase() === lower ||
      f.shortName.toLowerCase() === lower,
  );
  if (histExact) {
    return {
      label: histExact.name,
      coords: histExact.coords,
      sourceKind: 'historical',
      id: histExact.id,
      looksUnscaled: false,
    };
  }

  const parsed = g25.parseG25Coordinates(needle);
  if (parsed.samples.length === 0) {
    const errDetail = parsed.errors.map(e => `line ${e.line}: ${e.code}`).join('; ');
    throw new Error(
      `Could not resolve target "${needle.slice(0, 60)}" as a population ID or valid 25D G25 vector (${errDetail || 'invalid input'}).`,
    );
  }
  if (parsed.samples.length === 1) {
    const s = parsed.samples[0];
    return {
      label: s.label,
      coords: s.coords,
      sourceKind: 'g25',
      id: null,
      looksUnscaled: s.looksUnscaled,
    };
  }
  return {
    label: `${parsed.samples[0].label} (avg n=${parsed.samples.length})`,
    coords: g25.averageVectors(parsed.samples.map(s => s.coords)),
    sourceKind: 'g25',
    id: null,
    looksUnscaled: parsed.unscaledWarning,
  };
}

function inferHaploGranularity(cladeIds, explicit) {
  if (explicit !== undefined && explicit !== null) {
    return validateEnum(explicit, VALID_HAPLO_GRANULARITIES, 'granularity');
  }
  if (!cladeIds || cladeIds.length === 0) return 'subclade';
  const macroIds = new Set(g25.getHaplogroupKey('macro', 'global').map(k => k.id));
  const subIds = new Set(g25.getHaplogroupKey('subclade', 'global').map(k => k.id));
  const resolveId = id => g25.getHaplogroupEntry(id)?.id ?? id;
  const hasSubOnly = cladeIds.some(raw => {
    const id = resolveId(raw);
    return subIds.has(id) && !macroIds.has(id);
  });
  if (hasSubOnly) return 'subclade';
  return cladeIds.every(raw => macroIds.has(resolveId(raw))) ? 'macro' : 'subclade';
}

function validateCladeIds(cladeIds, granularity, allowMacroExpansion = false) {
  const allowed = new Set(g25.getHaplogroupKey(granularity, 'global').map(k => k.id));
  const macroAllowed =
    allowMacroExpansion && granularity === 'subclade'
      ? new Set(g25.getHaplogroupKey('macro', 'global').map(k => k.id))
      : null;
  const allSubs = macroAllowed ? g25.getHaplogroupKey('subclade', 'global') : null;
  const normalized = [];
  const invalid = [];
  for (const raw of cladeIds) {
    const canonical = g25.getHaplogroupEntry(raw)?.id ?? raw;
    if (allowed.has(canonical)) {
      normalized.push(canonical);
    } else if (macroAllowed && macroAllowed.has(canonical) && allSubs) {
      for (const sub of allSubs) {
        if (sub.macroGroup === canonical) normalized.push(sub.id);
      }
    } else {
      invalid.push(raw);
    }
  }
  if (invalid.length > 0) {
    throw new Error(
      `Unknown ${granularity} Y-DNA clade(s): ${invalid.join(', ')}.`,
    );
  }
  return [...new Set(normalized)];
}

function validateAutosomalKeys(keys, granularity, epochsToCheck, ancientPool, modernPool) {
  if (!keys || keys.length === 0) return [];
  const validGroups = new Set();
  for (const ep of epochsToCheck) {
    for (const entry of g25.listEpochGroups(ep, granularity, ancientPool, modernPool, 'global', false)) {
      validGroups.add(entry.group);
    }
  }
  const invalid = keys.filter(k => !validGroups.has(k));
  if (invalid.length > 0) {
    const epochLabel = epochsToCheck.length === 1 ? `epoch "${epochsToCheck[0]}"` : 'any epoch';
    throw new Error(
      `Unknown ${granularity} autosomal group(s) for ${epochLabel}: ${invalid.join(', ')}.`,
    );
  }
  return keys;
}

function summarizeGridField(values, landMask) {
  let landCells = 0;
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    if (landMask[i] && Number.isFinite(values[i])) {
      landCells += 1;
      sum += values[i];
    }
  }
  return {
    landCells,
    meanLandValue: landCells > 0 ? Number((sum / landCells).toFixed(6)) : null,
  };
}

function readLocalGenomeFile(filePath, label = 'raw genome') {
  if (typeof filePath !== 'string' || !filePath.trim()) {
    throw new Error('"filePath" must be a non-empty local file path.');
  }
  return readLocalFileJailed(filePath, MAX_GENOME_FILE_BYTES, label, {
    requireAllowedRoot: true,
  });
}

async function executeTool(name, rawArgs) {
  const toolDef = TOOL_BY_NAME.get(name);
  if (!toolDef) {
    throw new Error(`Unknown tool: "${name}". Call "tools/list" to inspect available tools.`);
  }
  const args = rawArgs === undefined || rawArgs === null ? {} : assertObject(rawArgs, 'arguments');
  const allowedProps = toolDef.inputSchema?.properties ?? {};
  for (const key of Object.keys(args)) {
    if (!Object.hasOwn(allowedProps, key)) {
      throw new Error(
        `Unknown argument "${key}" for tool "${name}". Allowed properties: ${Object.keys(allowedProps).join(', ')}.`,
      );
    }
  }

  switch (name) {
    case 'g25_catalog': {
      const kind = validateEnum(
        args.kind,
        new Set(['scopes', 'epochs', 'groups', 'haplogroups', 'traits', 'trait_maps', 'modern_populations', 'historical_figures']),
        'kind',
      );
      const extended = validateOptionalBoolean(args.extended, 'extended');
      const includePeriphery = validateOptionalBoolean(args.includePeriphery, 'includePeriphery');
      const scope = validateOptionalScope(args.scope);
      if (kind === 'trait_maps') {
        const maps = requireEngineExport('TRAIT_MAP_CATALOG').map(t => ({
          id: t.id,
          rsid: t.rsid,
          gene: t.gene,
          derivedAllele: t.derivedAllele,
          title: t.title,
          parentDomain: t.parentDomain,
          traitSubgroup: t.traitSubgroup,
          colorHex: t.colorHex,
          citationIds: t.citationIds,
        }));
        return { kind, count: maps.length, traitMaps: maps };
      }
      if (kind === 'scopes') {
        const shards = extended ? await loadShardsModule() : null;
        const scopes = g25.WORLD_SCOPES.map(ws => {
          if (shards) {
            if (ws.id === 'global') {
              return {
                ...ws,
                modernCount: shards.SHARD_COMBINED_STATS.totalModernCount,
                ancientCount: shards.SHARD_COMBINED_STATS.totalAncientCount,
              };
            }
            const entry = shards.CORPUS_SHARD_MANIFEST.regions[ws.id];
            return {
              ...ws,
              modernCount: entry.totalModernCount,
              ancientCount: entry.totalAncientCount,
            };
          }
          return {
            ...ws,
            modernCount: g25.filterModernByScope(g25.MODERN_POPULATIONS, ws.id).length,
            ancientCount: g25.filterAncientByScope(g25.ANCIENT_COHORTS, ws.id).length,
          };
        });
        return { kind, extended, count: scopes.length, scopes };
      }
      const ext = extended ? await loadExtendedCorpus(scope, includePeriphery) : null;
      const rawModern = ext ? ext.ALL_MODERN_POPULATIONS : g25.MODERN_POPULATIONS;
      const rawAncient = ext ? ext.ALL_ANCIENT_COHORTS : g25.ANCIENT_COHORTS;
      const modernPool = scope ? g25.filterModernByScope(rawModern, scope, includePeriphery) : rawModern;
      const ancientPool = scope ? g25.filterAncientByScope(rawAncient, scope, includePeriphery) : rawAncient;
      if (kind === 'epochs') {
        const epochs = g25.MAP_EPOCH_METADATA.map(meta => {
          const cohortCount =
            meta.id === 'modern'
              ? modernPool.length
              : ancientPool.filter(c => g25.cohortMatchesEpoch(c, meta.id)).length;
          return {
            ...meta,
            defaultPresetId:
              meta.id === 'modern' ? null : g25.epochToPresetId(meta.id, scope ?? 'europe'),
            cohortCount,
            parentGroupCount: g25.listEpochGroups(meta.id, 'parent', ancientPool, modernPool, scope ?? undefined).length,
            subgroupCount: g25.listEpochGroups(meta.id, 'subgroup', ancientPool, modernPool, scope ?? undefined).length,
          };
        });
        return {
          kind,
          extended,
          ...(scope ? { scope } : {}),
          count: epochs.length,
          epochs,
          ...(ext ? { extendedStats: ext.EXTENDED_CORPUS_STATS } : {}),
        };
      }
      if (kind === 'groups') {
        const epochRaw = args.epoch ?? 'iron_age';
        const granularity = validateEnum(args.granularity ?? 'parent', VALID_GRANULARITIES, 'granularity');
        const groups =
          epochRaw === 'all'
            ? g25.listAvailableGroups(granularity, ancientPool)
            : g25.listEpochGroups(
                validateEnum(epochRaw, VALID_EPOCHS, 'epoch'),
                granularity,
                ancientPool,
                modernPool,
                scope ?? undefined,
                includePeriphery,
              );
        return { kind, extended, includePeriphery, ...(scope ? { scope } : {}), epoch: epochRaw, granularity, count: groups.length, groups };
      }
      if (kind === 'haplogroups') {
        const granularity = validateEnum(args.granularity ?? 'subclade', VALID_HAPLO_GRANULARITIES, 'granularity');
        const hapScope = scope ?? 'europe';
        const entries = g25.getHaplogroupKey(granularity, hapScope, includePeriphery).map(e => ({
          id: e.id,
          label: e.label,
          macroGroup: e.macroGroup,
          isMacro: e.isMacro,
          synonyms: e.synonyms,
          associatedLabel: e.associatedLabel,
          geographicPeak: e.geographicPeak,
          horizon: e.horizon,
          color: e.color,
          ink: e.ink,
          worldScopes: e.worldScopes,
        }));
        return {
          kind,
          granularity,
          scope: hapScope,
          includePeriphery,
          count: entries.length,
          caveat: g25.YDNA_INTERPRETIVE_CAVEAT,
          haplogroups: entries,
        };
      }
      if (kind === 'traits') {
        const catalog = requireEngineExport('TRAITS_CATALOG');
        const category =
          args.category !== undefined
            ? validateEnum(args.category, VALID_TRAIT_CATEGORIES, 'category')
            : null;
        const filtered = category ? catalog.filter(t => t.category === category) : catalog;
        return {
          kind,
          category: category ?? 'all',
          count: filtered.length,
          traits: filtered.map(t => ({
            rsid: t.rsid,
            gene: t.gene,
            chrom: t.chrom,
            posHg19: t.posHg19,
            ref: t.ref,
            alt: t.alt,
            category: t.category,
            parentDomain: t.parentDomain,
            traitSubgroup: t.traitSubgroup,
            notableMode: t.notableMode,
            title: t.title,
            effectAllele: t.effectAllele,
            citationId: t.citationId,
            sourceDatabase: t.sourceDatabase,
          })),
        };
      }
      if (kind === 'historical_figures') {
        const figs = requireEngineExport('HISTORICAL_FIGURES');
        const note = requireEngineExport('HISTORICAL_FIGURES_SCHOLARLY_NOTE');
        return {
          kind,
          count: figs.length,
          note,
          figures: figs.map(f => ({
            id: f.id,
            name: f.name,
            era: f.era,
            dateRange: f.dateRange,
            region: f.region,
            yHaplogroup: f.yHaplogroup,
            mtDna: f.mtDna,
            citationId: f.citationId,
          })),
        };
      }
      // modern_populations
      const rawQuery = validateOptionalString(args.query, 'query');
      const query = rawQuery ? g25.foldSearchText(rawQuery.trim()) : '';
      const defaultLimit = extended ? 100 : g25.MODERN_POPULATIONS.length;
      const limit = validateIntRange(args.limit, defaultLimit, 1, 500, 'limit');
      const filtered = query
        ? modernPool.filter(p =>
            g25.foldSearchText(`${p.id} ${p.display} ${p.country} ${p.macroGroup} ${p.subgroup ?? ''}`).includes(query),
          )
        : modernPool;
      const sliced = filtered.slice(0, limit).map(p => ({
        id: p.id,
        rawKey: p.rawKey,
        display: p.display,
        country: p.country,
        macroGroup: p.macroGroup,
        subgroup: p.subgroup ?? null,
        worldScope: p.worldScope ?? null,
        lat: p.lat,
        lon: p.lon,
        n: p.n ?? null,
        ...(p.citationId ? { citationId: p.citationId } : {}),
      }));
      return {
        kind,
        extended,
        ...(scope ? { scope } : {}),
        total: filtered.length,
        returned: sliced.length,
        populations: sliced,
      };
    }

    case 'g25_admixture': {
      const target = resolveTarget(args.target);
      const scope = validateOptionalScope(args.scope);
      const preset = validatePreset(args.preset, scope);
      const granularity = validateEnum(args.granularity ?? 'parent', VALID_GRANULARITIES, 'granularity');
      const adc = validateAdc(args.adc);
      const excludedGroups = validateStringArray(args.excludedGroups, 'excludedGroups');
      const includePeriphery = validateOptionalBoolean(args.includePeriphery, 'includePeriphery');
      const explicitAdded = validateStringArray(args.addedGroups, 'addedGroups');
      const peripheryAdded = includePeriphery
        ? resolvePeripheryAddedGroups(preset, granularity, scope, excludedGroups)
        : [];
      const addedGroups = [...new Set([...explicitAdded, ...peripheryAdded])];

      const bundle = g25.buildCustomPresetSources(preset, granularity, {
        excludedGroups,
        addedGroups,
      });
      if (bundle.sources.length === 0) {
        throw new Error('No source cohorts remain after applying excludedGroups/addedGroups.');
      }
      const fit = g25.fitAdmixture(bundle.sources, target.coords, target.label, adc, bundle.groupOrder);
      const shares = [...fit.shares]
        .sort((a, b) => b.share - a.share)
        .map(s => ({
          group: s.group,
          share: Number(s.share.toFixed(6)),
          pct: Number((s.share * 100).toFixed(2)),
          sampleCount: s.sampleCount,
        }));

      let diff = undefined;
      if (bundle.removedGroups.length > 0 || bundle.addedGroups.length > 0) {
        const base = g25.buildPresetSources(preset, granularity);
        const baseFit = g25.fitAdmixture(base.sources, target.coords, target.label, adc, base.groupOrder);
        diff = g25.compareAdmixtureFits(baseFit, fit);
      }

      return {
        target: {
          label: target.label,
          sourceKind: target.sourceKind,
          id: target.id,
          looksUnscaled: target.looksUnscaled,
        },
        preset,
        granularity,
        adc,
        includePeriphery,
        activeGroups: bundle.activeGroups,
        removedGroups: bundle.removedGroups,
        addedGroups: bundle.addedGroups,
        distance: Number(fit.distance.toFixed(6)),
        distancePct: Number((fit.distance * 100).toFixed(4)),
        shares,
        topSamples: fit.sampleWeights.slice(0, 10).map(item => ({
          id: item.sample.id,
          label: item.sample.label,
          group: item.sample.group,
          weight: Number(item.weight.toFixed(6)),
        })),
        ...(diff ? { diff } : {}),
      };
    }

    case 'g25_ghost': {
      const target = resolveTarget(args.target);
      if (typeof args.subtractGroup !== 'string' || !args.subtractGroup.trim()) {
        throw new Error('Required "subtractGroup" must be a non-empty group name.');
      }
      const subtractGroup = args.subtractGroup.trim();
      const scope = validateOptionalScope(args.scope);
      const preset = validatePreset(args.preset, scope);
      const granularity = validateEnum(args.granularity ?? 'parent', VALID_GRANULARITIES, 'granularity');
      const adc = validateAdc(args.adc);
      const excludedGroups = validateStringArray(args.excludedGroups, 'excludedGroups');
      const addedGroups = validateStringArray(args.addedGroups, 'addedGroups');

      const bundle = g25.buildCustomPresetSources(preset, granularity, {
        excludedGroups,
        addedGroups,
      });
      if (bundle.sources.length === 0) {
        throw new Error('No source cohorts available for ghost calculation.');
      }
      const baseFit = g25.fitAdmixture(bundle.sources, target.coords, target.label, adc, bundle.groupOrder);
      const outcome = g25.computeGhostProfile(bundle.sources, baseFit, target.coords, subtractGroup, adc);

      if (!outcome.ok) {
        throw new Error(
          `Ghost subtraction failed for "${subtractGroup}": ${outcome.reason} (share=${(outcome.share * 100).toFixed(2)}%). Available groups: ${bundle.activeGroups.join(', ')}.`,
        );
      }
      return {
        ok: true,
        target: target.label,
        preset,
        granularity,
        adc,
        subtractedGroup: outcome.subtractedGroup,
        subtractedShare: Number(outcome.subtractedShare.toFixed(6)),
        subtractedPct: Number((outcome.subtractedShare * 100).toFixed(2)),
        baseDistance: Number(baseFit.distance.toFixed(6)),
        ghostLabel: outcome.ghostLabel,
        ghostDistance: Number(outcome.ghostFit.distance.toFixed(6)),
        ghostG25Line: g25.formatG25Line(outcome.ghostLabel, outcome.ghostCoords, 6),
        ghostCoords: outcome.ghostCoords,
        ghostShares: [...outcome.ghostFit.shares]
          .sort((a, b) => b.share - a.share)
          .map(s => ({
            group: s.group,
            share: Number(s.share.toFixed(6)),
            pct: Number((s.share * 100).toFixed(2)),
            sampleCount: s.sampleCount,
          })),
      };
    }

    case 'g25_closest': {
      const extended = validateOptionalBoolean(args.extended, 'extended');
      const scope = validateOptionalScope(args.scope);
      const ext = extended ? await loadExtendedCorpus(scope) : null;
      const target = resolveTarget(args.target, ext);
      const period = validateEnum(args.period ?? 'all', VALID_PERIODS, 'period');
      const limit = validateIntRange(args.limit, 10, 1, 200, 'limit');
      const rawQuery = validateOptionalString(args.query, 'query');
      const query = rawQuery ? rawQuery.trim() : '';

      const rawMod = ext ? ext.ALL_MODERN_POPULATIONS : g25.MODERN_POPULATIONS;
      const rawAnc = ext ? ext.ALL_ANCIENT_COHORTS : g25.ANCIENT_COHORTS;
      const refs = g25.buildDefaultReferenceList(
        scope ? g25.filterModernByScope(rawMod, scope) : rawMod,
        scope ? g25.filterAncientByScope(rawAnc, scope) : rawAnc,
      );
      const matches = g25.computeClosestPopulations(target.coords, refs, {
        period,
        query: query || undefined,
        limit,
      });
      return {
        target: target.label,
        extended,
        corpusSize: refs.length,
        period,
        query: query || null,
        limit,
        count: matches.length,
        matches: matches.map((m, idx) => ({
          rank: idx + 1,
          distance: Number(m.distance.toFixed(6)),
          id: m.entry.id,
          display: m.entry.display,
          country: m.entry.country,
          kind: m.entry.kind,
          period: m.entry.period,
          dateRange: m.entry.dateRange,
          groupLabel: m.entry.groupLabel,
          citationId: m.entry.citationId ?? null,
          yHaplogroups: m.entry.yHaplogroups ?? null,
        })),
      };
    }

    case 'g25_kriging_summary': {
      const extended = validateOptionalBoolean(args.extended, 'extended');
      const includePeriphery = validateOptionalBoolean(args.includePeriphery, 'includePeriphery');
      const scope = validateOptionalScope(args.scope);
      const epoch = validateEnum(args.epoch ?? 'modern', VALID_EPOCHS, 'epoch');
      const defaultRegion = scope ? g25.getWorldScope(scope).defaultRegion : 'europe';
      const region = validateEnum(args.region ?? defaultRegion, VALID_REGIONS, 'region');
      const maxDistance = args.maxDistance ?? 0.1;
      if (typeof maxDistance !== 'number' || !Number.isFinite(maxDistance) || maxDistance <= 0 || maxDistance > 2) {
        throw new Error('Invalid "maxDistance": expected a finite number in (0, 2].');
      }
      const granularity = validateEnum(args.granularity ?? 'parent', VALID_GRANULARITIES, 'granularity');
      const excludedGroups = validateStringArray(args.excludedGroups, 'excludedGroups');
      const ext = extended ? await loadExtendedCorpusForRegion(region, scope, includePeriphery) : null;
      const target = resolveTarget(args.target, ext);

      const grid = g25.computeEpochKrigingHeatmap(target.coords, epoch, region, maxDistance, {
        granularity,
        excludedGroups,
        ...(scope ? { worldScope: includePeriphery ? 'global' : scope } : {}),
        ...(ext ? { populations: ext.ALL_MODERN_POPULATIONS, cohorts: ext.ALL_ANCIENT_COHORTS } : {}),
      });
      const stats = summarizeGridField(grid.values, grid.landMask);
      const nearestAnchors = [...grid.anchors]
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 12)
        .map(a => ({
          id: a.id,
          display: a.display,
          country: a.country,
          lat: a.lat,
          lon: a.lon,
          distance: Number(a.distance.toFixed(6)),
          group: a.group ?? null,
          dateRange: a.dateRange ?? null,
          citationId: a.citationId ?? null,
        }));

      return {
        target: target.label,
        extended,
        includePeriphery,
        epoch,
        region: grid.region,
        maxDistance,
        granularity,
        bounds: grid.bounds,
        cols: grid.cols,
        rows: grid.rows,
        landCells: stats.landCells,
        minDist: Number(grid.minDist.toFixed(6)),
        maxDistObserved: Number(grid.maxDist.toFixed(6)),
        meanLandDist: stats.meanLandValue,
        contourCount: grid.contours.length,
        contourStep: grid.contourStep,
        totalAnchors: grid.anchors.length,
        nearestAnchors,
        elapsedMs: grid.elapsedMs,
      };
    }

    case 'g25_map_pies': {
      const scope = validateOptionalScope(args.scope);
      const mapEpoch = validateEnum(args.mapEpoch ?? 'modern', VALID_EPOCHS, 'mapEpoch');
      const sourceBasis = validateEnum(args.sourceBasis ?? 'iron_age', VALID_EPOCHS, 'sourceBasis');
      const defaultRegion = scope ? g25.getWorldScope(scope).defaultRegion : 'europe';
      const region = validateEnum(args.region ?? defaultRegion, VALID_REGIONS, 'region');
      const granularity = validateEnum(args.granularity ?? 'parent', VALID_GRANULARITIES, 'granularity');
      const limit = validateIntRange(args.limit, 25, 1, 250, 'limit');
      const excludedGroups = validateStringArray(args.excludedGroups, 'excludedGroups');
      const addedGroups = validateStringArray(args.addedGroups, 'addedGroups');
      const includePeriphery = validateOptionalBoolean(args.includePeriphery, 'includePeriphery');
      const adcPenalty = validateAdc(args.adc);

      const allPoints = g25.computeMapAncestryPies(mapEpoch, sourceBasis, region, {
        granularity,
        worldScope: scope ?? undefined,
        includePeriphery,
        excludedGroups,
        addedGroups,
        adcPenalty,
      });
      const points = allPoints.slice(0, limit).map(p => ({
        id: p.id,
        display: p.display,
        country: p.country,
        lat: p.lat,
        lon: p.lon,
        groupLabel: p.groupLabel,
        dateRange: p.dateRange ?? null,
        citationId: p.citationId ?? null,
        distance: Number(p.distance.toFixed(6)),
        slices: p.slices.map(s => ({
          key: s.key,
          share: Number(s.share.toFixed(4)),
          pct: Number((s.share * 100).toFixed(1)),
        })),
      }));
      return {
        mapEpoch,
        sourceBasis,
        region,
        granularity,
        includePeriphery,
        totalPoints: allPoints.length,
        returnedPoints: points.length,
        points,
      };
    }

    case 'g25_ydna_heatmap': {
      const scope = validateOptionalScope(args.scope);
      const epoch = validateEnum(args.epoch ?? 'modern', VALID_EPOCHS, 'epoch');
      const defaultRegion = scope ? g25.getWorldScope(scope).defaultRegion : 'europe';
      const region = validateEnum(args.region ?? defaultRegion, VALID_REGIONS, 'region');
      const includePeriphery = validateOptionalBoolean(args.includePeriphery, 'includePeriphery');
      const extended = validateOptionalBoolean(args.extended, 'extended');
      const rawClades = validateStringArray(args.cladeIds, 'cladeIds');
      const granularity = inferHaploGranularity(rawClades, args.granularity);
      const defaults = scope
        ? g25.getHaplogroupKey(granularity, scope, includePeriphery).slice(0, 4).map(k => k.id)
        : granularity === 'macro'
          ? ['R1b']
          : ['I1-M253', 'R1b-U106', 'I2a2a-M223', 'R1a-Z284'];
      const cladeIds = validateCladeIds(rawClades.length > 0 ? rawClades : defaults, granularity);
      const ext = extended ? await loadExtendedCorpusForRegion(region, scope, includePeriphery) : null;

      const res = g25.computeMultiHaplogroupKriging(cladeIds, epoch, granularity, region, {
        ...(ext ? { extraModern: ext.EXTENDED_MODERN_POPULATIONS, extraAncient: ext.EXTENDED_ANCIENT_COHORTS } : {}),
      });
      const cladeSet = new Set(res.cladeIds);
      const stats = summarizeGridField(res.values, res.landMask);
      const topPoints = res.points
        .map(p => {
          let combinedShare = 0;
          for (const s of p.slices) {
            if (cladeSet.has(s.key)) combinedShare += s.share;
          }
          return {
            id: p.id,
            display: p.display,
            country: p.country,
            lat: p.lat,
            lon: p.lon,
            groupLabel: p.groupLabel,
            dateRange: p.dateRange ?? null,
            combinedShare: Number(Math.min(1, combinedShare).toFixed(4)),
            combinedPct: Number((Math.min(1, combinedShare) * 100).toFixed(1)),
            dominantClade: p.dominantClade,
            dominantShare: Number(p.dominantShare.toFixed(4)),
          };
        })
        .sort((a, b) => b.combinedShare - a.combinedShare)
        .slice(0, 15);

      return {
        cladeId: res.cladeId,
        cladeIds: res.cladeIds,
        epoch: res.epoch,
        granularity: res.granularity,
        region: res.region,
        includePeriphery,
        extended,
        bounds: res.bounds,
        cols: res.cols,
        rows: res.rows,
        landCells: stats.landCells,
        minFreq: Number(res.minFreq.toFixed(4)),
        maxFreq: Number(res.maxFreq.toFixed(4)),
        meanLandFreq: stats.meanLandValue,
        contourCount: res.contours.length,
        contourStep: res.contourStep,
        totalPoints: res.points.length,
        topPoints,
        caveat: g25.YDNA_INTERPRETIVE_CAVEAT,
        elapsedMs: res.elapsedMs,
      };
    }

    case 'g25_territories': {
      const computePeopleGroupTerritories = requireEngineExport('computePeopleGroupTerritories');
      const scope = validateOptionalScope(args.scope);
      const extended = validateOptionalBoolean(args.extended, 'extended');
      const includePeriphery = validateOptionalBoolean(args.includePeriphery, 'includePeriphery');
      const epoch = validateEnum(args.epoch ?? 'iron_age', VALID_EPOCHS, 'epoch');
      const granularity = validateEnum(args.granularity ?? 'parent', VALID_GRANULARITIES, 'granularity');
      const defaultRegion = scope ? g25.getWorldScope(scope).defaultRegion : 'europe';
      const region = validateEnum(args.region ?? defaultRegion, VALID_REGIONS, 'region');
      const ext = extended ? await loadExtendedCorpusForRegion(region, scope, includePeriphery) : null;
      const grid = computePeopleGroupTerritories(epoch, granularity, region, {
        gridSize: { cols: 84, rows: 54 },
        includePeriphery,
        ...(scope ? { worldScope: scope } : {}),
        ...(ext ? { cohorts: ext.ALL_ANCIENT_COHORTS, populations: ext.ALL_MODERN_POPULATIONS } : {}),
      });
      return {
        extended,
        includePeriphery,
        ...(scope ? { scope } : {}),
        epoch: grid.epoch,
        granularity: grid.granularity,
        region: grid.region,
        groupCount: grid.groups.length,
        boundarySegments: grid.boundaries.length,
        methodologyNote: grid.methodologyNote,
        elapsedMs: grid.elapsedMs,
        groups: grid.groups.map(g => ({
          key: g.key,
          color: g.color,
          siteCount: g.siteCount,
          totalN: g.totalN,
          centroidLon: Number(g.centroidLon.toFixed(2)),
          centroidLat: Number(g.centroidLat.toFixed(2)),
        })),
      };
    }

    case 'g25_migration_flow': {
      const computeMigrationFlow = requireEngineExport('computeMigrationFlow');
      const scope = validateOptionalScope(args.scope);
      const fromEpoch = validateEnum(args.fromEpoch, VALID_EPOCHS, 'fromEpoch');
      const toEpoch = validateEnum(args.toEpoch, VALID_EPOCHS, 'toEpoch');
      const kind = validateEnum(args.kind, new Set(['ancestry', 'ydna']), 'kind');
      const defaultRegion = scope ? g25.getWorldScope(scope).defaultRegion : 'europe';
      const region = validateEnum(args.region ?? defaultRegion, VALID_REGIONS, 'region');
      const effectiveScope = scope ?? (VALID_SCOPES.has(region) ? region : undefined);
      const maxVectors = validateIntRange(args.maxVectors, 12, 3, 24, 'maxVectors');
      const includePeriphery = validateOptionalBoolean(args.includePeriphery, 'includePeriphery');

      let target;
      if (kind === 'ancestry') {
        if (typeof args.group !== 'string' || !args.group.trim()) {
          throw new Error('"group" is required when kind is "ancestry".');
        }
        const groupName = args.group.trim();
        const sourceBasis = validateEnum(args.sourceBasis ?? fromEpoch, VALID_EPOCHS, 'sourceBasis');
        let granularity;
        if (args.granularity !== undefined) {
          granularity = validateEnum(args.granularity, VALID_GRANULARITIES, 'granularity');
        } else {
          const parentSet = new Set(g25.listEpochGroups(sourceBasis, 'parent', g25.ANCIENT_COHORTS, g25.MODERN_POPULATIONS, effectiveScope, includePeriphery).map(g => g.group));
          const subSet = new Set(g25.listEpochGroups(sourceBasis, 'subgroup', g25.ANCIENT_COHORTS, g25.MODERN_POPULATIONS, effectiveScope, includePeriphery).map(g => g.group));
          if (parentSet.has(groupName)) granularity = 'parent';
          else if (subSet.has(groupName)) granularity = 'subgroup';
          else {
            throw new Error(`Unknown ancestry group "${groupName}" in basis epoch "${sourceBasis}".`);
          }
        }
        const validGroups = new Set(g25.listEpochGroups(sourceBasis, granularity, g25.ANCIENT_COHORTS, g25.MODERN_POPULATIONS, effectiveScope, includePeriphery).map(g => g.group));
        if (!validGroups.has(groupName)) {
          throw new Error(
            `Group "${groupName}" is not present in basis epoch "${sourceBasis}" at granularity "${granularity}".`,
          );
        }
        const adcPenalty = validateAdc(args.adc);
        target = { kind: 'ancestry', sourceBasis, group: groupName, granularity, adcPenalty };
      } else {
        const cladeIds = validateStringArray(args.cladeIds, 'cladeIds');
        if (cladeIds.length === 0) {
          throw new Error('"cladeIds" must contain at least one clade ID when kind is "ydna".');
        }
        const granularity = inferHaploGranularity(cladeIds, args.granularity);
        const normalizedClades = validateCladeIds(cladeIds, granularity);
        target = { kind: 'ydna', cladeIds: normalizedClades, granularity };
      }

      const res = computeMigrationFlow(fromEpoch, toEpoch, target, region, {
        maxVectors,
        includePeriphery,
        ...(effectiveScope ? { worldScope: effectiveScope } : {}),
      });
      return {
        fromEpoch: res.fromEpoch,
        toEpoch: res.toEpoch,
        targetKind: target.kind,
        targetLabel: res.targetLabel,
        targetColor: res.targetColor,
        region: res.region,
        bounds: res.bounds,
        cols: res.cols,
        rows: res.rows,
        minDelta: Number(res.minDelta.toFixed(4)),
        maxDelta: Number(res.maxDelta.toFixed(4)),
        maxAbsDelta: Number(res.maxAbsDelta.toFixed(4)),
        sourceCores: res.sourceCores.map(c => ({
          label: c.label,
          lon: c.lon,
          lat: c.lat,
          share: Number(c.share.toFixed(4)),
        })),
        vectorCount: res.vectors.length,
        vectors: res.vectors.map(v => ({
          id: v.id,
          fromLabel: v.fromLabel,
          fromLon: v.fromLon,
          fromLat: v.fromLat,
          fromShare: Number(v.fromShare.toFixed(4)),
          toLabel: v.toLabel,
          toLon: v.toLon,
          toLat: v.toLat,
          toShare: Number(v.toShare.toFixed(4)),
          deltaShare: Number(v.deltaShare.toFixed(4)),
          magnitude: Number(v.magnitude.toFixed(4)),
        })),
        elapsedMs: res.elapsedMs,
      };
    }

    case 'g25_trait_map': {
      const getTraitMapDescriptor = requireEngineExport('getTraitMapDescriptor');
      const computeTraitMapSurface = requireEngineExport('computeTraitMapSurface');
      const computeTraitGroupBreakdown = requireEngineExport('computeTraitGroupBreakdown');
      const catalog = requireEngineExport('TRAIT_MAP_CATALOG');

      const rawTraitId = validateOptionalString(args.traitId, 'traitId');
      const traitId = rawTraitId === undefined ? catalog[0].id : rawTraitId.trim();
      const descriptor = traitId ? getTraitMapDescriptor(traitId) : undefined;
      if (!descriptor) {
        throw new Error(
          `Invalid "traitId": "${rawTraitId ?? ''}". Expected one of ${catalog.map(t => t.id).join(', ')}.`,
        );
      }

      const scope = validateOptionalScope(args.scope);
      const epoch = validateEnum(args.epoch ?? 'modern', VALID_EPOCHS, 'epoch');
      const defaultRegion = scope ? g25.getWorldScope(scope).defaultRegion : 'europe';
      const region = validateEnum(args.region ?? defaultRegion, VALID_REGIONS, 'region');
      const effectiveScope = scope ?? (VALID_SCOPES.has(region) ? region : 'global');
      const granularity = validateEnum(args.granularity ?? 'parent', VALID_GRANULARITIES, 'granularity');
      const includePeriphery = validateOptionalBoolean(args.includePeriphery, 'includePeriphery');
      const includePrehistoric = validateOptionalBoolean(args.includePrehistoric, 'includePrehistoric');
      const extended = validateOptionalBoolean(args.extended, 'extended');
      const limit = validateIntRange(args.limit, 15, 1, 200, 'limit');
      const ext = extended ? await loadExtendedCorpusForRegion(region, scope, includePeriphery) : null;

      const opts = {
        worldScope: effectiveScope,
        includePeriphery,
        includePrehistoric,
        granularity,
        ...(ext ? { extraModern: ext.EXTENDED_MODERN_POPULATIONS, extraAncient: ext.EXTENDED_ANCIENT_COHORTS } : {}),
      };

      const surface = computeTraitMapSurface(descriptor.id, epoch, region, opts);
      const breakdown = computeTraitGroupBreakdown(descriptor.id, epoch, effectiveScope, opts);
      const stats = summarizeGridField(surface.values, surface.landMask);

      return {
        traitId: surface.traitId,
        rsid: surface.rsid,
        gene: surface.gene,
        derivedAllele: surface.derivedAllele,
        title: surface.title,
        epoch: surface.epoch,
        prevEpoch: breakdown.prevEpoch,
        region: surface.region,
        worldScope: effectiveScope,
        granularity,
        includePeriphery,
        extended,
        bounds: surface.bounds,
        cols: surface.cols,
        rows: surface.rows,
        landCells: stats.landCells,
        minFreq: surface.minFreq,
        maxFreq: surface.maxFreq,
        meanLandFreq: stats.meanLandValue,
        contourCount: surface.contours.length,
        contourStep: surface.contourStep,
        envelopeAnchorCount: surface.envelopeAnchorCount,
        totalPoints: surface.points.length,
        topPoints: surface.points.slice(0, limit).map(p => ({
          id: p.id,
          display: p.display,
          country: p.country,
          lat: p.lat,
          lon: p.lon,
          groupLabel: p.groupLabel,
          frequency: p.frequency,
          pct: Number((p.frequency * 100).toFixed(1)),
          isColocatedWinner: p.isColocatedWinner,
          colocatedClusterSize: p.colocatedClusterSize,
          dateRange: p.dateRange ?? null,
          citationId: p.citationId ?? null,
        })),
        groups: breakdown.groups,
        citationIds: surface.citationIds,
        methodologyNote: surface.methodologyNote,
        elapsedMs: surface.elapsedMs,
      };
    }

    case 'g25_gedmatch_convert': {
      const parseGedmatchAdmixture = requireEngineExport('parseGedmatchAdmixture');
      const convertGedmatchToSimulatedG25 = requireEngineExport('convertGedmatchToSimulatedG25');
      if (typeof args.text !== 'string' || !args.text.trim()) {
        throw new Error('Required "text" must contain Eurogenes K13, K15, or K36 output.');
      }
      const kitNumber = validateOptionalString(args.kitNumber, 'kitNumber');
      const parsed = parseGedmatchAdmixture(args.text, kitNumber);
      if (!parsed.ok) {
        throw new Error(`${parsed.reason}: ${parsed.detail}`);
      }
      const sim = convertGedmatchToSimulatedG25(parsed);
      return {
        ok: true,
        calculator: sim.calculator,
        kitNumber: sim.kitNumber,
        label: sim.label,
        isSimulatedG25: sim.isSimulatedG25,
        rawSum: parsed.rawSum,
        topComponents: sim.topComponents,
        g25Line: sim.g25Line,
        coords: sim.coords,
        disclaimer: sim.disclaimer,
      };
    }

    case 'g25_estimate_ancestry': {
      const estimateG25FromAncestryText = requireEngineExport('estimateG25FromAncestryText');
      if (typeof args.text !== 'string' || !args.text.trim()) {
        throw new Error('Required "text" must be a non-empty ancestry description.');
      }
      const extended = validateOptionalBoolean(args.extended, 'extended');
      const ext = extended ? await loadExtendedCorpus() : null;
      const populations = ext ? ext.ALL_MODERN_POPULATIONS : g25.MODERN_POPULATIONS;
      const rawLabel = validateOptionalString(args.label, 'label');
      const label = rawLabel && rawLabel.trim() ? rawLabel.trim() : undefined;
      const res = estimateG25FromAncestryText(args.text, populations, label);
      if (!res.ok) {
        throw new Error(res.warnings.join(' ') || 'Could not estimate G25 coordinates from ancestry text.');
      }
      return {
        ok: true,
        extended,
        label: res.label,
        rawWeightSum: res.rawWeightSum,
        matchedWeightSum: res.matchedWeightSum,
        normalized: res.normalized,
        g25Line: res.formattedG25Line,
        coords: res.coords,
        matches: res.matches.map(m => ({
          query: m.rawQuery,
          rawWeight: m.rawWeight,
          normalizedPct: Number((m.normalizedWeight * 100).toFixed(2)),
          matched: m.matched,
          matchTier: m.matchTier,
          populationId: m.population?.id ?? null,
          display: m.population?.display ?? null,
          resolutionNote: m.resolutionNote,
          error: m.error,
        })),
        warnings: res.warnings,
      };
    }

    case 'g25_analyze_raw_genome': {
      const analyzeFullGenomeText = requireEngineExport('analyzeFullGenomeText');
      const generateSyntheticDemoGenome = requireEngineExport('generateSyntheticDemoGenome');

      const filePath = validateOptionalString(args.filePath, 'filePath');
      const demoProfile = validateOptionalString(args.demoProfile, 'demoProfile');
      const hasFile = typeof filePath === 'string' && filePath.trim().length > 0;
      const hasDemo = typeof demoProfile === 'string' && demoProfile.trim().length > 0;
      if ((hasFile && hasDemo) || (!hasFile && !hasDemo)) {
        throw new Error('Provide exactly one of "filePath" or "demoProfile".');
      }

      let rawText;
      let source;
      if (hasDemo) {
        const profile = validateEnum(demoProfile, VALID_DEMO_PROFILES, 'demoProfile');
        const demoOut = generateSyntheticDemoGenome(profile);
        rawText = typeof demoOut === 'string' ? demoOut : demoOut?.text ?? '';
        source = { kind: 'demo', profile };
      } else {
        const loaded = readLocalGenomeFile(filePath);
        rawText = loaded.text;
        source = { kind: 'file', fileName: loaded.fileName, sizeBytes: loaded.sizeBytes };
      }

      const analysis = analyzeFullGenomeText(rawText);
      return { source, ...analysis };
    }

    case 'g25_identifiability': {
      const computeSourceIdentifiability = requireEngineExport('computeSourceIdentifiability');
      const buildQpAdmRScript = requireEngineExport('buildQpAdmRScript');

      const extended = validateOptionalBoolean(args.extended, 'extended');
      const scope = validateOptionalScope(args.scope);
      const ext = extended ? await loadExtendedCorpus(scope) : null;
      const target = resolveTarget(args.target, ext);
      const preset = validatePreset(args.preset, scope);
      const granularity = validateEnum(args.granularity ?? 'parent', VALID_GRANULARITIES, 'granularity');
      const adc = validateAdc(args.adc);
      const excludedGroups = validateStringArray(args.excludedGroups, 'excludedGroups');
      const includePeriphery = validateOptionalBoolean(args.includePeriphery, 'includePeriphery');
      const explicitAdded = validateStringArray(args.addedGroups, 'addedGroups');
      const peripheryAdded = includePeriphery
        ? resolvePeripheryAddedGroups(preset, granularity, scope, excludedGroups)
        : [];
      const addedGroups = [...new Set([...explicitAdded, ...peripheryAdded])];
      const maxGhostSuggestions = validateIntRange(args.maxGhostSuggestions, 5, 0, 20, 'maxGhostSuggestions');
      const rightOutgroups = validateStringArray(args.rightOutgroups, 'rightOutgroups');

      const bundle = g25.buildCustomPresetSources(preset, granularity, {
        excludedGroups,
        addedGroups,
      });
      if (bundle.sources.length === 0) {
        throw new Error('No source cohorts remain after applying excludedGroups/addedGroups.');
      }

      const candidatePool = ext ? ext.ALL_ANCIENT_COHORTS : g25.ANCIENT_COHORTS;
      const res = computeSourceIdentifiability(bundle.sources, target.coords, {
        adcPenalty: adc,
        candidatePool,
        maxGhostSuggestions,
        targetLabel: target.label,
      });

      const activeLeft = res.baseFit.shares
        .filter(s => s.share >= 0.01)
        .sort((a, b) => b.share - a.share)
        .map(s => s.group);
      const leftPopulations =
        activeLeft.length > 0 ? activeLeft : res.baseFit.shares.slice(0, 6).map(s => s.group);
      const qpAdmRScript = buildQpAdmRScript(
        target.label,
        leftPopulations,
        rightOutgroups.length > 0 ? rightOutgroups : undefined,
      );

      return {
        target: {
          label: target.label,
          sourceKind: target.sourceKind,
          id: target.id,
          looksUnscaled: target.looksUnscaled,
        },
        preset,
        granularity,
        adc,
        includePeriphery,
        extended,
        conditionNumber: Number(res.conditionNumber.toFixed(4)),
        effectiveRank: res.effectiveRank,
        sourceCount: res.sourceCount,
        riskTier: res.riskTier,
        eigenvalues: res.eigenvalues.map(v => Number(v.toFixed(8))),
        collinearPairs: res.collinearPairs,
        adcSparkline: res.adcSparkline.map(pt => ({
          adcPenalty: pt.adcPenalty,
          distance: Number(pt.distance.toFixed(6)),
          topGroup: pt.topGroup,
          topGroupShare: Number(pt.topGroupShare.toFixed(6)),
          activeGroupCount: pt.activeGroupCount,
          maxShareShiftFromBase: Number(pt.maxShareShiftFromBase.toFixed(6)),
        })),
        topGroupStable: res.topGroupStable,
        maxShareShiftAcrossAdc: Number(res.maxShareShiftAcrossAdc.toFixed(6)),
        residualDistance: Number(res.residualDistance.toFixed(6)),
        convexHullContained: res.convexHullContained,
        ensembleSpread: (res.baseFit.ensembleSpread ?? []).map(sp => ({
          group: sp.group,
          mean: Number(sp.mean.toFixed(6)),
          min: Number(sp.min.toFixed(6)),
          max: Number(sp.max.toFixed(6)),
          std: Number(sp.std.toFixed(6)),
        })),
        missingGhostCandidates: res.missingGhostCandidates.map(g => ({
          id: g.id,
          display: g.display,
          parentGroup: g.parentGroup,
          subgroup: g.subgroup,
          region: g.region,
          dateRange: g.dateRange,
          optimalAlpha: Number(g.optimalAlpha.toFixed(6)),
          frankWolfeGradient: Number(g.frankWolfeGradient.toFixed(8)),
          projectedDistance: Number(g.projectedDistance.toFixed(6)),
          deltaDist: Number(g.deltaDist.toFixed(6)),
          relativeReductionPct: g.relativeReductionPct,
        })),
        qpAdmRScript,
        diagnosticNote: res.diagnosticNote,
      };
    }

    case 'g25_chronology': {
      const computeRadiocarbonWindow = requireEngineExport('computeRadiocarbonWindow');
      const computeClosestAncientTimeline = requireEngineExport('computeClosestAncientTimeline');

      const centerYearCe = validateIntRange(args.centerYearCe, -500, -4500, 1600, 'centerYearCe');
      const halfWindowYears = validateIntRange(args.halfWindowYears, 250, 0, 4000, 'halfWindowYears');
      const scope = validateOptionalScope(args.scope) ?? 'global';
      const rawRegion = validateOptionalString(args.region, 'region');
      const region = rawRegion !== undefined ? validateEnum(rawRegion, VALID_REGIONS, 'region') : undefined;
      const includePeriphery = validateOptionalBoolean(args.includePeriphery, 'includePeriphery');
      const extended = validateOptionalBoolean(args.extended, 'extended');
      const limit = validateIntRange(args.limit, 50, 1, 500, 'limit');
      const topK = validateIntRange(args.topK, 3, 1, 20, 'topK');
      const rawTarget = validateOptionalString(args.target, 'target');
      const ext = extended ? await loadExtendedCorpus(scope, includePeriphery) : null;

      const win = computeRadiocarbonWindow(centerYearCe, halfWindowYears, scope, {
        includePeriphery,
        ...(region ? { region } : {}),
        ...(ext ? { extraAncient: ext.EXTENDED_ANCIENT_COHORTS } : {}),
      });

      let timeline = null;
      let resolvedTarget = null;
      if (rawTarget !== undefined && rawTarget.trim().length > 0) {
        resolvedTarget = resolveTarget(rawTarget, ext);
        timeline = computeClosestAncientTimeline(resolvedTarget.coords, {
          topK,
          worldScope: scope,
          includePeriphery,
          ...(ext ? { extraAncient: ext.EXTENDED_ANCIENT_COHORTS } : {}),
        });
      }

      return {
        worldScope: scope,
        ...(region ? { region } : {}),
        includePeriphery,
        extended,
        radiocarbonWindow: {
          centerYearCe: win.centerYearCe,
          halfWindowYears: win.halfWindowYears,
          windowStartCe: win.windowStartCe,
          windowEndCe: win.windowEndCe,
          calibrationCurve: win.calibrationCurve,
          totalSitesInWindow: win.sites.length,
          returnedSites: Math.min(limit, win.sites.length),
          sites: win.sites.slice(0, limit),
          densityHistogram: win.densityHistogram,
          taphonomicNotes: win.taphonomicNotes,
          totalScopedSites: win.totalScopedSites,
          totalScopedIndividuals: win.totalScopedIndividuals,
          elapsedMs: win.elapsedMs,
        },
        closestAncientTimeline: timeline
          ? {
              target: {
                label: resolvedTarget.label,
                sourceKind: resolvedTarget.sourceKind,
                id: resolvedTarget.id,
              },
              topK: timeline.topK,
              worldScope: timeline.worldScope,
              totalEvaluatedSites: timeline.totalEvaluatedSites,
              overallClosest: timeline.overallClosest
                ? {
                    ...timeline.overallClosest,
                    distance: Number(timeline.overallClosest.distance.toFixed(6)),
                  }
                : null,
              bins: timeline.bins.map(b => ({
                ...b,
                matches: b.matches.map(m => ({ ...m, distance: Number(m.distance.toFixed(6)) })),
              })),
              scientificDisclosure: timeline.scientificDisclosure,
              elapsedMs: timeline.elapsedMs,
            }
          : null,
      };
    }

    case 'g25_duo_phase': {
      const analyzeDuoGenomes = requireEngineExport('analyzeDuoGenomes');
      const callMtDnaMacroFromGenome = requireEngineExport('callMtDnaMacroFromGenome');
      const analyzeFullGenomeText = requireEngineExport('analyzeFullGenomeText');
      const estimateAdmixtureClock = requireEngineExport('estimateAdmixtureClock');
      const computeSexBiasedAdmixtureIndex = requireEngineExport('computeSexBiasedAdmixtureIndex');
      const generateSyntheticDemoGenome = requireEngineExport('generateSyntheticDemoGenome');

      const primaryFilePath = validateOptionalString(args.primaryFilePath, 'primaryFilePath');
      const primaryDemoProfile = validateOptionalString(args.primaryDemoProfile, 'primaryDemoProfile');
      const hasPrimaryFile = typeof primaryFilePath === 'string' && primaryFilePath.trim().length > 0;
      const hasPrimaryDemo = typeof primaryDemoProfile === 'string' && primaryDemoProfile.trim().length > 0;
      if ((hasPrimaryFile && hasPrimaryDemo) || (!hasPrimaryFile && !hasPrimaryDemo)) {
        throw new Error('Provide exactly one of "primaryFilePath" or "primaryDemoProfile".');
      }

      const relativeFilePath = validateOptionalString(args.relativeFilePath, 'relativeFilePath');
      const relativeDemoProfile = validateOptionalString(args.relativeDemoProfile, 'relativeDemoProfile');
      const hasRelFile = typeof relativeFilePath === 'string' && relativeFilePath.trim().length > 0;
      const hasRelDemo = typeof relativeDemoProfile === 'string' && relativeDemoProfile.trim().length > 0;
      if ((hasRelFile && hasRelDemo) || (!hasRelFile && !hasRelDemo)) {
        throw new Error('Provide exactly one of "relativeFilePath" or "relativeDemoProfile".');
      }

      let primaryText;
      let primarySource;
      if (hasPrimaryDemo) {
        const profile = validateEnum(primaryDemoProfile, VALID_DEMO_PROFILES, 'primaryDemoProfile');
        const demoOut = generateSyntheticDemoGenome(profile);
        primaryText = typeof demoOut === 'string' ? demoOut : demoOut?.text ?? '';
        primarySource = { kind: 'demo', profile };
      } else {
        const loaded = readLocalGenomeFile(primaryFilePath, 'primary genome');
        primaryText = loaded.text;
        primarySource = { kind: 'file', fileName: loaded.fileName, sizeBytes: loaded.sizeBytes };
      }

      let relativeText;
      let relativeSource;
      if (hasRelDemo) {
        const profile = validateEnum(relativeDemoProfile, VALID_DEMO_PROFILES, 'relativeDemoProfile');
        const demoOut = generateSyntheticDemoGenome(profile);
        relativeText = typeof demoOut === 'string' ? demoOut : demoOut?.text ?? '';
        relativeSource = { kind: 'demo', profile };
      } else {
        const loaded = readLocalGenomeFile(relativeFilePath, 'relative genome');
        relativeText = loaded.text;
        relativeSource = { kind: 'file', fileName: loaded.fileName, sizeBytes: loaded.sizeBytes };
      }

      const rawPLabel = validateOptionalString(args.primaryLabel, 'primaryLabel');
      const rawRLabel = validateOptionalString(args.relativeLabel, 'relativeLabel');
      const primaryLabel = rawPLabel && rawPLabel.trim() ? rawPLabel.trim() : 'Primary';
      const relativeLabel = rawRLabel && rawRLabel.trim() ? rawRLabel.trim() : 'Relative';

      const duo = analyzeDuoGenomes(primaryText, relativeText, { primaryLabel, relativeLabel });
      const primaryMtDna = callMtDnaMacroFromGenome(primaryText);
      const relativeMtDna = callMtDnaMacroFromGenome(relativeText);
      const primaryFull = analyzeFullGenomeText(primaryText);
      const primaryAdmixtureClock = estimateAdmixtureClock(primaryFull.painting.chromosomes);
      const primarySexBiasedAdmixture = computeSexBiasedAdmixtureIndex(
        primaryFull.painting.genomeWideShares,
        primaryFull.ydna.deepestCladeId,
        primaryMtDna.macroClade,
      );

      return {
        sources: { primary: primarySource, relative: relativeSource },
        ...duo,
        primaryMtDna,
        relativeMtDna,
        primaryAdmixtureClock,
        primarySexBiasedAdmixture,
      };
    }

    case 'g25_migration_atlas': {
      const computeMultiEpochMigrationAtlas = requireEngineExport('computeMultiEpochMigrationAtlas');
      const computeHybridTerritoryMap = requireEngineExport('computeHybridTerritoryMap');
      const computeRgbBlendMap = requireEngineExport('computeRgbBlendMap');
      const computePredominantYdnaMap = requireEngineExport('computePredominantYdnaMap');

      const mode = validateEnum(args.mode ?? 'migration_atlas', VALID_ATLAS_MODES, 'mode');
      const scope = validateOptionalScope(args.scope);
      const defaultRegion = scope ? g25.getWorldScope(scope).defaultRegion : 'europe';
      const region = validateEnum(args.region ?? defaultRegion, VALID_REGIONS, 'region');
      const includePeriphery = validateOptionalBoolean(args.includePeriphery, 'includePeriphery');
      const includePrehistoric = validateOptionalBoolean(args.includePrehistoric, 'includePrehistoric');
      const extended = validateOptionalBoolean(args.extended, 'extended');
      const ext = extended ? await loadExtendedCorpusForRegion(region, scope, includePeriphery) : null;
      const extraCorpus = ext
        ? { extraModern: ext.EXTENDED_MODERN_POPULATIONS, extraAncient: ext.EXTENDED_ANCIENT_COHORTS }
        : {};
      const ancientPool = ext ? ext.ALL_ANCIENT_COHORTS : g25.ANCIENT_COHORTS;
      const modernPool = ext ? ext.ALL_MODERN_POPULATIONS : g25.MODERN_POPULATIONS;
      const gridSize = { cols: 72, rows: 46 };

      if (mode === 'migration_atlas') {
        const kind = validateEnum(args.kind ?? 'autosomal', VALID_ATLAS_KINDS, 'kind');
        const stepMode = validateEnum(args.stepMode ?? 'full_chain', VALID_ATLAS_STEP_MODES, 'stepMode');
        const rawFrom = validateOptionalString(args.fromEpoch, 'fromEpoch');
        const rawTo = validateOptionalString(args.toEpoch, 'toEpoch');
        const rawBasis = validateOptionalString(args.sourceBasis, 'sourceBasis');
        const fromEpoch = rawFrom !== undefined ? validateEnum(rawFrom, VALID_EPOCHS, 'fromEpoch') : undefined;
        const toEpoch = rawTo !== undefined ? validateEnum(rawTo, VALID_EPOCHS, 'toEpoch') : undefined;
        if (stepMode === 'single_step') {
          const effectiveFrom = fromEpoch ?? 'iron_age';
          const effectiveTo = toEpoch ?? 'modern';
          const fIdx = g25.CHRONOLOGICAL_EPOCHS.indexOf(effectiveFrom);
          const tIdx = g25.CHRONOLOGICAL_EPOCHS.indexOf(effectiveTo);
          if (effectiveFrom === effectiveTo || fIdx < 0 || tIdx < 0 || fIdx >= tIdx) {
            throw new Error(
              `Invalid fromEpoch "${effectiveFrom}" and toEpoch "${effectiveTo}" for stepMode "single_step": fromEpoch must strictly precede toEpoch in chronological order (${g25.CHRONOLOGICAL_EPOCHS.join(' -> ')}).`,
            );
          }
        }
        const sourceBasis = rawBasis !== undefined ? validateEnum(rawBasis, VALID_EPOCHS, 'sourceBasis') : undefined;
        const maxArrows = validateIntRange(args.maxArrows, 28, 4, 60, 'maxArrows');
        const adc = validateAdc(args.adc);
        const rawKeys = validateStringArray(args.keys, 'keys');

        let granularity;
        let selectedKeys = rawKeys;
        if (kind === 'ydna') {
          granularity =
            args.granularity !== undefined && args.granularity !== null
              ? validateEnum(args.granularity, VALID_HAPLO_GRANULARITIES, 'granularity')
              : rawKeys.length > 0
                ? inferHaploGranularity(rawKeys, undefined)
                : 'subclade';
          if (rawKeys.length > 0) {
            selectedKeys = validateCladeIds(rawKeys, granularity);
          }
        } else {
          granularity = validateEnum(args.granularity ?? 'parent', VALID_GRANULARITIES, 'granularity');
          if (rawKeys.length > 0) {
            const epochsToCheck = sourceBasis ? [sourceBasis] : g25.CHRONOLOGICAL_EPOCHS;
            selectedKeys = validateAutosomalKeys(rawKeys, granularity, epochsToCheck, ancientPool, modernPool);
          }
        }

        const res = computeMultiEpochMigrationAtlas(kind, selectedKeys, region, {
          stepMode,
          ...(fromEpoch ? { fromEpoch } : {}),
          ...(toEpoch ? { toEpoch } : {}),
          granularity,
          ...(sourceBasis ? { sourceBasis } : {}),
          ...(scope ? { worldScope: scope } : {}),
          includePeriphery,
          includePrehistoric,
          adcPenalty: adc,
          maxArrows,
          gridSize,
          ...extraCorpus,
        });
        const bgStats = summarizeGridField(res.backgroundSurface.values, res.backgroundSurface.landMask);

        return {
          mode,
          kind: res.kind,
          stepMode: res.stepMode,
          granularity: res.granularity,
          region: res.region,
          worldScope: res.worldScope,
          extended,
          includePeriphery,
          bounds: res.bounds,
          epochs: res.epochs,
          selectedKeys: res.selectedKeys,
          keyColors: res.keyColors,
          homelandCount: res.homelands.length,
          homelands: res.homelands.map(h => ({
            ...h,
            meanFreq: Number(h.meanFreq.toFixed(4)),
            peakFreq: Number(h.peakFreq.toFixed(4)),
          })),
          arrowCount: res.arrows.length,
          arrows: res.arrows.map(a => ({
            ...a,
            deltaGain: Number(a.deltaGain.toFixed(4)),
            destShare: Number(a.destShare.toFixed(4)),
            sourceShare: Number(a.sourceShare.toFixed(4)),
          })),
          backgroundSummary: {
            cols: res.backgroundSurface.cols,
            rows: res.backgroundSurface.rows,
            landCells: bgStats.landCells,
            minValue: Number(res.backgroundSurface.minValue.toFixed(4)),
            maxValue: Number(res.backgroundSurface.maxValue.toFixed(4)),
            meanLandValue: bgStats.meanLandValue,
          },
          caveatNote: res.caveatNote,
          elapsedMs: res.elapsedMs,
        };
      }

      if (mode === 'hybrid_territory') {
        const epoch = validateEnum(args.epoch ?? 'iron_age', VALID_EPOCHS, 'epoch');
        const sourceBasis = validateEnum(args.sourceBasis ?? epoch, VALID_EPOCHS, 'sourceBasis');
        const granularity = validateEnum(args.granularity ?? 'parent', VALID_GRANULARITIES, 'granularity');
        const adc = validateAdc(args.adc);
        const excludedGroups = validateStringArray(args.excludedGroups, 'excludedGroups');
        const addedGroups = validateStringArray(args.addedGroups, 'addedGroups');

        const res = computeHybridTerritoryMap(epoch, sourceBasis, region, {
          granularity,
          ...(scope ? { worldScope: scope } : {}),
          includePeriphery,
          excludedGroups,
          addedGroups,
          adcPenalty: adc,
          gridSize,
          ...extraCorpus,
        });

        let hybridCells = 0;
        let solidCells = 0;
        for (let i = 0; i < res.landMask.length; i++) {
          if (!res.landMask[i] || res.primaryIdx[i] < 0) continue;
          if (res.isHybridGrid[i]) hybridCells++;
          else solidCells++;
        }

        return {
          mode,
          epoch: res.epoch,
          sourceBasis: res.sourceBasis,
          granularity: res.granularity,
          region: res.region,
          worldScope: res.worldScope,
          extended,
          bounds: res.bounds,
          cols: res.cols,
          rows: res.rows,
          solidCellCount: solidCells,
          hybridCellCount: hybridCells,
          groupKeys: res.groupKeys,
          groups: res.groups.map(g => ({ ...g, meanShare: Number(g.meanShare.toFixed(4)) })),
          hybridZones: res.hybridZones.map(z => ({
            ...z,
            meanPrimaryShare: Number(z.meanPrimaryShare.toFixed(4)),
            meanSecondaryShare: Number(z.meanSecondaryShare.toFixed(4)),
          })),
          labels: res.labels.map(l => ({
            ...l,
            lat: Number(l.lat.toFixed(3)),
            lon: Number(l.lon.toFixed(3)),
            meanShare: Number(l.meanShare.toFixed(4)),
          })),
          pointCount: res.points.length,
          hybridThresholds: res.hybridThresholds,
          methodologyNote: res.methodologyNote,
          elapsedMs: res.elapsedMs,
        };
      }

      if (mode === 'rgb_blend') {
        const epoch = validateEnum(args.epoch ?? 'modern', VALID_EPOCHS, 'epoch');
        const sourceBasis = validateEnum(args.sourceBasis ?? 'iron_age', VALID_EPOCHS, 'sourceBasis');
        const granularity = validateEnum(args.granularity ?? 'parent', VALID_GRANULARITIES, 'granularity');
        const adc = validateAdc(args.adc);
        const rawGroupKeys = validateStringArray(args.keys, 'keys');
        const groupKeys =
          rawGroupKeys.length > 0
            ? validateAutosomalKeys(rawGroupKeys, granularity, [sourceBasis], ancientPool, modernPool)
            : [];

        const res = computeRgbBlendMap(epoch, sourceBasis, region, groupKeys, {
          granularity,
          ...(scope ? { worldScope: scope } : {}),
          includePeriphery,
          adcPenalty: adc,
          gridSize,
          ...extraCorpus,
        });
        const totalStats = summarizeGridField(res.totalWeightGrid, res.landMask);
        const channels = res.groupKeys.map((key, idx) => {
          const chStats = summarizeGridField(res.channelGrids[idx], res.landMask);
          let maxVal = 0;
          for (let i = 0; i < res.channelGrids[idx].length; i++) {
            if (res.landMask[i] && res.channelGrids[idx][i] > maxVal) maxVal = res.channelGrids[idx][i];
          }
          return {
            key,
            defaultColor: res.defaultColors[idx],
            meanLandShare: chStats.meanLandValue,
            maxLandShare: Number(maxVal.toFixed(4)),
          };
        });

        return {
          mode,
          epoch: res.epoch,
          sourceBasis: res.sourceBasis,
          granularity: res.granularity,
          region: res.region,
          worldScope: res.worldScope,
          extended,
          bounds: res.bounds,
          cols: res.cols,
          rows: res.rows,
          landCells: totalStats.landCells,
          meanTotalWeight: totalStats.meanLandValue,
          groupKeys: res.groupKeys,
          defaultColors: res.defaultColors,
          channels,
          pointCount: res.points.length,
          methodologyNote: res.methodologyNote,
          elapsedMs: res.elapsedMs,
        };
      }

      // mode === 'predominant_ydna'
      const epoch = validateEnum(args.epoch ?? 'modern', VALID_EPOCHS, 'epoch');
      const granularity = validateEnum(args.granularity ?? 'macro', VALID_HAPLO_GRANULARITIES, 'granularity');
      const rawExcludedClades = validateStringArray(args.excludedGroups, 'excludedGroups');
      const excludedClades =
        rawExcludedClades.length > 0 ? validateCladeIds(rawExcludedClades, granularity, true) : [];

      const res = computePredominantYdnaMap(epoch, region, {
        granularity,
        ...(scope ? { worldScope: scope } : {}),
        includePeriphery,
        includePrehistoric,
        excludedClades,
        gridSize,
        ...extraCorpus,
      });

      let transitionCells = 0;
      let solidCells = 0;
      for (let i = 0; i < res.landMask.length; i++) {
        if (!res.landMask[i] || res.primaryIdx[i] < 0) continue;
        if (res.isTransitionGrid[i]) transitionCells++;
        else solidCells++;
      }

      return {
        mode,
        epoch: res.epoch,
        granularity: res.granularity,
        region: res.region,
        worldScope: res.worldScope,
        extended,
        bounds: res.bounds,
        cols: res.cols,
        rows: res.rows,
        solidCellCount: solidCells,
        transitionCellCount: transitionCells,
        cladeKeys: res.cladeKeys,
        clades: res.clades.map(c => ({ ...c, meanShare: Number(c.meanShare.toFixed(4)) })),
        transitionZones: res.transitionZones.map(z => ({
          ...z,
          meanPrimaryShare: Number(z.meanPrimaryShare.toFixed(4)),
          meanSecondaryShare: Number(z.meanSecondaryShare.toFixed(4)),
        })),
        labels: res.labels.map(l => ({
          ...l,
          lat: Number(l.lat.toFixed(3)),
          lon: Number(l.lon.toFixed(3)),
          meanShare: Number(l.meanShare.toFixed(4)),
        })),
        pointCount: res.points.length,
        caveatNote: res.caveatNote,
        methodologyNote: res.methodologyNote,
        elapsedMs: res.elapsedMs,
      };
    }

    default:
      throw new Error(`Unknown tool: "${name}". Call "tools/list" to inspect available tools.`);
  }
}

function makeResult(id, result) {
  return { jsonrpc: '2.0', id, result };
}

function makeError(id, code, message) {
  return { jsonrpc: '2.0', id, error: { code, message } };
}

/**
 * Pure JSON-RPC 2.0 MCP message handler.
 * Returns a JSON-RPC response object, or null for notifications that expect no reply.
 */
export async function handleMcpMessage(msg) {
  if (!msg || typeof msg !== 'object' || Array.isArray(msg)) {
    return makeError(null, -32600, 'Invalid Request: message must be a JSON object.');
  }

  const hasId = Object.hasOwn(msg, 'id') && msg.id !== undefined;
  const id = hasId ? msg.id : null;
  const method = msg.method;

  if (typeof method !== 'string' || method.length === 0) {
    return makeError(id, -32600, 'Invalid Request: missing string "method".');
  }

  if (method === 'notifications/initialized') {
    return null;
  }

  if (method.startsWith('notifications/') && !hasId) {
    return null;
  }

  switch (method) {
    case 'initialize':
      return makeResult(id, {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      });

    case 'ping':
      return makeResult(id, {});

    case 'tools/list':
      return makeResult(id, { tools: MCP_TOOLS });

    case 'tools/call': {
      const params = msg.params;
      if (!params || typeof params !== 'object' || typeof params.name !== 'string') {
        return makeResult(id, {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ error: 'Invalid tools/call params: "name" string is required.' }, null, 2),
            },
          ],
          isError: true,
        });
      }
      try {
        const toolResult = await executeTool(params.name, params.arguments);
        return makeResult(id, {
          content: [{ type: 'text', text: JSON.stringify(toolResult, null, 2) }],
          isError: false,
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        const code = err instanceof PathJailError ? err.code : undefined;
        const payload = code ? { error: message, code } : { error: message };
        return makeResult(id, {
          content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
          isError: true,
        });
      }
    }

    default:
      if (!hasId) return null;
      return makeError(id, -32601, `Method not found: ${method}`);
  }
}

function writeFrame(response, mode, outputStream = process.stdout) {
  if (response === null || response === undefined) return;
  const payload = JSON.stringify(response);
  if (mode === 'content-length') {
    const byteLen = Buffer.byteLength(payload, 'utf8');
    outputStream.write(`Content-Length: ${byteLen}\r\n\r\n${payload}`);
  } else {
    outputStream.write(`${payload}\n`);
  }
}

export function attachStdioLoop(
  inputStream = process.stdin,
  outputStream = process.stdout,
  options = {},
) {
  const maxPending = Math.max(
    1,
    Math.floor(
      typeof options.maxPendingRequests === 'number' && Number.isFinite(options.maxPendingRequests)
        ? options.maxPendingRequests
        : DEFAULT_MAX_PENDING_REQUESTS,
    ),
  );
  const resumeThreshold = Math.max(1, Math.floor(maxPending / 2));

  let chunks = [];
  let bufferedBytes = 0;
  let framingMode = 'ndjson';
  let chain = Promise.resolve();
  let pendingCount = 0;
  let paused = false;
  let ended = false;
  let expectedHeaderBytes = -1;
  let expectedBodyBytes = -1;

  const collapseChunks = () => {
    if (chunks.length === 0) return Buffer.alloc(0);
    if (chunks.length === 1) return chunks[0];
    const merged = Buffer.concat(chunks, bufferedBytes);
    chunks = [merged];
    return merged;
  };

  const setRemaining = buf => {
    if (buf.length === 0) {
      chunks = [];
      bufferedBytes = 0;
    } else {
      chunks = [buf];
      bufferedBytes = buf.length;
    }
  };

  const flushTrailingOnEof = () => {
    if (!ended || bufferedBytes === 0 || pendingCount >= maxPending) return;
    const trailing = collapseChunks().toString('utf8').trim();
    if (trailing && !/^[A-Za-z0-9-]+\s*:/.test(trailing)) {
      enqueuePayload(trailing, framingMode);
    }
    chunks = [];
    bufferedBytes = 0;
  };

  const maybePause = () => {
    if (!paused && pendingCount >= maxPending) {
      paused = true;
      if (typeof inputStream.pause === 'function') {
        inputStream.pause();
      }
    }
  };

  const maybeResume = () => {
    if (paused && pendingCount < resumeThreshold) {
      paused = false;
      if (!ended && typeof inputStream.resume === 'function') {
        inputStream.resume();
      }
      drainBuffer();
      if (ended) flushTrailingOnEof();
    } else if (ended && bufferedBytes > 0 && pendingCount < maxPending) {
      drainBuffer();
      flushTrailingOnEof();
    }
  };

  const enqueuePayload = (rawText, mode) => {
    pendingCount += 1;
    maybePause();
    chain = chain
      .then(async () => {
        let parsed;
        try {
          parsed = JSON.parse(rawText);
        } catch {
          writeFrame(makeError(null, -32700, 'Parse error: invalid JSON payload.'), mode, outputStream);
          return;
        }
        const response = await handleMcpMessage(parsed);
        writeFrame(response, mode, outputStream);
      })
      .catch(err => {
        const msg = err instanceof Error ? err.message : String(err);
        writeFrame(makeError(null, -32603, `Internal error: ${msg}`), mode, outputStream);
      })
      .finally(() => {
        pendingCount -= 1;
        maybeResume();
      });
  };

  const findHeaderSeparator = buf => {
    const crlfIdx = buf.indexOf('\r\n\r\n');
    const lfIdx = buf.indexOf('\n\n');
    if (crlfIdx !== -1 && (lfIdx === -1 || crlfIdx < lfIdx)) {
      return { index: crlfIdx, sepLen: 4 };
    }
    if (lfIdx !== -1) {
      return { index: lfIdx, sepLen: 2 };
    }
    return null;
  };

  const drainBuffer = () => {
    while (bufferedBytes > 0 && pendingCount < maxPending) {
      // Fast path when waiting for a known Content-Length body across many chunks:
      // avoid O(N^2) Buffer.concat until all expected body bytes have arrived!
      if (expectedBodyBytes >= 0 && bufferedBytes < expectedHeaderBytes + expectedBodyBytes) {
        return;
      }

      let buffer = collapseChunks();
      // Skip leading CR/LF bytes between frames
      let offset = 0;
      while (offset < buffer.length && (buffer[offset] === 13 || buffer[offset] === 10)) {
        offset += 1;
      }
      if (offset > 0) {
        buffer = buffer.subarray(offset);
        setRemaining(buffer);
      }
      if (buffer.length === 0) break;

      const firstByte = buffer[0];
      const looksJsonStart = firstByte === 123 || firstByte === 91; // '{' or '['
      if (!looksJsonStart) {
        const probeLen = Math.min(MAX_HEADER_BYTES, buffer.length);
        const probe = buffer.subarray(0, probeLen).toString('ascii');
        const sep = findHeaderSeparator(buffer.subarray(0, Math.min(MAX_HEADER_BYTES + 4, buffer.length)));

        // Recognize RFC multi-header framing (e.g. X-Trace: 1\r\nContent-Length: 42\r\n\r\n)
        // or an incomplete ASCII header prefix before the first line break arrives.
        const isHeaderBlock =
          /^[A-Za-z0-9-]+\s*:/.test(probe) ||
          (sep === null && !probe.includes('\n') && /^[A-Za-z0-9-\s]*$/.test(probe) && buffer.length < MAX_HEADER_BYTES);

        if (isHeaderBlock) {
          if (sep === null) {
            if (buffer.length > MAX_HEADER_BYTES) {
              setRemaining(Buffer.alloc(0));
              expectedHeaderBytes = -1;
              expectedBodyBytes = -1;
              writeFrame(makeError(null, -32600, 'Header block exceeds maximum size.'), 'content-length', outputStream);
              return;
            }
            return;
          }
          const headerText = buffer.subarray(0, sep.index).toString('ascii');
          const match = headerText.match(/(?:^|\r?\n)content-length\s*:\s*(\d+)\s*(?:\r?\n|$)/i);
          if (!match) {
            setRemaining(buffer.subarray(sep.index + sep.sepLen));
            expectedHeaderBytes = -1;
            expectedBodyBytes = -1;
            writeFrame(makeError(null, -32700, 'Parse error: missing Content-Length header.'), 'content-length', outputStream);
            continue;
          }
          const contentLength = Number(match[1]);
          if (!Number.isInteger(contentLength) || contentLength < 0 || contentLength > MAX_RPC_FRAME_BYTES) {
            setRemaining(Buffer.alloc(0));
            expectedHeaderBytes = -1;
            expectedBodyBytes = -1;
            writeFrame(makeError(null, -32600, 'Invalid Content-Length frame size.'), 'content-length', outputStream);
            return;
          }
          const bodyStart = sep.index + sep.sepLen;
          if (buffer.length < bodyStart + contentLength) {
            expectedHeaderBytes = bodyStart;
            expectedBodyBytes = contentLength;
            return;
          }
          const bodyText = buffer.subarray(bodyStart, bodyStart + contentLength).toString('utf8');
          setRemaining(buffer.subarray(bodyStart + contentLength));
          expectedHeaderBytes = -1;
          expectedBodyBytes = -1;
          framingMode = 'content-length';
          enqueuePayload(bodyText, 'content-length');
          continue;
        }
      }

      // NDJSON line mode
      const nlIdx = buffer.indexOf(10);
      if (nlIdx === -1) return;
      const lineText = buffer.subarray(0, nlIdx).toString('utf8').replace(/\r$/, '').trim();
      setRemaining(buffer.subarray(nlIdx + 1));
      if (!lineText) continue;
      framingMode = 'ndjson';
      enqueuePayload(lineText, 'ndjson');
    }
  };

  inputStream.on('data', chunk => {
    const piece = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, 'utf8');
    if (bufferedBytes + piece.length > MAX_RPC_FRAME_BYTES) {
      chunks = [];
      bufferedBytes = 0;
      expectedHeaderBytes = -1;
      expectedBodyBytes = -1;
      writeFrame(makeError(null, -32600, 'Input buffer limit exceeded.'), framingMode, outputStream);
      return;
    }
    if (piece.length > 0) {
      chunks.push(piece);
      bufferedBytes += piece.length;
    }
    drainBuffer();
  });

  inputStream.on('end', () => {
    ended = true;
    drainBuffer();
    flushTrailingOnEof();
  });

  return {
    getPendingCount: () => pendingCount,
    isPaused: () => paused,
    whenIdle: async () => {
      while (true) {
        const snapshot = chain;
        await snapshot;
        if (snapshot === chain && pendingCount === 0 && (!ended || bufferedBytes === 0)) break;
      }
    },
  };
}

function startStdioLoop() {
  attachStdioLoop(process.stdin, process.stdout);
}

function isDirectExecution() {
  if (!process.argv[1]) return false;
  const selfPath = path.resolve(fileURLToPath(import.meta.url));
  const invokedPath = path.resolve(process.argv[1]);
  if (selfPath === invokedPath) return true;
  try {
    return realpathSync(selfPath) === realpathSync(invokedPath);
  } catch {
    return false;
  }
}

if (isDirectExecution()) {
  startStdioLoop();
}
