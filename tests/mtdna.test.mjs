import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { deflateRawSync } from 'node:zlib';

import * as g25 from '../dist/index.js';
import * as mtdna from '../dist/mtdna.js';
import * as mtdnaBaselines from '../dist/mtdnaBaselines.js';
import {
  decodeAncientShardTsv,
  decodeCompressedShardPayload,
  decodeModernShardTsv,
  SHARD_PAYLOAD_MAGIC,
} from '../dist/shardDecode.js';
import { encodeG25VectorsToBase64, G25_INT16_SCALE } from '../dist/vectorCodec.js';

function relativeLuminance(hex) {
  const clean = hex.replace('#', '');
  const rgb = [0, 2, 4].map(i => {
    const s = parseInt(clean.slice(i, i + 2), 16) / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

describe('m21-1: Maternal mtDNA Corpus, Normalization, Citations & WCAG Palette (src/mtdna.ts)', () => {
  it('normalizes all 29 canonical macro-clades (L0-L3, M, N, R, H, V, U, K, J, T, HV, W, X, I, A, B, C, D, F, G, Z, P, Q, E, O, S) plus Other and rejects ambiguous/missing calls', () => {
    const expectedMacroCases = [
      ['L0d1a', 'L0', 'L0d-k'],
      ['L0a1b', 'L0', 'L0a-f'],
      ['L1b1a', 'L1', 'L1b'],
      ['L1c2a', 'L1', 'L1c'],
      ['L2a1+143+16189 (16192)', 'L2', 'L2a'],
      ['L2c', 'L2', 'L2-Other'],
      ['L3e2b', 'L3', 'L3e'],
      ['L3f1b', 'L3', 'L3-Other'],
      ['M2a1', 'M', 'M2-M6'],
      ['M1a1', 'M', 'M1'],
      ['M7b1a1+(16192)', 'M', 'M7'],
      ['M9a1', 'M', 'M8-M9'],
      ['N1a1a1a', 'N', 'N1a'],
      ['N9a1', 'N', 'N9-Y'],
      ['Y1a', 'N', 'N9-Y'],
      ['R0a2', 'R', 'R0a'],
      ['R30b', 'R', 'R-SAS'],
      ['rCRS', 'H', 'H2'],
      ['H1+16189!', 'H', 'H1'],
      ['H1 or H1au1b', 'H', 'H1'],
      ['H3b', 'H', 'H3'],
      ['H5a1', 'H', 'H5'],
      ['H6a1a', 'H', 'H6'],
      ['H7c', 'H', 'H7'],
      ['H10+(16093)', 'H', 'H-Other'],
      ['HV0+195', 'HV', 'HV0'],
      ['HV+16311', 'HV', 'HV'],
      ['V1a1', 'V', 'V'],
      ['U5a2+16294', 'U', 'U5a'],
      ['U5b1b1+@16192', 'U', 'U5b'],
      ['U4a2', 'U', 'U4'],
      ['U2e1', 'U', 'U2e'],
      ['U2b2', 'U', 'U2-SAS'],
      ['U3a1', 'U', 'U3'],
      ['U6a1', 'U', 'U6'],
      ['U7a', 'U', 'U7'],
      ['U8a1', 'U', 'U8'],
      ['U8b1', 'U', 'U8'],
      ['U8b1a', 'U', 'U8'],
      ['U8b1b', 'K', 'K1a'],
      ['pre-V', 'HV', 'HV0'],
      ['X2a1', 'X', 'X2a'],
      ['D4h3a1', 'D', 'D4h3a'],
      ['N13', 'N', 'N-Other'],
      ['R9b', 'R', 'R-Other'],
      ['M42a', 'M', 'M-Other'],
      ['k1a+195T!', 'K', 'K1a'],
      ['K1b1+(16093)', 'K', 'K1b'],
      ['K1c1', 'K', 'K1c'],
      ['K2a2a', 'K', 'K2'],
      ['J1c2', 'J', 'J1c'],
      ['J1b1a', 'J', 'J1b'],
      ['J2b1a', 'J', 'J2'],
      ['T1a1;T1a1_152', 'T', 'T1a'],
      ['T2b3+151', 'T', 'T2b'],
      ['T2c1d+152', 'T', 'T2c'],
      ['T2e1', 'T', 'T2-Other'],
      ['W1+119', 'W', 'W'],
      ['X2b+226', 'X', 'X2'],
      ['I1a1', 'I', 'I'],
      ['A2+(64)+@16111', 'A', 'A2'],
      ['A4', 'A', 'A-EAS'],
      ['B2a', 'B', 'B2'],
      ['B4a1a1', 'B', 'B4'],
      ['B5a1', 'B', 'B5'],
      ['C1b', 'C', 'C1'],
      ['C4a1a+195', 'C', 'C4-C5'],
      ['D1g', 'D', 'D1'],
      ['D4j+(16286)', 'D', 'D4'],
      ['D5a2', 'D', 'D5'],
      ['F1a1', 'F', 'F1'],
      ['G2a1', 'G', 'G2'],
      ['Z1a1', 'Z', 'Z'],
      ['P1d', 'P', 'P'],
      ['Q1a', 'Q', 'Q'],
      ['E1a1a', 'E', 'E1'],
      ['O1a', 'O', 'O'],
      ['S2a', 'S', 'S'],
      ['L4a', 'Other', 'L4-L6'],
      ['JT', 'Other', 'Other'],
    ];

    const seenMacros = new Set();
    for (const [raw, expMacro, expSub] of expectedMacroCases) {
      assert.equal(mtdna.normalizeMtDnaMacroClade(raw), expMacro, `Macro mismatch for "${raw}"`);
      assert.equal(mtdna.normalizeMtDnaSubclade(raw), expSub, `Subclade mismatch for "${raw}"`);
      seenMacros.add(expMacro);
    }
    for (const m of mtdna.MTDNA_MACRO_CLADES) {
      assert.ok(seenMacros.has(m), `Macro clade ${m} was not exercised`);
    }

    // Fail-closed on missing, uncertain, invalid, and conflicting macro-root calls
    for (const bad of ['', '..', 'na', 'n/a', 'H2a2a ?', 'T / V22', 'L / N5', 'M / V / B4', 'V / HV', '12345']) {
      assert.equal(mtdna.normalizeMtDnaMacroClade(bad), null, `Expected null macro for "${bad}"`);
      assert.equal(mtdna.normalizeMtDnaSubclade(bad), null, `Expected null subclade for "${bad}"`);
    }
  });

  it('verifies globally unique WCAG AA (>= 4.5:1) swatches, zero-orphan Crossref DOIs, and 35/35 non-zero region x epoch coverage', () => {
    assert.equal(mtdna.MTDNA_MACRO_KEY.length, 30);
    assert.equal(mtdna.MTDNA_SUBCLADE_KEY.length, 74);
    assert.equal(mtdna.MTDNA_ANCESTRAL_KEY.length, 15);

    const macroColors = new Set();
    for (const entry of mtdna.MTDNA_MACRO_KEY) {
      assert.equal(macroColors.has(entry.color), false, `Duplicate macro swatch ${entry.color} on ${entry.id}`);
      macroColors.add(entry.color);
      assert.ok(contrastRatio(entry.color, entry.ink) >= 4.5, `WCAG AA fail on macro ${entry.id}`);
    }
    for (const entry of [...mtdna.MTDNA_SUBCLADE_KEY, ...mtdna.MTDNA_ANCESTRAL_KEY]) {
      assert.ok(contrastRatio(entry.color, entry.ink) >= 4.5, `WCAG AA fail on ${entry.id}`);
    }

    // Verify zero orphan DOIs in MTDNA_CITATIONS
    const doiRe = /^10\.\d{4,9}\/\S+$/;
    const usedCitIds = new Set(mtdna.MTDNA_SEX_BIAS_CITATION_IDS);
    for (const entry of [...mtdna.MTDNA_MACRO_KEY, ...mtdna.MTDNA_SUBCLADE_KEY, ...mtdna.MTDNA_ANCESTRAL_KEY]) {
      for (const cid of entry.citationIds) {
        assert.ok(mtdna.resolveMtDnaCitation(cid), `Unknown mtDNA citationId "${cid}" on ${entry.id}`);
        usedCitIds.add(cid);
      }
    }
    for (const [cid, rec] of Object.entries(mtdna.MTDNA_CITATIONS)) {
      assert.match(rec.doi, doiRe, `Invalid DOI on MTDNA_CITATIONS.${cid}`);
      assert.match(rec.url, /^https:\/\/doi\.org\/10\./, `Invalid URL on MTDNA_CITATIONS.${cid}`);
      assert.ok(usedCitIds.has(cid), `Orphan citation in MTDNA_CITATIONS: ${cid}`);
    }

    // Verify real AADR v66.p1 PASS ancient sites (all 7 regions x 4 ancient epochs) + 190 core modern baselines
    const ancSites = mtdnaBaselines.getAadrAncientMtDnaSites();
    assert.ok(ancSites.length >= 1500 && mtdnaBaselines.MTDNA_CORPUS_COUNTS.ancientIndividuals >= 10_000);
    assert.equal(mtdnaBaselines.MTDNA_CORPUS_COUNTS.modernBaselines, 190);

    const cellCounts = new Map();
    for (const s of ancSites) {
      assert.equal(g25.isPointInCaspianSea(s.lon, s.lat), false, `Ancient mtDNA site in Caspian: ${s.id}`);
      assert.ok(mtdna.resolveMtDnaCitation(s.citationId), `Unresolved ancient site citation ${s.citationId}`);
      const sum = Object.values(s.mtSubcladeShares).reduce((a, b) => a + b, 0);
      assert.ok(Math.abs(sum - 1) <= 0.002, `Ancient site ${s.id} shares sum ${sum}`);
      const k = `${s.worldScope}|${s.epoch}`;
      cellCounts.set(k, (cellCounts.get(k) ?? 0) + s.n);
    }
    for (const m of g25.MODERN_POPULATIONS) {
      const prof = mtdnaBaselines.getCoreModernMtDnaProfile(m.id);
      assert.ok(prof, `Missing modern mtDNA baseline for ${m.id}`);
      assert.ok(mtdna.resolveMtDnaCitation(prof.citationId), `Unresolved modern citation ${prof.citationId}`);
      const sum = Object.values(prof.shares).reduce((a, b) => a + b, 0);
      assert.ok(Math.abs(sum - 1) <= 1e-6, `Modern baseline ${m.id} shares sum ${sum}`);
      const k = `${m.worldScope}|modern`;
      cellCounts.set(k, (cellCounts.get(k) ?? 0) + 1);
    }
    for (const sc of ['europe', 'mena', 'south_asia', 'east_asia', 'southeast_asia', 'sub_saharan_africa', 'americas']) {
      for (const ep of ['copper_bronze', 'iron_age', 'migration', 'medieval', 'modern']) {
        assert.ok((cellCounts.get(`${sc}|${ep}`) ?? 0) > 0, `Empty mtDNA cell ${sc}|${ep}`);
      }
    }

    // Helper coverage: getMtDnaEntry, getMtDnaKey, getPeripheryMtDnaKey, rollup helpers
    assert.equal(mtdna.getMtDnaEntry('H')?.id, 'H');
    assert.equal(mtdna.getMtDnaEntry(''), undefined);
    assert.ok(mtdna.getMtDnaKey('macro', 'europe').some(e => e.id === 'H'));
    assert.ok(mtdna.getMtDnaKey('subclade', 'americas').some(e => e.id === 'A2'));
    assert.ok(mtdna.getMtDnaKey('ancestral', 'global').length === 15);
    assert.equal(mtdna.getPeripheryMtDnaKey('macro', 'global').length, 0);
    assert.ok(mtdna.getPeripheryMtDnaKey('macro', 'europe').length >= 1);

    const macroRoll = mtdna.rollupMtSubcladesToMacro({ H1: 0.4, H3: 0.2, U5a: 0.4 });
    assert.ok(Math.abs(macroRoll.H - 0.6) < 1e-6 && Math.abs(macroRoll.U - 0.4) < 1e-6);
    const ancRoll = mtdna.rollupMtSubcladesToAncestral({ H1: 0.5, U5a: 0.5 });
    assert.ok(Math.abs(ancRoll['Atlantic & Glacial Refugia'] - 0.5) < 1e-6);
    assert.ok(Math.abs(ancRoll['European Forager (WHG / EHG)'] - 0.5) < 1e-6);
  });

  it('Mode 1 & Mode 2 (Haplogroups & Subclades / Ancestral): computes pies and Kriging heatmaps across epochs, regions, and 2026 composites', () => {
    const euModMacro = g25.computeMtDnaMapPoints('modern', 'macro', 'europe', { worldScope: 'europe' });
    assert.ok(euModMacro.length >= 100);
    const dePt = euModMacro.find(p => p.id === 'mod_german');
    assert.ok(dePt && dePt.dominantClade === 'H' && dePt.dominantShare >= 0.4);

    // Subclade and Ancestral granularity
    const euCbSub = g25.computeMtDnaMapPoints('copper_bronze', 'subclade', 'europe', { worldScope: 'europe' });
    assert.ok(euCbSub.length >= 200);
    const euCbAnc = g25.computeMtDnaMapPoints('copper_bronze', 'ancestral', 'europe', { worldScope: 'europe' });
    assert.ok(euCbAnc.length >= 200);

    // 2026 composite dynamic mtDNA blending
    const pop2026 = g25.buildAlternativeModernPopulations('modern_2026', g25.MODERN_POPULATIONS);
    const eu2026Mt = g25.computeMtDnaMapPoints('modern', 'macro', 'europe', {
      worldScope: 'europe',
      populations: pop2026,
    });
    const londonMt = eu2026Mt.find(p => p.id === 'm2026_uk_london');
    assert.ok(londonMt, 'Expected m2026_uk_london mtDNA composite point');
    assert.ok(londonMt.slices.some(s => s.key === 'M' || s.key === 'L2' || s.key === 'L3'), 'London 2026 mtDNA must blend non-European maternal lineages');

    // Regional bio-authenticity across non-European scopes
    const sasMod = g25.computeMtDnaMapPoints('modern', 'macro', 'south_asia', { worldScope: 'south_asia' });
    assert.ok(sasMod.every(p => p.dominantClade === 'M'), 'Modern South Asia mtDNA must lead with macro M');
    const ssaMod = g25.computeMtDnaMapPoints('modern', 'macro', 'sub_saharan_africa', { worldScope: 'sub_saharan_africa' });
    assert.ok(ssaMod.some(p => ['L0', 'L1', 'L2', 'L3'].includes(p.dominantClade)));
    const amrMod = g25.computeMtDnaMapPoints('modern', 'macro', 'americas', { worldScope: 'americas' });
    assert.ok(amrMod.every(p => ['A', 'B', 'C', 'D'].includes(p.dominantClade)));

    // Single-clade & multi-clade Kriging heatmaps
    const hKrig = g25.computeMtDnaKriging('H', 'modern', 'macro', 'europe', {
      gridSize: { cols: 36, rows: 24 },
    });
    assert.equal(hKrig.values.length, 36 * 24);
    assert.ok(hKrig.minFreq >= 0 && hKrig.maxFreq <= 1 && hKrig.maxFreq > 0.25);

    const whgKrig = g25.computeMultiMtDnaKriging(['U5a', 'U5b'], 'copper_bronze', 'subclade', 'europe', {
      gridSize: { cols: 36, rows: 24 },
    });
    assert.deepEqual(whgKrig.cladeIds, ['U5a', 'U5b']);
    assert.ok(whgKrig.maxFreq > 0.05 && whgKrig.maxFreq <= 1);
  });

  it('Mode 3 (Diversity H): enforces strict 0 <= H <= 1 bounds across edge distributions, all 5 epochs, and both Nei and Shannon metrics', () => {
    assert.deepEqual(g25.computeMtDnaDiversityIndex({}), { shannonH: 0, pielouEvenness: 0, neiH: 0, effectiveClades: 0, cladeCount: 0 });
    assert.deepEqual(g25.computeMtDnaDiversityIndex({ H: 1 }), { shannonH: 0, pielouEvenness: 0, neiH: 0, effectiveClades: 1, cladeCount: 1 });
    const twoUniform = g25.computeMtDnaDiversityIndex({ H: 0.5, U: 0.5 });
    assert.equal(twoUniform.pielouEvenness, 1);
    assert.ok(twoUniform.shannonH > 0.2 && twoUniform.shannonH < 0.21);
    assert.equal(twoUniform.neiH, 0.5);
    assert.equal(twoUniform.effectiveClades, 2);
    const fourUniform = g25.computeMtDnaDiversityIndex([
      { key: 'A', share: 0.25 },
      { key: 'B', share: 0.25 },
      { key: 'C', share: 0.25 },
      { key: 'D', share: 0.25 },
    ]);
    assert.equal(fourUniform.pielouEvenness, 1);
    assert.ok(fourUniform.shannonH > twoUniform.shannonH * 1.9);
    assert.equal(fourUniform.neiH, 0.75);

    for (const epoch of ['copper_bronze', 'iron_age', 'migration', 'medieval', 'modern']) {
      for (const metric of ['nei', 'shannon']) {
        const divMap = g25.computeMtDnaDiversityMap(epoch, 'europe', {
          metric,
          gridSize: { cols: 32, rows: 22 },
        });
        assert.ok(divMap.minValue >= 0 && divMap.maxValue <= 1, `${epoch}/${metric} bounds out of [0,1]`);
        assert.ok(divMap.meanDiversityH >= 0 && divMap.meanDiversityH <= 1);
        let landSeen = 0;
        for (let i = 0; i < divMap.values.length; i++) {
          if (divMap.landMask[i]) {
            const v = divMap.values[i];
            assert.ok(Number.isFinite(v) && v >= 0 && v <= 1, `${epoch}/${metric} cell ${i} = ${v}`);
            landSeen++;
          } else {
            assert.ok(Number.isNaN(divMap.values[i]));
          }
        }
        assert.ok(landSeen > 100);
      }
    }
  });

  it('Mode 4 (Era Shift) & Mode 5 (Dominance + Sex-Biased Contrast): runs Era Shift, Multi-Epoch Atlas, Predominant mtDNA, and Y/mtDNA Contrast cleanly', () => {
    // Mode 4a: computeMtDnaEraShiftMap (and computeMigrationFlow kind: 'mtdna')
    const shift = g25.computeMtDnaEraShiftMap('copper_bronze', 'modern', ['H'], 'europe', {
      granularity: 'macro',
      gridSize: { cols: 32, rows: 22 },
    });
    assert.equal(shift.deltaValues.length, 32 * 22);
    assert.equal(shift.targetColor, '#0f766e');
    assert.ok(shift.maxAbsDelta > 0);

    // Mode 4b: Multi-Epoch Migration Atlas kind: 'mtdna'
    const atlas = g25.computeMultiEpochMigrationAtlas('mtdna', ['H', 'U', 'K'], 'europe', {
      worldScope: 'europe',
      granularity: 'macro',
      gridSize: { cols: 32, rows: 22 },
    });
    assert.equal(atlas.kind, 'mtdna');
    assert.deepEqual(atlas.selectedKeys, ['H', 'U', 'K']);
    assert.equal(atlas.keyColors.H, '#0f766e');
    assert.ok(atlas.homelands.length >= 1);
    assert.ok(atlas.caveatNote.includes('Mitochondrial DNA'));

    // Mode 5: Predominant mtDNA Dominance & Hatched Transition Zones
    const domEu = g25.computePredominantMtdnaMap('modern', 'europe', {
      granularity: 'macro',
      worldScope: 'europe',
      gridSize: { cols: 40, rows: 28 },
    });
    assert.ok(domEu.clades.length >= 3);
    assert.ok(domEu.clades.some(c => c.key === 'H' && c.color === '#0f766e' && c.totalCellCount > 50));
    assert.ok(domEu.caveatNote.includes('Mitochondrial DNA'));

    const domExcl = g25.computePredominantMtdnaMap('modern', 'europe', {
      granularity: 'macro',
      worldScope: 'europe',
      excludedClades: ['H'],
      gridSize: { cols: 32, rows: 22 },
    });
    assert.equal(domExcl.cladeKeys.includes('H'), false);

    const domMena = g25.computePredominantMtdnaMap('iron_age', 'mena', {
      granularity: 'macro',
      worldScope: 'mena',
      includePeriphery: false,
      gridSize: { cols: 32, rows: 22 },
    });
    assert.ok(domMena.clades.length >= 2);

    // Sex-Biased Y-DNA vs mtDNA Turnover Contrast
    const sexBias = g25.computeSexBiasedContrastMap(
      'copper_bronze',
      'modern',
      { yCladeIds: ['R1b'], mtCladeIds: ['U'], granularity: 'macro' },
      'europe',
      { gridSize: { cols: 32, rows: 22 } },
    );
    assert.equal(sexBias.sexBiasDelta.length, 32 * 22);
    assert.ok(Number.isFinite(sexBias.meanSexBiasDelta));
    assert.ok(sexBias.maxMaleBias >= -2 && sexBias.maxMaleBias <= 2);
  });

  it('decodes backwards-compatible optional tables.mt + trailing TSV columns in src/shardDecode.ts', () => {
    const vec = g25.MODERN_POPULATIONS[0].coords;
    const modRes = decodeModernShardTsv({
      scope: 'europe',
      tPrefix: ['German'],
      tCountry: ['Germany'],
      tModParent: ['Germanic'],
      tModSub: ['Continental West Germanic (Central & Alpine)'],
      tCit: ['lazaridis2014'],
      tYShare: [{ 'R1b-U106': 1 }],
      tMtShare: [{ H1: 0.6, U5a: 0.4 }],
      vectorsB64: encodeG25VectorsToBase64([vec]),
      tsv: '0~North\t0\t0\t0\t52500\t13400\t5\t0\t\t0\t0',
    });
    assert.deepEqual(modRes[0].mtSubcladeShares, { H1: 0.6, U5a: 0.4 });
    assert.deepEqual(modRes[0].mtHaplogroups, ['H1', 'U5a']);

    const ancRes = decodeAncientShardTsv({
      scope: 'europe',
      tPrefix: ['Germany_BA'],
      tCountry: ['Germany'],
      tAncParent: ['Unetice & Nordic BA'],
      tAncSub: ['Unetice & Central European BA'],
      tDate: ['~2000 BCE'],
      tCit: ['haak2015'],
      tPreset: ['copper_bronze_europe'],
      tYShare: [{ 'R1b-U106': 1 }],
      tMtShare: [{ H1: 1 }],
      vectorsB64: encodeG25VectorsToBase64([vec]),
      tsv: '0~S1\t0\t0\t0\t0\t2\t51200\t11800\t0\t0\t0\t0\t\t0',
    });
    assert.deepEqual(ancRes[0].mtSubcladeShares, { H1: 1 });
    assert.deepEqual(ancRes[0].mtHaplogroups, ['H1']);

    // Compressed binary envelope round-trip with optional tables.mt
    const encodeZZ = v => {
      const hi = Buffer.alloc(25);
      const lo = Buffer.alloc(25);
      for (let k = 0; k < 25; k++) {
        const q = Math.round(v[k] * G25_INT16_SCALE);
        const zz = ((q << 1) ^ (q >> 31)) & 0xffff;
        hi[k] = (zz >>> 8) & 0xff;
        lo[k] = zz & 0xff;
      }
      return Buffer.concat([hi, lo]);
    };
    const tblBuf = Buffer.from(
      JSON.stringify({
        p: ['Site'],
        c: ['Germany'],
        mp: ['Germanic'],
        ms: ['Continental West Germanic (Central & Alpine)'],
        ci: ['haak2015'],
        ap: ['Unetice & Nordic BA'],
        as: ['Unetice & Central European BA'],
        d: ['~2000 BCE'],
        pr: ['copper_bronze_europe'],
        y: [{ 'R1b-U106': 1 }],
        mt: [{ U5b: 0.75, H3: 0.25 }],
      }),
      'utf8',
    );
    const ancTsv = Buffer.from('0~A1\t0\t0\t0\t0\t4\t51000\t11000\t0\t0\t0\t0\t\t0', 'utf8');
    const hdr = Buffer.alloc(24);
    hdr.writeUInt32LE(SHARD_PAYLOAD_MAGIC, 0);
    hdr.writeUInt32LE(tblBuf.length, 4);
    hdr.writeUInt32LE(0, 8);
    hdr.writeUInt32LE(ancTsv.length, 12);
    hdr.writeUInt32LE(0, 16);
    hdr.writeUInt32LE(1, 20);
    const z64 = deflateRawSync(Buffer.concat([hdr, tblBuf, ancTsv, encodeZZ(vec)]), { level: 9 }).toString('base64');
    const dec = decodeCompressedShardPayload('europe', z64);
    assert.deepEqual(dec.ancientCohorts[0].mtSubcladeShares, { U5b: 0.75, H3: 0.25 });
  });

  it('enforces v1.14.0 adversarial review regressions (fail-closed normalization, multi-digit clades, cross-granularity Kriging/Shift, trimmed-mean surfaceValue, sex-bias extra corpus parity, Object.hasOwn, and strata mtDNA)', () => {
    // 1. Fail-closed on arbitrary non-haplogroup strings + multi-digit PhyloTree Build 17 clades
    for (const bad of [
      'unknown',
      'missing',
      'none',
      'no data',
      'failed',
      'contaminated',
      'error',
      'mtDNA_not_called',
      'low_coverage',
      'n/a (low cov)',
      'unassigned',
    ]) {
      assert.equal(mtdna.normalizeMtDnaSubclade(bad), null, `Expected null subclade for "${bad}"`);
      assert.equal(mtdna.normalizeMtDnaMacroClade(bad), null, `Expected null macro for "${bad}"`);
    }
    assert.equal(mtdna.normalizeMtDnaSubclade('A20'), 'A-EAS');
    assert.equal(mtdna.normalizeMtDnaSubclade('B20'), 'B4');
    assert.equal(mtdna.normalizeMtDnaSubclade('M71a'), 'M-Other');
    assert.equal(mtdna.normalizeMtDnaSubclade('M80'), 'M-Other');
    assert.equal(mtdna.normalizeMtDnaSubclade('M90'), 'M-Other');
    assert.equal(mtdna.normalizeMtDnaSubclade('A2a'), 'A2');
    assert.equal(mtdna.normalizeMtDnaSubclade('B2b'), 'B2');
    assert.equal(mtdna.normalizeMtDnaSubclade('M7b1a1'), 'M7');
    assert.equal(mtdna.normalizeMtDnaSubclade('M9a'), 'M8-M9');

    // 2. Cross-granularity clade resolution never silently produces all-zero grids
    const h1Macro = g25.computeMtDnaKriging('H1', 'modern', 'macro', 'europe', {
      gridSize: { cols: 24, rows: 16 },
    });
    assert.deepEqual(h1Macro.cladeIds, ['H']);
    assert.ok(h1Macro.maxFreq > 0.25, `Expected non-zero H1->macro Kriging, got ${h1Macro.maxFreq}`);

    const hSub = g25.computeMtDnaKriging('H', 'modern', 'subclade', 'europe', {
      gridSize: { cols: 24, rows: 16 },
    });
    assert.ok(hSub.cladeIds.includes('H1') && hSub.cladeIds.includes('H-Other'));
    assert.ok(hSub.maxFreq > 0.25, `Expected non-zero H->subclade Kriging, got ${hSub.maxFreq}`);

    const h1Anc = g25.computeMtDnaKriging('H1', 'modern', 'ancestral', 'europe', {
      gridSize: { cols: 24, rows: 16 },
    });
    assert.deepEqual(h1Anc.cladeIds, ['Atlantic & Glacial Refugia']);
    assert.ok(h1Anc.maxFreq > 0.25);

    const h1Shift = g25.computeMtDnaEraShiftMap('copper_bronze', 'modern', ['H1'], 'europe', {
      granularity: 'macro',
      gridSize: { cols: 24, rows: 16 },
    });
    assert.ok(h1Shift.maxAbsDelta > 0.05, 'Cross-granularity Era Shift must resolve H1 to H');

    // 3. Co-located mtDNA Kriging uses trimmed-mean surfaceValue, not max cluster winner
    const baseVec = g25.MODERN_POPULATIONS[0].coords;
    const syntheticPops = [
      { id: 'syn_h100', rawKey: 'Syn_H100', display: 'Syn H100', country: 'Germany', macroGroup: 'Germanic', subgroup: 'Continental West Germanic (Central & Alpine)', worldScope: 'europe', lat: 51.0, lon: 10.0, n: 1, coords: baseVec, mtSubcladeShares: { H1: 1 } },
      { id: 'syn_h0_a', rawKey: 'Syn_H0A', display: 'Syn H0A', country: 'Germany', macroGroup: 'Germanic', subgroup: 'Continental West Germanic (Central & Alpine)', worldScope: 'europe', lat: 51.01, lon: 10.01, n: 10, coords: baseVec, mtSubcladeShares: { U5a: 1 } },
      { id: 'syn_h0_b', rawKey: 'Syn_H0B', display: 'Syn H0B', country: 'Germany', macroGroup: 'Germanic', subgroup: 'Continental West Germanic (Central & Alpine)', worldScope: 'europe', lat: 51.02, lon: 10.02, n: 10, coords: baseVec, mtSubcladeShares: { U5b: 1 } },
      { id: 'syn_far1', rawKey: 'Syn_Far1', display: 'Syn Far1', country: 'France', macroGroup: 'Romance', subgroup: 'Gallo-Romance (French)', worldScope: 'europe', lat: 46.0, lon: 2.0, n: 10, coords: baseVec, mtSubcladeShares: { U5a: 1 } },
      { id: 'syn_far2', rawKey: 'Syn_Far2', display: 'Syn Far2', country: 'Poland', macroGroup: 'Slavic', subgroup: 'West Slavic', worldScope: 'europe', lat: 52.0, lon: 20.0, n: 10, coords: baseVec, mtSubcladeShares: { U5a: 1 } },
    ];
    const synKrig = g25.computeMtDnaKriging('H', 'modern', 'macro', 'europe', {
      populations: syntheticPops,
      gridSize: { cols: 24, rows: 16 },
    });
    assert.ok(synKrig.maxFreq < 0.35, `Expected trimmed mean (< 0.35) instead of 1.0 cluster max, got ${synKrig.maxFreq}`);

    // 4. computeSexBiasedContrastMap honors extraAncient/extraModern identically to cohorts/populations
    const extraAnc = [
      {
        id: 'syn_anc_r1b',
        rawKey: 'Syn_Anc_R1b',
        display: 'Syn Anc R1b',
        parentGroup: 'Yamnaya Steppe',
        subgroup: 'Yamnaya Steppe',
        region: 'Germany',
        period: 'Copper / Bronze Age',
        dateRange: '~2200 BCE',
        n: 20,
        lat: 51.5,
        lon: 11.5,
        citationId: 'haak2015',
        epoch: 'copper_bronze',
        worldScope: 'europe',
        yHaplogroups: ['R1b-L51'],
        ySubcladeShares: { 'R1b-L51': 1 },
        mtSubcladeShares: { U5a: 1 },
        models: ['copper_bronze_europe'],
        coords: baseVec,
      },
    ];
    const sbExtra = g25.computeSexBiasedContrastMap(
      'copper_bronze',
      'modern',
      { yCladeIds: ['R1b'], mtCladeIds: ['H'], granularity: 'macro' },
      'europe',
      { gridSize: { cols: 20, rows: 14 }, extraAncient: extraAnc },
    );
    const sbCombined = g25.computeSexBiasedContrastMap(
      'copper_bronze',
      'modern',
      { yCladeIds: ['R1b'], mtCladeIds: ['H'], granularity: 'macro' },
      'europe',
      { gridSize: { cols: 20, rows: 14 }, cohorts: [...g25.ANCIENT_COHORTS, ...extraAnc] },
    );
    assert.equal(sbExtra.meanSexBiasDelta, sbCombined.meanSexBiasDelta);
    // Strict landMask[i] === 1 <=> Number.isFinite(sexBiasDelta[i]) invariant (incl. pre-settlement islands like Iceland)
    for (let i = 0; i < sbExtra.sexBiasDelta.length; i++) {
      assert.equal(
        Boolean(sbExtra.landMask[i]),
        Number.isFinite(sbExtra.sexBiasDelta[i]),
        `sexBias landMask/NaN mismatch at cell ${i}`,
      );
    }
    // Strict MENA scoping on both Y-DNA and mtDNA in computeMultiHaplogroupKriging & computeSexBiasedContrastMap
    const menaYStrict = g25.computeMultiHaplogroupKriging(['R1b'], 'modern', 'macro', 'mena', {
      worldScope: 'mena',
      includePeriphery: false,
      gridSize: { cols: 24, rows: 16 },
    });
    assert.equal(
      menaYStrict.points.filter(p => p.id === 'mod_basque' || p.id === 'mod_spanish').length,
      0,
      'Strict MENA Y-DNA must exclude European anchors',
    );
    const menaSbStrict = g25.computeSexBiasedContrastMap(
      'copper_bronze',
      'modern',
      { yCladeIds: ['R1b'], mtCladeIds: ['H'], granularity: 'macro' },
      'mena',
      { worldScope: 'mena', includePeriphery: false, gridSize: { cols: 24, rows: 16 } },
    );
    const menaSbPeriph = g25.computeSexBiasedContrastMap(
      'copper_bronze',
      'modern',
      { yCladeIds: ['R1b'], mtCladeIds: ['H'], granularity: 'macro' },
      'mena',
      { worldScope: 'mena', includePeriphery: true, gridSize: { cols: 24, rows: 16 } },
    );
    assert.notEqual(menaSbStrict.meanSexBiasDelta, menaSbPeriph.meanSexBiasDelta);

    // 5. Prototype-pollution Object.hasOwn guard + individual strata mtDNA resolution
    assert.equal(mtdnaBaselines.getCoreModernMtDnaProfile('toString'), undefined);
    assert.equal(mtdnaBaselines.getCoreModernMtDnaProfile('constructor'), undefined);
    const popsWithStrata = g25.buildAlternativeModernPopulations('modern_2026', g25.MODERN_POPULATIONS, {
      includeIndividualStrata: true,
    });
    const strataOnly = popsWithStrata.filter(p => p.isConstituentStratum);
    assert.ok(strataOnly.length >= 100);
    const strataMtPts = g25.computeMtDnaMapPoints('modern', 'macro', 'europe', {
      worldScope: 'europe',
      populations: strataOnly,
    });
    assert.ok(strataMtPts.length >= 20, 'Individual diaspora strata must resolve mtDNA shares');
  });

  it('v1.15.1 Cycle 3 hardening (H3-A-06..09): enforces PhyloTree union rejection, fixed-alphabet Shannon + 1e308 guard, fail-closed n=0/empty clades, and lazy mtdnaBaselines isolation', async () => {
    const { readFileSync } = await import('node:fs');
    const pathMod = await import('node:path');
    const { fileURLToPath } = await import('node:url');
    const repoRoot = pathMod.resolve(pathMod.dirname(fileURLToPath(import.meta.url)), '..');

    // H3-A-06: PhyloTree apostrophe union calls fail closed; multi-subclade calls avoid resolved[0] bias
    for (const unionCall of ["L2'3'4'6", "L3'4", "L1'2'3'4'5'6", "U2'3'4'7'8'9", "R9'F", "H1'3"]) {
      assert.equal(mtdna.normalizeMtDnaSubclade(unionCall), null, `Union ${unionCall} must return null`);
      assert.equal(mtdna.normalizeMtDnaMacroClade(unionCall), null, `Union macro ${unionCall} must return null`);
    }
    assert.equal(mtdna.normalizeMtDnaSubclade('U8b1a'), 'U8');
    assert.equal(mtdna.normalizeMtDnaSubclade('U8b1b'), 'K1a');
    assert.equal(mtdna.getMtDnaEntry('X2a')?.horizon, 'Indigenous Americas Founders');
    assert.equal(mtdna.getMtDnaEntry('D4h3a')?.horizon, 'Indigenous Americas Founders');
    assert.equal(mtdna.normalizeMtDnaSubclade('N13'), 'N-Other');
    assert.equal(mtdna.normalizeMtDnaSubclade('R9'), 'R-Other');
    assert.equal(mtdna.normalizeMtDnaSubclade('M42'), 'M-Other');
    assert.equal(mtdna.normalizeMtDnaSubclade('pre-V'), 'HV0');
    assert.equal(mtdna.normalizeMtDnaSubclade('H1/H3'), 'H-Other');
    assert.equal(mtdna.normalizeMtDnaMacroClade('H1/H3'), 'H');
    assert.equal(mtdna.normalizeMtDnaSubclade('U5a/U5b'), null);
    assert.equal(mtdna.normalizeMtDnaMacroClade('U5a/U5b'), 'U');

    // H3-A-07: Cosmopolitan 15-clade Shannon outranks n=2 2-clade site; 1e308 weights do not overflow
    const twoSite = g25.computeMtDnaDiversityIndex({ H: 0.5, U: 0.5 });
    const cosmo15 = g25.computeMtDnaDiversityIndex({
      H: 0.3, U: 0.15, K: 0.1, J: 0.1, T: 0.08, V: 0.06, HV: 0.05,
      I: 0.04, W: 0.04, X: 0.03, N: 0.01, R: 0.01, M: 0.01, D: 0.01, L3: 0.01,
    });
    assert.ok(cosmo15.shannonH > twoSite.shannonH * 2.5);
    const huge = g25.computeMtDnaDiversityIndex({ H: 1e308, U: 1e308 });
    assert.equal(huge.shannonH, twoSite.shannonH);
    assert.equal(huge.neiH, twoSite.neiH);
    assert.equal(huge.effectiveClades, twoSite.effectiveClades);

    // H3-A-08: Zero-site Era Shift, unknown/empty clades, and zero-site Kriging/Diversity fail closed cleanly
    const shiftZero = g25.computeMtDnaEraShiftMap('modern', 'iron_age', ['H'], 'europe', {
      granularity: 'macro',
      populations: [],
      gridSize: { cols: 24, rows: 16 },
    });
    assert.equal(shiftZero.minDelta, 0);
    assert.equal(shiftZero.maxDelta, 0);
    assert.equal(shiftZero.maxAbsDelta, 0);
    const shiftBogus = g25.computeMtDnaEraShiftMap('copper_bronze', 'iron_age', ['NOT_A_CLADE'], 'europe', {
      gridSize: { cols: 24, rows: 16 },
    });
    assert.equal(shiftBogus.targetLabel, '');
    assert.equal(shiftBogus.vectors.length, 0);
    assert.equal(shiftBogus.maxAbsDelta, 0);
    const shiftEmpty = g25.computeMtDnaEraShiftMap('copper_bronze', 'iron_age', [], 'europe', {
      gridSize: { cols: 24, rows: 16 },
    });
    assert.equal(shiftEmpty.targetLabel, '');
    assert.equal(shiftEmpty.vectors.length, 0);
    const sbEmpty = g25.computeSexBiasedContrastMap(
      'copper_bronze',
      'iron_age',
      { yCladeIds: [], mtCladeIds: [] },
      'europe',
      { gridSize: { cols: 24, rows: 16 } },
    );
    assert.equal(sbEmpty.yCladeLabel, '');
    assert.equal(sbEmpty.mtCladeLabel, '');
    assert.equal(sbEmpty.meanSexBiasDelta, 0);
    assert.equal(sbEmpty.maxMaleBias, 0);
    assert.equal(sbEmpty.maxFemaleBias, 0);
    const sbZeroMt = g25.computeSexBiasedContrastMap(
      'modern',
      'iron_age',
      { yCladeIds: ['R1b'], mtCladeIds: ['H'] },
      'europe',
      { populations: [], gridSize: { cols: 24, rows: 16 } },
    );
    assert.equal(sbZeroMt.meanSexBiasDelta, 0);
    assert.equal(sbZeroMt.maxMaleBias, 0);
    assert.equal(sbZeroMt.maxFemaleBias, 0);
    for (let i = 0; i < sbZeroMt.sexBiasDelta.length; i++) {
      assert.equal(sbZeroMt.landMask[i], 0);
      assert.ok(Number.isNaN(sbZeroMt.sexBiasDelta[i]));
    }
    const krigZero = g25.computeMultiMtDnaKriging(['H'], 'modern', 'macro', 'europe', {
      populations: [],
      gridSize: { cols: 24, rows: 16 },
    });
    const divZero = g25.computeMtDnaDiversityMap('modern', 'europe', {
      populations: [],
      gridSize: { cols: 24, rows: 16 },
    });
    for (let i = 0; i < krigZero.values.length; i++) {
      if (krigZero.landMask[i]) assert.equal(krigZero.values[i], 0);
      else assert.ok(Number.isNaN(krigZero.values[i]));
      if (divZero.landMask[i]) assert.equal(divZero.values[i], 0);
      else assert.ok(Number.isNaN(divZero.values[i]));
    }

    // H3-A-09: Root barrel & mtdna/prehistoricAtlas do not statically import mtdnaBaselines
    assert.equal('MTDNA_BASELINES_Z64' in g25, false);
    const mtdnaCompiled = readFileSync(pathMod.join(repoRoot, 'dist', 'mtdna.js'), 'utf8');
    const atlasCompiled = readFileSync(pathMod.join(repoRoot, 'dist', 'prehistoricAtlas.js'), 'utf8');
    assert.equal(mtdnaCompiled.includes("from './mtdnaBaselines.js'"), false);
    assert.equal(atlasCompiled.includes("from './mtdnaBaselines.js'"), false);
    const pkg = JSON.parse(readFileSync(pathMod.join(repoRoot, 'package.json'), 'utf8'));
    assert.ok(pkg.exports['./mtdna-baselines'], 'Missing ./mtdna-baselines subpath export');
    const loadedMod = await g25.loadMtDnaBaselines();
    assert.equal(loadedMod.getAadrAncientMtDnaSites().length, 1925);
  });
});
