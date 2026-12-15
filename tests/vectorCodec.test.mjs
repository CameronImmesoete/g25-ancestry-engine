import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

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
import {
  decodeAncientShardTsv,
  decodeModernShardTsv,
  decodeRawKeySpec,
  formatShardDisplay,
  SHARD_COORD_SCALE,
  slugifyShardToken,
} from '../dist/shardDecode.js';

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

describe('Compact TSV shard decoder (src/shardDecode.ts)', () => {
  it('round-trips modern and ancient TSV payloads with prefix interning, Khoisan click pipes, scaled lat/lon, and deterministic IDs', () => {
    assert.equal(SHARD_COORD_SCALE, 1000);
    assert.equal(formatShardDisplay('Alsatian_Bas-Rhin_(n=44)'), 'Alsatian Bas-Rhin');
    assert.equal(slugifyShardToken('Éire / West-Flanders', 32), 'eire_west_flanders');
    assert.equal(slugifyShardToken('---', 16), 's');
    assert.equal(decodeRawKeySpec('0~I1234', ['Germany_BellBeaker']), 'Germany_BellBeaker_I1234');
    assert.equal(decodeRawKeySpec('0~', ['Standalone']), 'Standalone');
    assert.equal(decodeRawKeySpec('||Xegwi_(n=3)', []), '||Xegwi_(n=3)');

    // Empty TSV returns empty array cleanly
    assert.deepEqual(
      decodeModernShardTsv({
        scope: 'europe',
        tPrefix: [],
        tCountry: [],
        tModParent: [],
        tModSub: [],
        tCit: [],
        vectorsB64: '',
        tsv: '',
      }),
      [],
    );
    assert.deepEqual(
      decodeAncientShardTsv({
        scope: 'europe',
        tPrefix: [],
        tCountry: [],
        tAncParent: [],
        tAncSub: [],
        tDate: [],
        tCit: [],
        tPreset: [],
        tYShare: [],
        vectorsB64: '',
        tsv: '',
      }),
      [],
    );

    const v1 = g25.MODERN_POPULATIONS[0].coords;
    const v2 = g25.MODERN_POPULATIONS[1].coords;
    const v3 = g25.ANCIENT_COHORTS[0].coords;
    const b64Mod = encodeG25VectorsToBase64([v1, v2, v1]);
    const modTsv = [
      '0~S1\t0\t0\t0\t52500\t13400\t\t0',
      '||Xegwi_(n=3)\t1\t0\t0\t-26205\t28045\t3\t0\txmod_xegwi_override',
      'Belgian_Walloon_Brabant\t0\t0\t0\t50667\t4612\t0\t0\tx',
    ].join('\n');
    const decodedMod = decodeModernShardTsv({
      scope: 'europe',
      tPrefix: ['German_North'],
      tCountry: ['Germany', 'South Africa'],
      tModParent: ['Germanic'],
      tModSub: ['Northwest Germanic (North Sea)'],
      tCit: ['aadr_v66'],
      vectorsB64: b64Mod,
      tsv: modTsv,
    });
    assert.equal(decodedMod.length, 3);
    assert.equal(decodedMod[0].id, 'm17_germany_eu_0');
    assert.equal(decodedMod[0].rawKey, 'German_North_S1');
    assert.equal(decodedMod[0].n, 1);
    assert.equal(decodedMod[0].lat, 52.5);
    assert.equal(decodedMod[0].lon, 13.4);
    assert.equal(decodedMod[1].id, 'xmod_xegwi_override');
    assert.equal(decodedMod[1].rawKey, '||Xegwi_(n=3)');
    assert.equal(decodedMod[1].lat, -26.205);
    assert.equal(decodedMod[1].lon, 28.045);
    assert.equal(decodedMod[1].n, 3);
    assert.equal(decodedMod[2].id, 'xmod_belgian_walloon_brabant');
    assert.equal(decodedMod[2].n, undefined);

    // Ancient TSV including trailing empty fields (\t\t) on last row
    const b64Anc = encodeG25VectorsToBase64([v3, v3, v3]);
    const ancTsv = [
      '0~VK1\t0\t0\t0\t0\t\t55680\t12570\t0\t3\t0\t0',
      'Albania_Medieval_(n=4)\t0\t0\t0\t0\t4\t41330\t19820\t0\t3\t\t\tx',
      '0~VK2\t0\t0\t0\t0\t\t55680\t12570\t0\t2\t\t',
    ].join('\n');
    const decodedAnc = decodeAncientShardTsv({
      scope: 'europe',
      tPrefix: ['Denmark_Viking'],
      tCountry: ['Denmark'],
      tAncParent: ['Viking / Norse'],
      tAncSub: ['Medieval Danish'],
      tDate: ['~950 CE'],
      tCit: ['aadr_v66'],
      tPreset: ['medieval_europe'],
      tYShare: [{ 'I1-M253': 1 }],
      vectorsB64: b64Anc,
      tsv: ancTsv,
    });
    assert.equal(decodedAnc.length, 3);
    assert.equal(decodedAnc[0].id, 'a17_med_eu_0');
    assert.equal(decodedAnc[0].epoch, 'medieval');
    assert.equal(decodedAnc[0].period, 'Medieval');
    assert.deepEqual(decodedAnc[0].models, ['medieval_europe']);
    assert.deepEqual(decodedAnc[0].yHaplogroups, ['I1-M253']);
    assert.equal(decodedAnc[1].id, 'x_med_albania_medieval');
    assert.equal(decodedAnc[1].n, 4);
    assert.deepEqual(decodedAnc[1].models, []);
    assert.equal(decodedAnc[1].ySubcladeShares, undefined);
    // Last row trailing empty fields (\t\t) must NOT be trimmed away
    assert.equal(decodedAnc[2].id, 'a17_mig_eu_2');
    assert.equal(decodedAnc[2].epoch, 'migration');
    assert.deepEqual(decodedAnc[2].models, []);
    assert.equal(decodedAnc[2].ySubcladeShares, undefined);

    // Regression (review-engine-v18 #5): CRLF (\r\n) lines must not corrupt trailing 'x' modern IDs or empty ancient Y-DNA fields
    const crlfMod = decodeModernShardTsv({
      scope: 'europe',
      tPrefix: ['German_North'],
      tCountry: ['Germany'],
      tModParent: ['Germanic'],
      tModSub: ['Northwest Germanic (North Sea)'],
      tCit: ['aadr_v66'],
      vectorsB64: encodeG25VectorsToBase64([v1, v2]),
      tsv: [
        'Belgian_Walloon_Brabant\t0\t0\t0\t50667\t4612\t0\t0\tx',
        '0~S1\t0\t0\t0\t52500\t13400\t\t0',
      ].join('\r\n'),
    });
    assert.equal(crlfMod[0].id, 'xmod_belgian_walloon_brabant');
    assert.equal(crlfMod[1].id, 'm17_germany_eu_1');

    const crlfAnc = decodeAncientShardTsv({
      scope: 'europe',
      tPrefix: ['Denmark_Viking'],
      tCountry: ['Denmark'],
      tAncParent: ['Viking / Norse'],
      tAncSub: ['Medieval Danish'],
      tDate: ['~950 CE'],
      tCit: ['aadr_v66'],
      tPreset: ['medieval_europe'],
      tYShare: [{ 'I1-M253': 1 }],
      vectorsB64: encodeG25VectorsToBase64([v3, v3]),
      tsv: [
        '0~VK_NO_Y\t0\t0\t0\t0\t\t55680\t12570\t0\t2\t\t',
        '0~VK_WITH_Y\t0\t0\t0\t0\t2\t55680\t12570\t0\t3\t0\t0',
      ].join('\r\n'),
    });
    assert.equal(crlfAnc[0].ySubcladeShares, undefined);
    assert.deepEqual(crlfAnc[0].yHaplogroups, []);
    assert.deepEqual(crlfAnc[1].yHaplogroups, ['I1-M253']);
  });

  it('fails closed on corrupted TSV rows, bad prefix indices, invalid coordinates, and out-of-range table indices', () => {
    const b64One = encodeG25VectorsToBase64([g25.MODERN_POPULATIONS[0].coords]);
    assert.throws(() => decodeRawKeySpec('9~foo', ['only0']), RangeError);
    assert.throws(() => decodeRawKeySpec('bad~foo', ['only0']), RangeError);
    // Regression (review-engine-v18 #5): empty/whitespace/signed prefix indices must throw RangeError
    assert.throws(() => decodeRawKeySpec('~foo', ['only0']), RangeError);
    assert.throws(() => decodeRawKeySpec(' 0~foo', ['only0']), RangeError);
    assert.throws(() => decodeRawKeySpec('+0~foo', ['only0']), RangeError);
    assert.throws(() => decodeRawKeySpec('0x0~foo', ['only0']), RangeError);

    const baseMod = {
      scope: 'europe',
      tPrefix: [],
      tCountry: ['Germany'],
      tModParent: ['Germanic'],
      tModSub: ['Northwest Germanic (North Sea)'],
      tCit: ['aadr_v66'],
      vectorsB64: b64One,
    };
    assert.throws(() => decodeModernShardTsv({ ...baseMod, tsv: 'too\tfew\tcols' }), RangeError);
    assert.throws(() => decodeModernShardTsv({ ...baseMod, tsv: 'A\t\t0\t0\t52000\t13000\t\t0' }), RangeError);
    assert.throws(() => decodeModernShardTsv({ ...baseMod, tsv: 'A\t 0\t0\t0\t52000\t13000\t\t0' }), RangeError);
    assert.throws(() => decodeModernShardTsv({ ...baseMod, tsv: 'A\t5\t0\t0\t52000\t13000\t\t0' }), RangeError);
    assert.throws(() => decodeModernShardTsv({ ...baseMod, tsv: 'A\t0\t0\t0\t\t13000\t\t0' }), RangeError);
    assert.throws(() => decodeModernShardTsv({ ...baseMod, tsv: 'A\t0\t0\t0\t52000\t\t\t0' }), RangeError);
    assert.throws(() => decodeModernShardTsv({ ...baseMod, tsv: 'A\t0\t0\t0\t95000\t13000\t\t0' }), RangeError);
    assert.throws(() => decodeModernShardTsv({ ...baseMod, tsv: 'A\t0\t0\t0\t52.5\t13000\t\t0' }), RangeError);
    assert.throws(() => decodeModernShardTsv({ ...baseMod, tsv: 'A\t0\t0\t0\t+52000\t13000\t\t0' }), RangeError);
    assert.throws(() => decodeModernShardTsv({ ...baseMod, tsv: 'A\t0\t0\t0\t52000\t13000\t-2\t0' }), RangeError);
    assert.throws(() => decodeModernShardTsv({ ...baseMod, tsv: 'A\t0\t0\t0\t52000\t13000\t 2\t0' }), RangeError);

    const baseAnc = {
      scope: 'europe',
      tPrefix: [],
      tCountry: ['Denmark'],
      tAncParent: ['Viking / Norse'],
      tAncSub: ['Medieval Danish'],
      tDate: ['~950 CE'],
      tCit: ['aadr_v66'],
      tPreset: ['medieval_europe'],
      tYShare: [{ 'I1-M253': 1 }],
      vectorsB64: b64One,
    };
    assert.throws(() => decodeAncientShardTsv({ ...baseAnc, tsv: 'too\tfew\tcols' }), RangeError);
    assert.throws(
      () => decodeAncientShardTsv({ ...baseAnc, tsv: 'A\t0\t0\t0\t0\t0\t55000\t12000\t0\t3\t0\t0' }),
      RangeError,
    );
    assert.throws(
      () => decodeAncientShardTsv({ ...baseAnc, tsv: 'A\t0\t0\t0\t0\t1\t\t12000\t0\t3\t0\t0' }),
      RangeError,
    );
    assert.throws(
      () => decodeAncientShardTsv({ ...baseAnc, tsv: 'A\t0\t0\t0\t0\t1\t55000\t200000\t0\t3\t0\t0' }),
      RangeError,
    );
  });
});

