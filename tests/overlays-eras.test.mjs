import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(REPO_ROOT, 'dist');

async function importDist(moduleFile) {
  return import(pathToFileURL(path.join(DIST_DIR, moduleFile)).href);
}

const epochDensity = await importDist('epochDensity.js');
const naturalOverlays = await importDist('naturalOverlays.js');
const altEras = await importDist('alternativeModernEras.js');
const datasets = await importDist('datasets.js');
const solver = await importDist('solver.js');
const territories = await importDist('territories.js');
const advancedMaps = await importDist('advancedMaps.js');
const migration = await importDist('migration.js');

describe('Track 4 Stage A: File size & writing style invariants', () => {
  it('keeps epochDensity.ts under 35 KB and naturalOverlays.ts under 50 KB', () => {
    const edSize = statSync(path.join(REPO_ROOT, 'src', 'epochDensity.ts')).size;
    const noSize = statSync(path.join(REPO_ROOT, 'src', 'naturalOverlays.ts')).size;
    assert.ok(edSize < 35 * 1024, `epochDensity.ts size ${edSize} must be < 35 KB`);
    assert.ok(noSize < 50 * 1024, `naturalOverlays.ts size ${noSize} must be < 50 KB`);
  });

  it('maintains strict writing hygiene (zero em/en dashes, zero spaced --, zero banned filler words, zero ! in prose)', () => {
    const bannedRe =
      /\u2014|\u2013|(?:^|\s)--(?:\s|$)|\b(?:actually|obviously|ensure|ensures|ensured|ensuring|robust|straightforward|comprehensive|delve|delves|delved|delving|foster|fosters|fostered|fostering|facilitate|facilitates|facilitated|facilitating|moreover|furthermore|thus|hence|thereby|whilst|amongst|leverage|leverages|leveraged|leveraging|utilize|utilizes|utilized|utilizing)\b/gi;
    const textChunkRe = /\/\*[\s\S]*?\*\/|\/\/.*|'[^']*'|`[^`]*`|"[^"]*"/g;

    for (const file of ['epochDensity.ts', 'naturalOverlays.ts', 'alternativeModernEras.ts']) {
      const src = readFileSync(path.join(REPO_ROOT, 'src', file), 'utf8');
      const banned = src.match(bannedRe) ?? [];
      assert.deepEqual(banned, [], `${file} contains disallowed prose tokens: ${banned.join(', ')}`);

      const chunks = src.match(textChunkRe) ?? [];
      const exclChunks = chunks.filter(c => c.includes('!'));
      assert.deepEqual(exclChunks, [], `${file} contains exclamation mark in comment/string`);
    }
  });
});

