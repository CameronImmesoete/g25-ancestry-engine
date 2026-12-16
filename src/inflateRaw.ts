/**
 * Zero-dependency, synchronous, pure-TypeScript RFC 1951 raw-DEFLATE decoder (`src/inflateRaw.ts`).
 *
 * Implements uncompressed (type 0), fixed Huffman (type 1), and dynamic Huffman (type 2) blocks
 * with canonical tree validation, 9-bit primary lookup acceleration, fail-closed bounds checks,
 * and deterministic identical execution across Node 22+ and all browsers.
 */

const MAX_BITS = 15;
const FAST_BITS = 9;
const FAST_SIZE = 1 << FAST_BITS;
const FAST_MASK = FAST_SIZE - 1;
const DEFAULT_MAX_OUTPUT_BYTES = 32 * 1024 * 1024;

const CODE_LENGTH_ORDER = new Uint8Array([
  16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15,
]);

const LEN_BASE = new Uint16Array([
  3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31,
  35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258,
]);

const LEN_EXTRA = new Uint8Array([
  0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2,
  3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0,
]);

const DIST_BASE = new Uint16Array([
  1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193,
  257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577,
]);

const DIST_EXTRA = new Uint8Array([
  0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6,
  7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13,
]);

const B64_DECODE = ((): Int8Array => {
  const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const tbl = new Int8Array(128);
  tbl.fill(-1);
  for (let i = 0; i < alpha.length; i++) tbl[alpha.charCodeAt(i)] = i;
  return tbl;
})();

interface HuffmanTree {
  readonly counts: Uint16Array;
  readonly symbols: Uint16Array;
  readonly fast: Int32Array;
  readonly maxLen: number;
  readonly totalSymbols: number;
}

function reverseBits(code: number, len: number): number {
  let r = 0;
  let c = code;
  for (let i = 0; i < len; i++) {
    r = (r << 1) | (c & 1);
    c >>>= 1;
  }
  return r;
}

function buildHuffmanTree(
  lengths: Uint8Array,
  offset: number,
  count: number,
  allowEmpty: boolean,
): HuffmanTree {
  const counts = new Uint16Array(MAX_BITS + 1);
  let maxLen = 0;
  let totalSymbols = 0;
  for (let i = 0; i < count; i++) {
    const len = lengths[offset + i];
    if (len > MAX_BITS) {
      throw new RangeError(`Invalid Huffman code length ${len}`);
    }
    if (len > 0) {
      counts[len]++;
      totalSymbols++;
      if (len > maxLen) maxLen = len;
    }
  }

  const fast = new Int32Array(FAST_SIZE);
  fast.fill(-1);

  if (totalSymbols === 0) {
    if (!allowEmpty) {
      throw new RangeError('Empty Huffman tree in DEFLATE block');
    }
    return { counts, symbols: new Uint16Array(0), fast, maxLen: 0, totalSymbols: 0 };
  }

  let left = 1;
  for (let len = 1; len <= MAX_BITS; len++) {
    left = (left << 1) - counts[len];
    if (left < 0) {
      throw new RangeError('Over-subscribed Huffman tree in DEFLATE block');
    }
  }
  if (left > 0 && !(totalSymbols === 1 && maxLen === 1)) {
    throw new RangeError('Incomplete Huffman tree in DEFLATE block');
  }

  const offsets = new Uint16Array(MAX_BITS + 1);
  const firstCode = new Uint16Array(MAX_BITS + 1);
  let code = 0;
  let symOff = 0;
  for (let len = 1; len <= MAX_BITS; len++) {
    offsets[len] = symOff;
    symOff += counts[len];
    code = (code + counts[len - 1]) << 1;
    firstCode[len] = code;
  }

  const symbols = new Uint16Array(totalSymbols);
  const nextCode = new Uint16Array(firstCode);
  for (let i = 0; i < count; i++) {
    const len = lengths[offset + i];
    if (len === 0) continue;
    symbols[offsets[len]++] = i;
    const symCode = nextCode[len]++;
    if (len <= FAST_BITS) {
      const rev = reverseBits(symCode, len);
      const step = 1 << len;
      const entry = (i << 5) | len;
      for (let idx = rev; idx < FAST_SIZE; idx += step) {
        fast[idx] = entry;
      }
    }
  }

  return { counts, symbols, fast, maxLen, totalSymbols };
}

