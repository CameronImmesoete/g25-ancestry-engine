import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

const datasets = await importDist('datasets.js');
const solver = await importDist('solver.js');
const advancedMaps = await importDist('advancedMaps.js');
const territories = await importDist('territories.js');
const pinning = await importDist('knownGroupPinning.js');
const altEras = await importDist('alternativeModernEras.js');
const worldScopes = await importDist('worldScopes.js');
const worldGeo = await importDist('worldGeo.js');
const extendedCorpus = await importDist('extendedCorpus.js');
const shardEuropeModern = await importDist('shardEuropeModern.js');

const ALL_SCOPES = [
  'europe',
  'global',
  'mena',
  'south_asia',
  'east_asia',
  'southeast_asia',
  'sub_saharan_africa',
  'americas',
];
const REGIONAL_SCOPES = ALL_SCOPES.filter(s => s !== 'global');
const ANCIENT_EPOCHS = ['copper_bronze', 'iron_age', 'migration', 'medieval'];
const GRANULARITIES = ['parent', 'subgroup'];
const MODERN_ERAS = ['indigenous', 'modern_1900', 'modern_2026'];

const SCOPE_TO_REGION = {
  europe: 'europe',
  global: 'world',
  mena: 'mena',
  south_asia: 'south_asia',
  east_asia: 'east_asia',
  southeast_asia: 'southeast_asia',
  sub_saharan_africa: 'sub_saharan_africa',
  americas: 'americas',
};

const POPULATIONS_BY_ERA = {
  indigenous: datasets.MODERN_POPULATIONS,
  modern_1900: altEras.buildAlternativeModernPopulations('modern_1900', datasets.MODERN_POPULATIONS),
  modern_2026: altEras.buildAlternativeModernPopulations('modern_2026', datasets.MODERN_POPULATIONS),
};

const PRESET_BY_ID = new Map(datasets.G25_MODEL_PRESETS.map(p => [p.id, p]));

/** Authoritative epoch-pure group sets across all 7 regional presets for each ancient epoch and granularity. */
function buildAllowedEpochGroupSets() {
  const allowed = {};
  for (const epoch of ANCIENT_EPOCHS) {
    allowed[epoch] = { parent: new Set(), subgroup: new Set() };
    const regionalPresetIds = new Set();
    for (const scope of REGIONAL_SCOPES) {
      const presetId = worldScopes.epochToPresetIdForScope(epoch, scope);
      regionalPresetIds.add(presetId);
      const preset = PRESET_BY_ID.get(presetId);
      if (preset) {
        for (const g of preset.parentOrder) allowed[epoch].parent.add(g);
        for (const g of preset.subgroupOrder) allowed[epoch].subgroup.add(g);
      }
    }
    for (const c of extendedCorpus.ALL_ANCIENT_COHORTS) {
      if (!solver.cohortMatchesEpoch(c, epoch)) continue;
      if (c.models.some(m => regionalPresetIds.has(m))) {
        allowed[epoch].parent.add(c.parentGroup);
        allowed[epoch].subgroup.add(c.subgroup);
      }
    }
  }
  return allowed;
}

const ALLOWED_EPOCH_GROUPS = buildAllowedEpochGroupSets();

function assertFiniteFloatArray(arr, label) {
  for (let i = 0; i < arr.length; i++) {
    assert.ok(Number.isFinite(arr[i]), `${label}[${i}] is non-finite (${arr[i]})`);
  }
}

