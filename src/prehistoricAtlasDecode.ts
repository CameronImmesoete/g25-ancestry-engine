import type { G25Vector, RegionalWorldScopeId } from './types.js';
import { decodeUtf8Bytes, inflateRawBase64 } from './inflateRaw.js';
import { decodeDeltaZigZagG25Vectors, formatShardDisplay } from './shardDecode.js';
import { G25_BYTES_PER_VECTOR } from './vectorCodec.js';

/** Six fine-grained radiocarbon-dated prehistoric and Bronze-Age atlas slices (5500 to 1000 BCE). */
export const PREHISTORIC_SLICE_IDS = [
  'S1_early_neolithic',
  'S1b_middle_neolithic',
  'S2_late_neolithic_copper',
  'S3_early_bronze',
  'S4_middle_bronze',
  'S5_late_bronze',
] as const;

export type PrehistoricSliceId = (typeof PREHISTORIC_SLICE_IDS)[number];

/** Binary magic header `"G25M"` (little-endian) for compiled prehistoric atlas shard payloads. */
export const PREHISTORIC_PAYLOAD_MAGIC = 0x4d353247 as const;

/** Tight fail-closed output ceiling (2 MiB) guarding prehistoric raw-DEFLATE decoding against bombs. */
export const PREHISTORIC_ATLAS_MAX_INFLATED_BYTES = 2 * 1024 * 1024;

export interface PrehistoricCohort {
  readonly id: string;
  readonly rawKey: string;
  readonly display: string;
  readonly slice: PrehistoricSliceId;
  readonly worldScope: RegionalWorldScopeId;
  readonly horizonId: string;
  readonly horizonLabel: string;
  readonly horizonColor: string;
  readonly country: string;
  readonly citationId: string;
  readonly n: number;
  readonly lat: number;
  readonly lon: number;
  readonly yearMean: number;
  readonly yearP25: number;
  readonly yearP75: number;
  readonly dateRange: string;
  readonly yCalled: number;
  readonly ySubcladeShares?: Readonly<Record<string, number>>;
  readonly mtCalled: number;
  readonly mtSubcladeShares?: Readonly<Record<string, number>>;
  readonly coords: G25Vector;
}

const REGIONAL_SCOPES: readonly RegionalWorldScopeId[] = [
  'europe',
  'mena',
  'south_asia',
  'east_asia',
  'southeast_asia',
  'sub_saharan_africa',
  'americas',
];

const FORBIDDEN_PROTO_KEYS = new Set<string>(['__proto__', 'constructor', 'prototype']);
const UINT_RE = /^\d+$/;
const INT_RE = /^-?\d+$/;

function readUint32LE(bytes: Uint8Array, offset: number): number {
  return (
    (bytes[offset] |
      (bytes[offset + 1] << 8) |
      (bytes[offset + 2] << 16) |
      (bytes[offset + 3] << 24)) >>>
    0
  );
}

function assertStringTable(arr: unknown, label: string): readonly string[] {
  if (!Array.isArray(arr)) {
    throw new RangeError(`Missing string table "${label}" in prehistoric atlas payload`);
  }
  for (let i = 0; i < arr.length; i++) {
    if (typeof arr[i] !== 'string') {
      throw new RangeError(`Non-string entry in prehistoric table "${label}" at index ${i}`);
    }
    if (FORBIDDEN_PROTO_KEYS.has(arr[i])) {
      throw new RangeError(`Forbidden prototype key "${arr[i]}" in prehistoric table "${label}"`);
    }
  }
  return arr as readonly string[];
}

function assertShareTable(arr: unknown, label: string): readonly Readonly<Record<string, number>>[] {
  if (!Array.isArray(arr)) {
    throw new RangeError(`Missing share table "${label}" in prehistoric atlas payload`);
  }
  const out: Readonly<Record<string, number>>[] = new Array(arr.length);
  for (let i = 0; i < arr.length; i++) {
    const entry = arr[i];
    if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
      throw new RangeError(`Invalid share entry in prehistoric table "${label}" at index ${i}`);
    }
    const clean = Object.create(null) as Record<string, number>;
    const keys = Object.keys(entry as Record<string, unknown>);
    if (keys.length === 0) {
      throw new RangeError(`Empty share object in prehistoric table "${label}" at index ${i}`);
    }
    let sum = 0;
    for (let k = 0; k < keys.length; k++) {
      const key = keys[k];
      if (FORBIDDEN_PROTO_KEYS.has(key)) {
        throw new RangeError(`Forbidden prototype key "${key}" in prehistoric share table "${label}"`);
      }
      const val = (entry as Record<string, unknown>)[key];
      if (typeof val !== 'number' || !Number.isFinite(val) || val < 0 || val > 1.0001) {
        throw new RangeError(`Invalid frequency in prehistoric table "${label}" at index ${i}`);
      }
      clean[key] = val;
      sum += val;
    }
    if (sum <= 0 || sum > 1.005) {
      throw new RangeError(`Out-of-range frequency sum ${sum} in prehistoric table "${label}" at index ${i}`);
    }
    out[i] = clean;
  }
  return out;
}