const FIXED_LITLEN_TREE: HuffmanTree = ((): HuffmanTree => {
  const lens = new Uint8Array(288);
  lens.fill(8, 0, 144);
  lens.fill(9, 144, 256);
  lens.fill(7, 256, 280);
  lens.fill(8, 280, 288);
  return buildHuffmanTree(lens, 0, 288, false);
})();

const FIXED_DIST_TREE: HuffmanTree = ((): HuffmanTree => {
  const lens = new Uint8Array(32);
  lens.fill(5);
  return buildHuffmanTree(lens, 0, 32, false);
})();

/**
 * Decode a strict RFC 4648 Base64 string into raw bytes (fails closed on malformed input).
 */
export function decodeBase64ToBytes(b64: string): Uint8Array {
  const len = b64.length;
  if (len === 0) return new Uint8Array(0);
  if (len % 4 !== 0) {
    throw new RangeError(`Truncated or misaligned Base64 payload (length ${len})`);
  }
  let pad = 0;
  if (b64.charCodeAt(len - 1) === 61) {
    pad = 1;
    if (b64.charCodeAt(len - 2) === 61) pad = 2;
  }
  const out = new Uint8Array((len / 4) * 3 - pad);
  let outPos = 0;
  const lastQuad = len - 4;
  for (let i = 0; i < len; i += 4) {
    const ch0 = b64.charCodeAt(i);
    const ch1 = b64.charCodeAt(i + 1);
    const ch2 = b64.charCodeAt(i + 2);
    const ch3 = b64.charCodeAt(i + 3);
    const c0 = ch0 < 128 ? B64_DECODE[ch0] : -1;
    const c1 = ch1 < 128 ? B64_DECODE[ch1] : -1;
    if (c0 < 0 || c1 < 0) throw new RangeError(`Invalid Base64 character at offset ${i}`);

    if (i === lastQuad && pad === 2) {
      if (ch2 !== 61 || ch3 !== 61 || (c1 & 0x0f) !== 0) {
        throw new RangeError(`Invalid Base64 padding at offset ${i}`);
      }
      out[outPos++] = (c0 << 2) | (c1 >>> 4);
    } else if (i === lastQuad && pad === 1) {
      const c2 = ch2 < 128 ? B64_DECODE[ch2] : -1;
      if (ch3 !== 61 || c2 < 0 || (c2 & 0x03) !== 0) {
        throw new RangeError(`Invalid Base64 padding at offset ${i}`);
      }
      out[outPos++] = (c0 << 2) | (c1 >>> 4);
      out[outPos++] = ((c1 & 0x0f) << 4) | (c2 >>> 2);
    } else {
      const c2 = ch2 < 128 ? B64_DECODE[ch2] : -1;
      const c3 = ch3 < 128 ? B64_DECODE[ch3] : -1;
      if (c2 < 0 || c3 < 0) throw new RangeError(`Invalid Base64 character at offset ${i + 2}`);
      out[outPos++] = (c0 << 2) | (c1 >>> 4);
      out[outPos++] = ((c1 & 0x0f) << 4) | (c2 >>> 2);
      out[outPos++] = ((c2 & 0x03) << 6) | c3;
    }
  }
  return out;
}

/**
 * Inflate an RFC 1951 raw-DEFLATE byte stream synchronously with strict fail-closed validation.
 */
