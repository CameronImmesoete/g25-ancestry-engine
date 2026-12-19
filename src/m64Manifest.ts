import { decodeUtf8Bytes, inflateRawBase64 } from './inflateRaw.js';
import type { ExtendedMapEpoch, OhgeBasisKind } from './ohgeDecode.js';
import type { RegionalWorldScopeId } from './types.js';

/** Tight 4 KiB-aligned fail-closed output ceiling guarding M64 manifest raw-DEFLATE decoding. */
export const M64_MANIFEST_MAX_INFLATED_BYTES = 69632 as const;

export interface M64ShardManifestEntry {
  readonly shardPath: string;
  readonly subpath: string;
  readonly track: 'track_a' | 'track_b';
  readonly granularity: 'pooled';
  readonly epoch: ExtendedMapEpoch;
  readonly worldScope: RegionalWorldScopeId;
  readonly basisKind: OhgeBasisKind;
  readonly vectorDims: number;
  readonly vectorScale: number;
  readonly rows: number;
  readonly individuals: number;
  readonly effectiveN: number;
  readonly kdeQuarantinedRows: number;
  readonly diasporaRows: number;
  readonly inflatedBytes: number;
  readonly ohgeFileBytes: number;
  readonly compressedBodyBytes: number;
  readonly maxOutputLengthCap: number;
  readonly crc32Compressed: string;
  readonly sha256Inflated: string;
  readonly sha256File: string;
  readonly uniqueDoiCount: number;
}

export interface M64TrackSummary {
  readonly shardCount: number;
  readonly totalRows: number;
  readonly totalIndividuals: number;
  readonly totalEffectiveN: number;
  readonly totalOhgeBytes: number;
  readonly totalInflatedBytes: number;
  readonly uniqueDois: number;
}

export interface M64ShardManifest {
  readonly schemaVersion: string;
  readonly version: string;
  readonly deliveryTier: 'tier1b_pooled';
  readonly totalShards: number;
  readonly totalOhgeBytes: number;
  readonly combinedUniqueDois: number;
  readonly trackA: M64TrackSummary;
  readonly trackB: M64TrackSummary;
  readonly shards: readonly M64ShardManifestEntry[];
}

export interface OhgeShardIntegrityEntry {
  readonly sha256File: string;
  readonly sha256Inflated: string;
  readonly crc32Compressed: string;
  readonly ohgeFileBytes: number;
  readonly inflatedBytes: number;
  readonly maxOutputLengthCap: number;
}

const M64_MANIFEST_Z64 = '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';

const FORBIDDEN_KEYS = new Set<string>(['__proto__', 'constructor', 'prototype']);

function assertSafeManifestTree(val: unknown): void {
  if (typeof val !== 'object' || val === null) return;
  if (Array.isArray(val)) {
    for (let i = 0; i < val.length; i++) assertSafeManifestTree(val[i]);
    return;
  }
  const names = Object.getOwnPropertyNames(val);
  for (let i = 0; i < names.length; i++) {
    const k = names[i];
    if (FORBIDDEN_KEYS.has(k)) throw new RangeError(`Prototype pollution key forbidden in manifest: ${k}`);
    assertSafeManifestTree((val as Record<string, unknown>)[k]);
  }
}

