import { G25_DIMENSIONS } from './types.js';
import type { G25Vector } from './types.js';

/**
 * Fixed-point scale for signed 16-bit Global25 coordinates.
 * Covers [-0.8192, +0.819175] with maximum quantization error 1.25e-5 (0.00125%).
 */
export const G25_INT16_SCALE = 40_000;

/** Strict fail-closed absolute magnitude limit for encoded G25 scaled coordinates. */
export const G25_MAX_ABS_COORD = 0.8;

/** Fixed byte width of one encoded 25-component Int16 G25 vector (25 * 2 bytes). */
export const G25_BYTES_PER_VECTOR = G25_DIMENSIONS * 2;

const B64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

const B64_DECODE_TABLE = ((): Int8Array => {
  const table = new Int8Array(128);
  table.fill(-1);
  for (let i = 0; i < B64_ALPHABET.length; i++) {
    table[B64_ALPHABET.charCodeAt(i)] = i;
  }
  return table;
})();

function decodeBase64Char(code: number, pos: number): number {
  if (code < 0 || code >= 128) {
    throw new RangeError(`Invalid Base64 character code ${code} at offset ${pos}`);
  }
  const val = B64_DECODE_TABLE[code];
  if (val < 0) {
    throw new RangeError(`Invalid Base64 character at offset ${pos}`);
  }
  return val;
}

function encodeBytesToBase64(bytes: Uint8Array): string {
  const len = bytes.length;
  if (len === 0) return '';
  const chunks: string[] = [];
  const fullEnd = len - (len % 3);
  for (let i = 0; i < fullEnd; i += 3) {
    const b0 = bytes[i];
    const b1 = bytes[i + 1];
    const b2 = bytes[i + 2];
    chunks.push(
      B64_ALPHABET[b0 >>> 2] +
        B64_ALPHABET[((b0 & 0x03) << 4) | (b1 >>> 4)] +
        B64_ALPHABET[((b1 & 0x0f) << 2) | (b2 >>> 6)] +
        B64_ALPHABET[b2 & 0x3f],
    );
  }
  const rem = len - fullEnd;
  if (rem === 1) {
    const b0 = bytes[fullEnd];
    chunks.push(
      B64_ALPHABET[b0 >>> 2] + B64_ALPHABET[(b0 & 0x03) << 4] + '==',
    );
  } else if (rem === 2) {
    const b0 = bytes[fullEnd];
    const b1 = bytes[fullEnd + 1];
    chunks.push(
      B64_ALPHABET[b0 >>> 2] +
        B64_ALPHABET[((b0 & 0x03) << 4) | (b1 >>> 4)] +
        B64_ALPHABET[(b1 & 0x0f) << 2] +
        '=',
    );
  }
  return chunks.join('');
}

function inspectBase64ByteLength(b64: string): number {
  const len = b64.length;
  if (len === 0) return 0;
  if (len % 4 !== 0) {
    throw new RangeError(`Truncated or misaligned Base64 payload (length ${len})`);
  }
  let pad = 0;
  if (b64.charCodeAt(len - 1) === 61) {
    pad = 1;
    if (b64.charCodeAt(len - 2) === 61) {
      pad = 2;
    }
  }
  return (len / 4) * 3 - pad;
}

function decodeBase64Range(
  b64: string,
  charStart: number,
  charEnd: number,
  allowPadding: boolean,
): Uint8Array {
  const sliceLen = charEnd - charStart;
  if (sliceLen === 0) return new Uint8Array(0);
  if (sliceLen % 4 !== 0) {
    throw new RangeError(`Truncated or misaligned Base64 slice (length ${sliceLen})`);
  }

  let pad = 0;
  if (allowPadding && b64.charCodeAt(charEnd - 1) === 61) {
    pad = 1;
    if (b64.charCodeAt(charEnd - 2) === 61) {
      pad = 2;
    }
  }
  const outLen = (sliceLen / 4) * 3 - pad;
  const out = new Uint8Array(outLen);
  let outPos = 0;

  const lastQuadStart = charEnd - 4;
  for (let i = charStart; i < charEnd; i += 4) {
    const isLast = i === lastQuadStart;
    const c0 = decodeBase64Char(b64.charCodeAt(i), i);
    const c1 = decodeBase64Char(b64.charCodeAt(i + 1), i + 1);
    const ch2 = b64.charCodeAt(i + 2);
    const ch3 = b64.charCodeAt(i + 3);

    if (isLast && pad === 2) {
      if (ch2 !== 61 || ch3 !== 61) {
        throw new RangeError(`Invalid Base64 padding at offset ${i}`);
      }
      if ((c1 & 0x0f) !== 0) {
        throw new RangeError(`Non-canonical Base64 trailing bits at offset ${i + 1}`);
      }
      out[outPos++] = (c0 << 2) | (c1 >>> 4);
    } else if (isLast && pad === 1) {
      if (ch3 !== 61) {
        throw new RangeError(`Invalid Base64 padding at offset ${i}`);
      }
      const c2 = decodeBase64Char(ch2, i + 2);
      if ((c2 & 0x03) !== 0) {
        throw new RangeError(`Non-canonical Base64 trailing bits at offset ${i + 2}`);
      }
      out[outPos++] = (c0 << 2) | (c1 >>> 4);
      out[outPos++] = ((c1 & 0x0f) << 4) | (c2 >>> 2);
    } else {
      const c2 = decodeBase64Char(ch2, i + 2);
      const c3 = decodeBase64Char(ch3, i + 3);
      out[outPos++] = (c0 << 2) | (c1 >>> 4);
      out[outPos++] = ((c1 & 0x0f) << 4) | (c2 >>> 2);
      out[outPos++] = ((c2 & 0x03) << 6) | c3;
    }
  }
  return out;
}

