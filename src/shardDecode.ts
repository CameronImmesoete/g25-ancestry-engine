import type {
  AncientCohort,
  MapEpoch,
  ModernParentGroup,
  ModernPopulation,
  ModernSubgroup,
  RegionalWorldScopeId,
} from './types.js';
import { decodeG25VectorsFromBase64 } from './vectorCodec.js';

/** Fixed-point coordinate multiplier (0.001 deg precision, ~111 m at the equator). */
export const SHARD_COORD_SCALE = 1000 as const;

const T_EPOCH: readonly Exclude<MapEpoch, 'modern'>[] = [
  'copper_bronze',
  'iron_age',
  'migration',
  'medieval',
];

const T_PERIOD: readonly string[] = [
  'Copper / Bronze Age',
  'Iron Age',
  'Migration Period',
  'Medieval',
];

const SCOPE_SHORT_CODE: Readonly<Record<RegionalWorldScopeId, string>> = {
  europe: 'eu',
  mena: 'mn',
  south_asia: 'sa',
  east_asia: 'ea',
  southeast_asia: 'se',
  sub_saharan_africa: 'af',
  americas: 'am',
};

export interface ModernShardTsvPayload {
  readonly scope: RegionalWorldScopeId;
  readonly tPrefix: readonly string[];
  readonly tCountry: readonly string[];
  readonly tModParent: readonly ModernParentGroup[];
  readonly tModSub: readonly ModernSubgroup[];
  readonly tCit: readonly string[];
  readonly tYShare?: readonly Readonly<Record<string, number>>[];
  readonly vectorsB64: string;
  readonly tsv: string;
}

export interface AncientShardTsvPayload {
  readonly scope: RegionalWorldScopeId;
  readonly tPrefix: readonly string[];
  readonly tCountry: readonly string[];
  readonly tAncParent: readonly string[];
  readonly tAncSub: readonly string[];
  readonly tDate: readonly string[];
  readonly tCit: readonly string[];
  readonly tPreset: readonly string[];
  readonly tYShare: readonly Readonly<Record<string, number>>[];
  readonly vectorsB64: string;
  readonly tsv: string;
}

