#!/usr/bin/env node
/**
 * Zero-dependency CLI for g25-ancestry-engine.
 * Uses only Node built-ins (node:fs, node:path, node:url) and ../dist/index.js.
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

export const CLI_VERSION = '1.8.0';
export const MAX_GENOME_FILE_BYTES = 40 * 1024 * 1024;
export const MAX_TEXT_FILE_BYTES = 2 * 1024 * 1024;

const VALID_EPOCHS = new Set(['modern', 'medieval', 'migration', 'iron_age', 'copper_bronze']);
const VALID_ANCIENT_EPOCHS = new Set(['medieval', 'migration', 'iron_age', 'copper_bronze']);
const VALID_SCOPES = new Set([
  'europe',
  'mena',
  'south_asia',
  'east_asia',
  'southeast_asia',
  'sub_saharan_africa',
  'americas',
  'global',
]);
const VALID_REGIONS = new Set([
  'europe',
  'mediterranean',
  'mena',
  'south_asia',
  'east_asia',
  'southeast_asia',
  'sub_saharan_africa',
  'americas',
  'world',
]);
const VALID_GRANULARITIES = new Set(['parent', 'subgroup']);
const VALID_HAPLO_GRANULARITIES = new Set(['macro', 'subclade']);
const VALID_PERIODS = new Set(['all', 'modern', 'ancient']);
const VALID_ADC = new Set([0, 0.25, 0.5, 1, 2]);
const VALID_DEMO_PROFILES = new Set([
  'nw_european_m223',
  'balkan_ev13',
  'admixed_eur_eas',
  'admixed_eur_afr',
]);
const VALID_TRAIT_CATEGORIES = new Set([
  'physical',
  'nutrition_fitness',
  'sleep_neuro',
  'pharmacogenomics',
  'health_awareness',
]);

const BOOLEAN_FLAGS = new Set([
  'json',
  'help',
  'h',
  'version',
  'v',
  'include-grid',
  'include-prehistoric',
  'include-periphery',
  'extended',
]);

const GLOBAL_FLAGS = new Set(['json', 'help', 'h', 'version', 'v']);

const COMMAND_ALLOWED_FLAGS = Object.freeze({
  'help': new Set([]),
  'catalog': new Set(['kind', 'scope', 'epoch', 'granularity', 'query', 'limit', 'extended']),
  'list-epochs': new Set(['scope', 'extended']),
  'list-groups': new Set(['epoch', 'granularity', 'scope', 'extended', 'include-periphery']),
  'list-haplogroups': new Set(['granularity', 'scope', 'include-periphery']),
  'list-traits': new Set(['category']),
  'list-historical': new Set([]),
  'territories': new Set(['epoch', 'granularity', 'region', 'scope', 'extended', 'include-periphery']),
  'admixture': new Set(['target', 'scope', 'preset', 'granularity', 'adc', 'exclude', 'add', 'include-periphery']),
  'ghost': new Set(['target', 'subtract', 'scope', 'preset', 'granularity', 'adc', 'exclude', 'add']),
  'closest': new Set(['target', 'period', 'limit', 'query', 'scope', 'extended']),
  'kriging': new Set([
    'target',
    'epoch',
    'region',
    'scope',
    'max-dist',
    'granularity',
    'exclude',
    'include-grid',
    'include-prehistoric',
    'include-periphery',
    'extended',
  ]),
  'pies': new Set([
    'scope',
    'epoch',
    'map-epoch',
    'basis',
    'source-basis',
    'region',
    'granularity',
    'limit',
    'adc',
    'exclude',
    'add',
    'include-periphery',
  ]),
  'ydna': new Set([
    'scope',
    'epoch',
    'region',
    'clades',
    'granularity',
    'include-grid',
    'include-prehistoric',
    'include-periphery',
    'extended',
  ]),
  'migration': new Set([
    'scope',
    'from',
    'to',
    'region',
    'max-vectors',
    'include-grid',
    'include-periphery',
    'group',
    'clades',
    'basis',
    'granularity',
    'adc',
  ]),
  'trait-map': new Set([
    'trait',
    'epoch',
    'region',
    'scope',
    'granularity',
    'include-periphery',
    'include-prehistoric',
    'include-grid',
    'extended',
    'limit',
  ]),
  'gedmatch': new Set(['input', 'file', 'kit']),
  'estimate-ancestry': new Set(['input', 'text', 'label', 'extended']),
  'genome': new Set(['file', 'demo']),
});

const ALL_KNOWN_FLAGS = new Set([
  ...GLOBAL_FLAGS,
  ...Object.values(COMMAND_ALLOWED_FLAGS).flatMap(set => Array.from(set)),
]);

function validateCommandFlags(command, flags) {
  const allowed = Object.hasOwn(COMMAND_ALLOWED_FLAGS, command) ? COMMAND_ALLOWED_FLAGS[command] : null;
  if (!allowed) return;
  for (const key of Object.keys(flags)) {
    if (!GLOBAL_FLAGS.has(key) && !allowed.has(key)) {
      throw new CliError(
        `Unknown flag "--${key}" for command "${command}". Run "help" to inspect allowed flags.`,
        'UNKNOWN_FLAG',
      );
    }
  }
}

class CliError extends Error {
  constructor(message, code = 'INVALID_ARGUMENT', details = undefined) {
    super(message);
    this.name = 'CliError';
    this.code = code;
    this.details = details;
  }
}

function requireEngineExport(name) {
  const val = g25[name];
  if (val === undefined) {
    throw new CliError(
      `Engine dist/index.js does not export "${name}". Rebuild with "npm run build".`,
      'MISSING_EXPORT',
    );
  }
  return val;
}

function parseArgv(argv) {
  const args = Array.isArray(argv) ? argv.map(String) : [];
  let command = '';
  const flags = Object.create(null);
  const positionals = [];

  for (let i = 0; i < args.length; i++) {
    const token = args[i];
    if (!command && !token.startsWith('-')) {
      command = token;
      continue;
    }
    if (token === '-h' || token === '--help') {
      flags.help = true;
      continue;
    }
    if (token === '-v' || token === '--version') {
      flags.version = true;
      continue;
    }
    if (token.startsWith('--')) {
      const eqIdx = token.indexOf('=');
      if (eqIdx > 2) {
        const key = token.slice(2, eqIdx);
        const val = token.slice(eqIdx + 1);
        if (!ALL_KNOWN_FLAGS.has(key)) {
          throw new CliError(`Unknown flag "--${key}". Run "help" to see valid flags.`, 'UNKNOWN_FLAG');
        }
        if (BOOLEAN_FLAGS.has(key)) {
          const norm = val.toLowerCase();
          if (norm === 'true' || norm === '1') {
            flags[key] = true;
          } else if (norm === 'false' || norm === '0') {
            flags[key] = false;
          } else {
            throw new CliError(
              `Invalid boolean value "${val}" for --${key}. Expected true, false, 1, or 0.`,
              'INVALID_BOOLEAN',
            );
          }
        } else {
          flags[key] = val;
        }
      } else {
        const key = token.slice(2);
        if (!ALL_KNOWN_FLAGS.has(key)) {
          throw new CliError(`Unknown flag "--${key}". Run "help" to see valid flags.`, 'UNKNOWN_FLAG');
        }
        if (BOOLEAN_FLAGS.has(key)) {
          flags[key] = true;
        } else {
          if (i + 1 >= args.length) {
            throw new CliError(`Flag "--${key}" requires a value.`, 'MISSING_FLAG_VALUE');
          }
          flags[key] = args[++i];
        }
      }
      continue;
    }
    positionals.push(token);
  }

  return { command: command || (flags.help ? 'help' : ''), flags, positionals };
}

function parseCsvList(raw) {
  if (!raw || typeof raw !== 'string') return [];
  return raw
    .split(',')
    .map(item => item.trim())
    .filter(item => item.length > 0);
}

function validateEnum(value, allowedSet, flagName) {
  if (!allowedSet.has(value)) {
    throw new CliError(
      `Invalid value "${value}" for ${flagName}. Allowed: ${Array.from(allowedSet).join(', ')}.`,
      'INVALID_ENUM',
    );
  }
  return value;
}

function parsePositiveInt(raw, fallback, min, max, flagName) {
  if (raw === undefined || raw === null || raw === '') return fallback;
  const num = Number(raw);
  if (!Number.isInteger(num) || num < min || num > max) {
    throw new CliError(
      `Invalid value "${raw}" for ${flagName}. Expected an integer between ${min} and ${max}.`,
      'INVALID_NUMBER',
    );
  }
  return num;
}

function parseAdc(raw) {
  if (raw === undefined || raw === null || raw === '') return 0;
  const num = Number(raw);
  if (!Number.isFinite(num) || !VALID_ADC.has(num)) {
    throw new CliError(
      `Invalid value "${raw}" for --adc. Allowed: ${Array.from(VALID_ADC).join(', ')}.`,
      'INVALID_ADC',
    );
  }
  return num;
}

function parseMaxDist(raw) {
  if (raw === undefined || raw === null || raw === '') return 0.1;
  const num = Number(raw);
  if (!Number.isFinite(num) || num <= 0 || num > 2) {
    throw new CliError(
      `Invalid value "${raw}" for --max-dist. Expected a number in (0, 2].`,
      'INVALID_NUMBER',
    );
  }
  return num;
}

function validateScope(raw) {
  if (raw === undefined || raw === null || raw === '') return null;
  return validateEnum(raw, VALID_SCOPES, '--scope');
}

function validatePreset(raw, scope = null) {
  const defaultPreset = scope ? g25.getWorldScope(scope).defaultPresetId : 'european_iron_age';
  const presetId = raw || defaultPreset;
  const valid = new Set(g25.G25_MODEL_PRESETS.map(p => p.id));
  if (!valid.has(presetId)) {
    throw new CliError(
      `Invalid preset "${presetId}". Allowed: ${Array.from(valid).join(', ')}.`,
      'INVALID_PRESET',
    );
  }
  return presetId;
}

function readLocalFileSafe(filePath, maxBytes, label) {
  if (!filePath || typeof filePath !== 'string') {
    throw new CliError(`Missing file path for ${label}.`, 'MISSING_FILE');
  }
  if (filePath.includes('\0')) {
    throw new CliError('File path must not contain NUL bytes.', 'INVALID_PATH');
  }
  const resolved = path.resolve(filePath);
  let stats;
  try {
    stats = statSync(resolved);
  } catch {
    throw new CliError(`Cannot read ${label} file: "${filePath}" does not exist or is inaccessible.`, 'FILE_NOT_FOUND');
  }
  if (!stats.isFile()) {
    throw new CliError(`Target path "${filePath}" is not a regular file.`, 'NOT_A_FILE');
  }
  if (stats.size > maxBytes) {
    const capMb = (maxBytes / (1024 * 1024)).toFixed(0);
    const actualMb = (stats.size / (1024 * 1024)).toFixed(2);
    throw new CliError(
      `File "${path.basename(resolved)}" is ${actualMb} MB, exceeding the ${capMb} MB safety cap for ${label}.`,
      'FILE_TOO_LARGE',
      { sizeBytes: stats.size, maxBytes },
    );
  }
  return {
    fileName: path.basename(resolved),
    sizeBytes: stats.size,
    text: readFileSync(resolved, 'utf8'),
  };
}

function resolveTarget(rawTarget, extendedCorpus = null) {
  if (!rawTarget || typeof rawTarget !== 'string' || !rawTarget.trim()) {
    throw new CliError(
      'Missing required --target <g25-line-or-modern-id> (for example --target mod_de_ni or a 25D G25 CSV line).',
      'MISSING_TARGET',
    );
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
    throw new CliError(
      `Could not resolve --target "${needle.slice(0, 60)}" as a population ID or valid 25D G25 line (${errDetail || 'invalid input'}).`,
      'INVALID_TARGET',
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
  const avg = g25.averageVectors(parsed.samples.map(s => s.coords));
  return {
    label: `${parsed.samples[0].label} (avg n=${parsed.samples.length})`,
    coords: avg,
    sourceKind: 'g25',
    id: null,
    looksUnscaled: parsed.unscaledWarning,
  };
}

function inferHaploGranularity(cladeIds, explicitGranularity) {
  if (explicitGranularity) {
    return validateEnum(explicitGranularity, VALID_HAPLO_GRANULARITIES, '--granularity');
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
  const allMacro = cladeIds.every(raw => macroIds.has(resolveId(raw)));
  return allMacro ? 'macro' : 'subclade';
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
    throw new CliError(
      `Unknown ${granularity} Y-DNA clade(s): ${invalid.join(', ')}. Run "list-haplogroups --granularity ${granularity} --scope global" to see valid IDs.`,
      'INVALID_CLADE',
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

function buildUsageText() {
  return [
    `g25-ancestry-engine CLI v${CLI_VERSION} (zero-dependency, 100% local)`,
    '',
    'Usage:',
    '  g25-engine <command> [options] [--json]',
    '  node bin/g25-cli.mjs <command> [options] [--json]',
    '',
    'Commands:',
    '  help                              Show this usage summary',
    '  catalog                           Inspect reference catalogs ([--kind scopes|epochs|groups|trait_maps|modern_populations|ancient_cohorts|stats] [--scope ...] [--epoch ...] [--query ...] [--limit 50] [--extended])',
    '  list-epochs                       List all 5 map epochs with cohort/population counts ([--scope ...] [--extended])',
    '  list-groups                       List comparison groups [--epoch iron_age|all] [--granularity parent|subgroup] [--scope ...] [--include-periphery] [--extended]',
    '  list-haplogroups                  List Y-DNA key entries [--granularity macro|subclade] [--scope europe|mena|south_asia|east_asia|southeast_asia|sub_saharan_africa|americas|global] [--include-periphery]',
    '  list-traits                       List 180 verified trait markers [--category physical|nutrition_fitness|sleep_neuro|pharmacogenomics|health_awareness]',
    '  list-historical                   List all 14 verified peer-reviewed sequenced historical figures',
    '  territories                       Compute People Groups territorial horizons ([--epoch iron_age] [--granularity parent|subgroup] [--region europe] [--scope ...] [--include-periphery] [--extended])',
    '  admixture                         Run 16-run simplex admixture fit (--target <id|g25> [--scope ...] [--preset ...] [--granularity ...] [--adc 0] [--exclude ...] [--add ...] [--include-periphery])',
    '  ghost                             Subtract one component group (--target <id|g25> --subtract <group> [--scope ...] [--preset ...] [--granularity ...] [--adc 0])',
    '  closest                           Rank closest populations (--target <id|g25> [--period all|modern|ancient] [--scope ...] [--limit 10] [--query ...] [--extended])',
    '  kriging                           Run Net Greater Ordinary Kriging heatmap summary (--target <id|g25> [--epoch modern] [--region europe] [--scope ...] [--max-dist 0.1] [--include-periphery] [--include-grid] [--extended])',
    '  pies                              Compute geographic ancestry pies ([--epoch modern] [--basis iron_age] [--region europe] [--scope ...] [--granularity parent|subgroup] [--adc 0] [--include-periphery] [--limit 25])',
    '  ydna                              Compute single/multi-clade Net Greater Y-DNA heatmap ([--clades I1-M253,R1b-U106] [--epoch modern] [--granularity macro|subclade] [--region europe] [--scope ...] [--include-periphery] [--extended])',
    '  migration                         Compute temporal migration flow (--from <epoch> --to <epoch> (--group <name> [--basis <epoch>] [--adc 0] | --clades <csv>) [--region europe] [--scope ...] [--include-periphery])',
    '  trait-map                         Compute geographic & temporal Trait Map Kriging surface and group breakdown ([--trait slc24a5_light_skin] [--epoch modern] [--region europe] [--scope ...] [--granularity parent|subgroup] [--include-periphery] [--include-grid] [--extended] [--limit 15])',
    '  gedmatch                          Convert GEDmatch Eurogenes K13/K15/K36 to simulated G25 ((--input <text> | --file <path>) [--kit A123456])',
    '  estimate-ancestry                 Estimate weighted-average G25 from known ancestry percentages (--input <text> [--label <name>] [--extended])',
    '  genome                            Run 100% local full-genome analysis ((--file <path> | --demo nw_european_m223|balkan_ev13|admixed_eur_eas|admixed_eur_afr))',
    '',
    'Global flags:',
    '  --json                            Emit structured JSON output',
    '  --scope <worldScope>              Filter or default region/preset to a WorldScopeId (europe|mena|south_asia|east_asia|southeast_asia|sub_saharan_africa|americas|global)',
    '  --include-periphery               Include adjacent regional periphery groups/clades/anchors where supported',
    '  --extended                        Load optional regional shard or full extended corpus (18,500+ populations) for catalog/closest/kriging/territories/ydna/trait-map',
    '  --help, -h                        Show usage help',
    '  --version, -v                     Show CLI version',
  ].join('\n');
}

async function cmdListEpochs(flags = {}) {
  const extended = Boolean(flags.extended);
  const scope = validateScope(flags.scope);
  const ext = extended ? await loadExtendedCorpus(scope) : null;
  const rawModern = ext ? ext.ALL_MODERN_POPULATIONS : g25.MODERN_POPULATIONS;
  const rawAncient = ext ? ext.ALL_ANCIENT_COHORTS : g25.ANCIENT_COHORTS;
  const modernPool = scope ? g25.filterModernByScope(rawModern, scope) : rawModern;
  const ancientPool = scope ? g25.filterAncientByScope(rawAncient, scope) : rawAncient;
  const epochs = g25.MAP_EPOCH_METADATA.map(meta => {
    const count =
      meta.id === 'modern'
        ? modernPool.length
        : ancientPool.filter(c => g25.cohortMatchesEpoch(c, meta.id)).length;
    const parentGroups = g25.listEpochGroups(meta.id, 'parent', ancientPool, modernPool, scope ?? undefined).length;
    const subgroupCount = g25.listEpochGroups(meta.id, 'subgroup', ancientPool, modernPool, scope ?? undefined).length;
    return {
      id: meta.id,
      label: meta.label,
      approxDate: meta.approxDate,
      defaultPresetId:
        meta.id === 'modern' ? null : g25.epochToPresetId(meta.id, scope ?? 'europe'),
      cohortCount: count,
      parentGroupCount: parentGroups,
      subgroupCount,
    };
  });
  const data = {
    extended,
    ...(scope ? { scope } : {}),
    count: epochs.length,
    epochs,
    ...(ext ? { extendedStats: ext.EXTENDED_CORPUS_STATS } : {}),
  };
  const lines = [
    `Epochs (5${scope ? `, scope=${scope}` : ''}${extended ? ', extended corpus' : ''}):`,
    ...epochs.map(
      e =>
        `  ${e.id.padEnd(14)} ${e.label.padEnd(42)} cohorts=${String(e.cohortCount).padStart(4)}  preset=${e.defaultPresetId ?? 'none'}`,
    ),
  ];
  return { data, text: lines.join('\n') };
}

async function cmdCatalog(flags) {
  const kind = validateEnum(
    flags.kind ?? 'epochs',
    new Set(['scopes', 'epochs', 'groups', 'trait_maps', 'modern_populations', 'ancient_cohorts', 'stats']),
    '--kind',
  );
  const extended = Boolean(flags.extended);
  const scope = validateScope(flags.scope);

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
    return {
      data: { kind, count: maps.length, traitMaps: maps },
      text: `Trait Maps (${maps.length}):\n${maps.map(m => `  ${m.id.padEnd(26)} ${m.rsid.padEnd(13)} ${m.gene.padEnd(10)} ${m.title}`).join('\n')}`,
    };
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
    return {
      data: { kind, extended, count: scopes.length, scopes },
      text: `World scopes (${scopes.length}):\n${scopes.map(s => `  ${s.id.padEnd(20)} ${s.label.padEnd(28)} mod=${String(s.modernCount).padStart(4)} anc=${String(s.ancientCount).padStart(4)} preset=${s.defaultPresetId}`).join('\n')}`,
    };
  }
  if (kind === 'epochs') return cmdListEpochs(flags);
  if (kind === 'groups') return cmdListGroups(flags);
  if (kind === 'stats') {
    const shards = await loadShardsModule();
    const data = {
      kind,
      extended: true,
      stats: shards.SHARD_COMBINED_STATS,
      manifest: shards.CORPUS_SHARD_MANIFEST,
    };
    const st = shards.SHARD_COMBINED_STATS;
    const text = `Extended corpus: ${st.totalCombinedCount} total (${st.totalModernCount} modern, ${st.totalAncientCount} ancient, n=${st.totalIndividuals})`;
    return { data, text };
  }
  const ext = extended ? await loadExtendedCorpus(scope) : null;
  const rawModern = ext ? ext.ALL_MODERN_POPULATIONS : g25.MODERN_POPULATIONS;
  const rawAncient = ext ? ext.ALL_ANCIENT_COHORTS : g25.ANCIENT_COHORTS;
  const modernPool = scope ? g25.filterModernByScope(rawModern, scope) : rawModern;
  const ancientPool = scope ? g25.filterAncientByScope(rawAncient, scope) : rawAncient;
  const query = typeof flags.query === 'string' ? g25.foldSearchText(flags.query.trim()) : '';
  const limit = parsePositiveInt(flags.limit, 50, 1, 500, '--limit');
  if (kind === 'modern_populations') {
    const filtered = query
      ? modernPool.filter(p =>
          g25.foldSearchText(`${p.id} ${p.display} ${p.country} ${p.macroGroup} ${p.subgroup ?? ''}`).includes(query),
        )
      : modernPool;
    const rows = filtered.slice(0, limit).map(p => ({
      id: p.id,
      display: p.display,
      country: p.country,
      macroGroup: p.macroGroup,
      subgroup: p.subgroup ?? null,
      worldScope: p.worldScope ?? null,
      lat: p.lat,
      lon: p.lon,
      n: p.n ?? null,
      citationId: p.citationId ?? null,
    }));
    return {
      data: { kind, extended, ...(scope ? { scope } : {}), total: filtered.length, returned: rows.length, populations: rows },
      text: `Modern populations (${extended ? 'extended' : 'core'}: showing ${rows.length}/${filtered.length}):\n${rows.map(r => `  ${r.id.padEnd(28)} ${r.display} [${r.country}, ${r.macroGroup}]`).join('\n')}`,
    };
  }
  // ancient_cohorts
  const epochFilter = flags.epoch
    ? validateEnum(flags.epoch, VALID_ANCIENT_EPOCHS, '--epoch')
    : null;
  const byEra = epochFilter
    ? ancientPool.filter(c => g25.cohortMatchesEpoch(c, epochFilter))
    : ancientPool;
  const filtered = query
    ? byEra.filter(c =>
        g25.foldSearchText(`${c.id} ${c.display} ${c.region} ${c.parentGroup} ${c.subgroup}`).includes(query),
      )
    : byEra;
  const rows = filtered.slice(0, limit).map(c => ({
    id: c.id,
    display: c.display,
    region: c.region,
    parentGroup: c.parentGroup,
    subgroup: c.subgroup,
    epoch: c.epoch ?? null,
    worldScope: c.worldScope ?? null,
    n: c.n,
    citationId: c.citationId,
  }));
  return {
    data: { kind, extended, ...(scope ? { scope } : {}), epoch: epochFilter ?? 'all', total: filtered.length, returned: rows.length, cohorts: rows },
    text: `Ancient cohorts (${extended ? 'extended' : 'core'}: showing ${rows.length}/${filtered.length}):\n${rows.map(r => `  ${r.id.padEnd(32)} ${r.display} [${r.region}, ${r.parentGroup}]`).join('\n')}`,
  };
}

async function cmdListGroups(flags) {
  const epochRaw = flags.epoch ?? 'iron_age';
  const granularity = validateEnum(flags.granularity ?? 'parent', VALID_GRANULARITIES, '--granularity');
  const scope = validateScope(flags.scope);
  const includePeriphery = Boolean(flags['include-periphery']);
  const extended = Boolean(flags.extended);
  const ext = extended ? await loadExtendedCorpus(scope, includePeriphery) : null;
  const modernPool = ext ? ext.ALL_MODERN_POPULATIONS : g25.MODERN_POPULATIONS;
  const ancientPool = ext ? ext.ALL_ANCIENT_COHORTS : g25.ANCIENT_COHORTS;
  let groups;
  if (epochRaw === 'all') {
    const scopedAncient = scope ? g25.filterAncientByScope(ancientPool, scope, includePeriphery) : ancientPool;
    groups = g25.listAvailableGroups(granularity, scopedAncient);
  } else {
    const epoch = validateEnum(epochRaw, VALID_EPOCHS, '--epoch');
    groups = g25.listEpochGroups(epoch, granularity, ancientPool, modernPool, scope ?? undefined, includePeriphery);
  }
  const data = {
    extended,
    includePeriphery,
    ...(scope ? { scope } : {}),
    epoch: epochRaw,
    granularity,
    count: groups.length,
    groups,
  };
  const lines = [
    `Comparison groups (epoch=${epochRaw}, granularity=${granularity}${scope ? `, scope=${scope}` : ''}, total=${groups.length}${includePeriphery ? ', +periphery' : ''}${extended ? ', extended' : ''}):`,
    ...groups.map(
      g =>
        `  ${g.group.padEnd(32)} parent=${g.parentGroup.padEnd(24)} cohorts=${String(g.cohortCount).padStart(3)}  n=${g.sampleCount}`,
    ),
  ];
  return { data, text: lines.join('\n') };
}

function cmdListHaplogroups(flags) {
  const granularity = validateEnum(flags.granularity ?? 'macro', VALID_HAPLO_GRANULARITIES, '--granularity');
  const scope = validateScope(flags.scope) ?? 'europe';
  const includePeriphery = Boolean(flags['include-periphery']);
  const entries = g25.getHaplogroupKey(granularity, scope, includePeriphery).map(e => ({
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
  const data = {
    granularity,
    scope,
    includePeriphery,
    count: entries.length,
    caveat: g25.YDNA_INTERPRETIVE_CAVEAT,
    haplogroups: entries,
  };
  const lines = [
    `Y-DNA Haplogroups (granularity=${granularity}, scope=${scope}${includePeriphery ? ', +periphery' : ''}, total=${entries.length}):`,
    ...entries.map(
      e =>
        `  ${e.id.padEnd(14)} ${e.color}  ${e.label.padEnd(28)} [${e.synonyms.slice(0, 3).join(', ')}]`,
    ),
  ];
  return { data, text: lines.join('\n') };
}

function cmdListTraits(flags) {
  const catalog = requireEngineExport('TRAITS_CATALOG');
  const category = flags.category
    ? validateEnum(flags.category, VALID_TRAIT_CATEGORIES, '--category')
    : null;
  const filtered = category ? catalog.filter(t => t.category === category) : catalog;
  const traits = filtered.map(t => ({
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
  }));
  const data = {
    category: category ?? 'all',
    count: traits.length,
    traits,
  };
  const lines = [
    `Traits catalog (category=${category ?? 'all'}, total=${traits.length}):`,
    ...traits.map(
      t =>
        `  ${t.rsid.padEnd(13)} ${t.gene.padEnd(12)} ${t.parentDomain.padEnd(28)} ${t.title}`,
    ),
  ];
  return { data, text: lines.join('\n') };
}

function cmdAdmixture(flags) {
  const target = resolveTarget(flags.target);
  const scope = validateScope(flags.scope);
  const preset = validatePreset(flags.preset, scope);
  const granularity = validateEnum(flags.granularity ?? 'parent', VALID_GRANULARITIES, '--granularity');
  const adc = parseAdc(flags.adc);
  const excludedGroups = parseCsvList(flags.exclude);
  const includePeriphery = Boolean(flags['include-periphery']);
  const explicitAdded = parseCsvList(flags.add);
  const peripheryAdded = includePeriphery
    ? resolvePeripheryAddedGroups(preset, granularity, scope, excludedGroups)
    : [];
  const addedGroups = [...new Set([...explicitAdded, ...peripheryAdded])];

  const bundle = g25.buildCustomPresetSources(preset, granularity, {
    excludedGroups,
    addedGroups,
  });
  if (bundle.sources.length === 0) {
    throw new CliError(
      'No source cohorts remain after applying --exclude / --add filters.',
      'EMPTY_SOURCES',
    );
  }

  const fit = g25.fitAdmixture(bundle.sources, target.coords, target.label, adc, bundle.groupOrder);
  const sortedShares = [...fit.shares].sort((a, b) => b.share - a.share);

  let diff = null;
  if (bundle.removedGroups.length > 0 || bundle.addedGroups.length > 0) {
    const baseBundle = g25.buildPresetSources(preset, granularity);
    const baseFit = g25.fitAdmixture(
      baseBundle.sources,
      target.coords,
      target.label,
      adc,
      baseBundle.groupOrder,
    );
    diff = g25.compareAdmixtureFits(baseFit, fit);
  }

  const data = {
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
    shares: sortedShares.map(s => ({
      group: s.group,
      share: Number(s.share.toFixed(6)),
      pct: Number((s.share * 100).toFixed(2)),
      sampleCount: s.sampleCount,
    })),
    topSamples: fit.sampleWeights.slice(0, 10).map(item => ({
      id: item.sample.id,
      label: item.sample.label,
      group: item.sample.group,
      weight: Number(item.weight.toFixed(6)),
    })),
    ...(diff ? { diff } : {}),
  };

  const lines = [
    `Target: ${target.label}${target.looksUnscaled ? ' [WARNING: coordinates look unscaled]' : ''}`,
    `Model: ${preset} (${granularity}, ADC=${adc}x)`,
    `Distance: ${(fit.distance * 100).toFixed(4)}% (${fit.distance.toFixed(6)})`,
    ...sortedShares
      .filter(s => s.share >= 0.0005)
      .map(s => `  ${(s.share * 100).toFixed(1).padStart(5)}%  ${s.group}`),
  ];
  return { data, text: lines.join('\n') };
}

function cmdGhost(flags) {
  const target = resolveTarget(flags.target);
  const subtractGroup = typeof flags.subtract === 'string' ? flags.subtract.trim() : '';
  if (!subtractGroup) {
    throw new CliError('Missing required --subtract <group> flag.', 'MISSING_SUBTRACT_GROUP');
  }
  const scope = validateScope(flags.scope);
  const preset = validatePreset(flags.preset, scope);
  const granularity = validateEnum(flags.granularity ?? 'parent', VALID_GRANULARITIES, '--granularity');
  const adc = parseAdc(flags.adc);
  const excludedGroups = parseCsvList(flags.exclude);
  const addedGroups = parseCsvList(flags.add);

  const bundle = g25.buildCustomPresetSources(preset, granularity, {
    excludedGroups,
    addedGroups,
  });
  if (bundle.sources.length === 0) {
    throw new CliError('No source cohorts available for ghost calculation.', 'EMPTY_SOURCES');
  }

  const baseFit = g25.fitAdmixture(bundle.sources, target.coords, target.label, adc, bundle.groupOrder);
  const outcome = g25.computeGhostProfile(bundle.sources, baseFit, target.coords, subtractGroup, adc);

  if (!outcome.ok) {
    throw new CliError(
      `Ghost subtraction failed for "${subtractGroup}": ${outcome.reason} (share=${(outcome.share * 100).toFixed(2)}%).`,
      `GHOST_${outcome.reason.toUpperCase()}`,
      { reason: outcome.reason, share: outcome.share, availableGroups: bundle.activeGroups },
    );
  }

  const ghostG25Line = g25.formatG25Line(outcome.ghostLabel, outcome.ghostCoords, 6);
  const ghostShares = [...outcome.ghostFit.shares]
    .sort((a, b) => b.share - a.share)
    .map(s => ({
      group: s.group,
      share: Number(s.share.toFixed(6)),
      pct: Number((s.share * 100).toFixed(2)),
      sampleCount: s.sampleCount,
    }));

  const data = {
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
    ghostG25Line,
    ghostCoords: outcome.ghostCoords,
    ghostShares,
  };

  const lines = [
    `Target: ${target.label}`,
    `Subtracted: ${outcome.subtractedGroup} (${(outcome.subtractedShare * 100).toFixed(1)}%)`,
    `Ghost Label: ${outcome.ghostLabel}`,
    `Ghost Distance: ${(outcome.ghostFit.distance * 100).toFixed(4)}% (${outcome.ghostFit.distance.toFixed(6)})`,
    ...ghostShares
      .filter(s => s.share >= 0.0005)
      .map(s => `  ${s.pct.toFixed(1).padStart(5)}%  ${s.group}`),
    '',
    ghostG25Line,
  ];
  return { data, text: lines.join('\n') };
}

async function cmdClosest(flags) {
  const extended = Boolean(flags.extended);
  const scope = validateScope(flags.scope);
  const ext = extended ? await loadExtendedCorpus(scope) : null;
  const target = resolveTarget(flags.target, ext);
  const period = validateEnum(flags.period ?? 'all', VALID_PERIODS, '--period');
  const limit = parsePositiveInt(flags.limit, 10, 1, 500, '--limit');
  const query = typeof flags.query === 'string' ? flags.query.trim() : '';

  const rawModern = ext ? ext.ALL_MODERN_POPULATIONS : g25.MODERN_POPULATIONS;
  const rawAncient = ext ? ext.ALL_ANCIENT_COHORTS : g25.ANCIENT_COHORTS;
  const modPool = scope ? g25.filterModernByScope(rawModern, scope) : rawModern;
  const ancPool = scope ? g25.filterAncientByScope(rawAncient, scope) : rawAncient;
  const references = g25.buildDefaultReferenceList(modPool, ancPool);
  const matches = g25.computeClosestPopulations(target.coords, references, {
    period,
    query: query || undefined,
    limit,
  });

  const rows = matches.map((m, idx) => ({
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
  }));

  const data = {
    target: target.label,
    extended,
    corpusSize: references.length,
    period,
    query: query || null,
    limit,
    count: rows.length,
    matches: rows,
  };

  const lines = [
    `Closest populations for ${target.label} (period=${period}${extended ? ', extended' : ''}${query ? `, query="${query}"` : ''}):`,
    ...rows.map(
      r =>
        `  ${String(r.rank).padStart(2)}. ${r.distance.toFixed(6)}  ${r.display} [${r.country}, ${r.kind}]`,
    ),
  ];
  return { data, text: lines.join('\n') };
}

async function cmdKriging(flags) {
  const extended = Boolean(flags.extended);
  const scope = validateScope(flags.scope);
  const epoch = validateEnum(flags.epoch ?? 'modern', VALID_EPOCHS, '--epoch');
  const defaultRegion = scope ? g25.getWorldScope(scope).defaultRegion : 'europe';
  const region = validateEnum(flags.region ?? defaultRegion, VALID_REGIONS, '--region');
  const maxDist = parseMaxDist(flags['max-dist']);
  const granularity = validateEnum(flags.granularity ?? 'parent', VALID_GRANULARITIES, '--granularity');
  const excludedGroups = parseCsvList(flags.exclude);
  const includeGrid = Boolean(flags['include-grid']);
  const includePrehistoric = Boolean(flags['include-prehistoric']);
  const includePeriphery = Boolean(flags['include-periphery']);
  const ext = extended ? await loadExtendedCorpusForRegion(region, scope, includePeriphery) : null;
  const target = resolveTarget(flags.target, ext);

  const grid = g25.computeEpochKrigingHeatmap(target.coords, epoch, region, maxDist, {
    granularity,
    excludedGroups,
    includePrehistoric,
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

  const data = {
    target: target.label,
    extended,
    includePeriphery,
    epoch,
    region: grid.region,
    maxDist,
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
    ...(includeGrid
      ? {
          values: Array.from(grid.values, v => (Number.isFinite(v) ? Number(v.toFixed(6)) : null)),
          landMask: Array.from(grid.landMask),
        }
      : {}),
  };

  const lines = [
    `Kriging summary for ${target.label} (epoch=${epoch}, region=${grid.region}${extended ? ', extended' : ''}, ${grid.cols}x${grid.rows}, ${grid.elapsedMs} ms)`,
    `Distance range: min=${grid.minDist.toFixed(6)}, max=${grid.maxDist.toFixed(6)}, contours=${grid.contours.length} (step=${grid.contourStep})`,
    'Nearest 12 anchors:',
    ...nearestAnchors.map(
      (a, idx) =>
        `  ${String(idx + 1).padStart(2)}. ${a.distance.toFixed(6)}  ${a.display} (${a.country}) [${a.lat.toFixed(2)}, ${a.lon.toFixed(2)}]`,
    ),
  ];
  return { data, text: lines.join('\n') };
}

function cmdPies(flags) {
  const scope = validateScope(flags.scope);
  const epoch = validateEnum(flags.epoch ?? flags['map-epoch'] ?? 'modern', VALID_EPOCHS, '--epoch');
  const basis = validateEnum(flags.basis ?? flags['source-basis'] ?? 'iron_age', VALID_EPOCHS, '--basis');
  const defaultRegion = scope ? g25.getWorldScope(scope).defaultRegion : 'europe';
  const region = validateEnum(flags.region ?? defaultRegion, VALID_REGIONS, '--region');
  const granularity = validateEnum(flags.granularity ?? 'parent', VALID_GRANULARITIES, '--granularity');
  const limit = parsePositiveInt(flags.limit, 25, 1, 500, '--limit');
  const adcPenalty = parseAdc(flags.adc);
  const excludedGroups = parseCsvList(flags.exclude);
  const addedGroups = parseCsvList(flags.add);
  const includePeriphery = Boolean(flags['include-periphery']);

  const allPoints = g25.computeMapAncestryPies(epoch, basis, region, {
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

  const data = {
    mapEpoch: epoch,
    sourceBasis: basis,
    region,
    granularity,
    includePeriphery,
    totalPoints: allPoints.length,
    returnedPoints: points.length,
    points,
  };

  const lines = [
    `Ancestry pies (epoch=${epoch}, basis=${basis}, region=${region}, granularity=${granularity}, showing ${points.length}/${allPoints.length}):`,
    ...points.map(p => {
      const top = p.slices
        .slice(0, 3)
        .map(s => `${s.key} ${s.pct.toFixed(1)}%`)
        .join(', ');
      return `  ${p.display.padEnd(36)} dist=${p.distance.toFixed(4)}  ${top}`;
    }),
  ];
  return { data, text: lines.join('\n') };
}

async function cmdYdna(flags) {
  const scope = validateScope(flags.scope);
  const epoch = validateEnum(flags.epoch ?? 'modern', VALID_EPOCHS, '--epoch');
  const defaultRegion = scope ? g25.getWorldScope(scope).defaultRegion : 'europe';
  const region = validateEnum(flags.region ?? defaultRegion, VALID_REGIONS, '--region');
  const includePeriphery = Boolean(flags['include-periphery']);
  const extended = Boolean(flags.extended);
  const rawClades = parseCsvList(flags.clades);
  const granularity = inferHaploGranularity(rawClades, flags.granularity);
  const defaultClades = scope
    ? g25.getHaplogroupKey(granularity, scope, includePeriphery).slice(0, 4).map(k => k.id)
    : granularity === 'macro'
      ? ['R1b']
      : ['I1-M253', 'R1b-U106', 'I2a2a-M223', 'R1a-Z284'];
  const cladeIds = validateCladeIds(rawClades.length > 0 ? rawClades : defaultClades, granularity);
  const includeGrid = Boolean(flags['include-grid']);
  const includePrehistoric = Boolean(flags['include-prehistoric']);
  const ext = extended ? await loadExtendedCorpusForRegion(region, scope, includePeriphery) : null;

  const res = g25.computeMultiHaplogroupKriging(cladeIds, epoch, granularity, region, {
    includePrehistoric,
    ...(ext ? { extraModern: ext.EXTENDED_MODERN_POPULATIONS, extraAncient: ext.EXTENDED_ANCIENT_COHORTS } : {}),
  });
  const cladeSet = new Set(res.cladeIds);
  const stats = summarizeGridField(res.values, res.landMask);

  const rankedPoints = res.points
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
    .sort((a, b) => b.combinedShare - a.combinedShare);

  const topPoints = rankedPoints.slice(0, 15);
  const data = {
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
    ...(includeGrid
      ? {
          values: Array.from(res.values, v => (Number.isFinite(v) ? Number(v.toFixed(5)) : null)),
          landMask: Array.from(res.landMask),
        }
      : {}),
  };

  const lines = [
    `Y-DNA heatmap: ${res.cladeId} (epoch=${res.epoch}, granularity=${res.granularity}, region=${res.region}, ${res.elapsedMs} ms)`,
    `Frequency range: ${(res.minFreq * 100).toFixed(1)}% to ${(res.maxFreq * 100).toFixed(1)}%, contours=${res.contours.length}`,
    'Top 15 points by combined share:',
    ...topPoints.map(
      (p, idx) =>
        `  ${String(idx + 1).padStart(2)}. ${p.combinedPct.toFixed(1).padStart(5)}%  ${p.display} (${p.country})`,
    ),
  ];
  return { data, text: lines.join('\n') };
}

function cmdListHistorical() {
  const figs = requireEngineExport('HISTORICAL_FIGURES');
  const note = requireEngineExport('HISTORICAL_FIGURES_SCHOLARLY_NOTE');
  const items = figs.map(f => ({
    id: f.id,
    name: f.name,
    era: f.era,
    dateRange: f.dateRange,
    region: f.region,
    sampleCode: f.sampleCode,
    yHaplogroup: f.yHaplogroup,
    mtDna: f.mtDna,
    citationId: f.citationId,
  }));
  const lines = items.map(f => `- ${f.id}: ${f.name} (${f.dateRange}, ${f.yHaplogroup})`);
  return {
    data: { count: items.length, note, figures: items },
    text: `Verified Historical Figures (${items.length}):\n${lines.join('\n')}`,
  };
}

async function cmdTerritories(flags) {
  const computePeopleGroupTerritories = requireEngineExport('computePeopleGroupTerritories');
  const extended = Boolean(flags.extended);
  const includePeriphery = Boolean(flags['include-periphery']);
  const scope = validateScope(flags.scope);
  const epoch = validateEnum(flags.epoch ?? 'iron_age', VALID_EPOCHS, '--epoch');
  const granularity = validateEnum(flags.granularity ?? 'parent', VALID_GRANULARITIES, '--granularity');
  const defaultRegion = scope ? g25.getWorldScope(scope).defaultRegion : 'europe';
  const region = validateEnum(flags.region ?? defaultRegion, VALID_REGIONS, '--region');
  const ext = extended ? await loadExtendedCorpusForRegion(region, scope, includePeriphery) : null;
  const grid = computePeopleGroupTerritories(epoch, granularity, region, {
    gridSize: { cols: 84, rows: 54 },
    ...(scope ? { worldScope: scope } : {}),
    includePeriphery,
    ...(ext ? { cohorts: ext.ALL_ANCIENT_COHORTS, populations: ext.ALL_MODERN_POPULATIONS } : {}),
  });
  const data = {
    extended,
    includePeriphery,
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
  const lines = data.groups.map(
    g => `- ${g.key}: ${g.siteCount} sites (n=${g.totalN}) @ (${g.centroidLat}, ${g.centroidLon})`,
  );
  return {
    data,
    text: `People Groups Territories (${epoch}, ${granularity}, ${region}): ${data.groupCount} groups, ${data.boundarySegments} boundary segments\n${lines.join('\n')}`,
  };
}

function cmdMigration(flags) {
  const computeMigrationFlow = requireEngineExport('computeMigrationFlow');
  if (!flags.from || !flags.to) {
    throw new CliError(
      'Missing required --from <epoch> and --to <epoch> flags.',
      'MISSING_EPOCHS',
    );
  }
  const scope = validateScope(flags.scope);
  const fromEpoch = validateEnum(flags.from, VALID_EPOCHS, '--from');
  const toEpoch = validateEnum(flags.to, VALID_EPOCHS, '--to');
  const defaultRegion = scope ? g25.getWorldScope(scope).defaultRegion : 'europe';
  const region = validateEnum(flags.region ?? defaultRegion, VALID_REGIONS, '--region');
  const effectiveScope = scope ?? (VALID_SCOPES.has(region) ? region : undefined);
  const maxVectors = parsePositiveInt(flags['max-vectors'], 12, 3, 24, '--max-vectors');
  const includeGrid = Boolean(flags['include-grid']);
  const includePeriphery = Boolean(flags['include-periphery']);

  const groupName = typeof flags.group === 'string' ? flags.group.trim() : '';
  const cladesList = parseCsvList(flags.clades);

  if ((groupName && cladesList.length > 0) || (!groupName && cladesList.length === 0)) {
    throw new CliError(
      'Provide exactly one migration target: either --group <name> [--basis <epoch>] OR --clades <csv>.',
      'INVALID_MIGRATION_TARGET',
    );
  }

  let target;
  if (groupName) {
    const sourceBasis = validateEnum(flags.basis ?? fromEpoch, VALID_EPOCHS, '--basis');
    let granularity;
    if (flags.granularity) {
      granularity = validateEnum(flags.granularity, VALID_GRANULARITIES, '--granularity');
    } else {
      const parentSet = new Set(g25.listEpochGroups(sourceBasis, 'parent', g25.ANCIENT_COHORTS, g25.MODERN_POPULATIONS, effectiveScope, includePeriphery).map(g => g.group));
      const subSet = new Set(g25.listEpochGroups(sourceBasis, 'subgroup', g25.ANCIENT_COHORTS, g25.MODERN_POPULATIONS, effectiveScope, includePeriphery).map(g => g.group));
      if (parentSet.has(groupName)) granularity = 'parent';
      else if (subSet.has(groupName)) granularity = 'subgroup';
      else {
        throw new CliError(
          `Unknown group "${groupName}" for basis epoch "${sourceBasis}". Run "list-groups --epoch ${sourceBasis} --granularity subgroup" to inspect valid groups.`,
          'INVALID_GROUP',
        );
      }
    }
    const validGroups = new Set(g25.listEpochGroups(sourceBasis, granularity, g25.ANCIENT_COHORTS, g25.MODERN_POPULATIONS, effectiveScope, includePeriphery).map(g => g.group));
    if (!validGroups.has(groupName)) {
      throw new CliError(
        `Group "${groupName}" is not present in basis epoch "${sourceBasis}" at granularity "${granularity}".`,
        'INVALID_GROUP',
      );
    }
    const adcPenalty = parseAdc(flags.adc);
    target = { kind: 'ancestry', sourceBasis, group: groupName, granularity, adcPenalty };
  } else {
    const granularity = inferHaploGranularity(cladesList, flags.granularity);
    const validated = validateCladeIds(cladesList, granularity);
    target = { kind: 'ydna', cladeIds: validated, granularity };
  }

  const res = computeMigrationFlow(fromEpoch, toEpoch, target, region, {
    maxVectors,
    includePeriphery,
    ...(effectiveScope ? { worldScope: effectiveScope } : {}),
  });
  const data = {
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
    ...(includeGrid
      ? {
          deltaValues: Array.from(res.deltaValues, v => (Number.isFinite(v) ? Number(v.toFixed(5)) : null)),
          landMask: Array.from(res.landMask),
        }
      : {}),
  };

  const lines = [
    `Migration flow: ${res.targetLabel} (${res.fromEpoch} -> ${res.toEpoch}, region=${res.region}, ${res.elapsedMs} ms)`,
    `Delta range: ${(res.minDelta * 100).toFixed(1)}% to +${(res.maxDelta * 100).toFixed(1)}%, vectors=${res.vectors.length}`,
    'Source cores:',
    ...res.sourceCores.map(c => `  ${(c.share * 100).toFixed(1).padStart(5)}%  ${c.label}`),
    'Expansion vectors:',
    ...res.vectors.map(
      v =>
        `  ${v.fromLabel} -> ${v.toLabel} (delta +${(v.deltaShare * 100).toFixed(1)}%, to ${(v.toShare * 100).toFixed(1)}%)`,
    ),
  ];
  return { data, text: lines.join('\n') };
}

async function cmdTraitMap(flags) {
  const getTraitMapDescriptor = requireEngineExport('getTraitMapDescriptor');
  const computeTraitMapSurface = requireEngineExport('computeTraitMapSurface');
  const computeTraitGroupBreakdown = requireEngineExport('computeTraitGroupBreakdown');
  const catalog = requireEngineExport('TRAIT_MAP_CATALOG');

  if (flags.trait !== undefined && typeof flags.trait !== 'string') {
    throw new CliError('Flag --trait requires a string value.', 'INVALID_TRAIT_MAP');
  }
  const traitId = flags.trait === undefined ? catalog[0].id : flags.trait.trim();
  const descriptor = traitId ? getTraitMapDescriptor(traitId) : undefined;
  if (!descriptor) {
    throw new CliError(
      `Unknown --trait "${flags.trait ?? ''}". Allowed: ${catalog.map(t => t.id).join(', ')}.`,
      'INVALID_TRAIT_MAP',
    );
  }

  const scope = validateScope(flags.scope);
  const epoch = validateEnum(flags.epoch ?? 'modern', VALID_EPOCHS, '--epoch');
  const defaultRegion = scope ? g25.getWorldScope(scope).defaultRegion : 'europe';
  const region = validateEnum(flags.region ?? defaultRegion, VALID_REGIONS, '--region');
  const effectiveScope = scope ?? (VALID_SCOPES.has(region) ? region : 'global');
  const granularity = validateEnum(flags.granularity ?? 'parent', VALID_GRANULARITIES, '--granularity');
  const includePeriphery = Boolean(flags['include-periphery']);
  const includePrehistoric = Boolean(flags['include-prehistoric']);
  const includeGrid = Boolean(flags['include-grid']);
  const extended = Boolean(flags.extended);
  const limit = parsePositiveInt(flags.limit, 15, 1, 200, '--limit');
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

  const topPoints = surface.points.slice(0, limit).map(p => ({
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
  }));

  const data = {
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
    topPoints,
    groups: breakdown.groups,
    citationIds: surface.citationIds,
    methodologyNote: surface.methodologyNote,
    elapsedMs: surface.elapsedMs,
    ...(includeGrid
      ? {
          values: Array.from(surface.values, v => (Number.isFinite(v) ? Number(v.toFixed(5)) : null)),
          landMask: Array.from(surface.landMask),
        }
      : {}),
  };

  const lines = [
    `Trait Map: ${surface.title} [${surface.rsid}-${surface.derivedAllele}, ${surface.gene}] (epoch=${surface.epoch}, region=${surface.region}, ${surface.elapsedMs} ms)`,
    `Derived allele frequency range: ${(surface.minFreq * 100).toFixed(1)}% to ${(surface.maxFreq * 100).toFixed(1)}%, contours=${surface.contours.length}, envelopeAnchors=${surface.envelopeAnchorCount}`,
    `Group breakdown (${granularity}, n=${breakdown.groups.length}):`,
    ...breakdown.groups.slice(0, 12).map(g => {
      const deltaStr =
        g.deltaFromPrevEpoch !== null
          ? ` (delta ${g.deltaFromPrevEpoch >= 0 ? '+' : ''}${(g.deltaFromPrevEpoch * 100).toFixed(1)}% vs ${g.prevEpoch})`
          : '';
      return `  ${(g.meanFreq * 100).toFixed(1).padStart(5)}%  ${g.group} [cohorts=${g.cohortCount}, n=${g.sampleCount}]${deltaStr}`;
    }),
  ];
  return { data, text: lines.join('\n') };
}

function cmdGedmatch(flags) {
  const parseGedmatchAdmixture = requireEngineExport('parseGedmatchAdmixture');
  const convertGedmatchToSimulatedG25 = requireEngineExport('convertGedmatchToSimulatedG25');

  const hasInput = typeof flags.input === 'string' && flags.input.length > 0;
  const hasFile = typeof flags.file === 'string' && flags.file.length > 0;
  if ((hasInput && hasFile) || (!hasInput && !hasFile)) {
    throw new CliError(
      'Provide exactly one of --input <text> or --file <path> for gedmatch conversion.',
      'INVALID_GEDMATCH_INPUT',
    );
  }

  const rawText = hasFile
    ? readLocalFileSafe(flags.file, MAX_TEXT_FILE_BYTES, 'GEDmatch admixture').text
    : flags.input;
  const kitNumber = typeof flags.kit === 'string' ? flags.kit : undefined;

  const parsed = parseGedmatchAdmixture(rawText, kitNumber);
  if (!parsed.ok) {
    throw new CliError(parsed.detail, `GEDMATCH_${parsed.reason.toUpperCase()}`, {
      reason: parsed.reason,
    });
  }

  const sim = convertGedmatchToSimulatedG25(parsed);
  const data = {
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

  const lines = [
    `Calculator: ${sim.calculator} (sum=${parsed.rawSum}%)`,
    `Label: ${sim.label} [SIMULATED G25]`,
    `Top components: ${sim.topComponents.map(c => `${c.name} ${c.pct.toFixed(1)}%`).join(', ')}`,
    '',
    sim.g25Line,
    '',
    `Note: ${sim.disclaimer}`,
  ];
  return { data, text: lines.join('\n') };
}

async function cmdEstimateAncestry(flags) {
  const estimateG25FromAncestryText = requireEngineExport('estimateG25FromAncestryText');
  const rawText = typeof flags.input === 'string' && flags.input.trim()
    ? flags.input.trim()
    : typeof flags.text === 'string' && flags.text.trim()
      ? flags.text.trim()
      : '';
  if (!rawText) {
    throw new CliError(
      'Provide --input "<ancestry mix>" (for example: --input "25% Irish 75% ashkenazi jewish").',
      'MISSING_ANCESTRY_INPUT',
    );
  }
  const extended = Boolean(flags.extended);
  const ext = extended ? await loadExtendedCorpus() : null;
  const populations = ext ? ext.ALL_MODERN_POPULATIONS : g25.MODERN_POPULATIONS;
  const label = typeof flags.label === 'string' && flags.label.trim() ? flags.label.trim() : undefined;
  const res = estimateG25FromAncestryText(rawText, populations, label);
  if (!res.ok) {
    throw new CliError(res.warnings.join(' ') || 'Could not estimate G25 coordinates.', 'ESTIMATE_FAILED', {
      unresolved: res.unresolved.map(u => ({ query: u.rawQuery, suggestions: u.suggestions })),
    });
  }
  const data = {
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
  const lines = [
    `Estimated G25: ${res.label} (sum=${res.matchedWeightSum}%${res.normalized ? ', normalized to 100%' : ''})`,
    ...data.matches.map(m =>
      m.matched
        ? `  ${m.normalizedPct.toFixed(1).padStart(5)}%  ${m.display} [${m.matchTier}]${m.resolutionNote ? ` - ${m.resolutionNote}` : ''}`
        : `  UNRESOLVED: ${m.query} (${m.error})`,
    ),
    '',
    res.formattedG25Line,
  ];
  return { data, text: lines.join('\n') };
}

function cmdGenome(flags) {
  const analyzeFullGenomeText = requireEngineExport('analyzeFullGenomeText');
  const generateSyntheticDemoGenome = requireEngineExport('generateSyntheticDemoGenome');

  const hasFile = typeof flags.file === 'string' && flags.file.length > 0;
  const hasDemo = typeof flags.demo === 'string' && flags.demo.length > 0;
  if ((hasFile && hasDemo) || (!hasFile && !hasDemo)) {
    throw new CliError(
      `Provide exactly one of --file <path> or --demo <${Array.from(VALID_DEMO_PROFILES).join('|')}>.`,
      'INVALID_GENOME_INPUT',
    );
  }

  let rawText;
  let source;
  if (hasDemo) {
    const profile = validateEnum(flags.demo, VALID_DEMO_PROFILES, '--demo');
    const demoOut = generateSyntheticDemoGenome(profile);
    rawText = typeof demoOut === 'string' ? demoOut : demoOut?.text ?? '';
    source = { kind: 'demo', profile };
  } else {
    const fileRes = readLocalFileSafe(flags.file, MAX_GENOME_FILE_BYTES, 'raw genome');
    rawText = fileRes.text;
    source = { kind: 'file', fileName: fileRes.fileName, sizeBytes: fileRes.sizeBytes };
  }

  const analysis = analyzeFullGenomeText(rawText);
  const data = {
    source,
    ...analysis,
  };

  const sharesLine = analysis.painting.genomeWideShares
    .filter(s => s.share >= 0.005)
    .map(s => `${s.label} ${(s.share * 100).toFixed(1)}%`)
    .join(', ');

  const lines = [
    `Local Genome Analysis (${source.kind === 'demo' ? `demo=${source.profile}` : `file=${source.fileName}`}, ${analysis.elapsedMs} ms)`,
    `QC: vendor=${analysis.qc.vendor}, called=${analysis.qc.calledSnps}/${analysis.qc.parsedSnps} SNPs, noCall=${analysis.qc.noCallSnps}, Y=${analysis.qc.hasYChromosome}, mtDNA=${analysis.qc.hasMtDna}`,
    `Chromosome Painting (${analysis.painting.matchedAimCount}/${analysis.painting.totalPanelAims} AIMs across ${analysis.painting.chromosomes.length} autosomes): ${sharesLine || 'none'}`,
    `Y-DNA: ${analysis.ydna.detected ? `${analysis.ydna.deepestCladeLabel ?? analysis.ydna.deepestCladeId} (${analysis.ydna.derivedMarkers}/${analysis.ydna.matchedMarkers} derived)` : 'not detected'}`,
    `Traits matched: ${analysis.traits.length}/${analysis.totalCatalogTraits}`,
    ...analysis.traits.slice(0, 12).map(
      t => `  ${t.rsid.padEnd(12)} ${t.gene.padEnd(10)} ${t.genotype.padEnd(4)} [${t.impact}] ${t.title}: ${t.label}`,
    ),
    '',
    `Privacy: ${analysis.privacyDisclaimer}`,
    `Scope: ${analysis.medicalDisclaimer}`,
  ];
  return { data, text: lines.join('\n') };
}

/**
 * Pure reusable CLI runner. Never calls process.exit or writes directly to process.stdout/stderr,
 * returning { exitCode, stdout, stderr, data } so tests can invoke it directly.
 */
