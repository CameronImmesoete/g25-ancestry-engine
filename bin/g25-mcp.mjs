#!/usr/bin/env node
/**
 * Zero-dependency local STDIO MCP server (JSON-RPC 2.0) for g25-ancestry-engine.
 * Uses only Node built-ins (node:fs, node:path, node:url) and ../dist/index.js.
 * Note: stdout is strictly reserved for JSON-RPC frames; never log to stdout.
 */

import { readFileSync, realpathSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as g25 from '../dist/index.js';
import {
  loadExtendedCorpus,
  loadExtendedCorpusForRegion,
  loadShardsModule,
  resolvePeripheryAddedGroups,
} from './shard-loader.mjs';

export const PROTOCOL_VERSION = '2024-11-05';
export const SERVER_INFO = Object.freeze({
  name: 'g25-ancestry-engine',
  version: '1.8.0',
});

export const MAX_GENOME_FILE_BYTES = 40 * 1024 * 1024;
const MAX_RPC_FRAME_BYTES = 48 * 1024 * 1024;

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

const VALID_EPOCHS = new Set(EPOCH_LIST);
const VALID_SCOPES = new Set(SCOPE_LIST);
const VALID_REGIONS = new Set(REGION_LIST);
const VALID_GRANULARITIES = new Set(GRANULARITY_LIST);
const VALID_HAPLO_GRANULARITIES = new Set(HAPLO_GRANULARITY_LIST);
const VALID_ADC = new Set(ADC_LIST);
const VALID_PERIODS = new Set(PERIOD_LIST);
const VALID_DEMO_PROFILES = new Set(DEMO_PROFILE_LIST);
const VALID_TRAIT_CATEGORIES = new Set(TRAIT_CATEGORY_LIST);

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
          description: 'When true, lazily load the optional regional-sharded extended corpus (18,500+ modern & ancient populations).',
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
          description: 'When true, search across core + regional-sharded extended corpus (18,500+ populations).',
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
          description: 'When true, search all 7,600+ combined modern populations lazily.',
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

function validateCladeIds(cladeIds, granularity) {
  const allowed = new Set(g25.getHaplogroupKey(granularity, 'global').map(k => k.id));
  const normalized = [];
  const invalid = [];
  for (const raw of cladeIds) {
    const canonical = g25.getHaplogroupEntry(raw)?.id ?? raw;
    if (allowed.has(canonical)) normalized.push(canonical);
    else invalid.push(raw);
  }
  if (invalid.length > 0) {
    throw new Error(
      `Unknown ${granularity} Y-DNA clade(s): ${invalid.join(', ')}.`,
    );
  }
  return normalized;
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

function readLocalGenomeFile(filePath) {
  if (typeof filePath !== 'string' || !filePath.trim()) {
    throw new Error('"filePath" must be a non-empty local file path.');
  }
  if (filePath.includes('\0')) {
    throw new Error('"filePath" must not contain NUL bytes.');
  }
  const resolved = path.resolve(filePath);
  let stats;
  try {
    stats = statSync(resolved);
  } catch {
    throw new Error(`Local genome file not found or unreadable: "${path.basename(resolved)}".`);
  }
  if (!stats.isFile()) {
    throw new Error('Target path is not a regular file.');
  }
  if (stats.size > MAX_GENOME_FILE_BYTES) {
    const actualMb = (stats.size / (1024 * 1024)).toFixed(2);
    throw new Error(
      `Raw genome file (${actualMb} MB) exceeds the 40 MB local safety cap.`,
    );
  }
  return {
    fileName: path.basename(resolved),
    sizeBytes: stats.size,
    text: readFileSync(resolved, 'utf8'),
  };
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
        return makeResult(id, {
          content: [{ type: 'text', text: JSON.stringify({ error: message }, null, 2) }],
          isError: true,
        });
      }
    }

    default:
      if (!hasId) return null;
      return makeError(id, -32601, `Method not found: ${method}`);
  }
}

