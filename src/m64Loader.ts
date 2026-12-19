/**
 * Pure-TypeScript browser/Worker/Node lazy loader for M64 `.ohge` v1 shards (`./m64-loader`).
 * Zero runtime dependencies, zero network/DOM/Node globals: callers supply a byte reader callback.
 */

import {
  M64_SHARD_MANIFEST,
  OHGE_SHARD_INTEGRITY_MANIFEST,
  getM64ShardEntry,
  type M64ShardManifestEntry,
} from './m64Manifest.js';
import {
  assertMatchingPaneBasis,
  decodeOhgeShard,
  verifyOhgeFileSha256,
  type DecodedOhgeShard,
  type ExtendedMapEpoch,
} from './ohgeDecode.js';
import type { RegionalWorldScopeId } from './types.js';

export type M64ShardTrack = 'track_a' | 'track_b';
export type M64ByteReader = (shardPath: string) => Promise<Uint8Array | ArrayBuffer>;

const SHARD_CACHE = new Map<string, Promise<DecodedOhgeShard>>();

function toUint8Array(data: Uint8Array | ArrayBuffer): Uint8Array {
  if (data instanceof Uint8Array) return data;
  if (data instanceof ArrayBuffer) return new Uint8Array(data);
  throw new RangeError('Byte reader must return Uint8Array or ArrayBuffer');
}

/** Resolve the canonical relative `.ohge` shard path for `(track, epoch, worldScope)`. */
export function resolveM64ShardPath(
  track: M64ShardTrack,
  epoch: ExtendedMapEpoch,
  worldScope: RegionalWorldScopeId,
): string | undefined {
  return getM64ShardEntry(track, epoch, worldScope)?.shardPath;
}

function decodeValidatedM64Bytes(
  shardPath: string,
  bytes: Uint8Array,
  skipFileSha256: boolean,
): DecodedOhgeShard {
  if (typeof shardPath !== 'string' || !Object.hasOwn(OHGE_SHARD_INTEGRITY_MANIFEST, shardPath)) {
    throw new RangeError(`Unknown M64 shard path "${String(shardPath)}"`);
  }
  const integrity = OHGE_SHARD_INTEGRITY_MANIFEST[shardPath];
  if (bytes.length !== integrity.ohgeFileBytes) {
    throw new RangeError(
      `M64 shard "${shardPath}" byte length ${bytes.length} != manifest ${integrity.ohgeFileBytes}`,
    );
  }
  const decoded = decodeOhgeShard(bytes, {
    maxOutputLength: integrity.maxOutputLengthCap,
    ...(skipFileSha256 ? {} : { expectedFileSha256: integrity.sha256File }),
  });
  const entry = M64_SHARD_MANIFEST.shards.find(s => s.shardPath === shardPath);
  if (
    entry &&
    (decoded.header.track !== entry.track ||
      decoded.header.epoch !== entry.epoch ||
      decoded.header.worldScope !== entry.worldScope ||
      decoded.header.rowCount !== entry.rows)
  ) {
    throw new RangeError(`M64 shard "${shardPath}" header disagrees with manifest entry`);
  }
  return decoded;
}

/**
 * Synchronously verify SHA-256 SRI against `OHGE_SHARD_INTEGRITY_MANIFEST` and decode raw `.ohge` bytes.
 * Fails closed on unknown shard paths, SRI mismatch, corrupt CRC-32/SHA-256, or header/manifest drift.
 */
export function decodeM64ShardBytes(
  shardPath: string,
  fileBytes: Uint8Array | ArrayBuffer,
): DecodedOhgeShard {
  return decodeValidatedM64Bytes(shardPath, toUint8Array(fileBytes), false);
}

/**
 * Load, async-SRI-verify (WebCrypto with pure-TS fallback), and decode one M64 `.ohge` shard
 * via a caller-supplied byte reader, with optional in-memory memoization.
 */
export async function loadM64ShardWithReader(
  track: M64ShardTrack,
  epoch: ExtendedMapEpoch,
  worldScope: RegionalWorldScopeId,
  readBytes: M64ByteReader,
  options?: { readonly cache?: boolean },
): Promise<DecodedOhgeShard> {
  const entry = getM64ShardEntry(track, epoch, worldScope);
  if (!entry) {
    throw new RangeError(`No M64 shard registered for (${track}, ${epoch}, ${worldScope})`);
  }
  const useCache = options?.cache !== false;
  if (useCache) {
    const cached = SHARD_CACHE.get(entry.shardPath);
    if (cached) return cached;
  }
  const work = (async (): Promise<DecodedOhgeShard> => {
    const bytes = toUint8Array(await readBytes(entry.shardPath));
    if (bytes.length !== entry.ohgeFileBytes) {
      throw new RangeError(
        `M64 shard "${entry.shardPath}" byte length ${bytes.length} != manifest ${entry.ohgeFileBytes}`,
      );
    }
    const ok = await verifyOhgeFileSha256(bytes, entry.sha256File);
    if (!ok) {
      throw new RangeError(`SHA-256 SRI verification failed for "${entry.shardPath}"`);
    }
    return decodeValidatedM64Bytes(entry.shardPath, bytes, true);
  })();
  if (useCache) {
    SHARD_CACHE.set(entry.shardPath, work);
    work.catch(() => {
      if (SHARD_CACHE.get(entry.shardPath) === work) SHARD_CACHE.delete(entry.shardPath);
    });
  }
  return work;
}

/**
 * Load multiple M64 shards via `readBytes` and enforce identical `paneBasisSha256` across any
 * Open-Basis PANE shards (`H6-A-10`).
 */
export async function loadM64MultiShardPane(
  entries: readonly Pick<M64ShardManifestEntry, 'track' | 'epoch' | 'worldScope'>[],
  readBytes: M64ByteReader,
  options?: { readonly cache?: boolean },
): Promise<{ readonly shards: readonly DecodedOhgeShard[]; readonly paneBasisSha256: string | null }> {
  const shards = await Promise.all(
    entries.map(e => loadM64ShardWithReader(e.track, e.epoch, e.worldScope, readBytes, options)),
  );
  const paneBasisSha256 = assertMatchingPaneBasis(shards);
  return { shards, paneBasisSha256 };
}

/** Clear the in-memory decoded M64 shard cache (useful in tests or memory-constrained workers). */
export function clearM64ShardCache(): void {
  SHARD_CACHE.clear();
}
