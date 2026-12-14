import test from 'node:test';
import assert from 'node:assert/strict';

import {
  MODERN_POPULATIONS,
  parseAncestryMixText,
  resolveAncestryQuery,
  estimateG25FromAncestryText,
  estimateG25FromAncestryItems,
} from '../dist/index.js';
import { EXTENDED_MODERN_POPULATIONS } from '../dist/extendedCorpus.js';

const ALL_MODERN = [...MODERN_POPULATIONS, ...EXTENDED_MODERN_POPULATIONS];

test('parseAncestryMixText handles space-separated percentages, commas, fractions, and word fractions', () => {
  assert.deepEqual(parseAncestryMixText('25% Irish 75% ashkenazi jewish'), [
    { query: 'Irish', weight: 25 },
    { query: 'ashkenazi jewish', weight: 75 },
  ]);

  assert.deepEqual(parseAncestryMixText('25% southwest german 75% western Czech'), [
    { query: 'southwest german', weight: 25 },
    { query: 'western Czech', weight: 75 },
  ]);

  assert.deepEqual(parseAncestryMixText('15% Rheinland-Pfalz 35% westvlaams'), [
    { query: 'Rheinland-Pfalz', weight: 15 },
    { query: 'westvlaams', weight: 35 },
  ]);

  const frac = parseAncestryMixText('1/4 Scottish + 3/4 Sicilian');
  assert.equal(frac.length, 2);
  assert.equal(frac[0].weight, 25);
  assert.equal(frac[0].query, 'Scottish');
  assert.equal(frac[1].weight, 75);
  assert.equal(frac[1].query, 'Sicilian');

  const words = parseAncestryMixText('half Dutch and half Japanese');
  assert.deepEqual(words, [
    { query: 'Dutch', weight: 50 },
    { query: 'Japanese', weight: 50 },
  ]);

  const trailing = parseAncestryMixText('Irish 40%, Polish 60%');
  assert.deepEqual(trailing, [
    { query: 'Irish', weight: 40 },
    { query: 'Polish', weight: 60 },
  ]);
});

test('estimateG25FromAncestryText resolves Cam examples accurately with exact weighted average', () => {
  // Example 1: 25% Irish + 75% Ashkenazi Jewish (core + extended)
  const r1 = estimateG25FromAncestryText('25% Irish 75% ashkenazi jewish', ALL_MODERN);
  assert.equal(r1.ok, true);
  assert.equal(r1.normalized, false);
  assert.equal(r1.unresolved.length, 0);
  assert.equal(r1.matches.length, 2);
  assert.equal(r1.matches[0].population?.id, 'mod_irish');
  assert.match(r1.matches[1].population?.display ?? '', /ashkenazi/i);
  assert.ok(r1.coords && r1.coords.length === 25);
  for (let d = 0; d < 25; d += 1) {
    const expected =
      0.25 * r1.matches[0].population.coords[d] + 0.75 * r1.matches[1].population.coords[d];
    assert.ok(Math.abs(r1.coords[d] - expected) < 1e-12);
  }
  assert.ok(r1.formattedG25Line && r1.formattedG25Line.split(',').length === 26);

  // Example 2: 25% southwest german + 75% western Czech
  const r2 = estimateG25FromAncestryText('25% southwest german 75% western Czech', MODERN_POPULATIONS);
  assert.equal(r2.ok, true);
  assert.equal(r2.normalized, false);
  assert.equal(r2.matches[0].population?.id, 'mod_de_bw');
  assert.equal(r2.matches[1].population?.id, 'mod_czech');

  // Example 3: 15% Rheinland-Pfalz + 35% westvlaams (partial sum 50% -> normalized 30% / 70%)
  const r3 = estimateG25FromAncestryText('15% Rheinland-Pfalz 35% westvlaams', ALL_MODERN);
  assert.equal(r3.ok, true);
  assert.equal(r3.rawWeightSum, 50);
  assert.equal(r3.matchedWeightSum, 50);
  assert.equal(r3.normalized, true);
  assert.equal(r3.matches[0].population?.id, 'mod_de_rp');
  assert.equal(r3.matches[1].population?.id, 'mod_be_wf');
  assert.ok(Math.abs(r3.matches[0].normalizedWeight - 0.3) < 1e-12);
  assert.ok(Math.abs(r3.matches[1].normalizedWeight - 0.7) < 1e-12);
  assert.ok(r3.warnings.some((w) => w.includes('rescaled proportionally to 100%')));
});