export function inflateRaw(
  input: Uint8Array,
  maxOutputBytes: number = DEFAULT_MAX_OUTPUT_BYTES,
): Uint8Array {
  if (!Number.isInteger(maxOutputBytes) || maxOutputBytes < 0) {
    throw new RangeError(`Invalid maxOutputBytes: ${maxOutputBytes}`);
  }
  const inLen = input.length;
  if (inLen === 0) {
    throw new RangeError('Empty raw DEFLATE stream');
  }

  let inPos = 0;
  let bitBuf = 0;
  let bitCount = 0;

  let outCap = Math.min(Math.max(inLen * 3, 256), Math.max(maxOutputBytes, 256));
  let out = new Uint8Array(outCap);
  let outPos = 0;

  function ensureOut(extra: number): void {
    const needed = outPos + extra;
    if (needed > maxOutputBytes) {
      throw new RangeError(`Inflated output exceeds limit of ${maxOutputBytes} bytes`);
    }
    if (needed <= outCap) return;
    let nextCap = outCap;
    while (nextCap < needed) {
      nextCap = Math.min(nextCap * 2, maxOutputBytes);
      if (nextCap < needed && nextCap === maxOutputBytes) {
        throw new RangeError(`Inflated output exceeds limit of ${maxOutputBytes} bytes`);
      }
    }
    const next = new Uint8Array(nextCap);
    next.set(out.subarray(0, outPos));
    out = next;
    outCap = nextCap;
  }

  function readBits(n: number): number {
    while (bitCount < n) {
      if (inPos >= inLen) {
        throw new RangeError('Truncated DEFLATE bit stream');
      }
      bitBuf |= input[inPos++] << bitCount;
      bitCount += 8;
    }
    const val = bitBuf & ((1 << n) - 1);
    bitBuf >>>= n;
    bitCount -= n;
    return val;
  }

  function decodeSymbol(tree: HuffmanTree): number {
    if (tree.totalSymbols === 0) {
      throw new RangeError('Attempted decode against empty Huffman tree');
    }
    while (bitCount < FAST_BITS && inPos < inLen) {
      bitBuf |= input[inPos++] << bitCount;
      bitCount += 8;
    }
    const entry = tree.fast[bitBuf & FAST_MASK];
    if (entry >= 0) {
      const len = entry & 0x1f;
      if (len <= bitCount) {
        bitBuf >>>= len;
        bitCount -= len;
        return entry >>> 5;
      }
    }

    let code = 0;
    let first = 0;
    let index = 0;
    for (let len = 1; len <= tree.maxLen; len++) {
      if (bitCount === 0) {
        if (inPos >= inLen) {
          throw new RangeError('Truncated Huffman code in DEFLATE stream');
        }
        bitBuf = input[inPos++];
        bitCount = 8;
      }
      code |= bitBuf & 1;
      bitBuf >>>= 1;
      bitCount--;
      const count = tree.counts[len];
      if (code - count < first) {
        return tree.symbols[index + (code - first)];
      }
      index += count;
      first = (first + count) << 1;
      code <<= 1;
    }
    throw new RangeError('Invalid Huffman code in DEFLATE stream');
  }

  function inflateHuffmanBlock(litLenTree: HuffmanTree, distTree: HuffmanTree): void {
    for (;;) {
      const sym = decodeSymbol(litLenTree);
      if (sym < 256) {
        ensureOut(1);
        out[outPos++] = sym;
      } else if (sym === 256) {
        return;
      } else if (sym <= 285) {
        const lenIdx = sym - 257;
        const lenExtra = LEN_EXTRA[lenIdx];
        const length = LEN_BASE[lenIdx] + (lenExtra > 0 ? readBits(lenExtra) : 0);

        const distSym = decodeSymbol(distTree);
        if (distSym >= 30) {
          throw new RangeError(`Invalid DEFLATE distance symbol ${distSym}`);
        }
        const distExtra = DIST_EXTRA[distSym];
        const dist = DIST_BASE[distSym] + (distExtra > 0 ? readBits(distExtra) : 0);
        if (dist > outPos) {
          throw new RangeError(`DEFLATE back-reference distance ${dist} exceeds output cursor ${outPos}`);
        }

        ensureOut(length);
        let src = outPos - dist;
        for (let i = 0; i < length; i++) {
          out[outPos++] = out[src++];
        }
      } else {
        throw new RangeError(`Reserved DEFLATE literal/length symbol ${sym}`);
      }
    }
  }

  let isFinal = 0;
  while (isFinal === 0) {
    isFinal = readBits(1);
    const blockType = readBits(2);

    if (blockType === 0) {
      // Stored (uncompressed) block: align to next byte boundary
      const dropBits = bitCount & 7;
      bitBuf >>>= dropBits;
      bitCount -= dropBits;
      // Rewind buffered whole bytes back to inPos so we read cleanly from input[]
      const bufferedBytes = bitCount >>> 3;
      inPos -= bufferedBytes;
      bitBuf = 0;
      bitCount = 0;

      if (inPos + 4 > inLen) {
        throw new RangeError('Truncated stored DEFLATE block header');
      }
      const len = input[inPos] | (input[inPos + 1] << 8);
      const nlen = input[inPos + 2] | (input[inPos + 3] << 8);
      inPos += 4;
      if ((len ^ 0xffff) !== nlen) {
        throw new RangeError(`Corrupt stored DEFLATE block length check (${len} vs ${nlen})`);
      }
      if (inPos + len > inLen) {
        throw new RangeError('Truncated stored DEFLATE block payload');
      }
      ensureOut(len);
      out.set(input.subarray(inPos, inPos + len), outPos);
      outPos += len;
      inPos += len;
    } else if (blockType === 1) {
      inflateHuffmanBlock(FIXED_LITLEN_TREE, FIXED_DIST_TREE);
    } else if (blockType === 2) {
      const hlit = readBits(5) + 257;
      const hdist = readBits(5) + 1;
      const hclen = readBits(4) + 4;
      if (hlit > 286 || hdist > 30) {
        throw new RangeError(`Invalid dynamic DEFLATE header (hlit=${hlit}, hdist=${hdist})`);
      }

      const clLens = new Uint8Array(19);
      for (let i = 0; i < hclen; i++) {
        clLens[CODE_LENGTH_ORDER[i]] = readBits(3);
      }
      const clTree = buildHuffmanTree(clLens, 0, 19, false);

      const totalLens = hlit + hdist;
      const allLens = new Uint8Array(totalLens);
      let idx = 0;
      while (idx < totalLens) {
        const sym = decodeSymbol(clTree);
        if (sym < 16) {
          allLens[idx++] = sym;
        } else if (sym === 16) {
          if (idx === 0) {
            throw new RangeError('Invalid RLE repeat code 16 at start of DEFLATE code lengths');
          }
          const rep = 3 + readBits(2);
          if (idx + rep > totalLens) {
            throw new RangeError('DEFLATE RLE repeat overflows code-length table');
          }
          const prev = allLens[idx - 1];
          for (let r = 0; r < rep; r++) allLens[idx++] = prev;
        } else if (sym === 17) {
          const rep = 3 + readBits(3);
          if (idx + rep > totalLens) {
            throw new RangeError('DEFLATE RLE zero-repeat overflows code-length table');
          }
          idx += rep;
        } else if (sym === 18) {
          const rep = 11 + readBits(7);
          if (idx + rep > totalLens) {
            throw new RangeError('DEFLATE RLE long zero-repeat overflows code-length table');
          }
          idx += rep;
        } else {
          throw new RangeError(`Invalid DEFLATE code-length symbol ${sym}`);
        }
      }

      if (allLens[256] === 0) {
        throw new RangeError('Dynamic DEFLATE block missing end-of-block symbol 256');
      }
      const litLenTree = buildHuffmanTree(allLens, 0, hlit, false);
      const distTree = buildHuffmanTree(allLens, hlit, hdist, true);
      inflateHuffmanBlock(litLenTree, distTree);
    } else {
      throw new RangeError('Reserved DEFLATE block type 3');
    }
  }

  const unusedWholeBytes = bitCount >>> 3;
  const consumedBytes = inPos - unusedWholeBytes;
  if (consumedBytes !== inLen) {
    throw new RangeError(
      `Trailing unconsumed bytes in DEFLATE stream (consumed ${consumedBytes} of ${inLen})`,
    );
  }

  return out.subarray(0, outPos);
}