function parseTableIdx(tok: string, len: number, label: string): number {
  if (!UINT_RE.test(tok)) {
    throw new RangeError(`Invalid prehistoric table index "${tok}" for ${label}`);
  }
  const idx = Number(tok);
  if (!Number.isInteger(idx) || idx < 0 || idx >= len) {
    throw new RangeError(`Out-of-bounds prehistoric table index "${tok}" for ${label} (len=${len})`);
  }
  return idx;
}

function parseIntField(tok: string, label: string): number {
  if (!INT_RE.test(tok)) {
    throw new RangeError(`Invalid integer "${tok}" for ${label}`);
  }
  const val = Number(tok);
  if (!Number.isInteger(val)) {
    throw new RangeError(`Invalid integer "${tok}" for ${label}`);
  }
  return val;
}

function formatYearLabel(yearCe: number): string {
  const rounded = Math.round(yearCe / 10) * 10;
  if (rounded < 0) return `${Math.abs(rounded)} BCE`;
  if (rounded === 0) return '1 CE';
  return `${rounded} CE`;
}

export function formatPrehistoricDateSpan(p25: number, p75: number): string {
  const lo = Math.min(p25, p75);
  const hi = Math.max(p25, p75);
  if (Math.abs(hi - lo) < 40) return `~${formatYearLabel((lo + hi) / 2)}`;
  return `${formatYearLabel(lo)} to ${formatYearLabel(hi)}`;
}

/**
 * Synchronously decode a raw-DEFLATE + ZigZag-delta byte-plane Int16 Base64 prehistoric atlas
 * payload under a strict fail-closed `maxOutputLength` cap and cross-field invariant checks.
 */