test('parseAncestryMixText is strictly linear (ReDoS benchmark < 20 ms) and handles all parser edge cases', () => {
  // Finding #1: cubic ReDoS regression guard
  const t0 = performance.now();
  const spacesRes = parseAncestryMixText(`a${' '.repeat(4000)}b`);
  const elapsedSpaces = performance.now() - t0;
  assert.ok(elapsedSpaces < 20, `ReDoS regression: 4000-space parse took ${elapsedSpaces.toFixed(2)} ms (limit 20 ms)`);
  assert.deepEqual(spacesRes, [{ query: 'a b', weight: 1 }]);

  const t1 = performance.now();
  const colonRes = parseAncestryMixText(`a${':'.repeat(4000)}1`);
  const elapsedColons = performance.now() - t1;
  assert.ok(elapsedColons < 20, `ReDoS regression: 4000-colon parse took ${elapsedColons.toFixed(2)} ms (limit 20 ms)`);
  assert.deepEqual(colonRes, [{ query: 'a', weight: 1 }]);

  // Finding #2: space-separated trailing percentages, compact/colon percentages, compound names, negatives, zero fractions
  assert.deepEqual(parseAncestryMixText('Irish 25% Polish 75%'), [
    { query: 'Irish', weight: 25 },
    { query: 'Polish', weight: 75 },
  ]);

  assert.deepEqual(parseAncestryMixText('25%Irish 75%Polish'), [
    { query: 'Irish', weight: 25 },
    { query: 'Polish', weight: 75 },
  ]);

  assert.deepEqual(parseAncestryMixText('25%: Irish, 75%: Polish'), [
    { query: 'Irish', weight: 25 },
    { query: 'Polish', weight: 75 },
  ]);

  assert.deepEqual(
    parseAncestryMixText('50% Bosnia and Herzegovina and 50% Trinidad and Tobago'),
    [
      { query: 'Bosnia and Herzegovina', weight: 50 },
      { query: 'Trinidad and Tobago', weight: 50 },
    ],
  );

  assert.deepEqual(
    parseAncestryMixText('50% Antigua and Barbuda, 50% Sao Tome and Principe'),
    [
      { query: 'Antigua and Barbuda', weight: 50 },
      { query: 'Sao Tome and Principe', weight: 50 },
    ],
  );

  assert.deepEqual(
    parseAncestryMixText('50% Bosnia & Herzegovina + 50% Trinidad & Tobago'),
    [
      { query: 'Bosnia & Herzegovina', weight: 50 },
      { query: 'Trinidad & Tobago', weight: 50 },
    ],
  );

  const negItems = parseAncestryMixText('50% Irish -25% Polish');
  assert.deepEqual(negItems, [
    { query: 'Irish', weight: 50 },
    { query: 'Polish', weight: -25 },
  ]);
  const negEst = estimateG25FromAncestryItems(negItems, MODERN_POPULATIONS);
  assert.equal(negEst.unresolved.length, 1);
  assert.match(negEst.unresolved[0].error ?? '', /positive number/i);

  const zeroItems = parseAncestryMixText('0/4 Irish 4/4 Polish');
  assert.deepEqual(zeroItems, [
    { query: 'Irish', weight: 0 },
    { query: 'Polish', weight: 100 },
  ]);
  const zeroEst = estimateG25FromAncestryItems(zeroItems, MODERN_POPULATIONS);
  assert.equal(zeroEst.unresolved.length, 1);
  assert.equal(zeroEst.unresolved[0].rawQuery, 'Irish');
  assert.match(zeroEst.unresolved[0].error ?? '', /positive number/i);
});

test('resolveAncestryQuery resolves West Flanders, core Ashkenazi/Sephardic, Ethiopian, Yemeni, Mizrahi, and Zulu accurately', () => {
  // Finding #3: West Flanders on both core and extended
  for (const q of ['westvlaams', 'west vlaams', 'west flemish', 'vlaams', 'flemish']) {
    const coreHit = resolveAncestryQuery(q, MODERN_POPULATIONS);
    const extHit = resolveAncestryQuery(q, ALL_MODERN);
    assert.equal(coreHit.population?.id, 'mod_be_wf', `${q} must resolve to mod_be_wf on core`);
    assert.equal(extHit.population?.id, 'mod_be_wf', `${q} must resolve to mod_be_wf on extended`);
  }

  // Finding #3: Core Ashkenazi and Sephardic work out of the box without --extended
  const coreAshk = estimateG25FromAncestryText('25% Irish 75% ashkenazi jewish', MODERN_POPULATIONS);
  assert.equal(coreAshk.ok, true);
  assert.equal(coreAshk.unresolved.length, 0);
  assert.equal(coreAshk.matches[0].population?.id, 'mod_irish');
  assert.equal(coreAshk.matches[1].population?.id, 'mod_ashkenazi_poland');

  const coreSeph = resolveAncestryQuery('sephardic jewish', MODERN_POPULATIONS);
  assert.equal(coreSeph.matched, true);
  assert.equal(coreSeph.population?.id, 'mod_sephardic_jew');

  // Finding #3: Alias ordering on ALL_MODERN prevents minority/mixed cross-hits
  const eth = resolveAncestryQuery('ethiopian', ALL_MODERN);
  assert.equal(eth.matched, true);
  assert.equal(eth.population?.id, 'mod_amhara');
  assert.notEqual(eth.population?.id, 'xmod_beta_israel_ethiopian_jew');

  const yem = resolveAncestryQuery('yemeni', ALL_MODERN);
  assert.equal(yem.matched, true);
  assert.equal(yem.population?.id, 'xmod_yemeni_arab');
  assert.notEqual(yem.population?.id, 'xmod_yemenite_jew');

  const miz = resolveAncestryQuery('mizrahi jewish', ALL_MODERN);
  assert.equal(miz.matched, true);
  assert.equal(miz.population?.id, 'xmod_iraqi_jew');
  assert.notEqual(miz.population?.id, 'xmod_cochin_jew_mizrahi_mixed');

  const zuluCore = resolveAncestryQuery('zulu', MODERN_POPULATIONS);
  assert.equal(zuluCore.matched, true);
  assert.equal(zuluCore.population?.id, 'mod_xhosa');
  assert.ok(zuluCore.resolutionNote && zuluCore.resolutionNote.length > 10);

  const zuluExt = resolveAncestryQuery('zulu', ALL_MODERN);
  assert.equal(zuluExt.matched, true);
  assert.equal(zuluExt.population?.id, 'xmod_south_african_bantu');
  assert.ok(zuluExt.resolutionNote && zuluExt.resolutionNote.length > 10);
});

