import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import * as g25 from '../dist/index.js';
import {
  createLazyG25VectorDecoder,
  decodeG25VectorsFromBase64,
  decodeSingleG25Vector,
  encodeG25VectorsToBase64,
  G25_BYTES_PER_VECTOR,
  G25_INT16_SCALE,
  G25_MAX_ABS_COORD,
} from '../dist/vectorCodec.js';

describe('Int16 Base64 fixed-point G25 vector codec (src/vectorCodec.ts)', () => {
  it('round-trips real modern & ancient G25 vectors (including Sub-Saharan PC1 ~ -0.64) within 1.25e-5 per axis', () => {
    assert.equal(G25_INT16_SCALE, 40_000);
    assert.equal(G25_MAX_ABS_COORD, 0.8);
    assert.equal(G25_BYTES_PER_VECTOR, 50);

    const sampleVecs = [
      ...g25.MODERN_POPULATIONS.map(p => p.coords),
      ...g25.ANCIENT_COHORTS.slice(0, 60).map(c => c.coords),
    ];
    const b64 = encodeG25VectorsToBase64(sampleVecs);
    assert.equal(b64.length % 4, 0);

    const decoded = decodeG25VectorsFromBase64(b64, sampleVecs.length);
    assert.equal(decoded.length, sampleVecs.length);

    let maxErr = 0;
    for (let i = 0; i < sampleVecs.length; i++) {
      assert.equal(decoded[i].length, g25.G25_DIMENSIONS);
      for (let k = 0; k < g25.G25_DIMENSIONS; k++) {
        const err = Math.abs(decoded[i][k] - sampleVecs[i][k]);
        if (err > maxErr) maxErr = err;
        assert.ok(err <= 1.25e-5 + 1e-12, `quantization error ${err} exceeded 1.25e-5 at vec ${i} axis ${k}`);
      }
    }
    assert.ok(maxErr <= 1.25e-5 + 1e-12);

    // Re-encoding decoded vectors must be bit-for-bit idempotent
    const b64Second = encodeG25VectorsToBase64(decoded);
    assert.equal(b64Second, b64);
  });

  it('handles empty, boundary (+/-0.80), and all Base64 padding remainders (0, 1, 2 bytes) plus O(1) single-vector decode', () => {
    assert.equal(encodeG25VectorsToBase64([]), '');
    assert.deepEqual(decodeG25VectorsFromBase64('', 0), []);

    const edgeVec = Array.from({ length: 25 }, (_, i) => {
      if (i === 0) return -0.8;
      if (i === 1) return 0.8;
      if (i === 2) return 0;
      if (i === 3) return -0.000025;
      if (i === 4) return 0.000025;
      return Number((((i - 12) / 20) * 0.5).toFixed(6));
    });

    // Test counts 1..7 to exercise all byte-length mod 3 remainders (50%3=2, 100%3=1, 150%3=0, etc.)
    for (const count of [1, 2, 3, 4, 5, 6, 7]) {
      const vecs = Array.from({ length: count }, (_, idx) =>
        edgeVec.map((v, k) => Math.max(-0.8, Math.min(0.8, v + (idx * 0.001 - k * 0.0001)))),
      );
      const b64 = encodeG25VectorsToBase64(vecs);
      const all = decodeG25VectorsFromBase64(b64, count);
      assert.equal(all.length, count);
      for (let i = 0; i < count; i++) {
        const single = decodeSingleG25Vector(b64, i, count);
        assert.deepEqual(single, all[i]);
        const singleAuto = decodeSingleG25Vector(b64, i);
        assert.deepEqual(singleAuto, all[i]);
      }
    }

    // Lazy decoder memoizes the decoded array
    const b64Lazy = encodeG25VectorsToBase64([edgeVec, edgeVec]);
    const getLazy = createLazyG25VectorDecoder(b64Lazy, 2);
    const first = getLazy();
    const second = getLazy();
    assert.strictEqual(first, second);
    assert.equal(first.length, 2);
    assert.equal(first[0][0], -0.8);
    assert.equal(first[0][1], 0.8);
  });

  it('fails closed on out-of-range coordinates, NaN/Infinity, wrong dimensions, truncated/corrupted Base64, and bad indices', () => {
    const validVec = new Array(25).fill(0.05);

    const overMax = [...validVec];
    overMax[0] = 0.8001;
    assert.throws(() => encodeG25VectorsToBase64([overMax]), RangeError);

    const underMin = [...validVec];
    underMin[4] = -0.85;
    assert.throws(() => encodeG25VectorsToBase64([underMin]), RangeError);

    const withNaN = [...validVec];
    withNaN[12] = Number.NaN;
    assert.throws(() => encodeG25VectorsToBase64([withNaN]), RangeError);

    const withInf = [...validVec];
    withInf[24] = Number.POSITIVE_INFINITY;
    assert.throws(() => encodeG25VectorsToBase64([withInf]), RangeError);

    assert.throws(() => encodeG25VectorsToBase64([validVec.slice(0, 24)]), RangeError);
    assert.throws(() => encodeG25VectorsToBase64([[...validVec, 0]]), RangeError);

    const b64 = encodeG25VectorsToBase64([validVec, validVec]);

    // Truncated / misaligned / wrong count
    assert.throws(() => decodeG25VectorsFromBase64(b64.slice(0, -1), 2), RangeError);
    assert.throws(() => decodeG25VectorsFromBase64(b64.slice(0, -4), 2), RangeError);
    assert.throws(() => decodeG25VectorsFromBase64(b64, 1), RangeError);
    assert.throws(() => decodeG25VectorsFromBase64(b64, 3), RangeError);
    assert.throws(() => decodeG25VectorsFromBase64(b64, -1), RangeError);
    assert.throws(() => decodeG25VectorsFromBase64(b64, 1.5), RangeError);

    // Invalid Base64 alphabet characters (ASCII symbol and non-ASCII)
    assert.throws(() => decodeG25VectorsFromBase64(`!${b64.slice(1)}`, 2), RangeError);
    assert.throws(() => decodeG25VectorsFromBase64(`\u00e9${b64.slice(1)}`, 2), RangeError);

    // Illegal interior '=' padding
    const badPad = `${b64.slice(0, 10)}=${b64.slice(11)}`;
    assert.throws(() => decodeG25VectorsFromBase64(badPad, 2), RangeError);

    // Non-canonical trailing bits on 1-padding ('=') and 2-padding ('==') payloads
    const oneVecB64 = encodeG25VectorsToBase64([validVec]); // 50 bytes -> 68 chars ending in '='
    assert.equal(oneVecB64.endsWith('='), true);
    const badTrail1 = `${oneVecB64.slice(0, -2)}B=`; // 'B' has low 2 bits = 01 (non-canonical)
    assert.throws(() => decodeG25VectorsFromBase64(badTrail1, 1), RangeError);

    const twoVecB64 = encodeG25VectorsToBase64([validVec, validVec]); // 100 bytes -> 136 chars ending in '=='
    assert.equal(twoVecB64.endsWith('=='), true);
    const badTrail2 = `${twoVecB64.slice(0, -3)}B==`; // 'B' has low 4 bits != 0 (non-canonical)
    assert.throws(() => decodeG25VectorsFromBase64(badTrail2, 2), RangeError);

    // Single-vector decode bounds and validation
    assert.throws(() => decodeSingleG25Vector(b64, -1), RangeError);
    assert.throws(() => decodeSingleG25Vector(b64, 2), RangeError);
    assert.throws(() => decodeSingleG25Vector(b64, 0, 1), RangeError);
    assert.throws(() => decodeSingleG25Vector(b64, 0.5), RangeError);
    assert.throws(() => decodeSingleG25Vector('AAAA', 0), RangeError); // 3 bytes, not a multiple of 50
  });
});