describe('m20-9: Permanent Every-Map Matrix Audit (8 scopes x 4 ancient epochs x 2 granularities x 3 modern eras)', () => {
  it('enforces zero cross-epoch group leakage and zero purity-rejected (models: []) admission in Global centroids', () => {
    // Synthetic purity-rejected outlier (models: []) must NEVER enter Global centroids
    const syntheticOutlier = {
      ...datasets.ANCIENT_COHORTS[0],
      id: 'x_synthetic_purity_rejected_outlier',
      rawKey: 'Synthetic_Purity_Rejected_Outlier',
      display: 'Synthetic Purity Rejected Outlier',
      parentGroup: 'Synthetic Purity Rejected Parent',
      subgroup: 'Synthetic Purity Rejected Subgroup',
      epoch: 'iron_age',
      models: [],
    };
    const extraWithOutlier = [...extendedCorpus.EXTENDED_ANCIENT_COHORTS, syntheticOutlier];

    for (const epoch of ANCIENT_EPOCHS) {
      for (const granularity of GRANULARITIES) {
        const centroids = solver.buildGroupCentroids(epoch, granularity, {
          worldScope: 'global',
          extraAncient: extraWithOutlier,
        });
        assert.ok(centroids.length >= 8, `global ${epoch} ${granularity} expected >= 8 centroids, got ${centroids.length}`);

        const allowedSet = ALLOWED_EPOCH_GROUPS[epoch][granularity];
        const names = centroids.map(c => c.group);

        // Zero purity-rejected outliers admitted
        assert.equal(
          names.includes('Synthetic Purity Rejected Parent'),
          false,
          `global ${epoch} ${granularity} admitted synthetic models:[] outlier parent`,
        );
        assert.equal(
          names.includes('Synthetic Purity Rejected Subgroup'),
          false,
          `global ${epoch} ${granularity} admitted synthetic models:[] outlier subgroup`,
        );
        // Specifically guard against real extended models:[] stale legacy names on Iron Age
        if (epoch === 'iron_age') {
          assert.equal(names.includes('Celtic'), false, 'global iron_age parent admitted purity-rejected legacy Celtic');
          assert.equal(
            names.includes('Insular Celtic (Brittonic)'),
            false,
            'global iron_age subgroup admitted purity-rejected legacy Insular Celtic (Brittonic)',
          );
        }

        // Every emitted centroid group must belong strictly to this epoch's regional presets
        for (const group of names) {
          assert.ok(
            allowedSet.has(group),
            `cross-epoch or unapproved group "${group}" leaked into global ${epoch} ${granularity} centroids`,
          );
        }

        // listEpochGroups must also exclude purity-rejected models:[] cohorts across global and europe scopes
        for (const sc of ['global', 'europe']) {
          const catalog = solver.listEpochGroups(
            epoch,
            granularity,
            [...datasets.ANCIENT_COHORTS, ...extraWithOutlier],
            datasets.MODERN_POPULATIONS,
            sc,
          );
          const catalogNames = catalog.map(e => e.group);
          assert.equal(catalogNames.includes('Synthetic Purity Rejected Parent'), false);
          assert.equal(catalogNames.includes('Synthetic Purity Rejected Subgroup'), false);
          if (epoch === 'iron_age') {
            assert.equal(catalogNames.includes('Celtic'), false, `${sc} listEpochGroups leaked legacy Celtic`);
            assert.equal(
              catalogNames.includes('Insular Celtic (Brittonic)'),
              false,
              `${sc} listEpochGroups leaked legacy Insular Celtic (Brittonic)`,
            );
          }
        }
      }
    }

    // Global buildGroupCentroids with addedGroups must NEVER admit models:[] purity-rejected cohorts
    const baseBaltic = solver
      .buildGroupCentroids('migration', 'parent', {
        worldScope: 'global',
        extraAncient: extendedCorpus.EXTENDED_ANCIENT_COHORTS,
      })
      .find(c => c.group === 'Baltic');
    const addedBaltic = solver
      .buildGroupCentroids('migration', 'parent', {
        worldScope: 'global',
        extraAncient: extendedCorpus.EXTENDED_ANCIENT_COHORTS,
        addedGroups: ['Baltic'],
      })
      .find(c => c.group === 'Baltic');
    assert.ok(baseBaltic && addedBaltic);
    let balticDiffSq = 0;
    for (let k = 0; k < 25; k++) {
      const d = baseBaltic.coords[k] - addedBaltic.coords[k];
      balticDiffSq += d * d;
    }
    assert.ok(Math.sqrt(balticDiffSq) < 1e-12, `addedGroups shifted Global Migration Baltic by ${Math.sqrt(balticDiffSq)}`);

    // Cross-epoch addedGroups must reject models:[], respect parent exclusions, and deduplicate duplicate cohort IDs
    const dupCohort = datasets.ANCIENT_COHORTS.find(c => c.epoch === 'medieval' && c.parentGroup === 'Viking / Norse');
    assert.ok(dupCohort);
    const crossExcluded = solver.buildGroupCentroids('migration', 'subgroup', {
      worldScope: 'global',
      excludedGroups: ['Viking / Norse'],
      addedGroups: [dupCohort.subgroup],
      extraAncient: [dupCohort],
    });
    assert.equal(
      crossExcluded.some(c => c.group === dupCohort.subgroup),
      false,
      'cross-epoch addedGroups bypassed parent excludedGroups',
    );
    const crossSingle = solver
      .buildGroupCentroids('migration', 'subgroup', {
        worldScope: 'global',
        addedGroups: [dupCohort.subgroup],
      })
      .find(c => c.group === dupCohort.subgroup);
    const crossDup = solver
      .buildGroupCentroids('migration', 'subgroup', {
        worldScope: 'global',
        addedGroups: [dupCohort.subgroup],
        extraAncient: [dupCohort, syntheticOutlier],
      })
      .find(c => c.group === dupCohort.subgroup);
    assert.ok(crossSingle && crossDup);
    assert.deepEqual(crossDup.coords, crossSingle.coords, 'cross-epoch addedGroups failed to deduplicate cohort IDs');

    // computeMapAncestryPies('modern', 'iron_age', 'world') without worldScope infers 'global' (not Europe-only)
    const worldPiesDefault = solver.computeMapAncestryPies('modern', 'iron_age', 'world');
    const worldGroups = new Set();
    for (const pt of worldPiesDefault) {
      for (const s of pt.slices) worldGroups.add(s.key);
    }
    assert.ok(
      worldGroups.size >= 25,
      `computeMapAncestryPies('modern', 'iron_age', 'world') without worldScope emitted only ${worldGroups.size} groups`,
    );
  });

  it('enforces zero dead/stale availSet pinning targets in src/knownGroupPinning.ts across all epochs and granularities', () => {
    const epAll = {
      copper_bronze: { parent: new Set(), subgroup: new Set() },
      iron_age: { parent: new Set(), subgroup: new Set() },
      migration: { parent: new Set(), subgroup: new Set() },
      medieval: { parent: new Set(), subgroup: new Set() },
    };
    const epCore = {
      copper_bronze: { parent: new Set(), subgroup: new Set() },
      iron_age: { parent: new Set(), subgroup: new Set() },
      migration: { parent: new Set(), subgroup: new Set() },
      medieval: { parent: new Set(), subgroup: new Set() },
    };
    for (const c of datasets.ANCIENT_COHORTS) {
      for (const ep of ANCIENT_EPOCHS) {
        if (solver.cohortMatchesEpoch(c, ep)) {
          epCore[ep].parent.add(c.parentGroup);
          epCore[ep].subgroup.add(c.subgroup);
        }
      }
    }
    for (const c of extendedCorpus.ALL_ANCIENT_COHORTS) {
      if (c.models.length === 0) continue;
      for (const ep of ANCIENT_EPOCHS) {
        if (solver.cohortMatchesEpoch(c, ep)) {
          epAll[ep].parent.add(c.parentGroup);
          epAll[ep].subgroup.add(c.subgroup);
        }
      }
    }

    const pinSrc = readFileSync(path.join(REPO_ROOT, 'src', 'knownGroupPinning.ts'), 'utf8');
    const lines = pinSrc.split(/\r?\n/);
    let curEpoch = null;
    let curField = null;
    let checkedPins = 0;
    const deadPins = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const em = line.match(/^\s*(copper_bronze|iron_age|migration|medieval)\s*:/);
      if (em) {
        curEpoch = em[1];
        curField = null;
      }
      const tokenRe = /(parent|subgroup|fallbackParent|fallbackSubgroup)\s*:|p\(\s*'([^']+)'\s*,/g;
      let match;
      while ((match = tokenRe.exec(line)) !== null) {
        if (match[1]) {
          curField = match[1];
        } else if (match[2] && curEpoch && curField) {
          checkedPins++;
          const groupName = match[2];
          const gran = curField === 'subgroup' || curField === 'fallbackSubgroup' ? 'subgroup' : 'parent';
          if (!epAll[curEpoch][gran].has(groupName)) {
            deadPins.push(`L${i + 1} [${curEpoch}.${curField}]: "${groupName}"`);
          }
        }
      }
    }

    assert.ok(checkedPins >= 900, `expected >= 900 KnownGroupPin calls parsed, got ${checkedPins}`);
    assert.deepEqual(deadPins, [], `Found dead/stale availSet pinning targets:\n${deadPins.join('\n')}`);

    // Finding 2 regression checks:
    // 1. isCeltic accepts modern macroGroup 'Celtic & Insular'
    const welshMig = pinning.resolveKnownGroupPins(
      { id: 'mod_welsh', display: 'Welsh', macroGroup: 'Celtic & Insular', subgroup: 'Brittonic (Welsh, Cornish & Breton)' },
      'migration',
      'subgroup',
      [...epCore.migration.subgroup],
    );
    assert.equal(welshMig.ruleId, 'region:welsh_cornish_breton');
    assert.ok(welshMig.lowerBounds['Brythonic (Britain & Wales)'] >= 0.5);

    // 2. Welsh/Breton and Scottish abstain cleanly when their direct Medieval subgroup is excluded (never fall back to Medieval Irish)
    const medWithoutWelsh = [...epCore.medieval.subgroup].filter(g => g !== 'Medieval Welsh & Breton');
    const welshMedExcluded = pinning.resolveKnownGroupPins(
      { id: 'mod_welsh', display: 'Welsh', macroGroup: 'Celtic & Insular', subgroup: 'Brittonic (Welsh, Cornish & Breton)' },
      'medieval',
      'subgroup',
      medWithoutWelsh,
    );
    assert.equal(welshMedExcluded.lowerBounds['Medieval Irish'], undefined, 'Welsh must never pin to Medieval Irish');
    assert.equal(welshMedExcluded.appliedPins.length, 0);

    const medWithoutScot = [...epCore.medieval.subgroup].filter(g => g !== 'Medieval Scottish & Pictish');
    const scotMedExcluded = pinning.resolveKnownGroupPins(
      { id: 'mod_scottish', display: 'Scottish', macroGroup: 'Celtic & Insular', subgroup: 'Gaelic (Irish & Scottish)' },
      'medieval',
      'subgroup',
      medWithoutScot,
    );
    assert.equal(scotMedExcluded.lowerBounds['Medieval Irish'], undefined, 'Scottish must never pin to Medieval Irish');
    assert.equal(scotMedExcluded.appliedPins.length, 0);

    // 3. Americas Post-1492 Admixed on migration subgroup resolves Southern & Atlantic Hispano-Roman (not stale Iberian)
    const amerAdmixed = pinning.resolveKnownGroupPins(
      { id: 'test_latam', display: 'Puerto Rican', macroGroup: 'Americas Post-1492 Admixed', subgroup: 'Americas Post-1492 Admixed' },
      'migration',
      'subgroup',
      [...epCore.migration.subgroup],
    );
    assert.ok(
      amerAdmixed.lowerBounds['Southern & Atlantic Hispano-Roman (Baetica / Lusitania)'] > 0,
      'Americas Post-1492 Admixed must pin Southern & Atlantic Hispano-Roman on migration subgroup',
    );
    assert.equal(amerAdmixed.lowerBounds.Iberian, undefined);

    // 4. Kra-Dai & Hmong-Mien and Tibeto-Burman (Mainland SEA) resolve cleanly on core-only SEA medieval panels
    for (const seaSub of ['Kra-Dai & Hmong-Mien', 'Tibeto-Burman (Mainland SEA)']) {
      for (const gran of GRANULARITIES) {
        const seaPin = pinning.resolveKnownGroupPins(
          { id: 'test_sea', display: seaSub, macroGroup: 'Mainland Southeast Asian', subgroup: seaSub },
          'medieval',
          gran,
          [...epCore.medieval[gran]],
        );
        assert.ok(
          seaPin.appliedPins.length >= 1,
          `${seaSub} on core-only medieval ${gran} must resolve via SEA fallback`,
        );
      }
    }
    // Verify mod_pt_* prefix ID matching resolves region:iberian_south_atlantic without display fallback
    const migEuSubGroups = new Set(
      solver.listEpochGroups('migration', 'subgroup', datasets.ANCIENT_COHORTS, datasets.MODERN_POPULATIONS, 'europe').map(g => g.group),
    );
    const ptPin = pinning.resolveKnownGroupPins(
      { id: 'mod_pt_alg', display: 'Sample', macroGroup: 'Romance', subgroup: 'Ibero-Romance' },
      'migration',
      'subgroup',
      migEuSubGroups,
    );
    assert.equal(ptPin.ruleId, 'region:iberian_south_atlantic');
  });

  it('enforces authentic regional geocoding for French Alsace, English Cornwall, and European modern centroids plus MENA 1900 Anatolia retention', () => {
    const euModern = shardEuropeModern.SHARD_MODERN_POPULATIONS;
    const byId = new Map(euModern.map(p => [p.id, p]));

    // Exact m17_france_eu_944..983 Alsace verification
    for (let idx = 944; idx <= 983; idx++) {
      const id = `m17_france_eu_${idx}`;
      const row = byId.get(id);
      assert.ok(row, `missing ${id} in shardEuropeModern`);
      assert.ok(
        row.lat >= 47.4 && row.lat <= 49.2 && row.lon >= 6.8 && row.lon <= 8.3,
        `${id} (${row.rawKey}) must sit in Alsace, got (${row.lat}, ${row.lon})`,
      );
    }

    // All French_Alsace cohorts in Alsace
    const allAlsace = euModern.filter(p => /^french_alsace/i.test(p.rawKey));
    assert.ok(allAlsace.length >= 40, `expected >= 40 French_Alsace cohorts, got ${allAlsace.length}`);
    for (const row of allAlsace) {
      assert.ok(
        row.lat >= 47.4 && row.lon >= 6.8,
        `French_Alsace ${row.id} (${row.rawKey}) misplaced at (${row.lat}, ${row.lon})`,
      );
    }

    // Exact m17_united_kingdom_eu_856 + all English_Cornwall cohorts in Cornwall
    const corn856 = byId.get('m17_united_kingdom_eu_856');
    assert.ok(corn856, 'missing m17_united_kingdom_eu_856 in shardEuropeModern');
    assert.ok(
      corn856.lon <= -4.0 && corn856.lat >= 49.9 && corn856.lat <= 50.9,
      `m17_united_kingdom_eu_856 (${corn856.rawKey}) must sit in Cornwall, got (${corn856.lat}, ${corn856.lon})`,
    );
    const allCornwall = euModern.filter(p => /^english_cornwall/i.test(p.rawKey));
    assert.ok(allCornwall.length >= 13);
    for (const row of allCornwall) {
      assert.ok(row.lon <= -4.0, `English_Cornwall ${row.id} misplaced at (${row.lat}, ${row.lon})`);
    }

    // Verify other audited regional-label-at-centroid collisions are resolved
    for (const row of euModern) {
      if (/^french_brittany/i.test(row.rawKey)) {
        assert.ok(row.lon < 0 && row.lat >= 47.0, `French_Brittany ${row.id} at (${row.lat}, ${row.lon})`);
      }
      if (/^french_corsica/i.test(row.rawKey)) {
        assert.ok(row.lat <= 43.2 && row.lon >= 8.3, `French_Corsica ${row.id} at (${row.lat}, ${row.lon})`);
      }
      if (/^italian_campania/i.test(row.rawKey)) {
        assert.ok(row.lat <= 42.0, `Italian_Campania ${row.id} at (${row.lat}, ${row.lon})`);
      }
      if (/^italian_tuscany/i.test(row.rawKey)) {
        assert.ok(row.lat >= 42.3 && row.lat <= 44.5, `Italian_Tuscany ${row.id} at (${row.lat}, ${row.lon})`);
      }
      if (/^russian_smolensk/i.test(row.rawKey)) {
        assert.ok(row.lat <= 56.0, `Russian_Smolensk ${row.id} at (${row.lat}, ${row.lon})`);
      }
      if (/^ukrainian_zakarpattia/i.test(row.rawKey)) {
        assert.ok(row.lon <= 25.0, `Ukrainian_Zakarpattia ${row.id} at (${row.lat}, ${row.lon})`);
      }
      if (/^spanish_canar/i.test(row.rawKey)) {
        assert.ok(row.lat <= 30.0 && row.lon <= -13.0, `Spanish_Canarias ${row.id} at (${row.lat}, ${row.lon})`);
      }
    }

    // MENA modern_1900 retains Western Anatolia (Smyrna) & Pontus (Trabzon) while still plotting inside Europe bounds
    const pop1900 = POPULATIONS_BY_ERA.modern_1900;
    const mena1900 = worldScopes.filterModernByScope(pop1900, 'mena');
    const smyrna = mena1900.find(p => p.id === 'm1900_eu_smyrna_ionia');
    const pontus = mena1900.find(p => p.id === 'm1900_eu_pontus_trabzon');
    assert.ok(smyrna, 'MENA modern_1900 must retain m1900_eu_smyrna_ionia (Western Anatolia)');
    assert.ok(pontus, 'MENA modern_1900 must retain m1900_eu_pontus_trabzon (Pontus)');
    assert.equal(smyrna.worldScope, 'mena');
    assert.equal(pontus.worldScope, 'mena');

    const euBounds = worldGeo.MAP_REGION_BOUNDS.europe;
    for (const comp of [smyrna, pontus]) {
      assert.ok(
        comp.lat >= euBounds.minLat &&
          comp.lat <= euBounds.maxLat &&
          comp.lon >= euBounds.minLon &&
          comp.lon <= euBounds.maxLon,
        `${comp.id} must still sit inside MAP_REGION_BOUNDS.europe`,
      );
    }
    const eu1900Pies = solver.computeMapAncestryPies(
      'modern',
      'migration',
      'europe',
      { worldScope: 'europe' },
      datasets.ANCIENT_COHORTS,
      pop1900,
    );
    assert.ok(
      eu1900Pies.some(p => p.id === 'm1900_eu_smyrna_ionia'),
      'Europe modern_1900 ancestry pies must still plot m1900_eu_smyrna_ionia inside Europe bounds',
    );
    assert.ok(
      eu1900Pies.some(p => p.id === 'm1900_eu_pontus_trabzon'),
      'Europe modern_1900 ancestry pies must still plot m1900_eu_pontus_trabzon inside Europe bounds',
    );

    // Trieste/Istria 1900 cites Austro-Hungarian 1900 census and unused it_1901 is removed
    const trieste = pop1900.find(p => p.id === 'm1900_eu_istria_trieste');
    assert.ok(trieste && trieste.primarySourceName.includes('Austro-Hungarian'));
    assert.equal(Object.hasOwn(altEras.PRIMARY_STATISTICAL_SOURCES, 'it_1901'), false);
    assert.equal(altEras.ALTERNATIVE_MODERN_ERA_COUNTS.primarySources, 38);
  });

  it('audits Hybrid Territories across all 8 scopes x 4 ancient epochs x 2 granularities x 3 modern eras (192 cells) with zero cross-epoch leakage, zero NaN, and zero empty land cells', () => {
    const gridSize = { cols: 20, rows: 14 };
    let cellsChecked = 0;

    for (const scope of ALL_SCOPES) {
      const region = SCOPE_TO_REGION[scope];
      for (const epoch of ANCIENT_EPOCHS) {
        for (const granularity of GRANULARITIES) {
          const allowedSet = ALLOWED_EPOCH_GROUPS[epoch][granularity];
          for (const era of MODERN_ERAS) {
            const res = advancedMaps.computeHybridTerritoryMap('modern', epoch, region, {
              granularity,
              worldScope: scope,
              populations: POPULATIONS_BY_ERA[era],
              gridSize,
            });
            cellsChecked++;

            assert.ok(
              res.groups.length >= 1,
              `Hybrid ${scope}/${epoch}/${granularity}/${era} emitted 0 groups`,
            );
            assertFiniteFloatArray(res.primaryShare, `Hybrid ${scope}/${epoch}/${granularity}/${era} primaryShare`);
            assertFiniteFloatArray(res.secondaryShare, `Hybrid ${scope}/${epoch}/${granularity}/${era} secondaryShare`);
            for (let gIdx = 0; gIdx < res.channelGrids.length; gIdx++) {
              assertFiniteFloatArray(
                res.channelGrids[gIdx],
                `Hybrid ${scope}/${epoch}/${granularity}/${era} channelGrids[${gIdx}]`,
              );
            }

            // Zero cross-epoch group names
            for (const gKey of res.groupKeys) {
              assert.ok(
                allowedSet.has(gKey),
                `Hybrid ${scope}/${epoch}/${granularity}/${era} leaked cross-epoch group "${gKey}"`,
              );
            }

            // Zero empty land cells
            let landTotal = 0;
            let emptyLand = 0;
            for (let i = 0; i < res.landMask.length; i++) {
              if (res.landMask[i] === 1) {
                landTotal++;
                if (res.primaryIdx[i] < 0) emptyLand++;
              }
            }
            assert.ok(landTotal > 0, `Hybrid ${scope}/${epoch}/${granularity}/${era} had 0 land cells`);
            assert.equal(
              emptyLand,
              0,
              `Hybrid ${scope}/${epoch}/${granularity}/${era} left ${emptyLand}/${landTotal} empty land cells`,
            );
          }
        }
      }
    }

    assert.equal(cellsChecked, 192, `expected 8 x 4 x 2 x 3 = 192 Hybrid Territory cells, checked ${cellsChecked}`);

    // Also verify Global Hybrid Territories with full extended ancient shards loaded across all 4 ancient epochs x 2 granularities
    for (const epoch of ANCIENT_EPOCHS) {
      for (const granularity of GRANULARITIES) {
        const allowedSet = ALLOWED_EPOCH_GROUPS[epoch][granularity];
        const res = advancedMaps.computeHybridTerritoryMap('modern', epoch, 'world', {
          granularity,
          worldScope: 'global',
          populations: datasets.MODERN_POPULATIONS,
          extraAncient: extendedCorpus.EXTENDED_ANCIENT_COHORTS,
          gridSize,
        });
        assert.ok(res.groups.length >= 4);
        for (const gKey of res.groupKeys) {
          assert.ok(
            allowedSet.has(gKey),
            `Global extended Hybrid ${epoch}/${granularity} leaked cross-epoch or purity-rejected group "${gKey}"`,
          );
        }
        for (let i = 0; i < res.landMask.length; i++) {
          if (res.landMask[i] === 1) {
            assert.ok(res.primaryIdx[i] >= 0, `Global extended Hybrid ${epoch}/${granularity} empty land cell ${i}`);
            assert.ok(Number.isFinite(res.primaryShare[i]));
          }
        }
      }
    }
  });

  it('audits People Group Territories and Predominant Y-DNA across all 8 scopes, all epochs, both granularities, and all 3 modern eras with zero NaN and valid land coverage', () => {
    const gridSize = { cols: 20, rows: 14 };
    const EXTENDED_BY_EPOCH = Object.fromEntries(
      ANCIENT_EPOCHS.map(ep => [
        ep,
        [
          ...extendedCorpus.EXTENDED_ANCIENT_COHORTS.filter(c => solver.cohortMatchesEpoch(c, ep)),
          {
            ...datasets.ANCIENT_COHORTS[0],
            id: `x_synthetic_terr_outlier_${ep}`,
            parentGroup: 'Synthetic Territory Outlier Parent',
            subgroup: 'Synthetic Territory Outlier Subgroup',
            epoch: ep,
            models: [],
          },
        ],
      ]),
    );

    // People Group Territories: 8 scopes x 4 ancient epochs x 2 granularities + 8 scopes x 3 modern eras x 2 granularities
    const PREHISTORIC_CB_EXTRAS = new Set(['Funnelbeaker (TRB)', 'Globular Amphora']);
    for (const scope of ALL_SCOPES) {
      const region = SCOPE_TO_REGION[scope];
      for (const granularity of GRANULARITIES) {
        for (const epoch of ANCIENT_EPOCHS) {
          const terr = territories.computePeopleGroupTerritories(epoch, granularity, region, {
            worldScope: scope,
            gridSize,
            extraAncient: EXTENDED_BY_EPOCH[epoch],
          });
          assert.ok(terr.groups.length >= 1, `Territories ${scope}/${epoch}/${granularity} emitted 0 groups`);
          const allowedTerr = ALLOWED_EPOCH_GROUPS[epoch][granularity];
          for (const grp of terr.groups) {
            const ok =
              allowedTerr.has(grp.key) || (epoch === 'copper_bronze' && PREHISTORIC_CB_EXTRAS.has(grp.key));
            assert.ok(
              ok,
              `Territories ${scope}/${epoch}/${granularity} leaked unapproved/legacy group "${grp.key}"`,
            );
          }
          assertFiniteFloatArray(terr.confidenceGrid, `Territories ${scope}/${epoch}/${granularity} confidenceGrid`);
          if (terr.channelGrids) {
            for (let g = 0; g < terr.channelGrids.length; g++) {
              assertFiniteFloatArray(
                terr.channelGrids[g],
                `Territories ${scope}/${epoch}/${granularity} channelGrids[${g}]`,
              );
            }
          }
          let assignedLand = 0;
          for (let i = 0; i < terr.landMask.length; i++) {
            const idx = terr.groupIndexGrid[i];
            assert.ok(idx >= -1 && idx < terr.groups.length, `Territories ${scope}/${epoch}/${granularity} bad idx ${idx}`);
            if (terr.landMask[i] === 1 && idx >= 0) assignedLand++;
          }
          assert.ok(assignedLand > 0, `Territories ${scope}/${epoch}/${granularity} assigned 0 land cells`);
        }

        for (const era of MODERN_ERAS) {
          const terr = territories.computePeopleGroupTerritories('modern', granularity, region, {
            worldScope: scope,
            populations: POPULATIONS_BY_ERA[era],
            gridSize,
          });
          assert.ok(terr.groups.length >= 1, `Territories ${scope}/modern/${era}/${granularity} emitted 0 groups`);
          assertFiniteFloatArray(terr.confidenceGrid, `Territories ${scope}/modern/${era}/${granularity} confidenceGrid`);
          let assignedLand = 0;
          for (let i = 0; i < terr.landMask.length; i++) {
            if (terr.landMask[i] === 1 && terr.groupIndexGrid[i] >= 0) assignedLand++;
          }
          assert.ok(assignedLand > 0, `Territories ${scope}/modern/${era}/${granularity} assigned 0 land cells`);
        }
      }
    }

    // Predominant Y-DNA across all 8 scopes x (4 ancient epochs + 3 modern eras) x macro, subclade & ancestral
    for (const scope of ALL_SCOPES) {
      const region = SCOPE_TO_REGION[scope];
      for (const yGran of ['macro', 'subclade', 'ancestral']) {
        for (const epoch of ANCIENT_EPOCHS) {
          const yMap = advancedMaps.computePredominantYdnaMap(epoch, region, {
            granularity: yGran,
            worldScope: scope,
            extraAncient: extendedCorpus.EXTENDED_ANCIENT_COHORTS,
            gridSize,
          });
          assert.ok(yMap.clades.length >= 1, `Predominant Y-DNA ${scope}/${epoch}/${yGran} emitted 0 clades`);
          assertFiniteFloatArray(yMap.primaryShare, `Y-DNA ${scope}/${epoch}/${yGran} primaryShare`);
          assertFiniteFloatArray(yMap.secondaryShare, `Y-DNA ${scope}/${epoch}/${yGran} secondaryShare`);
          for (let c = 0; c < yMap.channelGrids.length; c++) {
            assertFiniteFloatArray(yMap.channelGrids[c], `Y-DNA ${scope}/${epoch}/${yGran} channelGrids[${c}]`);
          }
          let emptyLand = 0;
          let totalLand = 0;
          for (let i = 0; i < yMap.landMask.length; i++) {
            if (yMap.landMask[i] === 1) {
              totalLand++;
              if (yMap.primaryIdx[i] < 0) emptyLand++;
            }
          }
          assert.ok(totalLand > 0);
          assert.equal(emptyLand, 0, `Predominant Y-DNA ${scope}/${epoch}/${yGran} left ${emptyLand} empty land cells`);
        }

        for (const era of MODERN_ERAS) {
          const yMap = advancedMaps.computePredominantYdnaMap('modern', region, {
            granularity: yGran,
            worldScope: scope,
            populations: POPULATIONS_BY_ERA[era],
            gridSize,
          });
          assert.ok(yMap.clades.length >= 1, `Predominant Y-DNA ${scope}/modern/${era}/${yGran} emitted 0 clades`);
          assertFiniteFloatArray(yMap.primaryShare, `Y-DNA ${scope}/modern/${era}/${yGran} primaryShare`);
          assertFiniteFloatArray(yMap.secondaryShare, `Y-DNA ${scope}/modern/${era}/${yGran} secondaryShare`);
          for (let c = 0; c < yMap.channelGrids.length; c++) {
            assertFiniteFloatArray(yMap.channelGrids[c], `Y-DNA ${scope}/modern/${era}/${yGran} channelGrids[${c}]`);
          }
          let emptyLand = 0;
          let totalLand = 0;
          for (let i = 0; i < yMap.landMask.length; i++) {
            if (yMap.landMask[i] === 1) {
              totalLand++;
              if (yMap.primaryIdx[i] < 0) emptyLand++;
            }
          }
          assert.ok(totalLand > 0);
          assert.equal(emptyLand, 0, `Predominant Y-DNA ${scope}/modern/${era}/${yGran} left ${emptyLand} empty land cells`);
        }
      }
    }
  });
});