export async function runCli(argv = []) {
  let wantsJson = Array.isArray(argv) && argv.some(a => a === '--json' || a === '--json=true');
  try {
    const { command, flags } = parseArgv(argv);
    wantsJson = Boolean(flags.json);

    if (flags.version && !command) {
      const data = { name: 'g25-ancestry-engine', version: CLI_VERSION };
      return {
        exitCode: 0,
        stdout: wantsJson ? JSON.stringify(data, null, 2) : `g25-ancestry-engine v${CLI_VERSION}`,
        stderr: '',
        data,
      };
    }

    if (!command || command === 'help' || flags.help) {
      const text = buildUsageText();
      const data = {
        name: 'g25-ancestry-engine',
        version: CLI_VERSION,
        commands: [
          'help',
          'catalog',
          'list-epochs',
          'list-groups',
          'list-haplogroups',
          'list-traits',
          'list-historical',
          'territories',
          'admixture',
          'ghost',
          'closest',
          'kriging',
          'pies',
          'ydna',
          'migration',
          'trait-map',
          'gedmatch',
          'estimate-ancestry',
          'genome',
        ],
      };
      return {
        exitCode: 0,
        stdout: wantsJson ? JSON.stringify(data, null, 2) : text,
        stderr: '',
        data,
      };
    }

    validateCommandFlags(command, flags);

    let result;
    switch (command) {
      case 'catalog':
        result = await cmdCatalog(flags);
        break;
      case 'list-epochs':
        result = await cmdListEpochs(flags);
        break;
      case 'list-groups':
        result = await cmdListGroups(flags);
        break;
      case 'list-haplogroups':
        result = cmdListHaplogroups(flags);
        break;
      case 'list-traits':
        result = cmdListTraits(flags);
        break;
      case 'list-historical':
        result = cmdListHistorical();
        break;
      case 'territories':
        result = await cmdTerritories(flags);
        break;
      case 'admixture':
        result = cmdAdmixture(flags);
        break;
      case 'ghost':
        result = cmdGhost(flags);
        break;
      case 'closest':
        result = await cmdClosest(flags);
        break;
      case 'kriging':
        result = await cmdKriging(flags);
        break;
      case 'pies':
        result = cmdPies(flags);
        break;
      case 'ydna':
        result = await cmdYdna(flags);
        break;
      case 'migration':
        result = cmdMigration(flags);
        break;
      case 'trait-map':
        result = await cmdTraitMap(flags);
        break;
      case 'gedmatch':
        result = cmdGedmatch(flags);
        break;
      case 'estimate-ancestry':
        result = await cmdEstimateAncestry(flags);
        break;
      case 'genome':
        result = cmdGenome(flags);
        break;
      default:
        throw new CliError(
          `Unknown command "${command}". Run "help" to see available commands.`,
          'UNKNOWN_COMMAND',
        );
    }

    return {
      exitCode: 0,
      stdout: wantsJson ? JSON.stringify(result.data, null, 2) : result.text,
      stderr: '',
      data: result.data,
    };
  } catch (err) {
    const code = err instanceof CliError ? err.code : 'RUNTIME_ERROR';
    const message = err instanceof Error ? err.message : String(err);
    const details = err instanceof CliError && err.details !== undefined ? err.details : undefined;
    const errorPayload = {
      ok: false,
      code,
      error: message,
      ...(details !== undefined ? { details } : {}),
    };
    return {
      exitCode: 1,
      stdout: '',
      stderr: wantsJson ? JSON.stringify(errorPayload, null, 2) : `Error [${code}]: ${message}`,
      data: errorPayload,
    };
  }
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
  const res = await runCli(process.argv.slice(2));
  if (res.stdout) {
    process.stdout.write(res.stdout.endsWith('\n') ? res.stdout : `${res.stdout}\n`);
  }
  if (res.stderr) {
    process.stderr.write(res.stderr.endsWith('\n') ? res.stderr : `${res.stderr}\n`);
  }
  process.exitCode = res.exitCode;
}