describe('Module 1: HYDE 3.3 Epoch Population Density Overlay (src/epochDensity.ts)', () => {
  it('exports HYDE 3.3 DOI and metadata for all 7 density epochs', () => {
    assert.equal(epochDensity.DENSITY_EPOCHS.length, 7);
    assert.ok(
      epochDensity.EPOCH_DENSITY_CITATIONS.some(c => c.doi === '10.5194/essd-9-927-2017'),
      'Missing HYDE 3.3 DOI citation',
    );
    assert.equal(epochDensity.EPOCH_DENSITY_META.copper_bronze.globalPopulationMillions, 35);
    assert.equal(epochDensity.EPOCH_DENSITY_META.iron_age.globalPopulationMillions, 230);
    assert.equal(epochDensity.EPOCH_DENSITY_META.migration.globalPopulationMillions, 210);
    assert.equal(epochDensity.EPOCH_DENSITY_META.medieval.globalPopulationMillions, 340);
    assert.equal(epochDensity.EPOCH_DENSITY_META.modern_1900.globalPopulationMillions, 1650);
    assert.equal(epochDensity.EPOCH_DENSITY_META.modern_2026.globalPopulationMillions, 8200);
  });

  it('computes bounded grids across all 7 epochs with 0 on sea and [0.18, 1.0] alpha', () => {
    for (const epoch of epochDensity.DENSITY_EPOCHS) {
      const grid = epochDensity.computeEpochPopulationDensityOverlay(epoch, 'europe', 48, 32);
      assert.equal(grid.normalizedDensity.length, 48 * 32);
      assert.equal(grid.alphaMultiplier.length, 48 * 32);
      assert.equal(grid.estimatedPeoplePerKm2.length, 48 * 32);
      assert.equal(grid.citationDoi, '10.5194/essd-9-927-2017');

      let landCount = 0;
      let seaCount = 0;
      for (let i = 0; i < grid.landMask.length; i++) {
        const a = grid.alphaMultiplier[i];
        const n = grid.normalizedDensity[i];
        const p = grid.estimatedPeoplePerKm2[i];
        assert.ok(Number.isFinite(a) && a >= 0.18 - 1e-6 && a <= 1.0 + 1e-6);
        assert.ok(Number.isFinite(n) && n >= 0 && n <= 1.0 + 1e-6);
        assert.ok(Number.isFinite(p) && p >= 0);
        if (grid.landMask[i] === 0) {
          seaCount++;
          assert.equal(n, 0);
          assert.equal(p, 0);
        } else {
          landCount++;
          assert.ok(p > 0);
        }
      }
      assert.ok(landCount > 200 && seaCount > 200);
    }
  });

  it('separates fertile river valleys and urban hubs from deserts, tundra, and high plateaus', () => {
    for (const epoch of epochDensity.DENSITY_EPOCHS) {
      const nile = epochDensity.estimateEpochPopulationDensityAt(epoch, 31.2, 30.2);
      const sahara = epochDensity.estimateEpochPopulationDensityAt(epoch, 12.0, 23.5);
      const tibet = epochDensity.estimateEpochPopulationDensityAt(epoch, 88.5, 32.5);
      const outback = epochDensity.estimateEpochPopulationDensityAt(epoch, 131.5, -25.0);
      const arctic = epochDensity.estimateEpochPopulationDensityAt(epoch, 95.0, 68.0);
      const ganges = epochDensity.estimateEpochPopulationDensityAt(epoch, 83.0, 26.0);
      const yangtze = epochDensity.estimateEpochPopulationDensityAt(epoch, 119.8, 31.0);

      assert.ok(nile.peoplePerKm2 > sahara.peoplePerKm2 * 50, `${epoch}: Nile must exceed Sahara`);
      assert.ok(ganges.peoplePerKm2 > tibet.peoplePerKm2 * 10, `${epoch}: Ganges must exceed Tibet`);
      assert.ok(yangtze.peoplePerKm2 > arctic.peoplePerKm2 * 10, `${epoch}: Yangtze must exceed Arctic`);
      assert.ok(sahara.alphaMultiplier <= 0.35, `${epoch}: Sahara alpha ${sahara.alphaMultiplier}`);
      assert.ok(arctic.alphaMultiplier <= 0.35, `${epoch}: Arctic alpha ${arctic.alphaMultiplier}`);
      assert.ok(outback.alphaMultiplier <= 0.35, `${epoch}: Outback alpha ${outback.alphaMultiplier}`);
      assert.ok(nile.alphaMultiplier >= 0.85, `${epoch}: Nile alpha ${nile.alphaMultiplier}`);
    }

    const ruhr2026 = epochDensity.estimateEpochPopulationDensityAt('modern_2026', 7.6, 51.0);
    const ruhr1900 = epochDensity.estimateEpochPopulationDensityAt('modern_1900', 7.6, 51.0);
    const ruhrBronze = epochDensity.estimateEpochPopulationDensityAt('copper_bronze', 7.6, 51.0);
    assert.ok(ruhr2026.peoplePerKm2 > ruhr1900.peoplePerKm2);
    assert.ok(ruhr1900.peoplePerKm2 > ruhrBronze.peoplePerKm2 * 20);
  });

  it('respects a custom caller-supplied landMask', () => {
    const customMask = new Uint8Array([1, 0, 0, 1]);
    const res = epochDensity.computeEpochPopulationDensityOverlay('medieval', 'world', 2, 2, customMask);
    assert.ok(res.estimatedPeoplePerKm2[0] > 0);
    assert.equal(res.estimatedPeoplePerKm2[1], 0);
    assert.equal(res.estimatedPeoplePerKm2[2], 0);
    assert.ok(res.estimatedPeoplePerKm2[3] > 0);
  });
});

describe('Module 2: Natural Earth 1:50m Physical Overlays (src/naturalOverlays.ts)', () => {
  it('provides 24+ topography massifs, 32+ major rivers, and 16+ arid/biome regions', () => {
    assert.ok(naturalOverlays.NATURAL_OVERLAY_COUNTS.topography >= 24);
    assert.ok(naturalOverlays.NATURAL_OVERLAY_COUNTS.rivers >= 32);
    assert.ok(naturalOverlays.NATURAL_OVERLAY_COUNTS.biomes >= 16);
    assert.equal(naturalOverlays.NATURAL_OVERLAY_ATTRIBUTION.license, 'Public Domain');
  });

  it('filters features accurately per region and clips all projected coords strictly inside [0, 1]', () => {
    const regions = [
      'europe',
      'mediterranean',
      'mena',
      'south_asia',
      'east_asia',
      'southeast_asia',
      'sub_saharan_africa',
      'americas',
      'world',
    ];

    for (const region of regions) {
      const payload = naturalOverlays.getNaturalMapOverlays(region);
      assert.equal(payload.region, region);

      for (const t of payload.topography) {
        assert.ok(t.projectedRing.length >= 3);
        for (const [x, y] of t.projectedRing) {
          assert.ok(x >= 0 && x <= 1 && y >= 0 && y <= 1, `topo ${t.id} out of [0,1] in ${region}`);
        }
        for (const [x, y] of t.projectedRidge) {
          assert.ok(x >= 0 && x <= 1 && y >= 0 && y <= 1);
        }
        assert.ok(t.projectedLabel[0] >= 0 && t.projectedLabel[0] <= 1);
        assert.ok(t.projectedLabel[1] >= 0 && t.projectedLabel[1] <= 1);
      }

      for (const r of payload.rivers) {
        assert.ok(r.projected.length >= 2);
        for (const seg of r.projectedSegments) {
          for (const [x, y] of seg) {
            assert.ok(x >= 0 && x <= 1 && y >= 0 && y <= 1, `river ${r.id} out of [0,1] in ${region}`);
          }
        }
      }

      for (const b of payload.biomes) {
        assert.ok(b.projectedRing.length >= 3);
        for (const [x, y] of b.projectedRing) {
          assert.ok(x >= 0 && x <= 1 && y >= 0 && y <= 1, `biome ${b.id} out of [0,1] in ${region}`);
        }
      }
    }

    const eu = naturalOverlays.getNaturalMapOverlays('europe');
    assert.ok(eu.topography.some(t => t.id === 'alps'));
    assert.ok(eu.rivers.some(r => r.id === 'rhine') && eu.rivers.some(r => r.id === 'danube'));
    assert.ok(!eu.topography.some(t => t.id === 'andes'));
    assert.ok(!eu.rivers.some(r => r.id === 'amazon'));

    const onlyRivers = naturalOverlays.getNaturalMapOverlays('mena', ['rivers']);
    assert.equal(onlyRivers.topography.length, 0);
    assert.equal(onlyRivers.biomes.length, 0);
    assert.ok(onlyRivers.rivers.some(r => r.id === 'nile') && onlyRivers.rivers.some(r => r.id === 'euphrates'));
  });
});