/** Format a corpus rawKey into a clean human-readable display string without sample count suffixes. */
export function formatShardDisplay(rawKey: string): string {
  return rawKey
    .replace(/_\(n=\d+\)/gi, '')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Deterministic ASCII lowercase identifier slug used for zero-byte shard ID derivation. */
export function slugifyShardToken(text: string, maxLen = 64): string {
  const norm = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const trimmed = maxLen > 0 ? norm.slice(0, maxLen).replace(/_+$/g, '') : norm;
  return trimmed || 's';
}

const UINT_RE = /^\d+$/;
const INT_RE = /^-?\d+$/;

/** Expand an optionally prefix-interned shard rawKey specification (`<prefixIdx>~<suffix>` or literal). */
export function decodeRawKeySpec(spec: string, prefixTable: readonly string[]): string {
  const tilde = spec.indexOf('~');
  if (tilde < 0) return spec;
  const idxStr = spec.slice(0, tilde);
  if (!UINT_RE.test(idxStr)) {
    throw new RangeError(`Invalid shard rawKey prefix index: "${idxStr}"`);
  }
  const pIdx = Number(idxStr);
  if (!Number.isInteger(pIdx) || pIdx < 0 || pIdx >= prefixTable.length) {
    throw new RangeError(`Invalid shard rawKey prefix index: "${idxStr}"`);
  }
  const suffix = spec.slice(tilde + 1);
  return suffix.length > 0 ? `${prefixTable[pIdx]}_${suffix}` : prefixTable[pIdx];
}

function parseTableIndex(token: string, length: number, label: string): number {
  if (!UINT_RE.test(token)) {
    throw new RangeError(`Invalid shard table index "${token}" for ${label}`);
  }
  const idx = Number(token);
  if (!Number.isInteger(idx) || idx < 0 || idx >= length) {
    throw new RangeError(`Out-of-bounds shard table index "${token}" for ${label} (len=${length})`);
  }
  return idx;
}

function parseScaledCoord(token: string, minVal: number, maxVal: number, label: string): number {
  if (!INT_RE.test(token)) {
    throw new RangeError(`Invalid integer-scaled ${label}: "${token}"`);
  }
  const scaled = Number(token);
  if (!Number.isInteger(scaled)) {
    throw new RangeError(`Invalid integer-scaled ${label}: "${token}"`);
  }
  const val = scaled / SHARD_COORD_SCALE;
  if (val < minVal || val > maxVal) {
    throw new RangeError(`Out-of-range shard ${label}: ${val}`);
  }
  return val;
}

/**
 * Decode a compact tab-delimited modern shard TSV block paired with Int16 Base64 G25 vectors.
 * Row layout: `rawKeySpec\tcountryIdx\tparentIdx\tsubIdx\tlat1000\tlon1000\tnOpt\tcitIdx[\tidSpec[\tyShareOpt]]`
 * Empty `nOpt` defaults to `n = 1`; `"0"` yields `n = undefined`.
 * Omitted `idSpec` derives deterministic unique ID `m17_<countrySlug>_<scopeCode>_<rowIdx>`.
 * Optional `yShareOpt` indexes `payload.tYShare` for empirical AADR-sequenced modern Y-DNA shares.
 */
export function decodeModernShardTsv(payload: ModernShardTsvPayload): readonly ModernPopulation[] {
  const raw = payload.tsv.replace(/^\r?\n+|\r?\n+$/g, '');
  if (raw.length === 0) {
    decodeG25VectorsFromBase64(payload.vectorsB64, 0);
    return [];
  }
  const lines = raw.split(/\r?\n/);
  const vecs = decodeG25VectorsFromBase64(payload.vectorsB64, lines.length);
  const scopeCode = SCOPE_SHORT_CODE[payload.scope];
  const out: ModernPopulation[] = new Array(lines.length);

  for (let i = 0; i < lines.length; i++) {
    const f = lines[i].split('\t');
    if (f.length < 8 || f.length > 10) {
      throw new RangeError(`Invalid modern shard TSV column count (${f.length}) at row ${i}`);
    }
    const rawKey = decodeRawKeySpec(f[0], payload.tPrefix);
    const display = formatShardDisplay(rawKey);
    const country = payload.tCountry[parseTableIndex(f[1], payload.tCountry.length, 'country')];
    const macroGroup = payload.tModParent[parseTableIndex(f[2], payload.tModParent.length, 'modParent')];
    const subgroup = payload.tModSub[parseTableIndex(f[3], payload.tModSub.length, 'modSub')];
    const lat = parseScaledCoord(f[4], -90, 90, 'lat');
    const lon = parseScaledCoord(f[5], -180, 180, 'lon');
    let n: number | undefined;
    if (f[6].length === 0) {
      n = 1;
    } else if (f[6] === '0') {
      n = undefined;
    } else {
      if (!UINT_RE.test(f[6])) {
        throw new RangeError(`Invalid modern shard sample size "${f[6]}" at row ${i}`);
      }
      const parsedN = Number(f[6]);
      if (!Number.isInteger(parsedN) || parsedN < 1) {
        throw new RangeError(`Invalid modern shard sample size "${f[6]}" at row ${i}`);
      }
      n = parsedN;
    }
    const citationId = payload.tCit[parseTableIndex(f[7], payload.tCit.length, 'citation')];
    const idSpec = f.length >= 9 ? f[8] : '';
    let id: string;
    if (idSpec.length === 0) {
      id = `m17_${slugifyShardToken(country, 14)}_${scopeCode}_${i}`;
    } else if (idSpec === 'x') {
      id = `xmod_${slugifyShardToken(display, 64)}`;
    } else {
      id = idSpec;
    }
    let yShares: Readonly<Record<string, number>> | undefined;
    if (f.length === 10 && f[9].length > 0) {
      const yTable = payload.tYShare;
      if (!yTable) {
        throw new RangeError(`Missing tYShare table for modern shard row ${i}`);
      }
      yShares = yTable[parseTableIndex(f[9], yTable.length, 'yShare')];
    }

    out[i] = {
      id,
      rawKey,
      display,
      country,
      macroGroup,
      subgroup,
      worldScope: payload.scope,
      lat,
      lon,
      n,
      citationId,
      ...(yShares ? { ySubcladeShares: yShares } : {}),
      coords: vecs[i],
    };
  }

  return out;
}

/**
 * Decode a compact tab-delimited ancient shard TSV block paired with Int16 Base64 G25 vectors.
 * Row layout: `rawKeySpec\tparentIdx\tsubIdx\tcountryIdx\tdateIdx\tnOpt\tlat1000\tlon1000\tcitIdx\tepochIdx\tpresetOpt\tyShareOpt[\tidSpec]`
 * Empty `nOpt` defaults to `n = 1`; empty `presetOpt` / `yShareOpt` omit model/Y-DNA fields.
 * Omitted `idSpec` derives deterministic unique ID `a17_<ep3>_<scopeCode>_<rowIdx>`.
 */
export function decodeAncientShardTsv(payload: AncientShardTsvPayload): readonly AncientCohort[] {
  const raw = payload.tsv.replace(/^\r?\n+|\r?\n+$/g, '');
  if (raw.length === 0) {
    decodeG25VectorsFromBase64(payload.vectorsB64, 0);
    return [];
  }
  const lines = raw.split(/\r?\n/);
  const vecs = decodeG25VectorsFromBase64(payload.vectorsB64, lines.length);
  const scopeCode = SCOPE_SHORT_CODE[payload.scope];
  const out: AncientCohort[] = new Array(lines.length);

  for (let i = 0; i < lines.length; i++) {
    const f = lines[i].split('\t');
    if (f.length < 12 || f.length > 13) {
      throw new RangeError(`Invalid ancient shard TSV column count (${f.length}) at row ${i}`);
    }
    const rawKey = decodeRawKeySpec(f[0], payload.tPrefix);
    const display = formatShardDisplay(rawKey);
    const parentGroup = payload.tAncParent[parseTableIndex(f[1], payload.tAncParent.length, 'ancParent')];
    const subgroup = payload.tAncSub[parseTableIndex(f[2], payload.tAncSub.length, 'ancSub')];
    const region = payload.tCountry[parseTableIndex(f[3], payload.tCountry.length, 'region')];
    const dateRange = payload.tDate[parseTableIndex(f[4], payload.tDate.length, 'date')];
    let n = 1;
    if (f[5].length > 0) {
      if (!UINT_RE.test(f[5])) {
        throw new RangeError(`Invalid ancient shard sample size "${f[5]}" at row ${i}`);
      }
      const parsedN = Number(f[5]);
      if (!Number.isInteger(parsedN) || parsedN < 1) {
        throw new RangeError(`Invalid ancient shard sample size "${f[5]}" at row ${i}`);
      }
      n = parsedN;
    }
    const lat = parseScaledCoord(f[6], -90, 90, 'lat');
    const lon = parseScaledCoord(f[7], -180, 180, 'lon');
    const citationId = payload.tCit[parseTableIndex(f[8], payload.tCit.length, 'citation')];
    const epochIdx = parseTableIndex(f[9], T_EPOCH.length, 'epoch');
    const epoch = T_EPOCH[epochIdx];
    const period = T_PERIOD[epochIdx];
    const models =
      f[10].length > 0
        ? [payload.tPreset[parseTableIndex(f[10], payload.tPreset.length, 'preset')]]
        : [];
    const yShares =
      f[11].length > 0
        ? payload.tYShare[parseTableIndex(f[11], payload.tYShare.length, 'yShare')]
        : undefined;
    const idSpec = f.length === 13 ? f[12] : '';
    let id: string;
    if (idSpec.length === 0) {
      id = `a17_${epoch.slice(0, 3)}_${scopeCode}_${i}`;
    } else if (idSpec === 'x') {
      id = `x_${epoch.slice(0, 3)}_${slugifyShardToken(display, 44)}`;
    } else {
      id = idSpec;
    }

    out[i] = {
      id,
      rawKey,
      display,
      parentGroup,
      subgroup,
      ...(parentGroup === 'Gallic & Gallo-Roman' ? { secondaryAffinity: 'Italic & Roman' } : {}),
      region,
      period,
      dateRange,
      n,
      lat,
      lon,
      citationId,
      epoch,
      worldScope: payload.scope,
      yHaplogroups: yShares ? Object.keys(yShares) : [],
      ...(yShares ? { ySubcladeShares: yShares } : {}),
      models,
      coords: vecs[i],
    };
  }

  return out;
}