function readVectorFromBytes(bytes: Uint8Array, byteOffset: number): G25Vector {
  const vec = new Array<number>(G25_DIMENSIONS);
  for (let k = 0; k < G25_DIMENSIONS; k++) {
    const off = byteOffset + k * 2;
    const raw = bytes[off] | (bytes[off + 1] << 8);
    const signed = raw >= 0x8000 ? raw - 0x10000 : raw;
    vec[k] = signed / G25_INT16_SCALE;
  }
  return vec as unknown as G25Vector;
}

/**
 * Encode an array of 25-component G25 vectors into a single little-endian Int16 Base64 blob.
 * Fails closed if any vector has wrong length, non-finite coordinates, or |v| > 0.80.
 */
export function encodeG25VectorsToBase64(vectors: readonly G25Vector[]): string {
  const count = vectors.length;
  if (count === 0) return '';
  const bytes = new Uint8Array(count * G25_BYTES_PER_VECTOR);
  for (let i = 0; i < count; i++) {
    const v = vectors[i];
    if (v.length !== G25_DIMENSIONS) {
      throw new RangeError(`Vector ${i} has ${v.length} components (expected ${G25_DIMENSIONS})`);
    }
    const base = i * G25_BYTES_PER_VECTOR;
    for (let k = 0; k < G25_DIMENSIONS; k++) {
      const val = v[k];
      if (!Number.isFinite(val)) {
        throw new RangeError(`Non-finite coordinate at vector ${i} axis ${k}`);
      }
      if (Math.abs(val) > G25_MAX_ABS_COORD) {
        throw new RangeError(
          `Coordinate out of safe Int16 range at vector ${i} axis ${k}: ${val} (limit +/-${G25_MAX_ABS_COORD})`,
        );
      }
      const q = Math.round(val * G25_INT16_SCALE);
      const u16 = q < 0 ? q + 0x10000 : q;
      const off = base + k * 2;
      bytes[off] = u16 & 0xff;
      bytes[off + 1] = (u16 >>> 8) & 0xff;
    }
  }
  return encodeBytesToBase64(bytes);
}

/**
 * Decode a packed little-endian Int16 Base64 blob into `count` 25-component G25 vectors.
 * Fails closed on malformed Base64, invalid count, or byte-length mismatch.
 */
export function decodeG25VectorsFromBase64(b64: string, count: number): G25Vector[] {
  if (!Number.isInteger(count) || count < 0) {
    throw new RangeError(`Invalid vector count: ${count}`);
  }
  const expectedBytes = count * G25_BYTES_PER_VECTOR;
  const declaredBytes = inspectBase64ByteLength(b64);
  if (declaredBytes !== expectedBytes) {
    throw new RangeError(
      `Base64 payload byte length ${declaredBytes} does not match expected ${expectedBytes} for ${count} vectors`,
    );
  }
  if (count === 0) return [];
  const bytes = decodeBase64Range(b64, 0, b64.length, true);
  const out = new Array<G25Vector>(count);
  for (let i = 0; i < count; i++) {
    out[i] = readVectorFromBytes(bytes, i * G25_BYTES_PER_VECTOR);
  }
  return out;
}

/**
 * Decode a single 25-component G25 vector at `index` in O(1) time without decoding the entire blob.
 * Validates Base64 length alignment and optional `totalCount` before slicing.
 */
export function decodeSingleG25Vector(
  b64: string,
  index: number,
  totalCount?: number,
): G25Vector {
  if (!Number.isInteger(index) || index < 0) {
    throw new RangeError(`Invalid vector index: ${index}`);
  }
  const totalBytes = inspectBase64ByteLength(b64);
  if (totalBytes % G25_BYTES_PER_VECTOR !== 0) {
    throw new RangeError(
      `Base64 payload byte length ${totalBytes} is not a multiple of ${G25_BYTES_PER_VECTOR}`,
    );
  }
  const derivedCount = totalBytes / G25_BYTES_PER_VECTOR;
  if (totalCount !== undefined) {
    if (!Number.isInteger(totalCount) || totalCount < 0 || derivedCount !== totalCount) {
      throw new RangeError(
        `Base64 vector count ${derivedCount} does not match declared totalCount ${totalCount}`,
      );
    }
  }
  if (index >= derivedCount) {
    throw new RangeError(`Vector index ${index} out of bounds for ${derivedCount} vectors`);
  }

  const byteStart = index * G25_BYTES_PER_VECTOR;
  const byteEnd = byteStart + G25_BYTES_PER_VECTOR;
  const groupStart = Math.floor(byteStart / 3);
  const groupEnd = Math.ceil(byteEnd / 3);
  const charStart = groupStart * 4;
  const charEnd = groupEnd * 4;
  const sliceBytes = decodeBase64Range(b64, charStart, charEnd, charEnd === b64.length);
  return readVectorFromBytes(sliceBytes, byteStart - groupStart * 3);
}

/**
 * Create a memoized lazy decoder for a packed Base64 Int16 vector shard.
 */
export function createLazyG25VectorDecoder(
  b64: string,
  count: number,
): () => readonly G25Vector[] {
  let cached: readonly G25Vector[] | null = null;
  return () => {
    if (cached === null) {
      cached = decodeG25VectorsFromBase64(b64, count);
    }
    return cached;
  };
}