export function decodePrehistoricAtlasPayload(
  payloadZ64: string,
  maxOutputLength: number = PREHISTORIC_ATLAS_MAX_INFLATED_BYTES,
): readonly PrehistoricCohort[] {
  if (typeof payloadZ64 !== 'string' || payloadZ64.length === 0) {
    throw new RangeError('Prehistoric atlas payload must be a non-empty Base64 string');
  }
  if (
    !Number.isInteger(maxOutputLength) ||
    maxOutputLength < 0 ||
    maxOutputLength > PREHISTORIC_ATLAS_MAX_INFLATED_BYTES
  ) {
    throw new RangeError(
      `Invalid maxOutputLength ${String(maxOutputLength)} (must be integer in [0, ${PREHISTORIC_ATLAS_MAX_INFLATED_BYTES}])`,
    );
  }

  const bytes = inflateRawBase64(payloadZ64, maxOutputLength);
  if (bytes.length < 16) {
    throw new RangeError(`Truncated prehistoric atlas header (${bytes.length} bytes)`);
  }
  const magic = readUint32LE(bytes, 0);
  if (magic !== PREHISTORIC_PAYLOAD_MAGIC) {
    throw new RangeError(`Invalid prehistoric atlas payload magic 0x${magic.toString(16)}`);
  }
  const tablesLen = readUint32LE(bytes, 4);
  const tsvLen = readUint32LE(bytes, 8);
  const rowCount = readUint32LE(bytes, 12);

  const expectedTotal = 16 + tablesLen + tsvLen + rowCount * G25_BYTES_PER_VECTOR;
  if (bytes.length !== expectedTotal) {
    throw new RangeError(
      `Prehistoric atlas payload byte length ${bytes.length} does not match header total ${expectedTotal}`,
    );
  }

  let off = 16;
  const tablesStr = decodeUtf8Bytes(bytes.subarray(off, off + tablesLen));
  off += tablesLen;
  const tsvStr = tsvLen > 0 ? decodeUtf8Bytes(bytes.subarray(off, off + tsvLen)) : '';
  off += tsvLen;
  const vecs = decodeDeltaZigZagG25Vectors(bytes, off, rowCount);

  let parsed: unknown;
  try {
    parsed = JSON.parse(tablesStr);
  } catch {
    throw new RangeError('Invalid prehistoric atlas string-table JSON');
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new RangeError('Invalid prehistoric atlas string-table JSON');
  }
  const rawTbl = parsed as Record<string, unknown>;
  const tHz = assertStringTable(rawTbl.hz, 'hz');
  const tHl = assertStringTable(rawTbl.hl, 'hl');
  const tHc = assertStringTable(rawTbl.hc, 'hc');
  if (tHl.length !== tHz.length || tHc.length !== tHz.length) {
    throw new RangeError('Mismatched horizon metadata table lengths in prehistoric atlas payload');
  }
  const tCountry = assertStringTable(rawTbl.c, 'c');
  const tCit = assertStringTable(rawTbl.ci, 'ci');
  const tY = assertShareTable(rawTbl.y, 'y');
  const tMt = assertShareTable(rawTbl.mt, 'mt');

  let tsvStart = 0;
  let tsvEnd = tsvStr.length;
  while (tsvStart < tsvEnd && (tsvStr.charCodeAt(tsvStart) === 10 || tsvStr.charCodeAt(tsvStart) === 13)) {
    tsvStart++;
  }
  while (tsvEnd > tsvStart && (tsvStr.charCodeAt(tsvEnd - 1) === 10 || tsvStr.charCodeAt(tsvEnd - 1) === 13)) {
    tsvEnd--;
  }
  const trimmed = tsvStr.slice(tsvStart, tsvEnd);
  const lines = trimmed.length > 0 ? trimmed.split(/\r?\n/) : [];
  if (lines.length !== rowCount) {
    throw new RangeError(`Prehistoric TSV row count ${lines.length} does not match header ${rowCount}`);
  }

  const out: PrehistoricCohort[] = new Array(rowCount);
  for (let i = 0; i < rowCount; i++) {
    const f = lines[i].split('\t');
    if (f.length !== 17) {
      throw new RangeError(`Invalid prehistoric TSV column count (${f.length}) at row ${i}`);
    }
    const id = f[0];
    const rawKey = f[1];
    if (!id || !rawKey) {
      throw new RangeError(`Missing id or rawKey at prehistoric row ${i}`);
    }
    const slice = PREHISTORIC_SLICE_IDS[parseTableIdx(f[2], PREHISTORIC_SLICE_IDS.length, 'slice')];
    const worldScope = REGIONAL_SCOPES[parseTableIdx(f[3], REGIONAL_SCOPES.length, 'scope')];
    const hzIdx = parseTableIdx(f[4], tHz.length, 'horizon');
    const country = tCountry[parseTableIdx(f[5], tCountry.length, 'country')];
    const citationId = tCit[parseTableIdx(f[6], tCit.length, 'citation')];
    const n = f[7].length === 0 ? 1 : parseIntField(f[7], 'n');
    if (n < 1) throw new RangeError(`Invalid sample size ${n} at prehistoric row ${i}`);
    const lat = parseIntField(f[8], 'lat') / 1000;
    const lon = parseIntField(f[9], 'lon') / 1000;
    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      throw new RangeError(`Out-of-range coordinates (${lat}, ${lon}) at prehistoric row ${i}`);
    }
    const yearMean = parseIntField(f[10], 'yearMean');
    const yearP25 = f[11].length === 0 ? yearMean : parseIntField(f[11], 'yearP25');
    const yearP75 = f[12].length === 0 ? yearMean : parseIntField(f[12], 'yearP75');
    if (yearP25 > yearP75) {
      throw new RangeError(`Inverted date IQR (${yearP25} > ${yearP75}) at prehistoric row ${i}`);
    }
    if (yearMean < yearP25 || yearMean > yearP75) {
      throw new RangeError(
        `Out-of-IQR yearMean ${yearMean} outside [${yearP25}, ${yearP75}] at prehistoric row ${i}`,
      );
    }
    const yCalled = f[13].length === 0 ? 0 : parseIntField(f[13], 'yCalled');
    if (yCalled < 0 || yCalled > n) {
      throw new RangeError(`Invalid yCalled ${yCalled} for n=${n} at prehistoric row ${i}`);
    }
    const yShares = f[14].length === 0 ? undefined : tY[parseTableIdx(f[14], tY.length, 'yShare')];
    if ((yCalled > 0) !== (yShares !== undefined)) {
      throw new RangeError(`Mismatched yCalled/yShares presence at prehistoric row ${i}`);
    }
    const mtCalled = f[15].length === 0 ? 0 : parseIntField(f[15], 'mtCalled');
    if (mtCalled < 0 || mtCalled > n) {
      throw new RangeError(`Invalid mtCalled ${mtCalled} for n=${n} at prehistoric row ${i}`);
    }
    const mtShares = f[16].length === 0 ? undefined : tMt[parseTableIdx(f[16], tMt.length, 'mtShare')];
    if ((mtCalled > 0) !== (mtShares !== undefined)) {
      throw new RangeError(`Mismatched mtCalled/mtShares presence at prehistoric row ${i}`);
    }

    out[i] = {
      id,
      rawKey,
      display: formatShardDisplay(rawKey),
      slice,
      worldScope,
      horizonId: tHz[hzIdx],
      horizonLabel: tHl[hzIdx],
      horizonColor: tHc[hzIdx],
      country,
      citationId,
      n,
      lat,
      lon,
      yearMean,
      yearP25,
      yearP75,
      dateRange: formatPrehistoricDateSpan(yearP25, yearP75),
      yCalled,
      ...(yShares ? { ySubcladeShares: yShares } : {}),
      mtCalled,
      ...(mtShares ? { mtSubcladeShares: mtShares } : {}),
      coords: vecs[i],
    };
  }

  return out;
}