describe('v1.9.0 Core datasets.ts Int16 Base64 + micro-residual exactness & size budget', () => {
  it('restores exact 6-decimal core ancient & modern vectors with 0-ULP round-trip and keeps dist/datasets.js <= 330 KB', () => {
    const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
    const datasetsBytes = statSync(path.join(repoRoot, 'dist', 'datasets.js')).size;
    assert.ok(
      datasetsBytes <= 330 * 1024,
      `dist/datasets.js is ${datasetsBytes} bytes (${(datasetsBytes / 1024).toFixed(1)} KB), exceeding 330 KB ceiling`,
    );

    const baseAncient = decodeG25VectorsFromBase64(g25.CORE_ANCIENT_VECS_B64, g25.ANCIENT_COHORTS.length);
    const baseModern = decodeG25VectorsFromBase64(g25.CORE_MODERN_VECS_B64, g25.MODERN_POPULATIONS.length);
    assert.equal(baseAncient.length, 478);
    assert.equal(baseModern.length, 190);

    let maxAncientResidual = 0;
    for (let i = 0; i < g25.ANCIENT_COHORTS.length; i++) {
      const exact = g25.ANCIENT_COHORTS[i].coords;
      const quant = baseAncient[i];
      for (let k = 0; k < g25.G25_DIMENSIONS; k++) {
        assert.ok(Number.isFinite(exact[k]));
        const microRound = Math.round(exact[k] * 1_000_000) / 1_000_000;
        assert.equal(exact[k], microRound, `0-ULP 6-decimal exactness mismatch at ancient[${i}][${k}]`);
        const res = Math.abs(exact[k] - quant[k]);
        if (res > maxAncientResidual) maxAncientResidual = res;
        assert.ok(res <= 1.25e-5 + 1e-9, `ancient micro-residual ${res} exceeded half-LSB 1.25e-5 at [${i}][${k}]`);
      }
    }
    assert.ok(maxAncientResidual > 0 && maxAncientResidual <= 1.25e-5 + 1e-9);

    let maxModernResidual = 0;
    for (let i = 0; i < g25.MODERN_POPULATIONS.length; i++) {
      const exact = g25.MODERN_POPULATIONS[i].coords;
      const quant = baseModern[i];
      for (let k = 0; k < g25.G25_DIMENSIONS; k++) {
        assert.ok(Number.isFinite(exact[k]));
        const microRound = Math.round(exact[k] * 1_000_000) / 1_000_000;
        assert.equal(exact[k], microRound, `0-ULP 6-decimal exactness mismatch at modern[${i}][${k}]`);
        const res = Math.abs(exact[k] - quant[k]);
        if (res > maxModernResidual) maxModernResidual = res;
        assert.ok(res <= 1.25e-5 + 1e-9, `modern micro-residual ${res} exceeded half-LSB 1.25e-5 at [${i}][${k}]`);
      }
    }
    assert.ok(maxModernResidual > 0 && maxModernResidual <= 1.25e-5 + 1e-9);

    // Re-encoding exact core vectors to Int16 Base64 reproduces CORE_*_VECS_B64 identically
    assert.equal(
      encodeG25VectorsToBase64(g25.ANCIENT_COHORTS.map(c => c.coords)),
      g25.CORE_ANCIENT_VECS_B64,
    );
    assert.equal(
      encodeG25VectorsToBase64(g25.MODERN_POPULATIONS.map(p => p.coords)),
      g25.CORE_MODERN_VECS_B64,
    );
  });
});
