/**
 * Pure-TypeScript zero-dependency integrity primitives for `.ohge` v1 shards (`./ohge-decode`).
 * Computes IEEE 802.3 CRC-32 and FIPS 180-4 SHA-256 synchronously with WebCrypto async fast-path.
 */

const CRC32_TABLE = ((): Uint32Array => {
  const table = new Uint32Array(256);
  const poly = 3988292384; // reflected IEEE 802.3 polynomial
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let b = 0; b < 8; b++) {
      c = (c & 1) !== 0 ? (poly ^ (c >>> 1)) >>> 0 : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

const SHA256_PRIMES = ((): Uint16Array => {
  const out = new Uint16Array(64);
  let count = 0;
  let candidate = 2;
  while (count < 64) {
    let prime = true;
    for (let d = 2; d * d <= candidate; d++) {
      if (candidate % d === 0) {
        prime = false;
        break;
      }
    }
    if (prime) out[count++] = candidate;
    candidate++;
  }
  return out;
})();

const SHA256_H0 = ((): Uint32Array => {
  const out = new Uint32Array(8);
  for (let i = 0; i < 8; i++) {
    const r = Math.sqrt(SHA256_PRIMES[i]);
    out[i] = Math.floor((r - Math.floor(r)) * 4294967296) >>> 0;
  }
  return out;
})();

const SHA256_K = ((): Uint32Array => {
  const out = new Uint32Array(64);
  for (let i = 0; i < 64; i++) {
    const r = Math.cbrt(SHA256_PRIMES[i]);
    out[i] = Math.floor((r - Math.floor(r)) * 4294967296) >>> 0;
  }
  return out;
})();

function rotr(x: number, n: number): number {
  return ((x >>> n) | (x << (32 - n))) >>> 0;
}

/** Standard IEEE 802.3 reflected CRC-32 over `bytes[offset .. offset + length - 1]`. */
export function crc32Bytes(
  bytes: Uint8Array,
  offset = 0,
  length: number = bytes.length - offset,
): number {
  if (!Number.isInteger(offset) || offset < 0 || !Number.isInteger(length) || length < 0 || offset + length > bytes.length) {
    throw new RangeError(`CRC-32 slice out of range (offset=${offset}, length=${length}, total=${bytes.length})`);
  }
  let crc = 4294967295;
  const end = offset + length;
  for (let i = offset; i < end; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 255] ^ (crc >>> 8);
  }
  return (crc ^ 4294967295) >>> 0;
}

/** Pure-TypeScript FIPS 180-4 SHA-256 returning a 32-byte digest synchronously. */
export function sha256BytesSync(data: Uint8Array): Uint8Array {
  const len = data.length;
  const bitLen = len * 8;
  const paddedLen = Math.ceil((len + 9) / 64) * 64;
  const buf = new Uint8Array(paddedLen);
  buf.set(data, 0);
  buf[len] = 128;
  const hiBits = Math.floor(bitLen / 4294967296) >>> 0;
  const loBits = bitLen >>> 0;
  const tail = paddedLen - 8;
  buf[tail] = (hiBits >>> 24) & 255;
  buf[tail + 1] = (hiBits >>> 16) & 255;
  buf[tail + 2] = (hiBits >>> 8) & 255;
  buf[tail + 3] = hiBits & 255;
  buf[tail + 4] = (loBits >>> 24) & 255;
  buf[tail + 5] = (loBits >>> 16) & 255;
  buf[tail + 6] = (loBits >>> 8) & 255;
  buf[tail + 7] = loBits & 255;

  let h0 = SHA256_H0[0], h1 = SHA256_H0[1], h2 = SHA256_H0[2], h3 = SHA256_H0[3];
  let h4 = SHA256_H0[4], h5 = SHA256_H0[5], h6 = SHA256_H0[6], h7 = SHA256_H0[7];
  const w = new Uint32Array(64);

  for (let off = 0; off < paddedLen; off += 64) {
    for (let i = 0; i < 16; i++) {
      const p = off + i * 4;
      w[i] = ((buf[p] << 24) | (buf[p + 1] << 16) | (buf[p + 2] << 8) | buf[p + 3]) >>> 0;
    }
    for (let i = 16; i < 64; i++) {
      const s0 = (rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)) >>> 0;
      const s1 = (rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)) >>> 0;
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const s1 = (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) >>> 0;
      const ch = ((e & f) ^ (~e & g)) >>> 0;
      const t1 = (h + s1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const s0 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) >>> 0;
      const maj = ((a & b) ^ (a & c) ^ (b & c)) >>> 0;
      const t2 = (s0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }

  const out = new Uint8Array(32);
  const hs = [h0, h1, h2, h3, h4, h5, h6, h7];
  for (let i = 0; i < 8; i++) {
    const v = hs[i];
    out[i * 4] = (v >>> 24) & 255;
    out[i * 4 + 1] = (v >>> 16) & 255;
    out[i * 4 + 2] = (v >>> 8) & 255;
    out[i * 4 + 3] = v & 255;
  }
  return out;
}

const HEX_CHARS = '0123456789abcdef';

/** Convert bytes to lowercase hexadecimal string. */
export function bytesToHex(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    s += HEX_CHARS[b >>> 4] + HEX_CHARS[b & 15];
  }
  return s;
}

/** Parse a 64-character hex string into a 32-byte digest; throws RangeError on invalid input. */
export function hexToBytes32(hex: string): Uint8Array {
  if (typeof hex !== 'string' || !/^[0-9a-fA-F]{64}$/.test(hex)) {
    throw new RangeError('Expected 64-character hexadecimal SHA-256 digest');
  }
  const out = new Uint8Array(32);
  for (let i = 0; i < 32; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

/** Constant-time 32-byte equality comparison. */
export function constantTimeEqual32(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== 32 || b.length !== 32) return false;
  let diff = 0;
  for (let i = 0; i < 32; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/** Synchronous SHA-256 SRI verification using pure-TS FIPS 180-4 implementation. */
export function verifyOhgeFileSha256Sync(fileBytes: Uint8Array, expectedSha256Hex: string): boolean {
  const expected = hexToBytes32(expectedSha256Hex);
  return constantTimeEqual32(sha256BytesSync(fileBytes), expected);
}

interface SubtleCryptoLike {
  digest(algorithm: string, data: Uint8Array): Promise<ArrayBuffer>;
}

/** Async SHA-256 SRI verification using WebCrypto when available with pure-TS fallback for non-HTTPS or SharedArrayBuffer contexts. */
export async function verifyOhgeFileSha256(
  fileBytes: Uint8Array,
  expectedSha256Hex: string,
): Promise<boolean> {
  const expected = hexToBytes32(expectedSha256Hex);
  const isSharedBuffer =
    typeof SharedArrayBuffer === 'function' && fileBytes.buffer instanceof SharedArrayBuffer;
  const g = globalThis as { readonly crypto?: { readonly subtle?: SubtleCryptoLike } };
  const subtle = !isSharedBuffer ? g.crypto?.subtle : undefined;
  if (subtle && typeof subtle.digest === 'function') {
    try {
      const digest = new Uint8Array(await subtle.digest('SHA-256', fileBytes));
      return constantTimeEqual32(digest, expected);
    } catch {
      return constantTimeEqual32(sha256BytesSync(fileBytes), expected);
    }
  }
  return constantTimeEqual32(sha256BytesSync(fileBytes), expected);
}