function writeFrame(response, mode) {
  if (response === null || response === undefined) return;
  const payload = JSON.stringify(response);
  if (mode === 'content-length') {
    const byteLen = Buffer.byteLength(payload, 'utf8');
    process.stdout.write(`Content-Length: ${byteLen}\r\n\r\n${payload}`);
  } else {
    process.stdout.write(`${payload}\n`);
  }
}

function startStdioLoop() {
  let buffer = Buffer.alloc(0);
  let framingMode = 'ndjson';
  let chain = Promise.resolve();

  const enqueuePayload = (rawText, mode) => {
    chain = chain
      .then(async () => {
        let parsed;
        try {
          parsed = JSON.parse(rawText);
        } catch {
          writeFrame(makeError(null, -32700, 'Parse error: invalid JSON payload.'), mode);
          return;
        }
        const response = await handleMcpMessage(parsed);
        writeFrame(response, mode);
      })
      .catch(err => {
        const msg = err instanceof Error ? err.message : String(err);
        writeFrame(makeError(null, -32603, `Internal error: ${msg}`), mode);
      });
  };

  const drainBuffer = () => {
    while (buffer.length > 0) {
      // Skip leading CR/LF bytes between frames
      let offset = 0;
      while (offset < buffer.length && (buffer[offset] === 13 || buffer[offset] === 10)) {
        offset += 1;
      }
      if (offset > 0) {
        buffer = buffer.subarray(offset);
      }
      if (buffer.length === 0) break;

      const headSample = buffer.subarray(0, Math.min(32, buffer.length)).toString('ascii');
      if (/^content-(?:length|type)\s*:/i.test(headSample)) {
        let headerEnd = buffer.indexOf('\r\n\r\n');
        let sepLen = 4;
        if (headerEnd === -1) {
          headerEnd = buffer.indexOf('\n\n');
          sepLen = 2;
        }
        if (headerEnd === -1) break;

        const headerText = buffer.subarray(0, headerEnd).toString('ascii');
        const match = headerText.match(/(?:^|\r?\n)content-length\s*:\s*(\d+)/i);
        if (!match) {
          buffer = buffer.subarray(headerEnd + sepLen);
          writeFrame(makeError(null, -32700, 'Parse error: missing Content-Length header.'), 'content-length');
          continue;
        }
        const contentLength = Number(match[1]);
        if (!Number.isInteger(contentLength) || contentLength < 0 || contentLength > MAX_RPC_FRAME_BYTES) {
          buffer = Buffer.alloc(0);
          writeFrame(makeError(null, -32600, 'Invalid Content-Length frame size.'), 'content-length');
          break;
        }
        const bodyStart = headerEnd + sepLen;
        if (buffer.length < bodyStart + contentLength) break;

        const bodyText = buffer.subarray(bodyStart, bodyStart + contentLength).toString('utf8');
        buffer = buffer.subarray(bodyStart + contentLength);
        framingMode = 'content-length';
        enqueuePayload(bodyText, 'content-length');
        continue;
      }

      // NDJSON line mode
      const nlIdx = buffer.indexOf(10);
      if (nlIdx === -1) break;
      const lineText = buffer.subarray(0, nlIdx).toString('utf8').replace(/\r$/, '').trim();
      buffer = buffer.subarray(nlIdx + 1);
      if (!lineText) continue;
      framingMode = 'ndjson';
      enqueuePayload(lineText, 'ndjson');
    }
  };

  process.stdin.on('data', chunk => {
    const piece = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, 'utf8');
    if (buffer.length + piece.length > MAX_RPC_FRAME_BYTES) {
      buffer = Buffer.alloc(0);
      writeFrame(makeError(null, -32600, 'Input buffer limit exceeded.'), framingMode);
      return;
    }
    buffer = buffer.length === 0 ? piece : Buffer.concat([buffer, piece]);
    drainBuffer();
  });

  process.stdin.on('end', () => {
    const trailing = buffer.toString('utf8').trim();
    if (trailing && !/^content-(?:length|type)\s*:/i.test(trailing)) {
      enqueuePayload(trailing, framingMode);
    }
    buffer = Buffer.alloc(0);
  });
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