test('resolveAncestryQuery fails closed on unknown explicitPopulationId, directional-only, and generic/nonsense terms', () => {
  // Finding #4: unknown explicitPopulationId fails closed instead of falling back to text search
  const badExplicit = resolveAncestryQuery('Irish', MODERN_POPULATIONS, 'mod_does_not_exist');
  assert.equal(badExplicit.matched, false);
  assert.equal(badExplicit.matchTier, 'unresolved');
  assert.equal(badExplicit.population, null);

  // Finding #4: directional-only queries return unresolved immediately
  for (const dir of ['West', 'North', 'South', 'Eastern', 'Central']) {
    const rCore = resolveAncestryQuery(dir, MODERN_POPULATIONS);
    const rExt = resolveAncestryQuery(dir, ALL_MODERN);
    assert.equal(rCore.matched, false, `directional "${dir}" must be unresolved on core`);
    assert.equal(rExt.matched, false, `directional "${dir}" must be unresolved on extended`);
  }

  // Finding #4: generic continental, country-only, and nonsense terms rejected on both core and extended
  for (const term of ['European', 'Asian', 'African', 'Mars', 'Atlantis', 'United States', 'Middle Eastern', 'South Asian', 'East Asian', 'Latin American']) {
    const rCore = resolveAncestryQuery(term, MODERN_POPULATIONS);
    const rExt = resolveAncestryQuery(term, ALL_MODERN);
    assert.equal(rCore.matched, false, `"${term}" must be unresolved on core`);
    assert.equal(rExt.matched, false, `"${term}" must be unresolved on extended`);
  }

  // Short valid typos still resolve cleanly
  assert.equal(resolveAncestryQuery('irsh', ALL_MODERN).population?.id, 'mod_irish');
  assert.equal(resolveAncestryQuery('czeck', ALL_MODERN).population?.id, 'mod_czech');
});

test('estimateG25FromAncestryItems supports explicit populationId, fuzzy typos, and invalid inputs', () => {
  const typo = resolveAncestryQuery('irsh', MODERN_POPULATIONS);
  assert.equal(typo.matched, true);
  assert.equal(typo.population?.id, 'mod_irish');

  const unresolved = estimateG25FromAncestryText('50% Irish 50% AtlanteanXYZ123', MODERN_POPULATIONS);
  assert.equal(unresolved.ok, true);
  assert.equal(unresolved.unresolved.length, 1);
  assert.equal(unresolved.matches[0].normalizedWeight, 1);

  const empty = estimateG25FromAncestryText('   ', MODERN_POPULATIONS);
  assert.equal(empty.ok, false);
  assert.equal(empty.coords, null);

  const badWeight = estimateG25FromAncestryItems(
    [{ query: 'Irish', weight: -10, populationId: 'mod_irish' }],
    MODERN_POPULATIONS,
  );
  assert.equal(badWeight.ok, false);
  assert.equal(badWeight.unresolved.length, 1);

  const customLabel = estimateG25FromAncestryItems(
    [
      { query: 'Irish', weight: 1, populationId: 'mod_irish' },
      { query: 'Japanese', weight: 1, populationId: 'mod_japanese' },
    ],
    MODERN_POPULATIONS,
    'Custom,Test\nLabel',
  );
  assert.equal(customLabel.ok, true);
  assert.equal(customLabel.label, 'Custom_Test_Label');
});