/**
 * Decode a Base64-encoded RFC 1951 raw-DEFLATE payload into raw bytes.
 */
export function inflateRawBase64(
  b64: string,
  maxOutputBytes: number = DEFAULT_MAX_OUTPUT_BYTES,
): Uint8Array {
  return inflateRaw(decodeBase64ToBytes(b64), maxOutputBytes);
}

/**
 * Pure-ES2022 strict RFC 3629 UTF-8 byte decoder (zero DOM/Node globals, fail-closed on invalid UTF-8).
 */
export function decodeUtf8Bytes(bytes: Uint8Array): string {
  const len = bytes.length;
  if (len === 0) return '';
  const chunks: string[] = [];
  const buf = new Array<number>(4096);
  let bufPos = 0;
  let i = 0;

  while (i < len) {
    const b0 = bytes[i++];
    if (b0 < 0x80) {
      buf[bufPos++] = b0;
    } else if (b0 >= 0xc2 && b0 <= 0xdf) {
      if (i >= len) throw new RangeError('Truncated 2-byte UTF-8 sequence');
      const b1 = bytes[i++];
      if ((b1 & 0xc0) !== 0x80) throw new RangeError('Invalid UTF-8 continuation byte');
      buf[bufPos++] = ((b0 & 0x1f) << 6) | (b1 & 0x3f);
    } else if (b0 >= 0xe0 && b0 <= 0xef) {
      if (i + 1 >= len) throw new RangeError('Truncated 3-byte UTF-8 sequence');
      const b1 = bytes[i++];
      const b2 = bytes[i++];
      if ((b1 & 0xc0) !== 0x80 || (b2 & 0xc0) !== 0x80) {
        throw new RangeError('Invalid UTF-8 continuation byte');
      }
      const cp = ((b0 & 0x0f) << 12) | ((b1 & 0x3f) << 6) | (b2 & 0x3f);
      if (cp < 0x800 || (cp >= 0xd800 && cp <= 0xdfff)) {
        throw new RangeError(`Illegal UTF-8 code point U+${cp.toString(16)}`);
      }
      buf[bufPos++] = cp;
    } else if (b0 >= 0xf0 && b0 <= 0xf4) {
      if (i + 2 >= len) throw new RangeError('Truncated 4-byte UTF-8 sequence');
      const b1 = bytes[i++];
      const b2 = bytes[i++];
      const b3 = bytes[i++];
      if ((b1 & 0xc0) !== 0x80 || (b2 & 0xc0) !== 0x80 || (b3 & 0xc0) !== 0x80) {
        throw new RangeError('Invalid UTF-8 continuation byte');
      }
      const cp = ((b0 & 0x07) << 18) | ((b1 & 0x3f) << 12) | ((b2 & 0x3f) << 6) | (b3 & 0x3f);
      if (cp < 0x10000 || cp > 0x10ffff) {
        throw new RangeError(`Illegal UTF-8 code point U+${cp.toString(16)}`);
      }
      const u = cp - 0x10000;
      if (bufPos >= 4095) {
        chunks.push(String.fromCharCode(...buf.slice(0, bufPos)));
        bufPos = 0;
      }
      buf[bufPos++] = 0xd800 | (u >>> 10);
      buf[bufPos++] = 0xdc00 | (u & 0x3ff);
    } else {
      throw new RangeError(`Invalid UTF-8 leading byte 0x${b0.toString(16)}`);
    }

    if (bufPos >= 4096) {
      chunks.push(String.fromCharCode(...buf));
      bufPos = 0;
    }
  }

  if (bufPos > 0) {
    chunks.push(String.fromCharCode(...buf.slice(0, bufPos)));
  }
  return chunks.join('');
}