describe('Module 3: Alternative Modern Eras modern_1900 & modern_2026 (src/alternativeModernEras.ts)', () => {
  it('has complete 1:1 maintenance manifest coverage with 12-month cadence and https primary URLs', () => {
    const manifestIds1900 = new Set();
    const manifestIds2026 = new Set();

    for (const entry of altEras.ALTERNATIVE_MODERN_ERA_MAINTENANCE_MANIFEST) {
      assert.equal(entry.reviewCadenceMonths, 12);
      assert.equal(entry.lastVerifiedDate, '2026-12-17');
      assert.ok(entry.primarySourceUrl.startsWith('https://'));
      assert.ok(entry.compositeIds.length >= 1);
      for (const cid of entry.compositeIds) {
        if (entry.era === 'modern_1900') manifestIds1900.add(cid);
        else manifestIds2026.add(cid);
      }
    }

    const built1900 = altEras.buildAlternativeModernPopulations('modern_1900', datasets.MODERN_POPULATIONS);
    const built2026 = altEras.buildAlternativeModernPopulations('modern_2026', datasets.MODERN_POPULATIONS);

    const comps1900 = built1900.filter(altEras.isAlternativeModernComposite);
    const comps2026 = built2026.filter(altEras.isAlternativeModernComposite);

    assert.equal(comps1900.length, altEras.ALTERNATIVE_MODERN_ERA_COUNTS.modern_1900);
    assert.equal(comps2026.length, altEras.ALTERNATIVE_MODERN_ERA_COUNTS.modern_2026);
    assert.equal(comps1900.length, manifestIds1900.size);
    assert.equal(comps2026.length, manifestIds2026.size);

    for (const c of comps1900) assert.ok(manifestIds1900.has(c.id), `Missing manifest entry for ${c.id}`);
    for (const c of comps2026) assert.ok(manifestIds2026.has(c.id), `Missing manifest entry for ${c.id}`);
  });

  it('builds exact convex G25 vector and Y-DNA blends from real cited MODERN_POPULATIONS IDs', () => {
    const baseById = new Map(datasets.MODERN_POPULATIONS.map(p => [p.id, p]));

    for (const era of ['modern_1900', 'modern_2026']) {
      const built = altEras.buildAlternativeModernPopulations(era, datasets.MODERN_POPULATIONS);
      const composites = built.filter(altEras.isAlternativeModernComposite);
      assert.ok(composites.length >= 24);

      for (const comp of composites) {
        if (era === 'modern_2026') {
          assert.equal(comp.disclaimer, altEras.MODERN_2026_DISCLAIMER);
        }
        assert.ok(comp.constituents.length >= 3, `${comp.id} must blend multiple cited cohorts`);

        let wSum = 0;
        const expected = new Float64Array(25);
        for (const item of comp.constituents) {
          const src = baseById.get(item.sourceId);
          assert.ok(src, `Unknown sourceId ${item.sourceId} in ${comp.id}`);
          wSum += item.weight;
          for (let d = 0; d < 25; d++) expected[d] += item.weight * src.coords[d];
        }
        assert.ok(Math.abs(wSum - 1) <= 1e-6, `${comp.id} weight sum ${wSum} must equal 1.0000`);

        for (let d = 0; d < 25; d++) {
          const diff = Math.abs(comp.coords[d] - expected[d] / wSum);
          assert.ok(diff < 5e-5, `${comp.id} axis ${d} blend mismatch ${diff}`);
        }

        assert.ok(comp.ySubcladeShares && Object.keys(comp.ySubcladeShares).length >= 3);
        const ySum = Object.values(comp.ySubcladeShares).reduce((a, b) => a + b, 0);
        assert.ok(Math.abs(ySum - 1) <= 0.01, `${comp.id} Y-DNA sum ${ySum}`);
      }
    }
  });

  it('emits optional named constituent strata when includeIndividualStrata is true', () => {
    const withStrata = altEras.buildAlternativeModernPopulations('modern_2026', datasets.MODERN_POPULATIONS, {
      includeIndividualStrata: true,
    });
    const strata = withStrata.filter(p => 'isConstituentStratum' in p && p.isConstituentStratum === true);
    assert.ok(strata.length > 500);
    assert.ok(strata.some(s => s.parentCompositeId === 'm2026_de_frankfurt' && s.display.includes('Turkish')));
    assert.ok(strata.some(s => s.parentCompositeId === 'm2026_uk_london' && s.display.includes('Indian')));
    assert.ok(strata.some(s => s.parentCompositeId === 'm2026_fr_paris' && s.display.includes('Algerian')));
  });

  it('is 100% compatible with all downstream map & migration engines', () => {
    const pop1900 = altEras.buildAlternativeModernPopulations('modern_1900', datasets.MODERN_POPULATIONS);
    const pop2026 = altEras.buildAlternativeModernPopulations('modern_2026', datasets.MODERN_POPULATIONS);

    // 1. computeMapAncestryPies
    const pies = solver.computeMapAncestryPies(
      'modern',
      'iron_age',
      'europe',
      { worldScope: 'europe' },
      datasets.ANCIENT_COHORTS,
      pop2026,
    );
    assert.ok(pies.some(p => p.id === 'm2026_de_ruhr'));
    assert.ok(pies.some(p => p.id === 'm2026_uk_london'));
    assert.ok(pies.some(p => p.id === 'm2026_fr_paris'));

    // 2. computePeopleGroupTerritories
    const terr = territories.computePeopleGroupTerritories('modern', 'parent', 'americas', {
      populations: pop1900,
      worldScope: 'americas',
      gridSize: { cols: 40, rows: 28 },
    });
    assert.ok(terr.groups.length >= 3);

    // 3. computeHybridTerritoryMap
    const hybrid = advancedMaps.computeHybridTerritoryMap('modern', 'iron_age', 'europe', {
      populations: pop2026,
      worldScope: 'europe',
      gridSize: { cols: 40, rows: 28 },
    });
    assert.ok(hybrid.groups.length >= 4);

    // 4. computeRgbBlendMap
    const rgb = advancedMaps.computeRgbBlendMap('modern', 'iron_age', 'europe', ['Germanic', 'Celtic', 'Italic'], {
      populations: pop2026,
      worldScope: 'europe',
      gridSize: { cols: 36, rows: 24 },
    });
    assert.equal(rgb.channelGrids.length, 3);

    // 5. computePredominantYdnaMap
    const ydna = advancedMaps.computePredominantYdnaMap('modern', 'europe', {
      granularity: 'macro',
      populations: pop2026,
      worldScope: 'europe',
      gridSize: { cols: 36, rows: 24 },
    });
    assert.ok(ydna.clades.length >= 3);

    // 6. computeMigrationFlow
    const flow = migration.computeMigrationFlow(
      'medieval',
      'modern',
      { kind: 'ydna', cladeIds: ['R1b'], granularity: 'macro' },
      'europe',
      {
        populations: pop2026,
        worldScope: 'europe',
        gridSize: { cols: 32, rows: 20 },
      },
    );
    assert.equal(flow.deltaValues.length, 32 * 20);
  });

  it('Fix 3: renders pre-1914 / pre-1945 Europe 1900 CE demographics with German eastern provinces, Pale of Settlement, and Ottoman Anatolia/Salonica', () => {
    const pop1900 = altEras.buildAlternativeModernPopulations('modern_1900', datasets.MODERN_POPULATIONS);
    const byId = new Map(pop1900.map(p => [p.id, p]));
    const euComps = pop1900.filter(p => altEras.isAlternativeModernComposite(p) && p.worldScope === 'europe');
    const menaComps = pop1900.filter(p => altEras.isAlternativeModernComposite(p) && p.worldScope === 'mena');
    assert.equal(euComps.length, 21);
    assert.equal(menaComps.length, 2);
    assert.equal(altEras.ALTERNATIVE_MODERN_ERA_COUNTS.primarySources, 62);
    assert.equal(Object.hasOwn(altEras.PRIMARY_STATISTICAL_SOURCES, 'it_1901'), false);
    const trieste = byId.get('m1900_eu_istria_trieste');
    assert.ok(trieste && trieste.primarySourceName.includes('Austro-Hungarian'));

    // Pre-1945 German-majority eastern provinces & Sudetenland
    for (const id of [
      'm1900_eu_east_prussia',
      'm1900_eu_pomerania',
      'm1900_eu_silesia',
      'm1900_eu_west_prussia_danzig',
      'm1900_eu_sudetenland',
      'm1900_eu_alsace_lorraine',
      'm1900_eu_volga_germans',
    ]) {
      const comp = byId.get(id);
      assert.ok(comp && altEras.isAlternativeModernComposite(comp), `missing European 1900 composite ${id}`);
      const germanShare = comp.constituents
        .filter(c => /^mod_de_|^mod_austrian/.test(c.sourceId))
        .reduce((s, c) => s + c.weight, 0);
      assert.ok(germanShare >= 0.6, `${id} must have German majority (>=60%), got ${(germanShare * 100).toFixed(1)}%`);
    }

    // Post-1945 displaced base regions cleanly replaced
    for (const replacedId of ['mod_pl_pom', 'mod_pl_wlk', 'mod_ro_tra', 'mod_rs_voj', 'mod_gr_cmac']) {
      assert.equal(byId.has(replacedId), false, `base cohort ${replacedId} should be replaced in modern_1900`);
    }

    // Pale of Settlement / Galicia / Congress Poland / Vilnius include verified Ashkenazi Jewish strata
    for (const id of ['m1900_eu_odessa_pale', 'm1900_eu_vilnius_kresy', 'm1900_eu_galicia_lviv', 'm1900_eu_congress_poland']) {
      const comp = byId.get(id);
      assert.ok(comp && comp.constituents.some(c => c.sourceId === 'mod_ashkenazi_poland' && c.weight >= 0.13), `${id} must include Ashkenazi Jewish stratum`);
    }

    // Pre-1923 Ottoman Aegean / Pontus / Constantinople / Salonica demographics
    const smyrna = byId.get('m1900_eu_smyrna_ionia');
    const pontus = byId.get('m1900_eu_pontus_trabzon');
    const salonica = byId.get('m1900_eu_thessaloniki');
    assert.ok(smyrna && smyrna.constituents.some(c => c.sourceId.startsWith('mod_gr_') && c.weight >= 0.18));
    assert.ok(
      pontus &&
        pontus.constituents.filter(c => c.sourceId.startsWith('mod_gr_')).reduce((s, c) => s + c.weight, 0) >= 0.25,
    );
    assert.ok(salonica && salonica.constituents.some(c => c.sourceId === 'mod_sephardic_jew' && c.weight >= 0.40));
  });

  it('m38-2: enforces 121 total-resident 2026 regions, 45 cosmopolitan hubs, 738 verified sourceIds, 47 zero-orphan sources, and strict regional shares', () => {
    const built2026 = altEras.buildAlternativeModernPopulations('modern_2026', datasets.MODERN_POPULATIONS);
    const comps2026 = built2026.filter(altEras.isAlternativeModernComposite);
    const byId = new Map(comps2026.map(c => [c.id, c]));
    const modById = new Map(datasets.MODERN_POPULATIONS.map(p => [p.id, p]));

    assert.equal(comps2026.length, 121);
    assert.equal(altEras.ALTERNATIVE_MODERN_ERA_COUNTS.modern_2026, 121);
    assert.equal(altEras.ALTERNATIVE_MODERN_ERA_COUNTS.primarySources, 62);

    // Every one of the 7 continental scopes must be covered
    const scopes = new Set(comps2026.map(c => c.worldScope));
    for (const sc of ['europe', 'americas', 'mena', 'south_asia', 'east_asia', 'southeast_asia', 'sub_saharan_africa']) {
      assert.ok(scopes.has(sc), `Missing 2026 coverage for worldScope "${sc}"`);
    }

    // Verify all 738 sourceId references exist verbatim in MODERN_POPULATIONS, sum to 1.0000 within 1e-6, and 45 cosmopolitan hubs
    let totalRefs = 0;
    let cosmoHubs = 0;
    for (const c of comps2026) {
      let wSum = 0;
      for (const item of c.constituents) {
        totalRefs++;
        assert.ok(modById.has(item.sourceId), `Unknown sourceId ${item.sourceId} in ${c.id}`);
        wSum += item.weight;
      }
      assert.ok(Math.abs(wSum - 1) <= 1e-6, `${c.id} weight sum ${wSum} out of 1e-6 tolerance`);
      const pSum = Object.values(c.parentGroupShares ?? {}).reduce((a, b) => a + b, 0);
      assert.ok(Math.abs(pSum - 1) <= 1e-6, `${c.id} parentGroupShares sum ${pSum}`);
      if (c.isCosmopolitanMultiOrigin) cosmoHubs++;
    }
    assert.equal(totalRefs, 738);
    assert.equal(cosmoHubs, 45);

    // Zero orphan sources across PRIMARY_STATISTICAL_SOURCES
    const usedUrls = new Set(
      altEras.ALTERNATIVE_MODERN_ERA_MAINTENANCE_MANIFEST.map(e => e.primarySourceUrl),
    );
    for (const src of Object.values(altEras.PRIMARY_STATISTICAL_SOURCES)) {
      assert.ok(usedUrls.has(src.url), `Orphan statistical source ${src.id}`);
    }

    // Germany: population-weighted national non-baseline ~37-39%, cosmopolitan hubs >= 50%
    const deFrankfurt = byId.get('m2026_de_frankfurt');
    const deBerlin = byId.get('m2026_de_berlin');
    const deRuhr = byId.get('m2026_de_ruhr');
    const deStuttgart = byId.get('m2026_de_stuttgart');
    const deMunich = byId.get('m2026_de_munich');
    const deHamburg = byId.get('m2026_de_hamburg');
    const deNwRural = byId.get('m2026_de_nw_rural');
    const deSouthRural = byId.get('m2026_de_south_rural');
    const deEastRural = byId.get('m2026_de_east_rural');
    assert.ok(deFrankfurt && deFrankfurt.pluralityShare <= 0.35 && deFrankfurt.isCosmopolitanMultiOrigin);
    assert.ok(deBerlin && deBerlin.pluralityShare <= 0.49 && deBerlin.isCosmopolitanMultiOrigin);
    assert.ok(deRuhr && deRuhr.pluralityShare <= 0.49 && deRuhr.isCosmopolitanMultiOrigin);
    const deWeightedNonBaseline =
      0.07 * deFrankfurt.nonPluralityShare +
      0.046 * deBerlin.nonPluralityShare +
      0.145 * deRuhr.nonPluralityShare +
      0.065 * deStuttgart.nonPluralityShare +
      0.072 * deMunich.nonPluralityShare +
      0.042 * deHamburg.nonPluralityShare +
      0.20 * deNwRural.nonPluralityShare +
      0.21 * deSouthRural.nonPluralityShare +
      0.15 * deEastRural.nonPluralityShare;
    assert.ok(deWeightedNonBaseline >= 0.36 && deWeightedNonBaseline <= 0.41, `Germany weighted non-baseline ${deWeightedNonBaseline}`);

    // UK: London 35.5% Germanic, >= 5.0 effective groups; Birmingham cosmopolitan
    const ukLondon = byId.get('m2026_uk_london');
    const ukBirm = byId.get('m2026_uk_birmingham');
    assert.ok(ukLondon && Math.abs(ukLondon.parentGroupShares.Germanic - 0.355) <= 1e-4 && ukLondon.effectiveGroupCount >= 5.0);
    assert.ok(ukBirm && Math.abs(ukBirm.parentGroupShares['Indo-Aryan & Dardic'] - 0.30) <= 1e-4 && ukBirm.isCosmopolitanMultiOrigin);

    // France: Paris 19% North African + 13% West African; Marseille 22% North African
    const frParis = byId.get('m2026_fr_paris');
    const frMarseille = byId.get('m2026_fr_marseille');
    assert.ok(frParis && Math.abs(frParis.parentGroupShares['North African & Egyptian'] - 0.19) <= 1e-4 && Math.abs(frParis.parentGroupShares['West African'] - 0.13) <= 1e-4);
    assert.ok(frMarseille && Math.abs(frMarseille.parentGroupShares['North African & Egyptian'] - 0.22) <= 1e-4);

    // USA: 18 sub-national regions, NYC & SoCal & NorCal cosmopolitan
    const usRegions = comps2026.filter(c => c.id.startsWith('m2026_us_'));
    assert.equal(usRegions.length, 18);
    assert.ok(byId.get('m2026_us_nyc').effectiveGroupCount >= 5.4);
    assert.ok(byId.get('m2026_us_socal').isCosmopolitanMultiOrigin && Math.abs(byId.get('m2026_us_socal').parentGroupShares.Mesoamerican - 0.235) <= 1e-4);
    assert.ok(byId.get('m2026_us_norcal').isCosmopolitanMultiOrigin && Math.abs(byId.get('m2026_us_norcal').parentGroupShares.Sinitic - 0.14) <= 1e-4);

    // Gulf / GCC: UAE & Qatar ~88.5% expat, Kuwait ~69.5% non-Kuwaiti, Saudi metros >50% non-Saudi
    assert.ok(Math.abs(byId.get('m2026_uae').parentGroupShares.Arabian - 0.115) <= 1e-4);
    assert.ok(Math.abs(byId.get('m2026_qatar').parentGroupShares.Arabian - 0.115) <= 1e-4);
    assert.ok(Math.abs(byId.get('m2026_kuwait').parentGroupShares.Arabian - 0.305) <= 1e-4);
    assert.ok(Math.abs(byId.get('m2026_sa_metros').parentGroupShares.Arabian - 0.48) <= 1e-4);

    // Brazil: Southeast & Northeast multi-ancestry blends
    const brSe = byId.get('m2026_br_southeast');
    const brNe = byId.get('m2026_br_northeast');
    assert.ok(brSe && Math.abs(brSe.parentGroupShares.Romance - 0.565) <= 1e-4 && Math.abs(brSe.parentGroupShares['West African'] - 0.25) <= 1e-4);
    assert.ok(brNe && brNe.isCosmopolitanMultiOrigin && Math.abs(brNe.parentGroupShares['West African'] - 0.26) <= 1e-4);

    // South Africa: Gauteng 82% Bantu, Western Cape cosmopolitan multi-origin
    const zaGauteng = byId.get('m2026_za_gauteng');
    const zaWc = byId.get('m2026_za_western_cape');
    assert.ok(zaGauteng && Math.abs(zaGauteng.parentGroupShares['Central & Southern Bantu'] - 0.82) <= 1e-4);
    assert.ok(zaWc && zaWc.isCosmopolitanMultiOrigin && Math.abs(zaWc.parentGroupShares['Central & Southern Bantu'] - 0.44) <= 1e-4);

    // Singapore: total 6.21M resident population incl. 1.98M non-residents (56.5% Sinitic, cosmopolitan)
    const sg = byId.get('m2026_singapore');
    assert.ok(sg && sg.isCosmopolitanMultiOrigin && Math.abs(sg.parentGroupShares.Sinitic - 0.565) <= 1e-4 && Math.abs(sg.parentGroupShares['Austronesian & Island SEA'] - 0.195) <= 1e-4);
  });

  it('m38-2: renders fractional multi-source KDE, exact constituent pies, and cosmopolitan plurality striping', () => {
    const pop2026 = altEras.buildAlternativeModernPopulations('modern_2026', datasets.MODERN_POPULATIONS);

    // 1. Exact constituent pies on sourceBasis === 'modern' (zero NNLS distortion)
    const modPies = solver.computeMapAncestryPies(
      'modern',
      'modern',
      'europe',
      { worldScope: 'europe', granularity: 'parent' },
      datasets.ANCIENT_COHORTS,
      pop2026,
    );
    const londonPie = modPies.find(p => p.id === 'm2026_uk_london');
    assert.ok(londonPie, 'Expected m2026_uk_london pie');
    assert.equal(londonPie.distance, 0);
    assert.equal(londonPie.isMultiOrigin, true);
    assert.ok(londonPie.groupLabel.includes('Multi-Origin'), `Expected Multi-Origin label, got ${londonPie.groupLabel}`);
    assert.ok(londonPie.slices.some(s => s.key === 'Indo-Aryan & Dardic' && Math.abs(s.share - 0.15) < 0.005));
    assert.ok(londonPie.slices.some(s => s.key === 'West African' && Math.abs(s.share - 0.14) < 0.005));

    // 2. Fractional multi-source KDE in computePeopleGroupTerritories
    const terr = territories.computePeopleGroupTerritories('modern', 'parent', 'europe', {
      populations: pop2026,
      worldScope: 'europe',
      gridSize: { cols: 72, rows: 48 },
    });
    const indoIdx = terr.groups.findIndex(g => g.key === 'Indo-Aryan & Dardic');
    const waIdx = terr.groups.findIndex(g => g.key === 'West African');
    assert.ok(indoIdx >= 0 && waIdx >= 0, 'Europe 2026 KDE must include diaspora constituent channels');
    const colLon = Math.round(((-0.13 - terr.bounds.minLon) / (terr.bounds.maxLon - terr.bounds.minLon)) * (terr.cols - 1));
    const rowLat = Math.round(((terr.bounds.maxLat - 51.51) / (terr.bounds.maxLat - terr.bounds.minLat)) * (terr.rows - 1));
    const lonCell = rowLat * terr.cols + colLon;
    assert.ok(terr.channelGrids[indoIdx][lonCell] > 0.05, 'London cell must carry fractional Indo-Aryan KDE density');
    assert.ok(terr.channelGrids[waIdx][lonCell] > 0.05, 'London cell must carry fractional West African KDE density');

    // 3. Cosmopolitan plurality striping in computeHybridTerritoryMap
    const hyb2026 = advancedMaps.computeHybridTerritoryMap('modern', 'modern', 'europe', {
      populations: pop2026,
      worldScope: 'europe',
      gridSize: { cols: 72, rows: 48 },
    });
    assert.equal(hyb2026.hybridThresholds.pluralityMaxPrimaryShare, 0.5);
    assert.equal(hyb2026.hybridThresholds.pluralityMinSecondaryShare, 0.11);
    let stripedCount = 0;
    for (let i = 0; i < hyb2026.isHybridGrid.length; i++) {
      if (hyb2026.landMask[i] && hyb2026.isHybridGrid[i]) stripedCount++;
    }
    assert.ok(stripedCount >= 10, `Expected cosmopolitan striped cells on 2026 Europe map, got ${stripedCount}`);

    // Indigenous and modern_1900 maps preserve pluralityMaxPrimaryShare === 0 backwards compatibility
    const hybIndig = advancedMaps.computeHybridTerritoryMap('modern', 'modern', 'europe', {
      worldScope: 'europe',
      gridSize: { cols: 40, rows: 28 },
    });
    assert.equal(hybIndig.hybridThresholds.pluralityMaxPrimaryShare, 0);
    assert.equal(hybIndig.hybridThresholds.pluralityMinSecondaryShare, 0);
    const pop1900 = altEras.buildAlternativeModernPopulations('modern_1900', datasets.MODERN_POPULATIONS);
    const hyb1900 = advancedMaps.computeHybridTerritoryMap('modern', 'modern', 'europe', {
      populations: pop1900,
      worldScope: 'europe',
      gridSize: { cols: 40, rows: 28 },
    });
    assert.equal(hyb1900.hybridThresholds.pluralityMaxPrimaryShare, 0);
    assert.equal(hyb1900.hybridThresholds.pluralityMinSecondaryShare, 0);

    // 4. Fractional KDE declustering normalizes by total spatial-cell cellNSum (no minority inflation)
    const warsawPop = datasets.MODERN_POPULATIONS.find(p => p.id === 'mod_polish');
    const dePop = datasets.MODERN_POPULATIONS.find(p => p.id === 'mod_de_ni');
    const syntheticWarsaw = [
      {
        ...warsawPop,
        id: 'm2026_syn_warsaw',
        lat: 52.23,
        lon: 21.01,
        n: 25,
        alternativeEra: 'modern_2026',
        isDemographicComposite: true,
        regionTier: 'country_avg',
        parentGroupShares: { Slavic: 0.9, Germanic: 0.1 },
        subgroupShares: { 'West Slavic': 0.9, 'Continental West Germanic (North)': 0.1 },
      },
      { ...warsawPop, id: 'syn_pl_big', lat: 52.23, lon: 21.01, n: 200 },
      { ...dePop, id: 'syn_de_far', lat: 52.5, lon: 9.7, n: 50 },
    ];
    const terrCell = territories.computePeopleGroupTerritories('modern', 'parent', 'europe', {
      populations: syntheticWarsaw,
      worldScope: 'europe',
      gridSize: { cols: 60, rows: 40 },
    });
    const gerIdx = terrCell.groups.findIndex(g => g.key === 'Germanic');
    const wCol = Math.round(((21.01 - terrCell.bounds.minLon) / (terrCell.bounds.maxLon - terrCell.bounds.minLon)) * (terrCell.cols - 1));
    const wRow = Math.round(((terrCell.bounds.maxLat - 52.23) / (terrCell.bounds.maxLat - terrCell.bounds.minLat)) * (terrCell.rows - 1));
    const gerShareWarsaw = terrCell.channelGrids[gerIdx][wRow * terrCell.cols + wCol];
    assert.ok(gerShareWarsaw < 0.03, `Expected pooled Germanic share < 3% at Warsaw, got ${(gerShareWarsaw * 100).toFixed(2)}%`);

    // 5. LRU cache invalidates cleanly when composite parentGroupShares or isCosmopolitanMultiOrigin mutate
    solver.clearMapPiesCache();
    const mut2026 = pop2026.map(p => ({ ...p }));
    const p1 = solver.computeMapAncestryPies('modern', 'modern', 'europe', { worldScope: 'europe', granularity: 'parent' }, datasets.ANCIENT_COHORTS, mut2026);
    const lonIdx = mut2026.findIndex(p => p.id === 'm2026_uk_london');
    mut2026[lonIdx] = { ...mut2026[lonIdx], parentGroupShares: { Slavic: 1 }, isCosmopolitanMultiOrigin: false };
    const p2 = solver.computeMapAncestryPies('modern', 'modern', 'europe', { worldScope: 'europe', granularity: 'parent' }, datasets.ANCIENT_COHORTS, mut2026);
    assert.equal(p1.find(p => p.id === 'm2026_uk_london').slices[0].key, 'Germanic');
    assert.equal(p2.find(p => p.id === 'm2026_uk_london').slices[0].key, 'Slavic');

    // Default-resolved presetId cache invalidation on cross-epoch cohort carrying the default Europe IA preset
    const baseIa = datasets.ANCIENT_COHORTS.find(
      c => c.epoch === 'iron_age' && c.worldScope === 'europe' && c.models.length > 0,
    );
    const crossAnc = [
      { ...baseIa, id: 'syn_cross_ep', epoch: 'medieval', models: [...baseIa.models], coords: baseIa.coords.slice() },
    ];
    const cp1 = solver.computeMapAncestryPies('modern', 'iron_age', 'europe', { worldScope: 'europe', granularity: 'parent', extraAncient: crossAnc });
    crossAnc[0] = { ...crossAnc[0], coords: crossAnc[0].coords.map((v, idx) => (idx === 0 ? v + 0.08 : v)) };
    const cp2 = solver.computeMapAncestryPies('modern', 'iron_age', 'europe', { worldScope: 'europe', granularity: 'parent', extraAncient: crossAnc });
    const cp3 = (() => {
      solver.clearMapPiesCache();
      return solver.computeMapAncestryPies('modern', 'iron_age', 'europe', { worldScope: 'europe', granularity: 'parent', extraAncient: crossAnc });
    })();
    assert.deepEqual(cp2[0].slices, cp3[0].slices);
    assert.notDeepEqual(cp1[0].slices, cp2[0].slices);

    // Cross-epoch addedGroups and includePeriphery cache invalidation
    solver.clearMapPiesCache();
    const germanRef = datasets.MODERN_POPULATIONS.find(p => p.id === 'mod_german');
    const addedCross = [
      {
        ...baseIa,
        id: 'syn_added_cross',
        epoch: 'copper_bronze',
        parentGroup: 'CustomCrossEpochGroup',
        subgroup: 'CustomCrossEpochGroup',
        models: [],
        coords: baseIa.coords.slice(),
      },
    ];
    solver.computeMapAncestryPies('modern', 'medieval', 'europe', {
      worldScope: 'europe',
      granularity: 'parent',
      addedGroups: ['CustomCrossEpochGroup'],
      extraAncient: addedCross,
    });
    addedCross[0] = { ...addedCross[0], coords: germanRef.coords.slice() };
    const apCached = solver.computeMapAncestryPies('modern', 'medieval', 'europe', {
      worldScope: 'europe',
      granularity: 'parent',
      addedGroups: ['CustomCrossEpochGroup'],
      extraAncient: addedCross,
    });
    solver.clearMapPiesCache();
    const apFresh = solver.computeMapAncestryPies('modern', 'medieval', 'europe', {
      worldScope: 'europe',
      granularity: 'parent',
      addedGroups: ['CustomCrossEpochGroup'],
      extraAncient: addedCross,
    });
    assert.deepEqual(
      apCached.find(p => p.id === 'mod_german').slices,
      apFresh.find(p => p.id === 'mod_german').slices,
    );

    const periphCross = [
      {
        ...baseIa,
        id: 'syn_periph_cross',
        epoch: 'copper_bronze',
        worldScope: 'mena',
        parentGroup: 'Medieval Levant & Arabia',
        subgroup: 'Medieval Levant',
        models: [],
        coords: baseIa.coords.slice(),
      },
    ];
    solver.computeMapAncestryPies('modern', 'medieval', 'europe', {
      worldScope: 'europe',
      granularity: 'parent',
      includePeriphery: true,
      extraAncient: periphCross,
    });
    periphCross[0] = { ...periphCross[0], coords: germanRef.coords.slice() };
    const ppCached = solver.computeMapAncestryPies('modern', 'medieval', 'europe', {
      worldScope: 'europe',
      granularity: 'parent',
      includePeriphery: true,
      extraAncient: periphCross,
    });
    solver.clearMapPiesCache();
    const ppFresh = solver.computeMapAncestryPies('modern', 'medieval', 'europe', {
      worldScope: 'europe',
      granularity: 'parent',
      includePeriphery: true,
      extraAncient: periphCross,
    });
    assert.deepEqual(ppCached[0].slices, ppFresh[0].slices);

    // 6. Partial baseModern subsets keep constituent weights summing strictly to 1.0000 and Case B ancient pies sum to 1.0
    const partial2026 = altEras.buildAlternativeModernPopulations('modern_2026', datasets.MODERN_POPULATIONS.slice(0, 50));
    for (const c of partial2026.filter(altEras.isAlternativeModernComposite)) {
      const s = c.constituents.reduce((a, b) => a + b.weight, 0);
      assert.ok(Math.abs(s - 1) <= 1e-6, `Partial subset ${c.id} constituents summed to ${s}`);
    }
    const caseBPies = solver.computeMapAncestryPies('modern', 'migration', 'europe', { worldScope: 'europe', granularity: 'subgroup' }, datasets.ANCIENT_COHORTS, pop2026);
    const stuttgartPie = caseBPies.find(p => p.id === 'm2026_de_stuttgart');
    assert.ok(stuttgartPie);
    const stutSum = stuttgartPie.slices.reduce((a, s) => a + s.share, 0);
    assert.ok(Math.abs(stutSum - 1) <= 1e-6, `Expected Case B renormalized slices sum === 1.0, got ${stutSum}`);
  });
});