/** Decode the raw-DEFLATE Base64 M64 manifest under a strict fail-closed byte cap. */
export function decodeM64ManifestPayload(
  payloadZ64: string,
  maxOutputBytes: number = M64_MANIFEST_MAX_INFLATED_BYTES,
): M64ShardManifest {
  if (!Number.isInteger(maxOutputBytes) || maxOutputBytes < 0 || maxOutputBytes > M64_MANIFEST_MAX_INFLATED_BYTES) {
    throw new RangeError(`Invalid M64 manifest maxOutputBytes ${String(maxOutputBytes)}`);
  }
  const parsed: unknown = JSON.parse(decodeUtf8Bytes(inflateRawBase64(payloadZ64, maxOutputBytes)));
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new RangeError('Invalid M64 manifest JSON payload');
  }
  assertSafeManifestTree(parsed);
  const obj = parsed as Record<string, unknown>;
  if (
    typeof obj.schemaVersion !== 'string' ||
    typeof obj.version !== 'string' ||
    obj.deliveryTier !== 'tier1b_pooled' ||
    !Array.isArray(obj.shards) ||
    typeof obj.trackA !== 'object' ||
    obj.trackA === null ||
    Array.isArray(obj.trackA) ||
    typeof obj.trackB !== 'object' ||
    obj.trackB === null ||
    Array.isArray(obj.trackB)
  ) {
    throw new RangeError('Malformed M64 manifest structure');
  }
  const frozenShards = Object.freeze(
    obj.shards.map((entry, idx) => {
      if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) {
        throw new RangeError(`Malformed M64 manifest shard entry at index ${idx}`);
      }
      const e = entry as Record<string, unknown>;
      if (typeof e.shardPath !== 'string' || e.shardPath.length === 0 || typeof e.sha256File !== 'string') {
        throw new RangeError(`Missing shardPath or sha256File at manifest index ${idx}`);
      }
      return Object.freeze({ ...(e as unknown as M64ShardManifestEntry) });
    }),
  );
  return Object.freeze({
    ...(obj as unknown as M64ShardManifest),
    trackA: Object.freeze({ ...(obj.trackA as M64TrackSummary) }),
    trackB: Object.freeze({ ...(obj.trackB as M64TrackSummary) }),
    shards: frozenShards,
  });
}

/** Lightweight Tier 1B pooled .ohge v1 manifest (zero coordinate vectors, strictly lazy). */
export const M64_SHARD_MANIFEST: M64ShardManifest = decodeM64ManifestPayload(M64_MANIFEST_Z64);

/** Null-prototype SHA-256 SRI lookup table keyed by relative .ohge shardPath. */
export const OHGE_SHARD_INTEGRITY_MANIFEST: Readonly<Record<string, OhgeShardIntegrityEntry>> = (() => {
  const rec = Object.create(null) as Record<string, OhgeShardIntegrityEntry>;
  for (let i = 0; i < M64_SHARD_MANIFEST.shards.length; i++) {
    const s = M64_SHARD_MANIFEST.shards[i];
    rec[s.shardPath] = Object.freeze({
      sha256File: s.sha256File,
      sha256Inflated: s.sha256Inflated,
      crc32Compressed: s.crc32Compressed,
      ohgeFileBytes: s.ohgeFileBytes,
      inflatedBytes: s.inflatedBytes,
      maxOutputLengthCap: s.maxOutputLengthCap,
    });
  }
  return Object.freeze(rec);
})();

/** Look up one M64 shard entry by (track, epoch, worldScope). */
export function getM64ShardEntry(
  track: 'track_a' | 'track_b',
  epoch: ExtendedMapEpoch,
  worldScope: RegionalWorldScopeId,
): M64ShardManifestEntry | undefined {
  for (let i = 0; i < M64_SHARD_MANIFEST.shards.length; i++) {
    const s = M64_SHARD_MANIFEST.shards[i];
    if (s.track === track && s.epoch === epoch && s.worldScope === worldScope) return s;
  }
  return undefined;
}

/** Filter M64 shard entries by optional track, epoch, and/or worldScope. */
export function listM64Shards(filter?: {
  readonly track?: 'track_a' | 'track_b';
  readonly epoch?: ExtendedMapEpoch;
  readonly worldScope?: RegionalWorldScopeId;
}): readonly M64ShardManifestEntry[] {
  if (!filter) return M64_SHARD_MANIFEST.shards;
  return M64_SHARD_MANIFEST.shards.filter(
    s =>
      (!filter.track || s.track === filter.track) &&
      (!filter.epoch || s.epoch === filter.epoch) &&
      (!filter.worldScope || s.worldScope === filter.worldScope),
  );
}
