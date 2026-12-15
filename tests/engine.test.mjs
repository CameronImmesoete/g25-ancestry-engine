import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

import * as g25 from '../dist/index.js';
import * as extCorpus from '../dist/extendedCorpus.js';
import * as corpusShards from '../dist/corpusShards.js';
import { runCli } from '../bin/g25-cli.mjs';
import { handleMcpMessage } from '../bin/g25-mcp.mjs';
import { auditCodeHygiene } from '../scripts/check-code-hygiene.mjs';
import { scanLockfileRegistry, scanRepo, scanText } from '../scripts/check-public-leaks.mjs';
import { auditRepoPolicy, REQUIRED_CHECK_ALL_GATES, REQUIRED_DIRS, REQUIRED_FILES } from '../scripts/check-repo-policy.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function withTempDir(fn) {
  const dir = mkdtempSync(path.join(os.tmpdir(), 'g25-engine-test-'));
  try {
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe('Contract & schema invariants (manifest, corpus, citations, exports)', () => {
  it('validates manifest metadata and subpath exports', async () => {
    assert.equal(g25.G25_ENGINE_MANIFEST.packageName, 'g25-ancestry-engine');
    assert.equal(g25.G25_ENGINE_MANIFEST.mode, 'external-package');
    assert.equal(g25.G25_ENGINE_MANIFEST.targetRepositorySlug, 'CameronImmesoete/g25-ancestry-engine');
    assert.equal(
      g25.G25_ENGINE_MANIFEST.upstreamReference.commitSha,
      '4ff94ca6953b30257429405c1f1313372b09ad43',
    );

    const pkg = JSON.parse(readFileSync(path.join(REPO_ROOT, 'package.json'), 'utf8'));
    assert.equal(g25.G25_ENGINE_MANIFEST.version, '1.7.0');
    assert.equal(pkg.version, '1.7.0');
    assert.equal(g25.G25_ENGINE_MANIFEST.aadrProvenance.doi, '10.7910/DVN/FFIDCW');
    assert.equal(g25.G25_ENGINE_MANIFEST.aadrProvenance.md5, '548b011b4adbcd46f0ff66b957c59c3f');
    assert.equal(pkg.bin['g25-engine'], './bin/g25-cli.mjs');
    assert.equal(pkg.bin['g25-mcp'], './bin/g25-mcp.mjs');
    assert.deepEqual(Object.keys(pkg.dependencies ?? {}), []);
    assert.equal('EXTENDED_MODERN_POPULATIONS' in g25, false, 'core index.ts must not re-export extended corpus');
    assert.equal('EXTENDED_ANCIENT_COHORTS' in g25, false, 'core index.ts must not re-export extended corpus');
    assert.equal('loadRegionShard' in g25, false, 'core index.ts must not re-export regional shard loader');
    assert.equal('CORPUS_SHARD_MANIFEST' in g25, false, 'core index.ts must not re-export shard manifest');
    assert.equal('SHARD_MODERN_POPULATIONS' in g25, false, 'core index.ts must not re-export shard data');
    for (const reqSubpath of [
      './worldScopes',
      './extendedCorpus',
      './vectorCodec',
      './corpusShards',
      './shardEurope',
      './shardMena',
      './shardSouthAsia',
      './shardEastAsia',
      './shardSoutheastAsia',
      './shardSubSaharanAfrica',
      './shardAmericas',
    ]) {
      assert.ok(pkg.exports[reqSubpath], `package.json must export ${reqSubpath} subpath`);
    }
    for (const [subpath, target] of Object.entries(pkg.exports)) {
      const jsFull = path.join(REPO_ROOT, target.import);
      const dtsFull = path.join(REPO_ROOT, target.types);
      assert.ok(existsSync(jsFull), `missing built ESM output for ${subpath}: ${target.import}`);
      assert.ok(existsSync(dtsFull), `missing built .d.ts output for ${subpath}: ${target.types}`);
      const mod = await import(pathToFileURL(jsFull).href);
      assert.ok(mod && typeof mod === 'object', `failed to import ${subpath}`);
    }
  });

  it('verifies 435 strictly zero-overlap ancient cohorts across 5 epochs & 7 world regions, 89 zero-orphan DOIs, 190 modern anchors (incl. Iceland in Europe bounds & core Ashkenazi/Sephardic), 14 verified Historical Figures, and People Groups territories', () => {
    assert.equal(g25.ANCIENT_COHORTS.length, 435);
    assert.equal(g25.MODERN_POPULATIONS.length, 190);
    assert.equal(g25.G25_MODEL_PRESETS.length, 22);
    assert.equal(g25.WORLD_SCOPES.length, 8);
    assert.equal(g25.MAP_EPOCH_METADATA.length, 5);

    const euroEpochPresetIds = new Set([
      'copper_bronze_europe',
      'european_iron_age',
      'migration_period_europe',
      'medieval_europe',
    ]);
    const allEpochs = ['copper_bronze', 'iron_age', 'migration', 'medieval'];
    for (const c of g25.ANCIENT_COHORTS) {
      const matchedEp = allEpochs.filter(ep => g25.cohortMatchesEpoch(c, ep));
      assert.equal(matchedEp.length, 1, `Cohort ${c.id} must belong to exactly 1 chronological epoch (got ${JSON.stringify(matchedEp)})`);
      if (c.worldScope === 'europe') {
        const matched = c.models.filter(m => euroEpochPresetIds.has(m));
        assert.equal(matched.length, 1, `European cohort ${c.id} must belong to exactly 1 European epoch preset (got ${JSON.stringify(matched)})`);
      } else {
        const matchedEuro = c.models.filter(m => euroEpochPresetIds.has(m));
        assert.equal(matchedEuro.length, 0, `Non-European cohort ${c.id} must never pollute European epoch presets`);
      }
    }

    const germanic = g25.ANCIENT_COHORTS.filter(c => c.parentGroup === 'Germanic');
    assert.ok(germanic.length >= 61, `expected >= 61 Germanic cohorts, got ${germanic.length}`);
    const germanicSubgroups = new Set(germanic.map(c => c.subgroup));
    assert.equal(germanicSubgroups.size, 5);

    // Lusatian/Urnfield & Sintashta presence checks
    assert.ok(g25.ANCIENT_COHORTS.some(c => c.parentGroup === 'Lusatian & Urnfield' && c.models.includes('copper_bronze_europe')));
    assert.ok(g25.ANCIENT_COHORTS.some(c => c.parentGroup === 'Lusatian' && c.models.includes('european_iron_age')));
    assert.ok(g25.ANCIENT_COHORTS.filter(c => c.subgroup === 'Sintashta Steppe BA').length >= 2);

    // Modern Icelandic inside widened Europe bounds with verified Helgason 2000 Y-DNA
    const iceland = g25.MODERN_POPULATIONS.find(p => p.id === 'mod_icelandic');
    assert.ok(iceland, 'mod_icelandic must exist');
    const euBounds = g25.MAP_REGION_BOUNDS.europe;
    assert.ok(iceland.lon >= euBounds.minLon && iceland.lon <= euBounds.maxLon && iceland.lat >= euBounds.minLat && iceland.lat <= euBounds.maxLat, 'Iceland must sit inside Europe map bounds');
    assert.equal(g25.resolveHaplogroupCitation('helgason2000')?.id, 'helgason2000');

    // Verified 14 Historical Figures + zero-orphan HISTORICAL_FIGURE_CITATIONS
    assert.equal(g25.HISTORICAL_FIGURES.length, 14);
    assert.ok(g25.HISTORICAL_FIGURES.some(f => f.id === 'hist_beethoven'));
    assert.ok(g25.HISTORICAL_FIGURES.some(f => f.id === 'hist_otzi'));
    assert.ok(g25.HISTORICAL_FIGURES.some(f => f.id === 'hist_bela_iii'));
    const usedHistCits = new Set();
    for (const fig of g25.HISTORICAL_FIGURES) {
      assert.equal(fig.coords.length, g25.G25_DIMENSIONS);
      assert.ok(fig.coords.every(Number.isFinite));
      const hcit = g25.HISTORICAL_FIGURE_CITATIONS[fig.citationId];
      assert.ok(hcit, `missing historical citation ${fig.citationId}`);
      assert.match(hcit.url, /^https:\/\/doi\.org\/10\./);
      usedHistCits.add(fig.citationId);
    }
    assert.deepEqual([...usedHistCits].sort(), Object.keys(g25.HISTORICAL_FIGURE_CITATIONS).sort());

    const usedCitations = new Set();
    const cohortIds = new Set();
    const validSubclades = new Set(g25.HAPLOGROUP_SUBCLADE_KEY.map(k => k.id));
    for (const cohort of g25.ANCIENT_COHORTS) {
      assert.ok(!cohortIds.has(cohort.id), `duplicate cohort id ${cohort.id}`);
      cohortIds.add(cohort.id);
      assert.equal(cohort.coords.length, g25.G25_DIMENSIONS);
      assert.ok(cohort.coords.every(Number.isFinite));
      assert.ok(cohort.n >= 1);
      assert.ok(cohort.lat >= -90 && cohort.lat <= 90, `invalid ancient lat on ${cohort.id}`);
      assert.ok(cohort.lon >= -180 && cohort.lon <= 180, `invalid ancient lon on ${cohort.id}`);
      const cit = g25.G25_CITATIONS[cohort.citationId];
      assert.ok(cit, `missing citation ${cohort.citationId} for ${cohort.id}`);
      assert.match(cit.url, /^https:\/\/doi\.org\/10\./);
      usedCitations.add(cohort.citationId);
      if (cohort.ySubcladeShares) {
        for (const k of Object.keys(cohort.ySubcladeShares)) {
          assert.ok(validSubclades.has(k), `unknown ancient Y subclade ${k} on ${cohort.id}`);
        }
      }
    }

    for (const c of extCorpus.EXTENDED_ANCIENT_COHORTS) {
      assert.ok(g25.G25_CITATIONS[c.citationId], `missing extended ancient citation ${c.citationId} for ${c.id}`);
      usedCitations.add(c.citationId);
    }
    for (const m of extCorpus.EXTENDED_MODERN_POPULATIONS) {
      assert.ok(m.citationId && g25.G25_CITATIONS[m.citationId], `missing extended modern citation ${m.citationId} for ${m.id}`);
      usedCitations.add(m.citationId);
    }

    const definedCitations = Object.keys(g25.G25_CITATIONS);
    assert.equal(definedCitations.length, 251);
    assert.deepEqual([...usedCitations].sort(), [...definedCitations].sort(), 'zero orphan G25_CITATIONS');

    // People Groups territorial horizons across all 5 epochs in parent & subgroup modes + non-erasure & WCAG AA >= 4.5:1
    const hexToRelLum = hex => {
      const n = parseInt(hex.slice(1), 16);
      const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
    };
    const contrastRatio = (a, b) => {
      const l1 = hexToRelLum(a);
      const l2 = hexToRelLum(b);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    };
    for (const ep of ['copper_bronze', 'iron_age', 'migration', 'medieval', 'modern']) {
      for (const gran of ['parent', 'subgroup']) {
        const terr = g25.computePeopleGroupTerritories(ep, gran, 'europe', { gridSize: { cols: 64, rows: 42 } });
        assert.ok(terr.groups.length >= 6, `expected >= 6 territory groups for ${ep}/${gran}, got ${terr.groups.length}`);
        assert.ok(terr.boundaries.length > 0, `expected separating boundaries for ${ep}/${gran}`);
        assert.equal(terr.groupIndexGrid.length, 64 * 42);
        for (const grp of terr.groups) {
          assert.ok(contrastRatio(grp.color, grp.ink) >= 4.5, `WCAG AA failed on territory swatch ${grp.key}: ${grp.color}/${grp.ink}`);
        }
      }
    }
    // Non-erasure regressions: sparse groups must own land cells at their own sites
    const cbTerr = g25.computePeopleGroupTerritories('copper_bronze', 'parent', 'europe', { gridSize: { cols: 120, rows: 80 } });
    assert.ok((cbTerr.groups.find(g => g.key === 'Lusatian & Urnfield')?.cellCount ?? 0) > 0, 'Lusatian & Urnfield must not be erased');
    const migTerr = g25.computePeopleGroupTerritories('migration', 'parent', 'europe', { gridSize: { cols: 120, rows: 80 } });
    assert.ok((migTerr.groups.find(g => g.key === 'Avar & Steppe')?.cellCount ?? 0) > 0, 'Avar & Steppe must not be erased');
    assert.ok((migTerr.groups.find(g => g.key === 'Celtic')?.cellCount ?? 0) > 0, 'Sub-Roman Celtic must not be erased');
    // Centroid hygiene regressions: med_cen_hu_magyar separated from Medieval Central Euro & fin_ru_semiluk_ia in Slavic
    assert.equal(g25.ANCIENT_COHORTS.find(c => c.id === 'med_cen_hu_magyar')?.parentGroup, 'Medieval Steppe / Magyar');
    assert.equal(g25.ANCIENT_COHORTS.find(c => c.id === 'fin_ru_semiluk_ia')?.parentGroup, 'Slavic');

    // Every cohort in every model preset must appear in that preset's parentOrder and subgroupOrder
    for (const preset of g25.G25_MODEL_PRESETS) {
      const pSet = new Set(preset.parentOrder);
      const sSet = new Set(preset.subgroupOrder);
      for (const c of g25.ANCIENT_COHORTS.filter(x => x.models.includes(preset.id))) {
        assert.ok(pSet.has(c.parentGroup), `preset ${preset.id} parentOrder missing ${c.parentGroup} (${c.id})`);
        assert.ok(sSet.has(c.subgroup), `preset ${preset.id} subgroupOrder missing ${c.subgroup} (${c.id})`);
      }
    }

    // Specific ancient Y-DNA integrity checks
    const nuragic = g25.ANCIENT_COHORTS.find(c => c.id === 'ita_sar_nuragic');
    assert.ok(nuragic && nuragic.ySubcladeShares['I2a1a-M26'] > 0.5 && nuragic.ySubcladeShares['G2a'] > 0.3);
    const chCw = g25.ANCIENT_COHORTS.find(c => c.id === 'cb_cw_ch_alps');
    assert.ok(chCw && chCw.ySubcladeShares['R1b-Other'] > 0.3 && !chCw.ySubcladeShares['Other']);

    const balkanCountries = new Set([
      'Serbia', 'Croatia', 'Bosnia & Herzegovina', 'Montenegro',
      'Albania', 'Romania', 'Bulgaria', 'North Macedonia', 'Greece',
    ]);
    const modernIds = new Set();
    for (const mod of g25.MODERN_POPULATIONS) {
      assert.ok(!modernIds.has(mod.id), `duplicate modern id ${mod.id}`);
      modernIds.add(mod.id);
      assert.equal(mod.coords.length, g25.G25_DIMENSIONS);
      assert.ok(mod.coords.every(Number.isFinite));
      assert.ok(mod.lat >= -90 && mod.lat <= 90);
      assert.ok(mod.lon >= -180 && mod.lon <= 180);
      assert.ok(mod.ySubcladeShares && Object.keys(mod.ySubcladeShares).length > 0);
      for (const k of Object.keys(mod.ySubcladeShares)) {
        assert.ok(validSubclades.has(k), `unknown modern Y subclade ${k} on ${mod.id}`);
      }
      if (balkanCountries.has(mod.country)) {
        const nordicY =
          (mod.ySubcladeShares['I1-M253'] ?? 0) +
          (mod.ySubcladeShares['R1b-U106'] ?? 0) +
          (mod.ySubcladeShares['R1a-Z284'] ?? 0);
        assert.ok(nordicY < 0.2, `Balkan anchor ${mod.id} has anomalous Nordic Y-DNA ${nordicY}`);
      }
    }

    // Specific regression checks: mod_serb, I2a2a-M223 vs I2a1a-M26 split, Americas/East Asia
    const serb = g25.MODERN_POPULATIONS.find(p => p.id === 'mod_serb');
    assert.ok(serb && (serb.ySubcladeShares['I2a-L621'] ?? 0) >= 0.35);
    const sard = g25.MODERN_POPULATIONS.find(p => p.id === 'mod_it_sar');
    assert.ok(sard && (sard.ySubcladeShares['I2a1a-M26'] ?? 0) >= 0.35 && !sard.ySubcladeShares['I2a2a-M223']);
    const lowerSaxony = g25.MODERN_POPULATIONS.find(p => p.id === 'mod_de_ni');
    assert.ok(lowerSaxony && (lowerSaxony.ySubcladeShares['I2a2a-M223'] ?? 0) >= 0.1);
    const maya = g25.MODERN_POPULATIONS.find(p => p.id === 'mod_maya');
    assert.ok(maya && (maya.ySubcladeShares['Q-M3'] ?? 0) >= 0.8);
    const han = g25.MODERN_POPULATIONS.find(p => p.id === 'mod_han');
    assert.ok(han && (han.ySubcladeShares['O2-M122'] ?? 0) >= 0.5);
  });
});

describe('Parser unit, adversarial security, and latency tests', () => {
  it('parses CSV, TSV, semicolon European decimal comma, whitespace, BOM, and Unicode minus cleanly', () => {
    const sample = g25.MODERN_POPULATIONS[0];
    const csvLine = g25.formatG25Line(sample.display, sample.coords, 6);
    const parsedCsv = g25.parseG25Coordinates(`\ufeff${csvLine}\n# comment line\n`);
    assert.equal(parsedCsv.errors.length, 0);
    assert.equal(parsedCsv.samples.length, 1);
    assert.equal(parsedCsv.unscaledWarning, false);

    // Tab-separated + Unicode minus sign
    const tsvLine = `TabSample\t${sample.coords.map(v => v.toFixed(5).replace('-', '\u2212')).join('\t')}`;
    const parsedTsv = g25.parseG25Coordinates(tsvLine);
    assert.equal(parsedTsv.errors.length, 0);
    assert.equal(parsedTsv.samples[0].label, 'TabSample');

    // Semicolon + European decimal comma + dotted label
    const euroLine = `Sample_v1.2;${sample.coords.map(v => v.toFixed(5).replace('.', ',')).join(';')}`;
    const parsedEuro = g25.parseG25Coordinates(euroLine);
    assert.equal(parsedEuro.errors.length, 0);
    assert.equal(parsedEuro.samples[0].label, 'Sample_v1.2');
    assert.ok(Math.abs(parsedEuro.samples[0].coords[0] - sample.coords[0]) < 1e-4);

    // Whitespace with leading numeric label token
    const wsLine = `123 German_Test ${sample.coords.map(v => v.toFixed(5)).join(' ')}`;
    const parsedWs = g25.parseG25Coordinates(wsLine);
    assert.equal(parsedWs.errors.length, 0);
    assert.equal(parsedWs.samples[0].label, '123 German_Test');

    // Diacritic folding + norm helper
    assert.equal(g25.foldSearchText('La Tène / Oberösterreich'), 'la tene / oberosterreich');
    assert.ok(g25.vectorNorm(sample.coords) > g25.SCALED_NORM_MIN_THRESHOLD);
  });

  it('rejects malformed dimensions, invalid numbers, non-finite values, unscaled vectors, and resists ReDoS + cap exhaustion', () => {
    const sample = g25.MODERN_POPULATIONS[0];
    assert.equal(g25.parseG25Coordinates('   ').errors[0].code, 'empty');
    assert.equal(g25.parseG25Coordinates('Short,0.1,0.2,0.3').errors[0].code, 'wrong_dimension');

    const extraCol = `MySample,0.999999,${sample.coords.map(v => v.toFixed(5)).join(',')}`;
    const parsedExtra = g25.parseG25Coordinates(extraCol);
    assert.equal(parsedExtra.samples.length, 0);
    assert.equal(parsedExtra.errors[0].code, 'wrong_dimension');
    assert.equal(parsedExtra.errors[0].count, 26);

    assert.equal(
      g25.parseG25Coordinates(`BadNum,${new Array(24).fill('0.01').join(',')},abc`).errors[0].code,
      'invalid_number',
    );
    assert.equal(
      g25.parseG25Coordinates(`NonFin,${new Array(24).fill('0.01').join(',')},NaN`).errors[0].code,
      'non_finite',
    );

    const tinyLine = `UnscaledTest,${new Array(25).fill('0.005').join(',')}`;
    const parsedTiny = g25.parseG25Coordinates(tinyLine);
    assert.equal(parsedTiny.unscaledWarning, true);
    assert.equal(parsedTiny.samples[0].looksUnscaled, true);

    // ReDoS linear-time guard: 40,000 quotes must complete in < 100 ms
    const t0 = performance.now();
    const redosRes = g25.parseG25Coordinates(`a${'"'.repeat(40_000)}b`);
    const elapsedMs = performance.now() - t0;
    assert.ok(elapsedMs < 100, `cleanCell took ${elapsedMs.toFixed(1)} ms on 40k quotes`);
    assert.equal(redosRes.samples.length, 0);

    // Sample cap guard (> MAX_PARSED_SAMPLES)
    const manyValid = Array.from({ length: g25.MAX_PARSED_SAMPLES + 25 }, (_, i) =>
      g25.formatG25Line(`S_${i}`, sample.coords, 4),
    ).join('\n');
    const capped = g25.parseG25Coordinates(manyValid);
    assert.equal(capped.samples.length, g25.MAX_PARSED_SAMPLES);
  });
});

describe('Simplex solver, Ghost subtraction, empirical parity, and property-based invariants', () => {
  it('verifies determinism, self-recovery, ADC penalty, Closest Populations, prototype safety, and latency budget', () => {
    const target = g25.MODERN_POPULATIONS.find(p => p.id === 'mod_de_ni');
    assert.ok(target);

    const subPreset = g25.buildPresetSources('european_iron_age', 'subgroup');
    // Warm up JIT once before timing the 120-cohort 16x500 simplex solver
    const fitA = g25.fitAdmixture(subPreset.sources, target.coords, target.display, 0, subPreset.groupOrder);
    const t0 = performance.now();
    const fitB = g25.fitAdmixture(subPreset.sources, target.coords, target.display, 0, subPreset.groupOrder);
    const fitMs = performance.now() - t0;
    assert.ok(fitMs < 350, `fitAdmixture took ${fitMs.toFixed(1)} ms (ceiling 350 ms)`);
    assert.equal(fitA.distance, fitB.distance);
    assert.deepEqual(fitA.shares, fitB.shares);

    // Source serialization round-trip and plain-text report export
    const serialized = g25.serializeSourcesToText(subPreset.sources.slice(0, 5));
    assert.equal(g25.parseG25Coordinates(serialized).samples.length, 5);
    const refs = g25.buildDefaultReferenceList();
    const closestMod = g25.computeClosestPopulations(target.coords, refs, { period: 'modern', limit: 5 });
    const closestAnc = g25.computeClosestPopulations(target.coords, refs, { period: 'ancient', query: 'Denmark', limit: 5 });
    assert.equal(closestMod.length, 5);
    assert.ok(closestAnc.length > 0);
    const report = g25.formatTextReport(fitA, 'European Iron Age', 'subgroup', closestMod, closestAnc, null);
    assert.ok(report.includes('Target:') && report.includes('Distance:'));

    // ADC penalty shifts solution and keeps simplex conservation
    const fitAdc = g25.fitAdmixture(subPreset.sources, target.coords, target.display, 0.5, subPreset.groupOrder);
    const adcSum = fitAdc.shares.reduce((s, r) => s + r.share, 0);
    assert.ok(Math.abs(adcSum - 1) < 1e-9);
    assert.ok(fitAdc.distance >= fitA.distance - 1e-6);

    // Exact self-recovery
    const s0 = subPreset.sources[0];
    const s1 = subPreset.sources.find(s => s.group !== s0.group);
    assert.ok(s1);
    const selfFit = g25.fitAdmixture([s0, s1], s0.coords, s0.label, 0);
    assert.ok(selfFit.distance < 1e-6);

    // Prototype-pollution group keys must not corrupt Object.prototype or crash
    const protoSources = [
      { id: 'p1', label: '__proto__:A', group: '__proto__', coords: s0.coords },
      { id: 'p2', label: 'constructor:B', group: 'constructor', coords: s1.coords },
      { id: 'p3', label: 'toString:C', group: 'toString', coords: target.coords },
    ];
    const protoFit = g25.fitAdmixture(protoSources, target.coords, 'Target', 0);
    assert.ok(Math.abs(protoFit.shares.reduce((acc, r) => acc + r.share, 0) - 1) < 1e-9);

    // Closest populations sorted ascending
    const closest = g25.computeClosestPopulations(target.coords, refs, { limit: 10 });
    assert.equal(closest.length, 10);
    for (let i = 1; i < closest.length; i++) {
      assert.ok(closest[i].distance >= closest[i - 1].distance);
    }

    // Custom comparison group add/subtract + baseline redistribution diffing (e.g. removing Hellenic, adding Bell Beaker)
    const parentCatalog = g25.listAvailableGroups('parent');
    const subCatalog = g25.listAvailableGroups('subgroup');
    assert.ok(parentCatalog.some(g => g.group === 'Hellenic' && g.cohortCount >= 1));
    assert.ok(parentCatalog.some(g => g.group === 'Bell Beaker' && g.cohortCount >= 1));
    assert.ok(subCatalog.some(g => g.group === 'Classical & Hellenistic Greek'));

    const greek = g25.MODERN_POPULATIONS.find(p => p.id === 'mod_gr_cmac') ?? target;
    const basePreset = g25.buildPresetSources('european_iron_age', 'parent');
    const baselineFit = g25.fitAdmixture(basePreset.sources, greek.coords, greek.display, 0, basePreset.groupOrder);
    const customBundle = g25.buildCustomPresetSources('european_iron_age', 'parent', {
      excludedGroups: ['Hellenic'],
      addedGroups: ['Bell Beaker'],
    });
    assert.ok(!customBundle.activeGroups.includes('Hellenic'));
    assert.ok(customBundle.removedGroups.includes('Hellenic'));
    assert.ok(customBundle.activeGroups.includes('Bell Beaker'));
    assert.ok(customBundle.addedGroups.includes('Bell Beaker'));
    assert.ok(customBundle.sources.every(s => s.group !== 'Hellenic'));
    assert.ok(customBundle.sources.some(s => s.group === 'Bell Beaker'));

    const customFit = g25.fitAdmixture(
      customBundle.sources,
      greek.coords,
      greek.display,
      0,
      customBundle.groupOrder,
    );
    const diff = g25.compareAdmixtureFits(baselineFit, customFit);
    const hellenicDelta = diff.deltas.find(d => d.group === 'Hellenic');
    const bbDelta = diff.deltas.find(d => d.group === 'Bell Beaker');
    assert.ok(hellenicDelta && hellenicDelta.status === 'removed' && hellenicDelta.customShare === 0);
    assert.ok(bbDelta && bbDelta.status === 'added' && bbDelta.baselineShare === 0);
    // Conservation of total probability mass: sum of all deltas must equal 0
    const deltaSum = diff.deltas.reduce((acc, d) => acc + d.deltaShare, 0);
    assert.ok(Math.abs(deltaSum) < 1e-9, `expected delta sum ~0, got ${deltaSum}`);

    // Custom cohorts scoping & non-phantom duplicate cohort guard in buildCustomPresetSources
    const tinyCohort = g25.ANCIENT_COHORTS.find(c => c.models.includes('european_iron_age'));
    assert.ok(tinyCohort);
    const scoped = g25.buildCustomPresetSources('european_iron_age', 'parent', {}, [tinyCohort]);
    assert.equal(scoped.sources.length, 1);
    assert.deepEqual(scoped.activeGroups, [tinyCohort.parentGroup]);
    const dupAttempt = g25.buildCustomPresetSources(
      'european_iron_age',
      'parent',
      { addedGroups: ['NonexistentGroup'] },
      [tinyCohort],
    );
    assert.deepEqual(dupAttempt.addedGroups, []);
  });

  it('verifies Ghost subtraction algebraic identity, zero sub-0.05% drift, and fail-closed errors', () => {
    const balkanPreset = g25.buildPresetSources('balkan_mediterranean_ia', 'parent');
    const serb = g25.MODERN_POPULATIONS.find(p => p.id === 'mod_serb');
    assert.ok(serb);
    const baseFit = g25.fitAdmixture(balkanPreset.sources, serb.coords, serb.display, 0, balkanPreset.groupOrder);
    const ghost = g25.computeGhostProfile(balkanPreset.sources, baseFit, serb.coords, 'Slavic', 0);
    assert.equal(ghost.ok, true);
    if (ghost.ok) {
      const removed = new Array(25).fill(0);
      for (const sw of baseFit.sampleWeights) {
        if (sw.sample.group === 'Slavic') {
          for (let k = 0; k < 25; k++) removed[k] += sw.weight * sw.sample.coords[k];
        }
      }
      for (let k = 0; k < 25; k++) {
        const reconstructed = (1 - ghost.subtractedShare) * ghost.ghostCoords[k] + removed[k];
        assert.ok(Math.abs(reconstructed - serb.coords[k]) < 1e-12);
      }
    }

    // Austrian Punic-Levantine zero-drift regression
    const parentPreset = g25.buildPresetSources('european_iron_age', 'parent');
    const austrian = g25.MODERN_POPULATIONS.find(p => p.id === 'mod_austrian');
    assert.ok(austrian);
    const euroFit = g25.fitAdmixture(parentPreset.sources, austrian.coords, austrian.display, 0, parentPreset.groupOrder);
    const punicShare = euroFit.shares.find(s => s.group === 'Punic-Levantine')?.share ?? 0;
    if (punicShare >= 0.005) {
      const punicGhost = g25.computeGhostProfile(parentPreset.sources, euroFit, austrian.coords, 'Punic-Levantine', 0);
      assert.equal(punicGhost.ok, true);
      if (punicGhost.ok) assert.ok(Math.abs(punicGhost.subtractedShare - punicShare) < 1e-12);
    }

    // Fail-closed error codes
    const missing = g25.computeGhostProfile(balkanPreset.sources, baseFit, serb.coords, 'NoSuchGroup', 0);
    assert.equal(missing.ok, false);
    if (!missing.ok) assert.equal(missing.reason, 'group_missing');

    const s0 = parentPreset.sources[0];
    const s1 = parentPreset.sources.find(s => s.group !== s0.group);
    assert.ok(s1);
    const selfFit = g25.fitAdmixture([s0, s1], s0.coords, s0.label, 0);
    const tooLarge = g25.computeGhostProfile([s0, s1], selfFit, s0.coords, s0.group, 0);
    assert.equal(tooLarge.ok, false);
    if (!tooLarge.ok) assert.equal(tooLarge.reason, 'share_too_large');
    const tooSmall = g25.computeGhostProfile([s0, s1], selfFit, s0.coords, s1.group, 0);
    assert.equal(tooSmall.ok, false);
    if (!tooSmall.ok) assert.equal(tooSmall.reason, 'share_too_small');
  });

  it('reproduces WP-2026-02 empirical Germanic vs Gaulish benchmark and Bell Beaker collinearity sweep', () => {
    const findAnc = id => {
      const c = g25.ANCIENT_COHORTS.find(x => x.id === id);
      assert.ok(c, `missing ${id}`);
      return c.coords;
    };
    const trb = findAnc('pre_trb_sweden');
    const cw = g25.averageVectors([findAnc('pre_cw_germany'), findAnc('pre_cw_sweden_bac')]);
    const bb = g25.averageVectors([findAnc('pre_bb_netherlands'), findAnc('pre_bb_bavaria')]);
    const ng = g25.averageVectors([findAnc('ger_n_dk_jutland'), findAnc('ger_n_dk_zealand'), findAnc('ger_n_se_oland')]);
    const gaul = g25.averageVectors([findAnc('cel_g_fr_grandest_i'), findAnc('cel_g_fr_hauts_i'), findAnc('cel_g_fr_bourgogne')]);
    const twoSources = [
      { id: 'ng', label: 'NG:ref', group: 'North Germanic', coords: ng },
      { id: 'gaul', label: 'Gaul:ref', group: 'Gaulish', coords: gaul },
    ];

    const expectedSweep = [
      [10, 11.4],
      [25, 19.8],
      [40, 28.4],
      [55, 36.8],
      [70, 45.2],
    ];
    for (const [bbPct, expectedGaul] of expectedSweep) {
      const tW = 0.16;
      const bW = bbPct / 100;
      const cW = 1 - tW - bW;
      const synth = Array.from({ length: 25 }, (_, k) => tW * trb[k] + cW * cw[k] + bW * bb[k]);
      const fit = g25.fitAdmixture(twoSources, synth, `BB_${bbPct}`, 0, ['North Germanic', 'Gaulish']);
      const gaulPct = Number(((fit.shares.find(s => s.group === 'Gaulish')?.share ?? 0) * 100).toFixed(1));
      assert.equal(gaulPct, expectedGaul, `BB=${bbPct}% expected Gaulish ${expectedGaul}%, got ${gaulPct}%`);
    }

    // All 13 real ancient & modern WP-2026-02 benchmark rows (total 18 rows with 5 synthetic sweep rows above)
    const realRows = [
      ['ger_n_dk_jutland', 98.4, 1.6, 0.0064],
      ['ger_wn_de_drantum', 75.8, 24.2, 0.0239],
      ['ger_wn_nl_midlum', 83.8, 16.2, 0.0123],
      ['ger_wr_nl_valkenburg', 87.0, 13.0, 0.0162],
      ['ger_we_de_brucken', 88.4, 11.6, 0.0108],
      ['ger_we_de_niederstotzingen', 75.4, 24.6, 0.0219],
      ['ger_wr_de_altinden_w', 12.8, 87.2, 0.0202],
      ['mod_de_sh', 75.0, 25.0, 0.0122],
      ['mod_de_ni', 65.8, 34.2, 0.015],
      ['mod_dutch', 59.8, 40.2, 0.0127],
      ['mod_de_nrw', 54.6, 45.4, 0.0154],
      ['mod_de_bw', 36.0, 64.0, 0.0208],
      ['mod_de_by', 45.8, 54.2, 0.0217],
    ];
    for (const [id, expNg, expGaul, expDist] of realRows) {
      const anc = g25.ANCIENT_COHORTS.find(c => c.id === id);
      const mod = g25.MODERN_POPULATIONS.find(p => p.id === id);
      const vec = anc?.coords ?? mod?.coords;
      assert.ok(vec, `missing benchmark vector ${id}`);
      const fit = g25.fitAdmixture(twoSources, vec, id, 0, ['North Germanic', 'Gaulish']);
      const ngPct = Number(((fit.shares.find(s => s.group === 'North Germanic')?.share ?? 0) * 100).toFixed(1));
      const gaulPct = Number(((fit.shares.find(s => s.group === 'Gaulish')?.share ?? 0) * 100).toFixed(1));
      assert.equal(ngPct, expNg, `${id} NG% drift`);
      assert.equal(gaulPct, expGaul, `${id} Gaul% drift`);
      assert.ok(Math.abs(Number(fit.distance.toFixed(4)) - expDist) <= 0.0001, `${id} distance drift`);
    }
  });

  it('satisfies property-based simplex invariants across 30 deterministic random convex targets', () => {
    const preset = g25.buildPresetSources('germanic_celtic_contact', 'parent');
    const pool = preset.sources.slice(0, 12);
    let seed = 0x5eed1234;
    const nextRand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 0x100000000;
    };

    for (let trial = 0; trial < 30; trial++) {
      const rawWeights = pool.map(() => nextRand());
      const wSum = rawWeights.reduce((a, b) => a + b, 0);
      const weights = rawWeights.map(w => w / wSum);
      const target = Array.from({ length: 25 }, (_, k) =>
        pool.reduce((acc, s, i) => acc + weights[i] * s.coords[k], 0),
      );
      const fit = g25.fitAdmixture(pool, target, `Rand_${trial}`, 0);
      assert.ok(Number.isFinite(fit.distance) && fit.distance >= 0 && fit.distance < 0.01);
      const total = fit.shares.reduce((a, b) => a + b.share, 0);
      assert.ok(Math.abs(total - 1) < 1e-9);
      for (const sh of fit.shares) assert.ok(sh.share >= 0 && Number.isFinite(sh.share));
    }
  });
});

describe('25D Jacobi PCA, Ordinary Kriging, Natural Earth land mask, and latency ceilings', () => {
  it('computes orthonormal 4-axis PCA within 100 ms and projects points accurately', () => {
    const allModern = g25.MODERN_POPULATIONS.map(p => p.coords);
    const t0 = performance.now();
    const pca = g25.fitPcaModel(allModern);
    const pcaMs = performance.now() - t0;
    assert.ok(pcaMs < 100, `fitPcaModel took ${pcaMs.toFixed(1)} ms (ceiling 100 ms)`);
    assert.equal(pca.components.length, 4);
    assert.ok(pca.variancePct[0] >= pca.variancePct[1] && pca.variancePct[1] >= pca.variancePct[2]);

    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        let dot = 0;
        for (let k = 0; k < 25; k++) dot += pca.components[i][k] * pca.components[j][k];
        assert.ok(Math.abs(dot - (i === j ? 1 : 0)) < 1e-9);
      }
    }

    const projected = g25.projectG25ToPca(allModern[0], pca);
    assert.equal(projected.length, 4);
    assert.ok(projected.every(Number.isFinite));
  });

  it('verifies Ordinary Kriging exactness, Natural Earth point-in-polygon, contours, color ramps, and latency budget', () => {
    const toyAnchors = [
      { lon: 5, lat: 52, distance: 0.015 },
      { lon: 10, lat: 54, distance: 0.022 },
      { lon: 15, lat: 48, distance: 0.041 },
      { lon: 2, lat: 46, distance: 0.033 },
    ];
    for (const a of toyAnchors) {
      const est = g25.evaluateOrdinaryKrigingAtPoint(a.lon, a.lat, toyAnchors);
      assert.ok(Math.abs(est - a.distance) < 1e-6);
    }

    const polys = g25.indexPolygons(g25.polygonsForRegion('europe'));
    assert.equal(g25.isPointOnLand(13.4, 52.5, polys), true, 'Berlin should be on land');
    assert.equal(g25.isPointOnLand(-20, 48, polys), false, 'North Atlantic should be water');

    const target = g25.MODERN_POPULATIONS[0].coords;
    const t0 = performance.now();
    const grid = g25.computeKrigingHeatmap(target, 'europe', 0.1, g25.MODERN_POPULATIONS, { cols: 64, rows: 44 });
    const krigMs = performance.now() - t0;
    assert.ok(krigMs < 250, `computeKrigingHeatmap took ${krigMs.toFixed(1)} ms (ceiling 250 ms)`);
    assert.ok(grid.contours.length > 20);

    // Determinism across repeated calls
    const grid2 = g25.computeKrigingHeatmap(target, 'europe', 0.1, g25.MODERN_POPULATIONS, { cols: 64, rows: 44 });
    assert.equal(grid2.contours.length, grid.contours.length);
    assert.equal(grid2.values[100], grid.values[100]);

    for (const region of ['europe', 'mediterranean', 'world']) {
      assert.ok(g25.polygonsForRegion(region).length > 0);
    }
    for (const ramp of ['standard', 'bold', 'viridis', 'toString', 'constructor']) {
      for (const t of [0, 0.25, 0.5, 0.75, 1]) {
        const [r, g, b] = g25.sampleHeatmapColor(t, ramp);
        assert.ok(r >= 0 && r <= 255 && g >= 0 && g <= 255 && b >= 0 && b <= 255);
      }
    }
    const safeProtoRegion = g25.computeKrigingHeatmap(target, 'toString', 0.1, g25.MODERN_POPULATIONS, { cols: 16, rows: 12 });
    assert.equal(safeProtoRegion.region, 'europe');

    // Iron Age Kriging mode with subgroup granularity and exclusion filter
    const iaGrid = g25.computeEpochKrigingHeatmap(target, 'iron_age', 'europe', 0.1, {
      granularity: 'subgroup',
      excludedGroups: ['Classical & Hellenistic Greek'],
      gridSize: { cols: 64, rows: 44 },
    });
    assert.equal(iaGrid.epoch, 'iron_age');
    assert.ok(iaGrid.anchors.length >= 100, `expected >=100 Europe IA anchors, got ${iaGrid.anchors.length}`);
    assert.ok(iaGrid.anchors.every(a => a.subgroup !== 'Classical & Hellenistic Greek'));
    assert.ok(iaGrid.contours.length > 10);

    // Composable group-mix synthesis (65% North Germanic + 35% Gaulish) + Modern mix
    const iaMix = g25.buildCompositeGroupVector(
      [
        { group: 'North Germanic', weight: 65 },
        { group: 'Gaulish (La Tene)', weight: 35 },
      ],
      'iron_age',
      'subgroup',
    );
    assert.ok(iaMix && iaMix.coords.length === 25 && iaMix.coords.every(Number.isFinite));
    assert.ok(Math.abs(iaMix.normalizedWeights.reduce((a, b) => a + b.weight, 0) - 1) < 1e-9);
    const modMix = g25.buildCompositeGroupVector(
      [
        { group: 'Germanic', weight: 50 },
        { group: 'Romance', weight: 50 },
      ],
      'modern',
    );
    assert.ok(modMix && modMix.coords.length === 25);
    const modSubMix = g25.buildCompositeGroupVector(
      [
        { group: 'North Germanic (Scandinavian)', weight: 60 },
        { group: 'Italo-Romance & Sardinian', weight: 40 },
      ],
      'modern',
      'subgroup',
    );
    assert.ok(modSubMix && modSubMix.coords.length === 25);
    assert.equal(g25.buildCompositeGroupVector([], 'iron_age'), null);

    // Ancestry pie breakdowns across both Modern and Iron Age map epochs
    const modPies = g25.computeMapAncestryPies('modern', 'iron_age', 'europe', {
      granularity: 'parent',
      excludedGroups: ['Hellenic'],
    });
    assert.ok(modPies.length >= 100);
    for (const pt of modPies.slice(0, 15)) {
      const s = pt.slices.reduce((a, x) => a + x.share, 0);
      assert.ok(s > 0.95 && s <= 1.01, `pie slices sum ${s} on ${pt.id}`);
      assert.ok(pt.slices.every(x => x.key !== 'Hellenic'));
    }
    const iaPies = g25.computeMapAncestryPies('iron_age', 'modern', 'europe');
    assert.ok(iaPies.length >= 100);

    // Y-DNA macro & deep subclade key (25 subclades with I2a2a-M223 vs I2a1a-M26 split, Eupedia colors, WCAG >= 4.5:1)
    const u106 = g25.getHaplogroupEntry('R1b-U106');
    assert.ok(u106 && u106.synonyms.includes('S21') && u106.macroGroup === 'R1b');
    const m223 = g25.getHaplogroupEntry('I2a2a-M223');
    const m26 = g25.getHaplogroupEntry('I2a1a-M26');
    assert.ok(m223 && m223.macroGroup === 'I2' && m223.associatedLabel.includes('Funnelbeaker'));
    assert.ok(m26 && m26.macroGroup === 'I2' && m26.associatedLabel.includes('Sardinian'));
    assert.equal(g25.getHaplogroupEntry('toString'), undefined);
    assert.equal(g25.getHaplogroupKey('macro').length, 11);
    assert.equal(g25.getHaplogroupKey('subclade').length, 25);
    assert.ok(g25.YDNA_INTERPRETIVE_CAVEAT.length > 80);

    // Verify Eupedia red=R1b, yellow=R1a convention and WCAG >= 4.5:1 contrast on every swatch
    const hexRgb = hex => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
    const relLum = hex => {
      const [r, g, b] = hexRgb(hex).map(v => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const contrast = (a, b) => {
      const la = relLum(a);
      const lb = relLum(b);
      return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
    };
    const [r1bR, r1bG, r1bB] = hexRgb(g25.getHaplogroupEntry('R1b').color);
    assert.ok(r1bR > 180 && r1bR > r1bG * 2 && r1bR > r1bB * 2, 'R1b must be red');
    const [r1aR, r1aG, r1aB] = hexRgb(g25.getHaplogroupEntry('R1a').color);
    assert.ok(r1aR > 180 && r1aG > 140 && r1aB < 60, 'R1a must be yellow/gold');

    const usedHapCits = new Set();
    for (const entry of [...g25.HAPLOGROUP_MACRO_KEY, ...g25.HAPLOGROUP_SUBCLADE_KEY]) {
      assert.ok(contrast(entry.color, entry.ink) >= 4.5, `WCAG contrast fail on ${entry.id}: ${entry.color}/${entry.ink}`);
      assert.ok(entry.citationIds.length >= 1, `missing citationIds on ${entry.id}`);
      for (const cid of entry.citationIds) {
        const resolved = g25.resolveHaplogroupCitation(cid);
        assert.ok(resolved && /^https:\/\/doi\.org\/10\./.test(resolved.url), `bad haplogroup citation ${cid}`);
        if (Object.hasOwn(g25.HAPLOGROUP_CITATIONS, cid)) usedHapCits.add(cid);
      }
    }
    assert.deepEqual([...usedHapCits].sort(), Object.keys(g25.HAPLOGROUP_CITATIONS).sort(), 'zero orphan HAPLOGROUP_CITATIONS');
    assert.equal(g25.resolveHaplogroupCitation('toString'), undefined);

    // Multi-epoch Kriging, Ancestry Pies over Modern (parent + subgroup), Group-Mix, and Multi-Select Y-DNA Kriging
    // Direct macro rollup check confirming I2a2a-M223, I2a1a-M26, and I2a-L621 all roll up to I2
    const i2Rollup = g25.rollupSubcladesToMacro({ 'I2a2a-M223': 0.2, 'I2a1a-M26': 0.3, 'I2a-L621': 0.5 });
    assert.ok(Math.abs((i2Rollup.I2 ?? 0) - 1) < 1e-9);
    const macroPts = g25.computeHaplogroupMapPoints('modern', 'macro', 'europe');
    assert.ok(macroPts.length >= 100);
    for (const epoch of ['copper_bronze', 'iron_age', 'migration', 'medieval']) {
      const groups = g25.listEpochGroups(epoch, 'parent');
      const subGroups = g25.listEpochGroups(epoch, 'subgroup');
      assert.ok(groups.length >= 6, `expected >=6 parent groups for ${epoch}, got ${groups.length}`);
      const subCentroids = g25.buildGroupCentroids(epoch, 'subgroup');
      assert.equal(subCentroids.length, subGroups.length, `subgroup centroids dropped groups in ${epoch}`);
      const epGrid = g25.computeEpochKrigingHeatmap(target, epoch, 'europe', 0.12, {
        gridSize: { cols: 36, rows: 24 },
      });
      assert.equal(epGrid.epoch, epoch);
      assert.ok(epGrid.anchors.length >= 15, `expected >=15 Europe anchors for ${epoch}, got ${epGrid.anchors.length}`);
      const overMod = g25.computeMapAncestryPies('modern', epoch, 'europe', { granularity: 'parent' });
      assert.ok(overMod.length >= 100);
      const yPts = g25.computeHaplogroupMapPoints(epoch, 'subclade', 'europe');
      assert.ok(yPts.length >= 15);
    }

    const cbMix = g25.buildCompositeGroupVector(
      [
        { group: 'Corded Ware', weight: 60 },
        { group: 'Funnelbeaker (TRB)', weight: 40 },
      ],
      'copper_bronze',
      'parent',
    );
    assert.ok(cbMix && cbMix.coords.length === 25 && cbMix.coords.every(Number.isFinite));

    const u106Grid = g25.computeHaplogroupKriging('R1b-U106', 'modern', 'subclade', 'europe', {
      gridSize: { cols: 64, rows: 44 },
    });
    assert.equal(u106Grid.cladeId, 'R1b-U106');
    assert.deepEqual(u106Grid.cladeIds, ['R1b-U106']);
    assert.ok(u106Grid.contourStep === 0.05 || u106Grid.contourStep === 0.1, `expected crisp 5%/10% step, got ${u106Grid.contourStep}`);
    assert.ok(u106Grid.maxFreq > 0.25 && u106Grid.maxFreq <= 1);
    assert.ok(u106Grid.contours.length > 3);

    const multiGer = g25.computeMultiHaplogroupKriging(
      ['I1-M253', 'R1b-U106', 'I2a2a-M223', 'R1a-Z284', 'I1-M253'],
      'modern',
      'subclade',
      'europe',
      { gridSize: { cols: 48, rows: 32 } },
    );
    assert.equal(multiGer.cladeIds.length, 4);
    assert.ok(multiGer.maxFreq > u106Grid.maxFreq, 'combined Germanic Y-DNA maxFreq must exceed single R1b-U106');
    assert.ok(multiGer.contourStep === 0.05 || multiGer.contourStep === 0.1);

    // Adversarial security checks: prototype-key filtering & tiny contourStepOverride DoS clamp
    const protoMulti = g25.computeMultiHaplogroupKriging(
      ['__proto__', 'constructor', 'toString', 'NotARealClade'],
      'modern',
      'subclade',
      'europe',
      { gridSize: { cols: 16, rows: 12 } },
    );
    assert.deepEqual(protoMulti.cladeIds, ['R1b-U106']);
    assert.equal(protoMulti.cladeId, 'R1b-U106');

    const emptyMulti = g25.computeMultiHaplogroupKriging([], 'modern', 'macro', 'europe', {
      gridSize: { cols: 16, rows: 12 },
    });
    assert.deepEqual(emptyMulti.cladeIds, ['R1b']);

    const tinyStepGrid = g25.solveScalarKrigingGrid(
      [
        { lon: 5, lat: 52, value: 0.2 },
        { lon: 15, lat: 50, value: 0.6 },
      ],
      'europe',
      { maxScale: 1, gridSize: { cols: 16, rows: 12 }, contourStepOverride: 1e-12 },
    );
    assert.ok(tinyStepGrid.contourStep >= 0.01, `contourStep must clamp tiny overrides, got ${tinyStepGrid.contourStep}`);
    const emptyStepGrid = g25.solveScalarKrigingGrid([], 'europe', { maxScale: 1, contourStepOverride: 0.1 });
    assert.equal(emptyStepGrid.contourStep, 0.1);
  });
});

describe('v1.3.0 Kriging cache, First-Derivative Migration Flows, GEDmatch, Local Genome Painting, Traits, CLI & MCP', () => {
  it('memoizes Ordinary Kriging solutions cleanly and preserves bit-identical determinism after clearKrigingCache()', () => {
    g25.clearKrigingCache();
    const target = g25.MODERN_POPULATIONS.find(p => p.id === 'mod_de_ni').coords;
    const cold = g25.computeKrigingHeatmap(target, 'europe', 0.1, g25.MODERN_POPULATIONS, { cols: 40, rows: 28 });
    const warm = g25.computeKrigingHeatmap(target, 'europe', 0.1, g25.MODERN_POPULATIONS, { cols: 40, rows: 28 });
    assert.deepEqual([...cold.values], [...warm.values]);
    assert.equal(cold.contours.length, warm.contours.length);
    // Cache immunity to caller mutation & exact key discrimination (small values + NaN vs 0)
    warm.values[100] = 999;
    const warm2 = g25.computeKrigingHeatmap(target, 'europe', 0.1, g25.MODERN_POPULATIONS, { cols: 40, rows: 28 });
    assert.notEqual(warm2.values[100], 999, 'mutating returned Float32Array must never poison cache');
    const tinyA = g25.solveScalarKrigingGrid(
      [{ lon: 10, lat: 50, value: 1e-6 }, { lon: 15, lat: 52, value: 2e-6 }],
      'europe',
      { maxScale: 1e-5, gridSize: { cols: 20, rows: 14 } },
    );
    const tinyB = g25.solveScalarKrigingGrid(
      [{ lon: 10, lat: 50, value: 4e-6 }, { lon: 15, lat: 52, value: 4e-6 }],
      'europe',
      { maxScale: 4e-5, gridSize: { cols: 20, rows: 14 } },
    );
    assert.ok(tinyB.maxVal > tinyA.maxVal * 1.5, 'small scalar differences must not collide in LRU cache');
    const zeroGrid = g25.solveScalarKrigingGrid(
      [{ lon: 10, lat: 50, value: 0 }, { lon: 15, lat: 52, value: 0 }],
      'europe',
      { maxScale: 1, gridSize: { cols: 20, rows: 14 } },
    );
    const nanGrid = g25.solveScalarKrigingGrid(
      [{ lon: 10, lat: 50, value: Number.NaN }, { lon: 15, lat: 52, value: Number.NaN }],
      'europe',
      { maxScale: 1, gridSize: { cols: 20, rows: 14 } },
    );
    assert.notEqual(nanGrid.values, zeroGrid.values);
    assert.ok(nanGrid.values.every(v => !Number.isFinite(v)), 'all-NaN anchors must not collide with zero anchors');
    g25.clearKrigingCache();
    const afterClear = g25.computeKrigingHeatmap(target, 'europe', 0.1, g25.MODERN_POPULATIONS, { cols: 40, rows: 28 });
    assert.deepEqual([...cold.values], [...afterClear.values]);
  });

  it('computes First-Derivative Migration Flow vectors (deltaZ) for Ancestry groups and Y-DNA clades across epochs', () => {
    // Regression: identical epochs (modern -> modern) must yield ZERO phantom vectors and zero delta
    const selfFlow = g25.computeMigrationFlow(
      'modern',
      'modern',
      { kind: 'ancestry', group: 'Germanic', sourceBasis: 'iron_age', granularity: 'parent' },
      'europe',
      { gridSize: { cols: 48, rows: 32 }, maxVectors: 10 },
    );
    assert.equal(selfFlow.vectors.length, 0, 'fromEpoch === toEpoch must emit zero phantom vectors');
    assert.equal(selfFlow.minDelta, 0);
    assert.equal(selfFlow.maxDelta, 0);

    const ancFlow = g25.computeMigrationFlow(
      'iron_age',
      'modern',
      { kind: 'ancestry', group: 'North Germanic', sourceBasis: 'iron_age', granularity: 'subgroup' },
      'europe',
      { gridSize: { cols: 48, rows: 32 }, maxVectors: 8 },
    );
    assert.equal(ancFlow.fromEpoch, 'iron_age');
    assert.equal(ancFlow.toEpoch, 'modern');
    assert.equal(ancFlow.targetLabel, 'North Germanic');
    assert.ok(ancFlow.sourceCores.length >= 1);
    assert.ok(ancFlow.maxAbsDelta >= 0.12);
    assert.equal(ancFlow.deltaValues.length, ancFlow.cols * ancFlow.rows);
    for (const v of ancFlow.vectors) {
      assert.ok(v.deltaShare >= 0.04);
      assert.ok(Number.isFinite(v.ctrlLon) && Number.isFinite(v.ctrlLat));
      assert.ok(v.magnitude > 0 && v.magnitude <= 1);
    }

    const yFlow = g25.computeMigrationFlow(
      'copper_bronze',
      'modern',
      { kind: 'ydna', cladeIds: ['I1-M253', 'R1b-U106', 'I2a2a-M223'], granularity: 'subclade' },
      'europe',
      { gridSize: { cols: 48, rows: 32 }, maxVectors: 8 },
    );
    assert.ok(yFlow.targetLabel.includes('I1'));
    assert.ok(yFlow.sourceCores.length >= 1);

    const negRgb = g25.sampleDeltaColor(-0.3, 0.3);
    const midNegRgb = g25.sampleDeltaColor(-0.1, 0.3);
    const zeroRgb = g25.sampleDeltaColor(0, 0.3);
    const midPosRgb = g25.sampleDeltaColor(0.1, 0.3);
    const posRgb = g25.sampleDeltaColor(0.3, 0.3);
    const nanRgb = g25.sampleDeltaColor(Number.NaN, 0.3);
    assert.deepEqual(nanRgb, [51, 65, 85], 'non-finite delta must return neutral slate');
    assert.ok(posRgb[0] > negRgb[0], 'positive expansion shifts warm red/gold');
    assert.ok(negRgb[2] > posRgb[2], 'negative contraction shifts cool blue');
    for (const c of [negRgb, midNegRgb, zeroRgb, midPosRgb, posRgb, nanRgb]) {
      assert.equal(c.length, 3);
      assert.ok(c.every(n => Number.isInteger(n) && n >= 0 && n <= 255));
    }
  });

  it('parses GEDmatch Eurogenes K13, K15, K36 tables and Vahaduo CSV locally and simulates finite 25D G25 coordinates', () => {
    const k13Table = [
      'Kit Number: A123456',
      'North_Atlantic 48.20 Pct',
      'Baltic 24.10 Pct',
      'West_Med 11.30 Pct',
      'West_Asian 7.40 Pct',
      'East_Med 5.20 Pct',
      'Red_Sea 1.10 Pct',
      'South_Asian 1.20 Pct',
      'East_Asian 0.40 Pct',
      'Siberian 0.60 Pct',
      'Amerindian 0.30 Pct',
      'Oceanian 0.20 Pct',
      'Northeast_African -',
      'Sub-Saharan -',
    ].join('\n');
    const p13 = g25.parseGedmatchAdmixture(k13Table);
    assert.equal(p13.ok, true);
    assert.equal(p13.calculator, 'eurogenes_k13');
    assert.equal(p13.kitNumber, 'A123456');
    const sim13 = g25.convertGedmatchToSimulatedG25(p13);
    assert.equal(sim13.isSimulatedG25, true);
    assert.equal(sim13.coords.length, 25);
    assert.ok(sim13.coords.every(Number.isFinite));
    assert.ok(sim13.topComponents[0].name === 'North_Atlantic');
    assert.ok(sim13.disclaimer.includes('GEDmatch'));
    const reparsed = g25.parseG25Coordinates(sim13.g25Line);
    assert.equal(reparsed.samples.length, 1);

    const k15Csv = 'B998877,32,26,14,10,8,4,3,1,1,0,0.5,0.5,0,0,0';
    const p15 = g25.parseGedmatchAdmixture(k15Csv);
    assert.equal(p15.ok, true);
    assert.equal(p15.calculator, 'eurogenes_k15');
    assert.equal(p15.kitNumber, 'B998877');

    const k36Csv = ['C777111', ...Array.from({ length: 36 }, (_, i) => (i < 10 ? '10' : '0'))].join(',');
    const p36 = g25.parseGedmatchAdmixture(k36Csv);
    assert.equal(p36.ok, true);
    assert.equal(p36.calculator, 'eurogenes_k36');
    const sim36 = g25.convertGedmatchToSimulatedG25(p36);
    assert.equal(sim36.coords.length, 25);

    // Header-prefixed Vahaduo CSV + European semicolon decimal-comma CSV
    const k13WithHeader = `Population,${g25.EUROGENES_K13_COMPONENTS.join(',')}\nD112233,45,25,12,8,5,1,1,1,1,1,0,0,0`;
    const pHead = g25.parseGedmatchAdmixture(k13WithHeader);
    assert.equal(pHead.ok, true);
    assert.equal(pHead.kitNumber, 'D112233');
    const euroSemi = 'E445566;45,5;24,5;12,0;8,0;5,0;1,0;1,0;1,0;1,0;1,0;0;0;0';
    const pSemi = g25.parseGedmatchAdmixture(euroSemi);
    assert.equal(pSemi.ok, true);
    assert.equal(pSemi.kitNumber, 'E445566');

    assert.equal(g25.parseGedmatchAdmixture('').ok, false);
    assert.equal(g25.parseGedmatchAdmixture('North_Atlantic 10\nBaltic 10\nWest_Med 5\nWest_Asian 5\nEast_Med 2\nRed_Sea 1').ok, false);
    assert.equal(g25.parseGedmatchAdmixture('not valid gedmatch input').ok, false);
  });

  it('validates 93 chr1..chr22 AIMs, 28 chrY Y-SNPs, 45 public-domain traits (zero orphan DOIs), and 100% local full-genome analysis across all 4 demo profiles + vendor formats', () => {
    const shareOf = (res, id) => res.painting.genomeWideShares.find(s => s.ancestry === id)?.share ?? 0;

    assert.equal(g25.AIM_PANEL.length, 93);
    const aimChroms = new Set(g25.AIM_PANEL.map(m => m.chrom));
    assert.equal(aimChroms.size, 22, 'AIM_PANEL must cover all 22 autosomes');
    // Verify genuine 1000G/gnomAD SAS frequencies (e.g. Duffy-null rs2814778 is near 0 in SAS, not pooled 0.23)
    const duffy = g25.AIM_PANEL.find(m => m.rsid === 'rs2814778');
    assert.ok(duffy && duffy.af.SAS <= 0.02 && duffy.af.AFR >= 0.7);
    assert.equal(g25.YDNA_SNP_PANEL.length, 28);
    assert.equal(g25.TRAITS_CATALOG.length, 45);
    assert.equal(Object.keys(g25.GENOMICS_CITATIONS).length, 13);

    // Reverse zero-orphan check across GENOMICS_CITATIONS (traits + core AIM/gnomAD/1000G foundations)
    const usedGenomicsCits = new Set(['g1000_2015', 'gnomad2020', 'kosoy2009']);
    for (const tr of g25.TRAITS_CATALOG) {
      assert.ok(g25.GENOMICS_CITATIONS[tr.citationId], `missing genomics citation ${tr.citationId}`);
      usedGenomicsCits.add(tr.citationId);
    }
    assert.deepEqual(
      [...usedGenomicsCits].sort(),
      Object.keys(g25.GENOMICS_CITATIONS).sort(),
      'zero orphan GENOMICS_CITATIONS',
    );
    for (const [cid, rec] of Object.entries(g25.GENOMICS_CITATIONS)) {
      assert.match(rec.url, /^https:\/\/doi\.org\/10\./, `invalid DOI URL for ${cid}`);
    }

    // Verified forward-strand trait polarities on rs11803731 (TCHH: T=straight, A=wavy) and rs5751876 (ADORA2A: C=higher sleep disruption)
    const tchh = g25.TRAITS_CATALOG.find(t => t.rsid === 'rs11803731');
    assert.equal(tchh.effectAllele, 'T');
    assert.ok(tchh.genotypes.TT.label.toLowerCase().includes('straight'));
    assert.ok(tchh.genotypes.AA.label.toLowerCase().includes('wavy'));
    const adora = g25.TRAITS_CATALOG.find(t => t.rsid === 'rs5751876');
    assert.ok(adora.genotypes.CC.label.toLowerCase().includes('higher'));

    // Verified chrY Y-SNP IDs and M172+M241+ -> J2b-L283 tie-breaking
    assert.ok(g25.YDNA_SNP_PANEL.some(y => y.snpName === 'M223' && y.rsid === 'rs367573274'));
    assert.ok(g25.YDNA_SNP_PANEL.some(y => y.snpName === 'L801' && y.rsid === 'rs781198385'));
    assert.ok(g25.YDNA_SNP_PANEL.some(y => y.snpName === 'V13' && y.rsid === 'rs368031074'));
    const j2bCheck = g25.analyzeFullGenomeText('#23andMe\nrs2032604\tY\t14969634\tG\nrs8179022\tY\t15018459\tA\n');
    assert.equal(j2bCheck.ydna.deepestCladeId, 'J2b-L283');

    // Profile 1: NW European carrying I2a2a-M223 + L801
    const nwText = g25.generateSyntheticDemoGenome('nw_european_m223');
    const nwRes = g25.analyzeFullGenomeText(nwText);
    assert.equal(nwRes.qc.vendor, '23andme');
    assert.equal(nwRes.ydna.deepestCladeId, 'I2a2a-M223');
    assert.equal(nwRes.painting.chromosomes.length, 22);
    assert.ok(shareOf(nwRes, 'EUR_NFE') + shareOf(nwRes, 'EUR_FIN') > 0.7);
    const shareSum = nwRes.painting.genomeWideShares.reduce((a, s) => a + s.share, 0);
    assert.ok(Math.abs(shareSum - 1) < 1e-4);
    assert.equal(nwRes.traits.length, 45);
    assert.ok(nwRes.traits.every(t => t.ncbiUrl.startsWith('https://www.ncbi.nlm.nih.gov/snp/')));
    assert.ok(nwRes.traits.every(t => t.snpediaUrl.startsWith('https://www.snpedia.com/index.php/')));
    assert.ok(nwRes.privacyDisclaimer.toLowerCase().includes('zero'));
    assert.ok(nwRes.medicalDisclaimer.toLowerCase().includes('not medical'));

    // Profile 2: Balkan E-V13
    const balkanRes = g25.analyzeFullGenomeText(g25.generateSyntheticDemoGenome('balkan_ev13'));
    assert.equal(balkanRes.ydna.deepestCladeId, 'E-V13');

    // Profile 3 & 4: Admixed EUR+EAS and EUR+AFR
    const easRes = g25.analyzeFullGenomeText(g25.generateSyntheticDemoGenome('admixed_eur_eas'));
    assert.ok(shareOf(easRes, 'EAS') > 0.15 && shareOf(easRes, 'EUR_NFE') > 0.15);
    const afrRes = g25.analyzeFullGenomeText(g25.generateSyntheticDemoGenome('admixed_eur_afr'));
    assert.ok(shareOf(afrRes, 'AFR') > 0.15 && shareOf(afrRes, 'EUR_NFE') > 0.15);

    // Regression: unphased F1 50/50 EUR_NFE + AFR diploid genome must NOT collapse into SAS
    let seed = 0x12345678;
    const nextRand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const f1Lines = ['# 23andMe synthetic unphased F1 EUR+AFR'];
    for (const m of g25.AIM_PANEL) {
      const a1 = nextRand() < m.af.EUR_NFE ? m.alt : m.ref;
      const a2 = nextRand() < m.af.AFR ? m.alt : m.ref;
      f1Lines.push(`${m.rsid}\t${m.chrom}\t${m.posHg19}\t${a1}${a2}`);
    }
    const f1Res = g25.analyzeFullGenomeText(f1Lines.join('\n'));
    assert.ok(shareOf(f1Res, 'SAS') < 0.35, `unphased EUR/AFR must not collapse into SAS (got ${shareOf(f1Res, 'SAS')})`);

    // Regression: UTF-8 BOM on line 1 preserves vendor detection and headerless line-1 rsID
    const bomVendor = g25.parseRawGenomeText('\uFEFF# This data file generated by 23andMe\nrs12913832\t15\t28365618\tGG\n');
    assert.equal(bomVendor.vendor, '23andme');
    const bomHeaderless = g25.parseRawGenomeText('\uFEFFrs12913832\t15\t28365618\tGG\nrs4988235\t2\t136608646\tAA\n');
    assert.equal(bomHeaderless.panelGenotypes.rs12913832, 'GG');

    // AncestryDNA 5-col format, MyHeritage CSV format, generic TSV, and zero-match fallback
    const ancSample = [
      '#AncestryDNA raw data download',
      'rsid\tchromosome\tposition\tallele1\tallele2',
      'rs12913832\t15\t28365618\tG\tG',
      'rs4988235\t2\t136608646\tA\tG',
      'rs367573274\t24\t21717307\tA\tA',
    ].join('\n');
    const ancParsed = g25.parseRawGenomeText(ancSample);
    assert.equal(ancParsed.vendor, 'ancestrydna');
    assert.equal(ancParsed.panelGenotypes.rs12913832, 'GG');
    assert.equal(g25.scanYdnaFromGenome(ancParsed).deepestCladeId, 'I2a2a-M223');

    const mhSample = [
      'RSID,CHROMOSOME,POSITION,RESULT',
      '"rs12913832","15","28365618","GG"',
      '"rs4988235","2","136608646","AG"',
    ].join('\n');
    const mhParsed = g25.parseRawGenomeText(mhSample);
    assert.equal(mhParsed.vendor, 'myheritage_ftdna');
    assert.equal(mhParsed.panelGenotypes.rs12913832, 'GG');

    const emptyRes = g25.analyzeFullGenomeText('# empty file\nrs999999999\t1\t100\t--\n');
    assert.equal(emptyRes.painting.matchedAimCount, 0);
    assert.equal(emptyRes.ydna.deepestCladeId, null);
    assert.ok(emptyRes.painting.genomeWideShares.every(s => Number.isFinite(s.share)));
  });

  it('verifies all 18 CLI commands (runCli) and all 12 STDIO MCP tools (handleMcpMessage)', async () => {
    const helpJson = await runCli(['help', '--json']);
    assert.equal(helpJson.exitCode, 0);
    assert.equal(helpJson.data.commands.length, 18);
    assert.ok(helpJson.data.commands.includes('catalog'));
    assert.ok(helpJson.data.commands.includes('list-historical'));
    assert.ok(helpJson.data.commands.includes('territories'));
    assert.ok(helpJson.data.commands.includes('estimate-ancestry'));

    const cliCases = [
      ['help'],
      ['--version'],
      ['catalog', '--kind', 'epochs', '--json'],
      ['catalog', '--kind', 'groups', '--epoch', 'iron_age', '--json'],
      ['catalog', '--kind', 'modern_populations', '--query', 'German', '--limit', '5', '--json'],
      ['catalog', '--kind', 'ancient_cohorts', '--epoch', 'iron_age', '--limit', '5', '--json'],
      ['catalog', '--kind', 'stats', '--json'],
      ['list-epochs', '--json'],
      ['list-epochs'],
      ['list-groups', '--epoch', 'iron_age', '--granularity', 'subgroup', '--json'],
      ['list-groups', '--epoch', 'modern'],
      ['list-haplogroups', '--granularity', 'subclade', '--json'],
      ['list-haplogroups', '--granularity', 'macro'],
      ['list-traits', '--category', 'physical', '--json'],
      ['list-traits'],
      ['list-historical', '--json'],
      ['list-historical'],
      ['territories', '--epoch', 'iron_age', '--granularity', 'subgroup', '--region', 'europe', '--json'],
      ['territories', '--epoch', 'medieval', '--granularity', 'parent'],
      ['admixture', '--target', 'hist_beethoven', '--preset', 'european_iron_age', '--granularity', 'parent', '--adc', '0.25', '--json'],
      ['admixture', '--target', 'mod_de_ni', '--preset', 'european_iron_age', '--granularity', 'subgroup', '--exclude', 'Hellenic', '--json'],
      ['admixture', '--target', 'mod_de_ni'],
      ['ghost', '--target', 'mod_de_ni', '--subtract', 'North Germanic', '--preset', 'european_iron_age', '--granularity', 'subgroup', '--json'],
      ['ghost', '--target', 'mod_de_by', '--subtract', 'Celtic'],
      ['closest', '--target', 'mod_de_ni', '--period', 'modern', '--limit', '5', '--json'],
      ['closest', '--target', 'mod_de_ni', '--query', 'German'],
      ['kriging', '--target', 'mod_de_ni', '--epoch', 'modern', '--region', 'europe', '--max-dist', '0.1', '--json'],
      ['kriging', '--target', 'mod_de_ni', '--epoch', 'iron_age'],
      ['pies', '--epoch', 'modern', '--basis', 'iron_age', '--region', 'europe', '--limit', '10', '--json'],
      ['pies', '--epoch', 'iron_age', '--basis', 'copper_bronze', '--limit', '5'],
      ['ydna', '--clades', 'I1-M253,R1b-U106,I2a2a-M223', '--epoch', 'modern', '--granularity', 'subclade', '--region', 'europe', '--json'],
      ['ydna', '--clades', 'R1b,I1', '--granularity', 'macro'],
      ['migration', '--from', 'iron_age', '--to', 'modern', '--group', 'North Germanic', '--basis', 'iron_age', '--granularity', 'subgroup', '--json'],
      ['migration', '--from', 'copper_bronze', '--to', 'modern', '--clades', 'I1-M253,R1b-U106', '--granularity', 'subclade'],
      ['gedmatch', '--input', 'A123,45,25,12,8,5,1,1,1,1,1,0,0,0', '--kit', 'A123', '--json'],
      ['gedmatch', '--input', 'A123,45,25,12,8,5,1,1,1,1,1,0,0,0'],
      ['estimate-ancestry', '--input', '25% southwest german 75% western Czech', '--json'],
      ['estimate-ancestry', '--input', '15% Rheinland-Pfalz 35% westvlaams', '--extended'],
      ['genome', '--demo', 'nw_european_m223', '--json'],
      ['genome', '--demo', 'balkan_ev13'],
    ];
    for (const argv of cliCases) {
      const res = await runCli(argv);
      assert.equal(res.exitCode, 0, `CLI failed for ${argv.join(' ')}: ${res.stderr}`);
      if (argv.includes('--json')) {
        assert.ok(res.data !== undefined && res.stdout.trim().startsWith('{'), `expected JSON for ${argv.join(' ')}`);
      }
    }

    // CLI error handling + local file read
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), 'g25-engine-cli-mcp-'));
    try {
      const demoPath = path.join(tmpDir, 'demo.txt');
      writeFileSync(demoPath, g25.generateSyntheticDemoGenome('nw_european_m223'));
      const fileRes = await runCli(['genome', '--file', demoPath, '--json']);
      assert.equal(fileRes.exitCode, 0);
      assert.equal(fileRes.data.ydna.deepestCladeId, 'I2a2a-M223');

      const mcpFileCall = await handleMcpMessage({
        jsonrpc: '2.0',
        id: 99,
        method: 'tools/call',
        params: { name: 'g25_analyze_raw_genome', arguments: { filePath: demoPath } },
      });
      assert.equal(mcpFileCall.result.isError, false, mcpFileCall.result.content[0]?.text);
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }

    const badCli = await runCli(['unknown-subcommand', '--json']);
    assert.equal(badCli.exitCode, 1);

    // MCP JSON-RPC 2.0 protocol + all 12 tools
    const initResp = await handleMcpMessage({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
    assert.equal(initResp.result.serverInfo.name, 'g25-ancestry-engine');
    assert.equal(initResp.result.serverInfo.version, '1.7.0');
    assert.equal(await handleMcpMessage({ jsonrpc: '2.0', method: 'notifications/initialized' }), null);
    assert.deepEqual((await handleMcpMessage({ jsonrpc: '2.0', id: 2, method: 'ping' })).result, {});

    const listResp = await handleMcpMessage({ jsonrpc: '2.0', id: 3, method: 'tools/list' });
    assert.equal(listResp.result.tools.length, 12);

    const mcpToolCalls = [
      { name: 'g25_catalog', arguments: { kind: 'epochs' } },
      { name: 'g25_estimate_ancestry', arguments: { text: '25% Irish 75% ashkenazi jewish', extended: true } },
      { name: 'g25_catalog', arguments: { kind: 'groups', epoch: 'iron_age', granularity: 'subgroup' } },
      { name: 'g25_catalog', arguments: { kind: 'haplogroups', granularity: 'subclade' } },
      { name: 'g25_catalog', arguments: { kind: 'traits', category: 'pharmacogenomics' } },
      { name: 'g25_catalog', arguments: { kind: 'historical_figures' } },
      { name: 'g25_catalog', arguments: { kind: 'modern_populations', query: 'Iceland', limit: 5 } },
      { name: 'g25_territories', arguments: { epoch: 'iron_age', granularity: 'subgroup', region: 'europe' } },
      { name: 'g25_admixture', arguments: { target: 'hist_beethoven', preset: 'european_iron_age', granularity: 'parent', adc: 0.25 } },
      { name: 'g25_admixture', arguments: { target: 'mod_de_ni', preset: 'european_iron_age', granularity: 'subgroup', excludedGroups: ['Hellenic'] } },
      { name: 'g25_ghost', arguments: { target: 'mod_de_ni', subtractGroup: 'North Germanic', preset: 'european_iron_age', granularity: 'subgroup' } },
      { name: 'g25_closest', arguments: { target: 'mod_de_ni', period: 'all', limit: 5 } },
      { name: 'g25_kriging_summary', arguments: { target: 'mod_de_ni', epoch: 'modern', region: 'europe', maxDistance: 0.1 } },
      { name: 'g25_map_pies', arguments: { mapEpoch: 'modern', sourceBasis: 'iron_age', region: 'europe', granularity: 'parent', limit: 10 } },
      { name: 'g25_ydna_heatmap', arguments: { cladeIds: ['I1-M253', 'R1b-U106', 'I2a2a-M223'], epoch: 'modern', granularity: 'subclade', region: 'europe' } },
      { name: 'g25_migration_flow', arguments: { fromEpoch: 'iron_age', toEpoch: 'modern', kind: 'ancestry', group: 'North Germanic', sourceBasis: 'iron_age', granularity: 'subgroup', region: 'europe' } },
      { name: 'g25_migration_flow', arguments: { fromEpoch: 'copper_bronze', toEpoch: 'modern', kind: 'ydna', cladeIds: ['I1-M253', 'I2a2a-M223'], granularity: 'subclade', region: 'europe' } },
      { name: 'g25_gedmatch_convert', arguments: { text: 'A123,45,25,12,8,5,1,1,1,1,1,0,0,0', kitNumber: 'A123' } },
      { name: 'g25_analyze_raw_genome', arguments: { demoProfile: 'nw_european_m223' } },
    ];
    let idCounter = 10;
    for (const tc of mcpToolCalls) {
      const resp = await handleMcpMessage({ jsonrpc: '2.0', id: idCounter++, method: 'tools/call', params: tc });
      assert.equal(resp.result.isError, false, `MCP tool ${tc.name} failed: ${resp.result.content[0].text}`);
    }

    const badTool = await handleMcpMessage({
      jsonrpc: '2.0',
      id: 200,
      method: 'tools/call',
      params: { name: 'g25_unknown', arguments: {} },
    });
    assert.equal(badTool.result.isError, true);

    const unknownMethod = await handleMcpMessage({ jsonrpc: '2.0', id: 201, method: 'does/not/exist' });
    assert.equal(unknownMethod.error.code, -32601);

    // Subprocess STDIO framing test (NDJSON + Content-Length + invalid JSON resilience)
    const mcpBin = path.join(REPO_ROOT, 'bin', 'g25-mcp.mjs');
    const ndjsonOut = execFileSync(process.execPath, [mcpBin], {
      input: 'not-json\n{"jsonrpc":"2.0","id":7,"method":"ping"}\n',
      encoding: 'utf8',
    }).trim().split(/\r?\n/);
    assert.equal(JSON.parse(ndjsonOut[0]).error.code, -32700);
    assert.deepEqual(JSON.parse(ndjsonOut[1]).result, {});

    const lspBody = JSON.stringify({ jsonrpc: '2.0', id: 8, method: 'ping' });
    const lspOut = execFileSync(process.execPath, [mcpBin], {
      input: `Content-Length: ${Buffer.byteLength(lspBody, 'utf8')}\r\n\r\n${lspBody}`,
      encoding: 'utf8',
    });
    assert.ok(lspOut.startsWith('Content-Length:'));
    assert.deepEqual(JSON.parse(lspOut.split('\r\n\r\n')[1]).result, {});
  });
});

describe('Mutation / false-green tests for SAST hygiene, repo policy, and public-leak gates', () => {
  it('fails closed in auditCodeHygiene when forbidden imports, eval, any, extensionless imports, or cycles are injected', () => {
    assert.equal(auditCodeHygiene(REPO_ROOT).ok, true);

    withTempDir(dir => {
      mkdirSync(path.join(dir, 'src'), { recursive: true });
      writeFileSync(path.join(dir, 'src/a.ts'), "import { b } from './b.js';\nexport const a: any = b;\n");
      writeFileSync(path.join(dir, 'src/b.ts'), "import { a } from './a.js';\nexport const b = fetch('https://example.invalid') && a;\n");
      writeFileSync(path.join(dir, 'src/c.ts'), "import { a } from './a';\nconsole.log(eval('1'), a);\n");
      const res = auditCodeHygiene(dir);
      assert.equal(res.ok, false);
      assert.ok(res.findings.some(f => f.rule === 'forbidden-explicit-any'));
      assert.ok(res.findings.some(f => f.rule === 'forbidden-network-or-dom'));
      assert.ok(res.findings.some(f => f.rule === 'forbidden-dynamic-eval'));
      assert.ok(res.findings.some(f => f.rule === 'forbidden-console-log'));
      assert.ok(res.findings.some(f => f.rule === 'missing-esm-js-extension'));
      assert.ok(res.findings.some(f => f.rule === 'circular-import'));
    });
  });

  it('fails closed in auditRepoPolicy on missing files, LICENSE file, runtime deps, missing frontmatter, or banned dashes/words', () => {
    assert.equal(auditRepoPolicy(REPO_ROOT).ok, true);

    withTempDir(dir => {
      for (const rel of REQUIRED_DIRS) mkdirSync(path.join(dir, rel), { recursive: true });
      const fm = '---\ntitle: Demo\naudience: both\nlast_reviewed: 2026-12-13\nreview_cadence_days: 90\nowner: CameronImmesoete\n---\n\n';
      for (const rel of REQUIRED_FILES) {
        const full = path.join(dir, rel);
        mkdirSync(path.dirname(full), { recursive: true });
        writeFileSync(full, rel.startsWith('docs/') ? `${fm}Clean text.\n` : 'Clean text.\n');
      }
      writeFileSync(
        path.join(dir, 'package.json'),
        JSON.stringify({ name: 'demo', dependencies: {}, scripts: { 'check:all': REQUIRED_CHECK_ALL_GATES.join(' && ') } }),
      );
      assert.equal(auditRepoPolicy(dir).ok, true);

      // Inject LICENSE + runtime dep + bad prose + missing frontmatter
      writeFileSync(path.join(dir, 'LICENSE'), 'not allowed\n');
      writeFileSync(path.join(dir, 'docs/bad.md'), '# Missing Frontmatter\n\nBad \u2014 dash and ' + ['rob', 'ust'].join('') + '.\n');
      writeFileSync(
        path.join(dir, 'package.json'),
        JSON.stringify({ name: 'demo', dependencies: { leftpad: '1.0.0' }, scripts: { 'check:all': 'npm test' } }),
      );
      const res = auditRepoPolicy(dir);
      assert.equal(res.ok, false);
      assert.ok(res.findings.some(f => f.rule === 'forbidden-file-present'));
      assert.ok(res.findings.some(f => f.rule === 'non-zero-runtime-deps'));
      assert.ok(res.findings.some(f => f.rule === 'missing-check-all-gate'));
      assert.ok(res.findings.some(f => f.rule === 'missing-doc-frontmatter'));
      assert.ok(res.findings.some(f => f.rule === 'banned-dash'));
      assert.ok(res.findings.some(f => f.rule === 'banned-filler-word'));
    });
  });

  it('fails closed in check-public-leaks on secrets, OS paths, personal emails, source maps, and non-npmjs lockfiles', () => {
    const repoScan = scanRepo(REPO_ROOT);
    assert.equal(repoScan.ok, true, JSON.stringify(repoScan.findings));

    const badText = [
      `tok=${'ghp_' + 'A'.repeat(28)}`,
      `path=C:${'\\'}Users${'\\'}someone${'\\'}code`,
      `contact=${['person', '@', 'example.com'].join('')}`,
      `//# ${'sourceMapping'}URL=index.js.map`,
    ].join('\n');
    const textFindings = scanText(badText, 'sample.txt');
    assert.ok(textFindings.some(f => f.rule === 'github-token'));
    assert.ok(textFindings.some(f => f.rule === 'local-os-path'));
    assert.ok(textFindings.some(f => f.rule === 'unexpected-email'));
    assert.ok(textFindings.some(f => f.rule === 'source-map-ref'));

    const badLock = JSON.stringify({
      lockfileVersion: 3,
      packages: {
        '': { name: 'demo' },
        'node_modules/evil': { resolved: 'https://evil.invalid/pkg.tgz', integrity: 'sha512-x' },
        'node_modules/noint': { resolved: 'https://registry.npmjs.org/x/-/x-1.0.0.tgz' },
      },
    });
    const lockFindings = scanLockfileRegistry(badLock, 'package-lock.json');
    assert.ok(lockFindings.some(f => f.rule === 'non-public-npm-registry'));
    assert.ok(lockFindings.some(f => f.rule === 'missing-lockfile-integrity'));

    // Untracked secret in a temp git repo must fail scanRepo
    withTempDir(dir => {
      execFileSync('git', ['-C', dir, 'init', '-b', 'main'], { stdio: 'ignore' });
      writeFileSync(path.join(dir, 'leak.txt'), 'token=' + 'ghp_' + 'B'.repeat(28) + '\n');
      const res = scanRepo(dir);
      assert.equal(res.ok, false);
      assert.ok(res.findings.some(f => f.rule === 'github-token'));
    });
  });
});

describe('v1.5.0 Extended Corpus Scale-Up, Progressive Kriging Coarsening, Extra Corpus APIs, CLI --extended & MCP extended', () => {
  it('validates extended corpus scale, strict zero-overlap epochs, zero duplicates/quality leaks, and 100% Crossref-verified citations', () => {
    const extMod = extCorpus.EXTENDED_MODERN_POPULATIONS;
    const extAnc = extCorpus.EXTENDED_ANCIENT_COHORTS;
    const allMod = extCorpus.ALL_MODERN_POPULATIONS;
    const allAnc = extCorpus.ALL_ANCIENT_COHORTS;
    const stats = extCorpus.EXTENDED_CORPUS_STATS;

    assert.ok(extMod.length >= 1000, `expected >= 1,000 extended modern, got ${extMod.length}`);
    assert.ok(extAnc.length >= 1800, `expected >= 1,800 extended ancient, got ${extAnc.length}`);
    assert.equal(allMod.length, g25.MODERN_POPULATIONS.length + extMod.length);
    assert.equal(allAnc.length, g25.ANCIENT_COHORTS.length + extAnc.length);
    assert.equal(stats.extendedModernCount, extMod.length);
    assert.equal(stats.extendedAncientCount, extAnc.length);
    assert.equal(stats.totalCombinedCount, allMod.length + allAnc.length);
    assert.equal(stats.citationCoveragePct, 100);
    assert.ok(stats.rejectedOutliers > 0);
    assert.ok(stats.totalIndividuals > 20000);

    const epochs = ['copper_bronze', 'iron_age', 'migration', 'medieval'];
    const epochPresetMap = {
      copper_bronze: 'copper_bronze_europe',
      iron_age: 'european_iron_age',
      migration: 'migration_period_europe',
      medieval: 'medieval_europe',
    };
    const presetLookup = new Map(
      g25.G25_MODEL_PRESETS.map(p => [p.id, { parents: new Set(p.parentOrder), subs: new Set(p.subgroupOrder) }]),
    );

    const extEpochCounts = { copper_bronze: 0, iron_age: 0, migration: 0, medieval: 0 };
    const qualityTagRe =
      /low_res|contaminated|questionable|uncertain|idiosyncratic|(?:^|[_\(\s])o\d*(?:$|[_\)\s])|outlier|mixed_profile|relative|simulated|unknown|unprovenanced|(?:^|_)dup(?:$|_)|(?:^|_)(?:brother|sister|son|daughter|mother|father|child)(?:$|_)/i;
    const spanLeakRe = /(?:^|_)LBIA(?:$|_)|Early-Late_Medieval/i;

    // Deduplicated unique DOI total across all 4 citation tables must equal 286
    const allUniqueDois = new Set(
      [
        ...Object.values(g25.G25_CITATIONS),
        ...Object.values(g25.HAPLOGROUP_CITATIONS),
        ...Object.values(g25.GENOMICS_CITATIONS),
        ...Object.values(g25.HISTORICAL_FIGURE_CITATIONS),
      ].map(c => c.doi.toLowerCase()),
    );
    assert.equal(allUniqueDois.size, 286, `expected 286 deduplicated unique DOIs across 4 tables, got ${allUniqueDois.size}`);

    const seenIds = new Set();
    const seenRawKeys = new Set();

    for (const m of allMod) {
      assert.ok(!seenIds.has(m.id), `duplicate modern id ${m.id}`);
      seenIds.add(m.id);
      assert.ok(!seenRawKeys.has(m.rawKey), `duplicate modern rawKey ${m.rawKey}`);
      seenRawKeys.add(m.rawKey);
      assert.equal(m.coords.length, g25.G25_DIMENSIONS);
      assert.ok(m.coords.every(Number.isFinite));
      assert.ok(m.lat >= -90 && m.lat <= 90, `out-of-range lat on ${m.id}`);
      assert.ok(m.lon >= -180 && m.lon <= 180, `out-of-range lon on ${m.id}`);
    }

    for (const m of extMod) {
      assert.equal(qualityTagRe.test(m.rawKey), false, `quality tag leak in extended modern: ${m.rawKey}`);
      assert.ok(m.citationId && g25.G25_CITATIONS[m.citationId], `unverified extended modern citation ${m.citationId} on ${m.id}`);
    }

    for (const c of allAnc) {
      assert.ok(!seenIds.has(c.id), `duplicate ancient id ${c.id}`);
      seenIds.add(c.id);
      assert.ok(!seenRawKeys.has(c.rawKey), `duplicate ancient rawKey ${c.rawKey}`);
      seenRawKeys.add(c.rawKey);
      assert.equal(c.coords.length, g25.G25_DIMENSIONS);
      assert.ok(c.coords.every(Number.isFinite));
      assert.ok(c.n >= 1);
      assert.ok(c.lat >= -90 && c.lat <= 90, `out-of-range lat on ${c.id}`);
      assert.ok(c.lon >= -180 && c.lon <= 180, `out-of-range lon on ${c.id}`);
      assert.ok(g25.G25_CITATIONS[c.citationId], `unverified ancient citation ${c.citationId} on ${c.id}`);

      const matchedEpochs = epochs.filter(ep => g25.cohortMatchesEpoch(c, ep));
      assert.equal(matchedEpochs.length, 1, `cohort ${c.id} matched ${matchedEpochs.length} epochs: ${JSON.stringify(matchedEpochs)}`);
    }

    // Build core parentGroup centroids per (preset, parentGroup) for strict preset taxonomy purity check
    const coreCentroidBuckets = new Map();
    for (const c of g25.ANCIENT_COHORTS) {
      for (const pid of c.models) {
        const k = `${pid}|${c.parentGroup}`;
        if (!coreCentroidBuckets.has(k)) coreCentroidBuckets.set(k, []);
        coreCentroidBuckets.get(k).push(c.coords);
      }
    }
    const coreCentroids = new Map();
    for (const [k, vecs] of coreCentroidBuckets.entries()) {
      coreCentroids.set(k, g25.averageVectors(vecs));
    }

    for (const c of extAnc) {
      assert.equal(qualityTagRe.test(c.rawKey), false, `quality tag leak in extended ancient: ${c.rawKey}`);
      assert.equal(spanLeakRe.test(c.rawKey), false, `cross-epoch span leak in extended ancient: ${c.rawKey}`);
      assert.ok(c.epoch && epochs.includes(c.epoch), `extended ancient cohort ${c.id} must carry explicit epoch`);
      assert.ok(c.worldScope && g25.WORLD_SCOPE_BY_ID[c.worldScope], `extended ancient cohort ${c.id} must carry valid worldScope`);
      extEpochCounts[c.epoch] += 1;
      for (const m of c.models) {
        const expectedPreset = g25.epochToPresetIdForScope(c.epoch, c.worldScope);
        assert.equal(m, expectedPreset, `extended cohort ${c.id} preset ${m} disagrees with scope ${c.worldScope}/${c.epoch} (expected ${expectedPreset})`);
        const pm = presetLookup.get(m);
        assert.ok(pm && pm.parents.has(c.parentGroup) && pm.subs.has(c.subgroup), `extended cohort ${c.id} taxonomy mismatch ${c.parentGroup}/${c.subgroup}`);
      }
      if (c.models.length > 0) {
        const pid = c.models[0];
        const isEuro = c.worldScope === 'europe';
        const assignedC = coreCentroids.get(`${pid}|${c.parentGroup}`);
        const distThresh = isEuro ? 0.085 : 0.1;
        const margin = isEuro ? 0.04 : 0.045;
        if (assignedC) {
          const assignedD = g25.euclideanDistance(c.coords, assignedC);
          if (assignedD > distThresh) {
            const prefix = `${pid}|`;
            for (const [k, otherC] of coreCentroids.entries()) {
              if (!k.startsWith(prefix)) continue;
              const otherParent = k.slice(prefix.length);
              if (otherParent === c.parentGroup) continue;
              const otherD = g25.euclideanDistance(c.coords, otherC);
              assert.ok(
                !(otherD < assignedD - margin),
                `preset taxonomy purity violation on ${c.id} (${c.parentGroup} d=${assignedD.toFixed(4)} vs ${otherParent} d=${otherD.toFixed(4)})`,
              );
            }
          }
        }
      }
    }

    // Regression assertions for exact geocodes (no substring or parenthetical override bugs)
    const kievan = extAnc.find(c => c.rawKey.includes("Kievan_Rus'_Chernigov"));
    assert.ok(kievan && kievan.lat >= 47 && kievan.lat <= 52 && kievan.lon >= 24 && kievan.lon <= 38, 'Kievan Rus must geocode to Ukraine, not Van');
    const ashkPol = allMod.find(m => m.rawKey === 'Ashkenazi_Jew_Poland_(n=35)');
    assert.ok(ashkPol && ashkPol.id === 'mod_ashkenazi_poland' && ashkPol.lat >= 50 && ashkPol.lat <= 54 && ashkPol.lon >= 16 && ashkPol.lon <= 23, 'Ashkenazi_Jew_Poland must sit in core and geocode to Poland, not Oland');
    assert.equal(extMod.some(m => m.rawKey === 'Ashkenazi_Jew_Poland_(n=35)' || m.rawKey === 'Sephardic_Jew_Turkey_(n=20)'), false, 'Promoted core Jewish anchors must be deduplicated out of extended modern corpus');
    const southSud = extMod.find(m => m.rawKey === 'South_Sudanese_(n=10)');
    assert.ok(southSud && southSud.country === 'South Sudan' && Math.abs(southSud.lat - 6.87) < 0.3 && Math.abs(southSud.lon - 31.31) < 0.3, 'South_Sudanese must geocode to South Sudan');
    const bashkirArkh = extMod.find(m => m.rawKey === 'Bashkir_Arkhangelsk_(n=7)');
    assert.ok(bashkirArkh && bashkirArkh.lat >= 52 && bashkirArkh.lat <= 56 && bashkirArkh.lon >= 53 && bashkirArkh.lon <= 59, 'Bashkir_Arkhangelsk must stay in Bashkortostan');
    const romerhugel = extAnc.find(c => c.rawKey === 'Germany_EIA_Hallstatt_D_Romerhugel_(n=3)');
    assert.ok(romerhugel && romerhugel.lat >= 48 && romerhugel.lat <= 53 && romerhugel.lon >= 8 && romerhugel.lon <= 13, 'Romerhugel must geocode to Germany, not Rome');
    const ostergot = extMod.find(m => m.rawKey === 'Swedish_Ostergotland');
    assert.ok(ostergot && Math.abs(ostergot.lat - 58.4) < 0.3 && Math.abs(ostergot.lon - 15.6) < 0.3, 'Swedish_Ostergotland must geocode to Ostergotland, not Gotland');
    const saraswat = extMod.find(m => m.rawKey === 'Konkani_Brahmin_Gaud_Saraswat_(n=2)');
    assert.ok(saraswat && saraswat.lat < 22 && saraswat.lon >= 72, 'Konkani Saraswat must geocode to India, not Swat Pakistan');
    const kermanshah = extMod.find(m => m.rawKey === 'Kurdish_Iran_Kermanshah_(n=3)');
    assert.ok(kermanshah && Math.abs(kermanshah.lat - 34.31) < 0.3 && Math.abs(kermanshah.lon - 47.06) < 0.3, 'Kurdish Kermanshah must geocode to Kermanshah, not Kerman');
    const zachodnio = extMod.find(m => m.rawKey === 'Polish_Zachodniopomorskie');
    assert.ok(zachodnio && Math.abs(zachodnio.lat - 53.5) < 0.3 && Math.abs(zachodnio.lon - 15.5) < 0.3, 'Polish_Zachodniopomorskie must geocode to Zachodniopomorskie');

    // Regression assertions for explicit calendar dates and profile/culture taxonomy routing
    const mursa260 = extAnc.filter(c => c.rawKey.includes('Battle_of_Mursa_260_CE'));
    assert.ok(mursa260.length >= 2 && mursa260.every(c => c.epoch === 'iron_age'), '260 CE Battle of Mursa must route to iron_age');
    const ephesus = extAnc.find(c => c.rawKey.includes('Ephesus_(Etruscan/Italic_Profile)'));
    assert.equal(ephesus?.parentGroup, 'Italic');
    const empuriesGr = extAnc.find(c => c.rawKey.includes('Empuries_(Classical_Greek_Profile)'));
    assert.equal(empuriesGr?.parentGroup, 'Hellenic');
    const bornholmUr = extAnc.find(c => c.rawKey.includes('Bornholm_(Uralic_Profile)'));
    assert.equal(bornholmUr?.parentGroup, 'Finnic');
    const kaldamaki = extAnc.find(c => c.rawKey.includes('Kaldamaki_(Baltic_Profile)'));
    assert.equal(kaldamaki?.parentGroup, 'Baltic');
    const fatyanovo = extAnc.find(c => c.rawKey.includes('Fatyanovo'));
    assert.equal(fatyanovo?.parentGroup, 'Corded Ware');
    const sredni = extAnc.find(c => c.rawKey.includes('Sredni_Stog'));
    assert.equal(sredni?.parentGroup, 'Yamnaya Steppe');
    const welsAlpine = extAnc.find(c => c.rawKey === 'Austria_Early_Medieval_Wels_(Alpine_Profile)_(n=2)');
    assert.equal(welsAlpine?.parentGroup, 'Medieval Central Euro');
    const albMed = extAnc.filter(c => c.rawKey.startsWith('Albania_Early_Medieval_'));
    assert.ok(albMed.length >= 2 && albMed.every(c => c.parentGroup !== 'Medieval Slavic & Rus'), 'Medieval Albania must not route to Medieval Slavic & Rus');

    for (const ep of epochs) {
      assert.ok(extEpochCounts[ep] >= 300, `expected >= 300 extended cohorts in ${ep}, got ${extEpochCounts[ep]}`);
      assert.equal(stats.byEpoch[ep].extended, extEpochCounts[ep]);
    }
  });

  it('keeps Ordinary Kriging fast (< 500 ms) on full 2,400+ modern & ancient corpora via MAX_KRIGING_ANCHORS=180 spatial coarsening without cache collision', () => {
    assert.equal(g25.MAX_KRIGING_ANCHORS, 180);
    g25.clearKrigingCache();

    const target = g25.MODERN_POPULATIONS[0].coords;
    // Capture core baseline before extended calls
    const coreBefore = g25.computeEpochKrigingHeatmap(target, 'modern', 'europe', 0.1, {
      gridSize: { cols: 64, rows: 44 },
    });

    const tMod0 = performance.now();
    const extModEu = g25.computeEpochKrigingHeatmap(target, 'modern', 'europe', 0.1, {
      populations: extCorpus.ALL_MODERN_POPULATIONS,
    });
    const modEuMs = performance.now() - tMod0;
    assert.ok(modEuMs < 500, `Extended Modern Europe Kriging took ${modEuMs.toFixed(1)} ms (ceiling 500 ms)`);
    assert.ok(extModEu.anchors.length >= 800, `expected >= 800 visible Europe modern anchors, got ${extModEu.anchors.length}`);
    assert.ok(extModEu.contours.length > 50);
    assert.ok(Number.isFinite(extModEu.minDist) && Number.isFinite(extModEu.maxDist));

    const tWorld0 = performance.now();
    const extModWorld = g25.computeEpochKrigingHeatmap(target, 'modern', 'world', 0.2, {
      extraModern: extCorpus.EXTENDED_MODERN_POPULATIONS,
    });
    const modWorldMs = performance.now() - tWorld0;
    assert.ok(modWorldMs < 500, `Extended Modern World Kriging took ${modWorldMs.toFixed(1)} ms (ceiling 500 ms)`);
    assert.ok(extModWorld.anchors.length >= 2000, `expected >= 2,000 world modern anchors, got ${extModWorld.anchors.length}`);

    for (const ep of ['copper_bronze', 'iron_age', 'migration', 'medieval']) {
      const tEp0 = performance.now();
      const epGrid = g25.computeEpochKrigingHeatmap(target, ep, 'world', 0.15, {
        extraAncient: extCorpus.EXTENDED_ANCIENT_COHORTS,
      });
      const epMs = performance.now() - tEp0;
      assert.ok(epMs < 500, `Extended ${ep} World Kriging took ${epMs.toFixed(1)} ms (ceiling 500 ms)`);
      assert.ok(epGrid.anchors.length >= 300, `expected >= 300 ${ep} anchors, got ${epGrid.anchors.length}`);
      assert.ok(Number.isFinite(epGrid.minDist) && Number.isFinite(epGrid.maxDist));
    }

    // Core grid after extended runs must remain bit-for-bit identical (zero cache collision)
    const coreAfter = g25.computeEpochKrigingHeatmap(target, 'modern', 'europe', 0.1, {
      gridSize: { cols: 64, rows: 44 },
    });
    assert.deepEqual([...coreAfter.values], [...coreBefore.values]);
    assert.equal(coreAfter.anchors.length, coreBefore.anchors.length);
  });

  it('supports extraModern/extraAncient seamlessly across solver, PCA, territories, migration, and haplogroups without mutating core exports', () => {
    const sampleMod = extCorpus.EXTENDED_MODERN_POPULATIONS.slice(0, 20);
    const sampleAnc = extCorpus.EXTENDED_ANCIENT_COHORTS.slice(0, 40);

    const refs = g25.buildDefaultReferenceList(g25.MODERN_POPULATIONS, g25.ANCIENT_COHORTS, {
      extraModern: sampleMod,
      extraAncient: sampleAnc,
    });
    assert.equal(refs.length, g25.MODERN_POPULATIONS.length + g25.ANCIENT_COHORTS.length + 60);

    const closestExt = g25.computeClosestPopulations(
      g25.MODERN_POPULATIONS[0].coords,
      g25.buildDefaultReferenceList(extCorpus.ALL_MODERN_POPULATIONS, extCorpus.ALL_ANCIENT_COHORTS),
      { limit: 15 },
    );
    assert.equal(closestExt.length, 15);
    assert.ok(closestExt[0].distance <= closestExt[14].distance);

    const customBundle = g25.buildCustomPresetSources('european_iron_age', 'parent', {
      extraAncient: extCorpus.EXTENDED_ANCIENT_COHORTS,
    });
    assert.ok(customBundle.sources.length > 200);

    const pies = g25.computeMapAncestryPies('iron_age', 'iron_age', 'world', {
      extraAncient: sampleAnc,
      extraModern: sampleMod,
    });
    assert.ok(pies.length > 100);

    const terr = g25.computePeopleGroupTerritories('iron_age', 'parent', 'world', {
      gridSize: { cols: 48, rows: 32 },
      extraAncient: extCorpus.EXTENDED_ANCIENT_COHORTS,
    });
    assert.ok(terr.groups.length >= 12);

    const mig = g25.computeMigrationFlow(
      'iron_age',
      'modern',
      { kind: 'ancestry', group: 'Germanic', sourceBasis: 'iron_age', granularity: 'parent' },
      'europe',
      { gridSize: { cols: 36, rows: 24 }, maxVectors: 6, extraAncient: sampleAnc, extraModern: sampleMod },
    );
    assert.equal(mig.fromEpoch, 'iron_age');

    const hapPts = g25.computeHaplogroupMapPoints('modern', 'macro', 'europe', {
      extraModern: sampleMod,
    });
    assert.ok(hapPts.length >= 100);

    const pcaRes = g25.buildPcaPoints({
      extraModern: sampleMod,
      extraAncient: sampleAnc,
      userSamples: [
        {
          label: 'DemoUser',
          group: 'User',
          coords: g25.MODERN_POPULATIONS[0].coords,
          norm: g25.vectorNorm(g25.MODERN_POPULATIONS[0].coords),
          looksUnscaled: false,
        },
      ],
    });
    assert.equal(pcaRes.points.length, g25.MODERN_POPULATIONS.length + g25.ANCIENT_COHORTS.length + 61);
    assert.equal(pcaRes.model.components.length, 4);

    // Core exports must remain completely unmutated
    assert.equal(g25.MODERN_POPULATIONS.length, 190);
    assert.equal(g25.ANCIENT_COHORTS.length, 435);
  });

  it('smoke-checks CLI --extended flags and MCP extended: true lazy-loading', async () => {
    const cliExtCases = [
      ['catalog', '--kind', 'epochs', '--extended', '--json'],
      ['catalog', '--kind', 'modern_populations', '--query', 'Han', '--limit', '10', '--extended', '--json'],
      ['catalog', '--kind', 'ancient_cohorts', '--epoch', 'copper_bronze', '--limit', '10', '--extended', '--json'],
      ['list-epochs', '--extended', '--json'],
      ['list-groups', '--epoch', 'iron_age', '--extended', '--json'],
      ['closest', '--target', 'mod_de_ni', '--limit', '10', '--extended', '--json'],
      ['kriging', '--target', 'mod_de_ni', '--epoch', 'modern', '--region', 'europe', '--extended', '--json'],
      ['territories', '--epoch', 'iron_age', '--region', 'world', '--extended', '--json'],
    ];
    for (const argv of cliExtCases) {
      const res = await runCli(argv);
      assert.equal(res.exitCode, 0, `CLI --extended failed for ${argv.join(' ')}: ${res.stderr}`);
      assert.equal(res.data.extended, true);
    }

    const cliClosest = await runCli(['closest', '--target', 'mod_de_ni', '--limit', '5', '--extended', '--json']);
    assert.ok(cliClosest.data.corpusSize > 4000);
    const cliKrig = await runCli(['kriging', '--target', 'mod_de_ni', '--epoch', 'modern', '--region', 'europe', '--extended', '--json']);
    assert.ok(cliKrig.data.totalAnchors >= 800);

    const mcpExtCalls = [
      { name: 'g25_catalog', arguments: { kind: 'epochs', extended: true } },
      { name: 'g25_catalog', arguments: { kind: 'groups', epoch: 'iron_age', extended: true } },
      { name: 'g25_catalog', arguments: { kind: 'modern_populations', query: 'Han', limit: 15, extended: true } },
      { name: 'g25_closest', arguments: { target: 'mod_de_ni', period: 'all', limit: 10, extended: true } },
      { name: 'g25_kriging_summary', arguments: { target: 'mod_de_ni', epoch: 'modern', region: 'europe', extended: true } },
    ];
    let rid = 500;
    for (const tc of mcpExtCalls) {
      const resp = await handleMcpMessage({ jsonrpc: '2.0', id: rid++, method: 'tools/call', params: tc });
      assert.equal(resp.result.isError, false, `MCP extended ${tc.name} failed: ${resp.result.content[0].text}`);
      const payload = JSON.parse(resp.result.content[0].text);
      assert.equal(payload.extended, true);
      if (tc.name === 'g25_closest') assert.ok(payload.corpusSize > 4000);
      if (tc.name === 'g25_kriging_summary') assert.ok(payload.totalAnchors >= 800);
    }

    // Fail-closed validation: CLI --kind ancient_cohorts rejects --epoch modern; MCP rejects non-boolean extended
    const badEpochCli = await runCli(['catalog', '--kind', 'ancient_cohorts', '--epoch', 'modern', '--json']);
    assert.equal(badEpochCli.exitCode, 1);
    assert.equal(badEpochCli.data.code, 'INVALID_ENUM');

    for (const badCall of [
      { name: 'g25_catalog', arguments: { kind: 'epochs', extended: 'true' } },
      { name: 'g25_closest', arguments: { target: 'mod_de_ni', extended: 1 } },
      { name: 'g25_kriging_summary', arguments: { target: 'mod_de_ni', extended: 'yes' } },
    ]) {
      const badResp = await handleMcpMessage({ jsonrpc: '2.0', id: rid++, method: 'tools/call', params: badCall });
      assert.equal(badResp.result.isError, true, `MCP ${badCall.name} must reject non-boolean extended`);
    }
  });
});

describe('v1.6.0 Strict Closed-Union Taxonomy, 7 World Regions, 22 Presets, Global Y-DNA, Scope-Aware APIs & CLI/MCP --scope', () => {
  it('enforces zero duplicate/vague modern macro-groups across all 2,436 core + extended modern populations', () => {
    const validParents = new Set(g25.MODERN_PARENT_GROUP_ORDER);
    const validSubgroups = new Set(g25.MODERN_SUBGROUP_ORDER);
    const bannedLegacy = new Set([
      'British & Irish',
      'British & Irish Isles',
      'Balkan & SE Europe',
      'Balkan & Aegean',
      'Germanic & NW Europe',
      'Northwestern Europe',
      'Alpine & Central',
      'Central Europe',
      'Central & Eastern Europe',
      'Southern Europe',
      'Eastern Europe',
      'Western Europe',
      'Nordic',
      'Baltic & Finnic',
      'Iberia',
      'Italy',
      'Near East & Caucasus',
      'Anatolia & Caucasus',
      'Levant & Arabia',
      'North Africa',
      'Central Asia & Siberia',
      'South Asia',
      'East Asia',
      'Southeast Asia',
      'Sub-Saharan Africa',
      'Americas & Oceania',
      'Eurasia & World',
    ]);

    const seenParents = new Set();
    const seenSubgroups = new Set();
    for (const m of extCorpus.ALL_MODERN_POPULATIONS) {
      assert.equal(bannedLegacy.has(m.macroGroup), false, `banned legacy macroGroup "${m.macroGroup}" on ${m.id}`);
      assert.ok(validParents.has(m.macroGroup), `macroGroup "${m.macroGroup}" not in closed union (${m.id})`);
      assert.ok(m.subgroup && validSubgroups.has(m.subgroup), `subgroup "${m.subgroup}" not in closed union (${m.id})`);
      assert.equal(
        g25.MODERN_SUBGROUP_TO_PARENT[m.subgroup],
        m.macroGroup,
        `subgroup "${m.subgroup}" parent mismatch on ${m.id}`,
      );
      assert.equal(
        m.worldScope,
        g25.MODERN_PARENT_TO_SCOPE[m.macroGroup],
        `worldScope "${m.worldScope}" mismatch on ${m.id}`,
      );
      seenParents.add(m.macroGroup);
      seenSubgroups.add(m.subgroup);
    }

    assert.equal(seenParents.size, 31, 'all 31 ModernParentGroup values must be populated');
    assert.equal(seenSubgroups.size, 54, 'all 54 ModernSubgroup values must be populated');

    // Verify compact ./extendedCorpus bundle ceiling <= 1,850 KB
    const srcKb = statSync(path.join(REPO_ROOT, 'src', 'extendedCorpus.ts')).size / 1024;
    const distKb = statSync(path.join(REPO_ROOT, 'dist', 'extendedCorpus.js')).size / 1024;
    assert.ok(srcKb <= 1850, `src/extendedCorpus.ts is ${srcKb.toFixed(1)} KB (ceiling 1850 KB)`);
    assert.ok(distKb <= 1850, `dist/extendedCorpus.js is ${distKb.toFixed(1)} KB (ceiling 1850 KB)`);
  });

  it('validates all 8 WORLD_SCOPES and runs fitAdmixture cleanly on all 22 G25_MODEL_PRESETS (core + extended)', () => {
    assert.equal(g25.WORLD_SCOPES.length, 8);
    assert.equal(g25.G25_MODEL_PRESETS.length, 22);
    assert.equal(g25.getWorldScope('__proto__').id, 'europe');

    const coreModById = new Map(g25.MODERN_POPULATIONS.map(m => [m.id, m]));
    for (const ws of g25.WORLD_SCOPES) {
      assert.ok(g25.MAP_REGION_BOUNDS[ws.defaultRegion], `missing MAP_REGION_BOUNDS for ${ws.defaultRegion}`);
      const coreMod = g25.filterModernByScope(g25.MODERN_POPULATIONS, ws.id);
      const extMod = g25.filterModernByScope(extCorpus.ALL_MODERN_POPULATIONS, ws.id);
      const coreAnc = g25.filterAncientByScope(g25.ANCIENT_COHORTS, ws.id);
      const extAnc = g25.filterAncientByScope(extCorpus.ALL_ANCIENT_COHORTS, ws.id);
      assert.ok(coreMod.length >= 5, `scope ${ws.id} needs >= 5 core modern pops, got ${coreMod.length}`);
      assert.ok(extMod.length >= coreMod.length);
      assert.ok(coreAnc.length >= 12, `scope ${ws.id} needs >= 12 core ancient cohorts, got ${coreAnc.length}`);
      assert.ok(extAnc.length >= coreAnc.length);
      for (const tid of ws.defaultTargetIds) {
        assert.ok(coreModById.has(tid), `scope ${ws.id} defaultTargetId "${tid}" missing from core MODERN_POPULATIONS`);
      }
    }

    const presetTargetByScope = {
      european_iron_age: 'mod_de_ni',
      germanic_celtic_contact: 'mod_de_ni',
      prehistoric_trb_cw_bb: 'mod_de_sh',
      balkan_mediterranean_ia: 'mod_gr_pel',
      copper_bronze_europe: 'mod_de_ni',
      migration_period_europe: 'mod_english',
      medieval_europe: 'mod_danish',
      mena_copper_bronze: 'mod_lebanese',
      mena_iron_age: 'mod_persian',
      mena_migration: 'mod_turkish',
      mena_medieval: 'mod_moroccan',
      south_asia_bronze: 'mod_punjabi',
      south_asia_iron_age: 'mod_gujarati',
      south_asia_medieval: 'mod_tamil',
      east_asia_bronze: 'mod_han',
      east_asia_iron_age: 'mod_japanese',
      east_asia_migration: 'mod_korean',
      east_asia_medieval: 'mod_mongol',
      southeast_asia_ancient: 'mod_vietnamese',
      sub_saharan_africa_ancient: 'mod_luhya',
      americas_ancient: 'mod_quechua',
      global_macro_ancient: 'mod_han',
    };

    for (const preset of g25.G25_MODEL_PRESETS) {
      const target = coreModById.get(presetTargetByScope[preset.id]);
      assert.ok(target, `missing test target for preset ${preset.id}`);
      for (const gran of ['parent', 'subgroup']) {
        const coreSrc = g25.buildPresetSources(preset.id, gran);
        assert.ok(coreSrc.sources.length >= 5, `preset ${preset.id} needs >= 5 core sources, got ${coreSrc.sources.length}`);
        const fit = g25.fitAdmixture(coreSrc.sources, target.coords, target.display, 0, coreSrc.groupOrder);
        assert.ok(Number.isFinite(fit.distance) && fit.distance >= 0);
        const sum = fit.shares.reduce((acc, s) => acc + s.share, 0);
        assert.ok(Math.abs(sum - 1) < 1e-9, `preset ${preset.id} (${gran}) shares sum ${sum}`);
      }
      const extSrc = g25.buildPresetSources(preset.id, 'parent', extCorpus.ALL_ANCIENT_COHORTS);
      assert.ok(extSrc.sources.length >= 6, `preset ${preset.id} combined sources < 6`);
    }
  });

  it('supports parent/subgroup granularity for Modern basis and native regional PCA via buildPcaPoints({ worldScope })', () => {
    const euParents = g25.listModernGroups('parent', g25.MODERN_POPULATIONS, 'europe');
    const euSubs = g25.listModernGroups('subgroup', g25.MODERN_POPULATIONS, 'europe');
    assert.equal(euParents.length, 7);
    assert.equal(euSubs.length, 17);
    assert.ok(euSubs.some(g => g.group === 'North Germanic (Scandinavian)' && g.parentGroup === 'Germanic'));
    assert.ok(euSubs.some(g => g.group === 'East-Contact Germanic (Elbe-Oder)' && g.parentGroup === 'Germanic'));

    // Modern subgroup ancestry pies & People Groups territories use closed-union ModernSubgroup (never country names)
    const modSubPies = g25.computeMapAncestryPies('modern', 'modern', 'europe', {
      granularity: 'subgroup',
      worldScope: 'europe',
    });
    assert.ok(modSubPies.length >= 100);
    const validSubs = new Set(g25.MODERN_SUBGROUP_ORDER);
    for (const pt of modSubPies.slice(0, 15)) {
      assert.ok(validSubs.has(pt.groupLabel), `modern subgroup pie label "${pt.groupLabel}" not in closed union`);
      for (const sl of pt.slices) {
        assert.ok(validSubs.has(sl.key), `modern subgroup pie slice "${sl.key}" not in closed union`);
      }
    }

    const modSubTerr = g25.computePeopleGroupTerritories('modern', 'subgroup', 'europe', {
      gridSize: { cols: 64, rows: 42 },
      worldScope: 'europe',
    });
    assert.ok(modSubTerr.groups.length >= 14);
    assert.ok(modSubTerr.groups.every(g => validSubs.has(g.key)), 'modern subgroup territories must use closed-union ModernSubgroup');

    // Regional PCA scoping
    for (const scope of ['europe', 'mena', 'south_asia', 'east_asia', 'southeast_asia', 'sub_saharan_africa', 'americas']) {
      const pca = g25.buildPcaPoints({ worldScope: scope, granularity: 'subgroup' });
      assert.equal(pca.model.components.length, 4);
      assert.ok(pca.points.length >= 17, `regional PCA for ${scope} too small (${pca.points.length})`);
      assert.ok(pca.points.every(pt => pt.projected.every(Number.isFinite)));
    }
  });

  it('exposes global regional Y-DNA clades with Europe default 11/25 preserved, verified DOIs, aliases, and regional Kriging', () => {
    assert.equal(g25.getHaplogroupKey('macro').length, 11);
    assert.equal(g25.getHaplogroupKey('subclade').length, 25);
    assert.equal(g25.getHaplogroupKey('macro', 'global').length, 22);
    assert.equal(g25.getHaplogroupKey('subclade', 'global').length, 39);

    assert.ok(g25.getHaplogroupKey('subclade', 'east_asia').some(k => k.id === 'O2-M122'));
    assert.ok(g25.getHaplogroupKey('subclade', 'east_asia').some(k => k.id === 'D1a-M174'));
    assert.ok(g25.getHaplogroupKey('subclade', 'east_asia').some(k => k.id === 'C2-M217'));
    assert.ok(g25.getHaplogroupKey('subclade', 'southeast_asia').some(k => k.id === 'O1a-M119'));
    assert.ok(g25.getHaplogroupKey('subclade', 'southeast_asia').some(k => k.id === 'O1b-M268'));
    assert.ok(g25.getHaplogroupKey('subclade', 'south_asia').some(k => k.id === 'H-M69'));
    assert.ok(g25.getHaplogroupKey('subclade', 'south_asia').some(k => k.id === 'L-M20'));
    assert.ok(g25.getHaplogroupKey('subclade', 'south_asia').some(k => k.id === 'R2-M479'));
    assert.ok(g25.getHaplogroupKey('subclade', 'sub_saharan_africa').some(k => k.id === 'E-M2'));
    assert.ok(g25.getHaplogroupKey('subclade', 'sub_saharan_africa').some(k => k.id === 'A-M13'));
    assert.ok(g25.getHaplogroupKey('subclade', 'sub_saharan_africa').some(k => k.id === 'B-M60'));
    assert.ok(g25.getHaplogroupKey('subclade', 'americas').some(k => k.id === 'Q-M3'));
    assert.equal(g25.getHaplogroupEntry('J1-M267')?.id, 'J1');
    assert.equal(g25.getHaplogroupEntry('T-M184')?.id, 'T');
    assert.equal(g25.resolveHaplogroupCitation('karmin2015')?.doi, '10.1101/gr.186684.114');
    assert.equal(g25.resolveHaplogroupCitation('poznik2016')?.doi, '10.1038/ng.3559');

    const easY = g25.computeMultiHaplogroupKriging(['O2-M122', 'D1a-M174'], 'modern', 'subclade', 'east_asia', {
      gridSize: { cols: 48, rows: 32 },
    });
    assert.equal(easY.region, 'east_asia');
    assert.ok(easY.maxFreq >= 0.5);

    const ssaY = g25.computeMultiHaplogroupKriging(['E-M2'], 'modern', 'subclade', 'sub_saharan_africa', {
      gridSize: { cols: 48, rows: 32 },
    });
    assert.equal(ssaY.region, 'sub_saharan_africa');
    assert.ok(ssaY.maxFreq >= 0.7);
  });

  it('verifies CLI --scope and MCP scope across regional presets, catalogs, Y-DNA, and Kriging', async () => {
    const cliScopeCases = [
      ['catalog', '--kind', 'scopes', '--json'],
      ['list-groups', '--epoch', 'modern', '--granularity', 'subgroup', '--scope', 'europe', '--json'],
      ['list-groups', '--epoch', 'iron_age', '--scope', 'east_asia', '--json'],
      ['list-haplogroups', '--granularity', 'subclade', '--scope', 'south_asia', '--json'],
      ['admixture', '--target', 'mod_han', '--scope', 'east_asia', '--json'],
      ['admixture', '--target', 'mod_punjabi', '--scope', 'south_asia', '--json'],
      ['kriging', '--target', 'mod_lebanese', '--scope', 'mena', '--json'],
      ['ydna', '--clades', 'O2-M122,D1a-M174', '--scope', 'east_asia', '--json'],
      ['territories', '--epoch', 'modern', '--granularity', 'subgroup', '--scope', 'europe', '--json'],
      ['pies', '--epoch', 'modern', '--basis', 'iron_age', '--scope', 'mena', '--limit', '10', '--json'],
    ];
    for (const argv of cliScopeCases) {
      const res = await runCli(argv);
      assert.equal(res.exitCode, 0, `CLI --scope failed for ${argv.join(' ')}: ${res.stderr}`);
    }

    const mcpScopeCalls = [
      { name: 'g25_catalog', arguments: { kind: 'scopes' } },
      { name: 'g25_catalog', arguments: { kind: 'groups', epoch: 'modern', granularity: 'subgroup', scope: 'europe' } },
      { name: 'g25_catalog', arguments: { kind: 'haplogroups', granularity: 'subclade', scope: 'east_asia' } },
      { name: 'g25_admixture', arguments: { target: 'mod_quechua', scope: 'americas' } },
      { name: 'g25_kriging_summary', arguments: { target: 'mod_vietnamese', scope: 'southeast_asia' } },
      { name: 'g25_ydna_heatmap', arguments: { cladeIds: ['H-M69', 'L-M20'], scope: 'south_asia' } },
      { name: 'g25_territories', arguments: { epoch: 'modern', granularity: 'subgroup', scope: 'europe' } },
    ];
    let rid = 700;
    for (const tc of mcpScopeCalls) {
      const resp = await handleMcpMessage({ jsonrpc: '2.0', id: rid++, method: 'tools/call', params: tc });
      assert.equal(resp.result.isError, false, `MCP scope ${tc.name} failed: ${resp.result.content[0].text}`);
    }
  });

  it('enforces v1.6 review-engine regressions (strict CLI/MCP validation, Kriging subgroup exclusions, haplogroup alias normalization, migration effectiveScope, corpus/geo purity, 1x1 grid guards, and scope defaults)', async () => {
    // Finding #5: CLI strict boolean parsing & per-command unknown flag rejection
    const badBool = await runCli(['list-epochs', '--extended=bogus', '--json']);
    assert.equal(badBool.exitCode, 1);
    assert.equal(badBool.data.code, 'INVALID_BOOLEAN');

    const okBoolFalse = await runCli(['list-epochs', '--extended=false', '--json']);
    assert.equal(okBoolFalse.exitCode, 0);
    assert.equal(okBoolFalse.data.extended, false);

    const okBoolOne = await runCli(['list-epochs', '--extended=1', '--json']);
    assert.equal(okBoolOne.exitCode, 0);
    assert.equal(okBoolOne.data.extended, true);

    const badUnknownFlag = await runCli(['list-epochs', '--scpoe', 'europe', '--json']);
    assert.equal(badUnknownFlag.exitCode, 1);
    assert.equal(badUnknownFlag.data.code, 'UNKNOWN_FLAG');

    const wrongCmdFlag = await runCli(['list-epochs', '--subtract', 'Slavic', '--json']);
    assert.equal(wrongCmdFlag.exitCode, 1);
    assert.equal(wrongCmdFlag.data.code, 'UNKNOWN_FLAG');

    // Finding #5: MCP additionalProperties: false enforcement & optional string validation
    const mcpExtraProp = await handleMcpMessage({
      jsonrpc: '2.0',
      id: 901,
      method: 'tools/call',
      params: { name: 'g25_catalog', arguments: { kind: 'epochs', scpoe: 'europe' } },
    });
    assert.equal(mcpExtraProp.result.isError, true);
    assert.match(JSON.parse(mcpExtraProp.result.content[0].text).error, /Unknown argument "scpoe"/);

    for (const [idx, params] of [
      { name: 'g25_estimate_ancestry', arguments: { text: '50% Irish 50% Polish', label: 12345 } },
      { name: 'g25_closest', arguments: { target: 'mod_irish', query: 12345 } },
      { name: 'g25_catalog', arguments: { kind: 'modern_populations', query: 12345 } },
      {
        name: 'g25_gedmatch_convert',
        arguments: {
          text: 'K13,44.12,25.43,12.10,6.55,6.20,1.10,1.20,0.80,0.90,0.60,0.40,0.30,0.30',
          kitNumber: 12345,
        },
      },
    ].entries()) {
      const badStr = await handleMcpMessage({ jsonrpc: '2.0', id: 910 + idx, method: 'tools/call', params });
      assert.equal(badStr.result.isError, true, `MCP ${params.name} must reject non-string optional field`);
      assert.match(badStr.result.content[0].text, /expected a string/i);
    }

    // Finding #6: computeEpochKrigingHeatmap modern subgroup exclusion & anchor.group granularity
    const target = g25.MODERN_POPULATIONS.find(p => p.id === 'mod_de_ni').coords;
    const validSubs = new Set(g25.MODERN_SUBGROUP_ORDER);
    const subGrid = g25.computeEpochKrigingHeatmap(target, 'modern', 'europe', 0.1, {
      granularity: 'subgroup',
      excludedGroups: ['Northwest Germanic (North Sea)'],
      gridSize: { cols: 24, rows: 16 },
    });
    assert.ok(subGrid.anchors.length > 50);
    assert.ok(
      subGrid.anchors.every(a => a.group !== 'Northwest Germanic (North Sea)' && validSubs.has(a.group)),
      'Modern subgroup Kriging must exclude matching subgroups and label anchor.group by ModernSubgroup',
    );

    // Finding #7: Haplogroup alias normalization in subclade mode & migration flow
    const aliasPop = {
      ...g25.MODERN_POPULATIONS[0],
      id: 'test_alias_j1',
      display: 'Alias Test Pop',
      lat: 33.9,
      lon: 35.8,
      ySubcladeShares: { 'J1-M267': 0.35, 'J1': 0.25, 'T-M184': 0.4 },
    };
    const subPts = g25.computeHaplogroupMapPoints('modern', 'subclade', 'mena', { populations: [aliasPop] });
    assert.equal(subPts.length, 1);
    const j1Slice = subPts[0].slices.find(s => s.key === 'J1');
    const tSlice = subPts[0].slices.find(s => s.key === 'T');
    assert.ok(j1Slice && Math.abs(j1Slice.share - 0.6) < 1e-9, 'J1-M267 and J1 shares must normalize and sum to 0.6');
    assert.ok(tSlice && Math.abs(tSlice.share - 0.4) < 1e-9, 'T-M184 must normalize to canonical T');

    const migAlias = g25.computeMigrationFlow(
      'iron_age',
      'modern',
      { kind: 'ydna', cladeIds: ['J1-M267'], granularity: 'subclade' },
      'mena',
      { gridSize: { cols: 24, rows: 16 }, maxVectors: 6 },
    );
    const migCanon = g25.computeMigrationFlow(
      'iron_age',
      'modern',
      { kind: 'ydna', cladeIds: ['J1'], granularity: 'subclade' },
      'mena',
      { gridSize: { cols: 24, rows: 16 }, maxVectors: 6 },
    );
    assert.equal(migAlias.sourceCores.length, migCanon.sourceCores.length);
    assert.ok(migAlias.sourceCores.length >= 1 && migAlias.sourceCores[0].share > 0.2);

    // Finding #8: CLI and MCP migration infer effectiveScope from regional --region without requiring --scope
    const cliMigMena = await runCli([
      'migration',
      '--from', 'iron_age',
      '--to', 'modern',
      '--group', 'Levantine IA',
      '--region', 'mena',
      '--json',
    ]);
    assert.equal(cliMigMena.exitCode, 0, `CLI migration --region mena failed: ${cliMigMena.stderr}`);
    assert.equal(cliMigMena.data.region, 'mena');

    const mcpMigMena = await handleMcpMessage({
      jsonrpc: '2.0',
      id: 920,
      method: 'tools/call',
      params: {
        name: 'g25_migration_flow',
        arguments: {
          fromEpoch: 'iron_age',
          toEpoch: 'modern',
          kind: 'ancestry',
          group: 'Levantine IA',
          region: 'mena',
        },
      },
    });
    assert.equal(mcpMigMena.result.isError, false, `MCP migration region=mena failed: ${mcpMigMena.result.content[0].text}`);

    // Finding #9: Walloon Brabant taxonomy, Pantar/Jakarta land pins, zero Euro lat>45 Profile in MENA, zero empty preset subgroups, widened bounds
    const walloonBrabant = extCorpus.EXTENDED_MODERN_POPULATIONS.find(p => p.id === 'xmod_belgian_walloon_brabant');
    assert.ok(walloonBrabant, 'xmod_belgian_walloon_brabant must exist');
    assert.equal(walloonBrabant.macroGroup, 'Romance');
    assert.equal(walloonBrabant.subgroup, 'Gallo-Romance (French & Walloon)');

    const worldPolys = g25.indexPolygons(g25.polygonsForRegion('world'));
    const jakarta = extCorpus.EXTENDED_MODERN_POPULATIONS.find(p => p.id === 'xmod_indonesian_jakarta_java_bali_profile');
    const pantarMod = extCorpus.EXTENDED_MODERN_POPULATIONS.find(p => p.id === 'xmod_pantar');
    const pantarAnc = extCorpus.EXTENDED_ANCIENT_COHORTS.find(c => c.rawKey.includes('Indonesia_Pantar'));
    for (const pin of [jakarta, pantarMod, pantarAnc]) {
      assert.ok(pin, 'Expected Indonesia Pantar/Jakarta pin to exist');
      assert.equal(g25.isPointOnLand(pin.lon, pin.lat, worldPolys), true, `${pin.id} (${pin.lat}, ${pin.lon}) must sit on land`);
    }

    const badEuroMena = extCorpus.EXTENDED_ANCIENT_COHORTS.filter(
      c => (c.worldScope === 'mena' || c.models.includes('mena_iron_age')) && c.lat > 45 && c.rawKey.includes('Profile'),
    );
    assert.equal(badEuroMena.length, 0, 'European-excavated (lat > 45) (*_Profile) burials must never enter MENA scope or mena_iron_age');

    for (const preset of g25.G25_MODEL_PRESETS) {
      for (const sg of preset.subgroupOrder) {
        const count = extCorpus.ALL_ANCIENT_COHORTS.filter(c => c.models.includes(preset.id) && c.subgroup === sg).length;
        assert.ok(count > 0, `Preset ${preset.id} subgroup "${sg}" has 0 cohorts`);
      }
    }

    assert.equal(g25.MAP_REGION_BOUNDS.world.minLon, -180);
    assert.equal(g25.MAP_REGION_BOUNDS.world.maxLon, 180);
    assert.equal(g25.MAP_REGION_BOUNDS.southeast_asia.maxLon, 172);
    const lapita = g25.ANCIENT_COHORTS.find(c => c.id === 'sea_ia_vu_lapita');
    assert.ok(
      lapita &&
        lapita.lon >= g25.MAP_REGION_BOUNDS.southeast_asia.minLon &&
        lapita.lon <= g25.MAP_REGION_BOUNDS.southeast_asia.maxLon,
      'sea_ia_vu_lapita (168.32E) must sit inside southeast_asia bounds',
    );

    // Finding #10: 1x1, 1x2, and 2x1 degenerate grid sizes never divide by zero or emit NaN coordinates
    for (const gridSize of [{ cols: 1, rows: 1 }, { cols: 2, rows: 1 }, { cols: 1, rows: 2 }]) {
      const k1 = g25.computeKrigingHeatmap(target, 'europe', 0.1, g25.MODERN_POPULATIONS, gridSize);
      assert.equal(k1.landMask.length, gridSize.cols * gridSize.rows);
      const t1 = g25.computePeopleGroupTerritories('iron_age', 'parent', 'europe', { gridSize });
      assert.equal(t1.landMask.length, gridSize.cols * gridSize.rows);
      for (const b of t1.boundaries) {
        assert.ok(
          Number.isFinite(b.x1) && Number.isFinite(b.y1) && Number.isFinite(b.x2) && Number.isFinite(b.y2),
          'Territory boundary coordinates must stay finite for degenerate grids',
        );
      }
    }

    // Finding #11: CLI & MCP forward worldScope in Kriging and derive scope-native default Y-DNA clades
    const cliYdnaEas = await runCli(['ydna', '--scope', 'east_asia', '--json']);
    assert.equal(cliYdnaEas.exitCode, 0, `CLI ydna --scope east_asia failed: ${cliYdnaEas.stderr}`);
    assert.equal(cliYdnaEas.data.region, 'east_asia');
    const easKeyIds = new Set(g25.getHaplogroupKey('subclade', 'east_asia').map(k => k.id));
    assert.ok(cliYdnaEas.data.cladeIds.length > 0 && cliYdnaEas.data.cladeIds.every(id => easKeyIds.has(id)));
    assert.equal(cliYdnaEas.data.cladeIds.includes('I1-M253'), false);

    const mcpYdnaSa = await handleMcpMessage({
      jsonrpc: '2.0',
      id: 925,
      method: 'tools/call',
      params: { name: 'g25_ydna_heatmap', arguments: { scope: 'south_asia' } },
    });
    assert.equal(mcpYdnaSa.result.isError, false);
    const saPayload = JSON.parse(mcpYdnaSa.result.content[0].text);
    const saKeyIds = new Set(g25.getHaplogroupKey('subclade', 'south_asia').map(k => k.id));
    assert.ok(saPayload.cladeIds.length > 0 && saPayload.cladeIds.every(id => saKeyIds.has(id)));
    assert.equal(saPayload.cladeIds.includes('I1-M253'), false);

    const cliKrigEas = await runCli(['kriging', '--target', 'mod_han', '--scope', 'east_asia', '--json']);
    assert.equal(cliKrigEas.exitCode, 0);
    assert.equal(cliKrigEas.data.region, 'east_asia');
  });
});

describe('v1.7.0 AADR v66.p1 7-Region Int16 Base64 Sharded Corpus, Real Ancient Y-DNA, Primary DOIs & Latency', () => {
  const regionalScopes = [
    'europe',
    'mena',
    'south_asia',
    'east_asia',
    'southeast_asia',
    'sub_saharan_africa',
    'americas',
  ];
  const shardDistFiles = [
    'shardEurope.js',
    'shardMena.js',
    'shardSouthAsia.js',
    'shardEastAsia.js',
    'shardSoutheastAsia.js',
    'shardSubSaharanAfrica.js',
    'shardAmericas.js',
  ];

  it('enforces compiled 7-shard byte budgets (<= 2.50 MB combined, Europe <= 1.45 MB) and manifest parity via loadRegionShard()', async () => {
    let totalBytes = 0;
    for (const file of shardDistFiles) {
      const sz = statSync(path.join(REPO_ROOT, 'dist', file)).size;
      totalBytes += sz;
      if (file === 'shardEurope.js') {
        assert.ok(sz <= 1_450_000, `dist/shardEurope.js is ${sz} bytes (ceiling 1,450,000)`);
      }
    }
    assert.ok(totalBytes <= 2_500_000, `Combined dist/shard*.js is ${totalBytes} bytes (ceiling 2,500,000)`);

    const manifest = corpusShards.CORPUS_SHARD_MANIFEST;
    assert.equal(manifest.version, '1.7.0');
    assert.equal(manifest.totalCoreCount, 625);
    assert.equal(manifest.totalCombinedCount, extCorpus.EXTENDED_CORPUS_STATS.totalCombinedCount);
    assert.ok(manifest.totalCombinedCount >= 14_000);
    assert.ok(manifest.totalIndividuals >= 45_000);
    assert.ok(manifest.totalYDnaEnrichedAncient >= 3_000);

    const validSubclades = new Set(g25.HAPLOGROUP_SUBCLADE_KEY.map(k => k.id));
    const validParents = new Set(g25.MODERN_PARENT_GROUP_ORDER);
    const validSubgroups = new Set(g25.MODERN_SUBGROUP_ORDER);
    const seenIds = new Set([...g25.MODERN_POPULATIONS.map(m => m.id), ...g25.ANCIENT_COHORTS.map(c => c.id)]);
    const seenRawKeys = new Set([
      ...g25.MODERN_POPULATIONS.map(m => m.rawKey),
      ...g25.ANCIENT_COHORTS.map(c => c.rawKey),
    ]);
    const allEpochs = ['copper_bronze', 'iron_age', 'migration', 'medieval', 'modern'];

    let summedMod = 0;
    let summedAnc = 0;
    let totalYDnaAncient = 0;

    for (const scope of regionalScopes) {
      const loaded = await corpusShards.loadRegionShard(scope);
      assert.equal(loaded.scope, scope);
      const entry = manifest.regions[scope];
      assert.equal(loaded.modernPopulations.length, entry.shardModernCount);
      assert.equal(loaded.ancientCohorts.length, entry.shardAncientCount);
      summedMod += loaded.modernPopulations.length;
      summedAnc += loaded.ancientCohorts.length;

      // Every single cell across 7 regions x 5 epochs must be strictly non-zero
      for (const ep of allEpochs) {
        assert.ok(
          entry.totalByEpoch[ep] > 0,
          `Region ${scope} epoch ${ep} must have > 0 combined samples`,
        );
        assert.ok(
          entry.byEpoch[ep] > 0,
          `Region ${scope} shard epoch ${ep} must have > 0 extended samples`,
        );
      }

      // Check every modern record in the shard
      for (const m of loaded.modernPopulations) {
        assert.equal(m.worldScope, scope);
        assert.ok(!seenIds.has(m.id), `duplicate modern shard id ${m.id}`);
        assert.ok(!seenRawKeys.has(m.rawKey), `duplicate modern shard rawKey ${m.rawKey}`);
        seenIds.add(m.id);
        seenRawKeys.add(m.rawKey);
        assert.ok(validParents.has(m.macroGroup), `invalid macroGroup ${m.macroGroup}`);
        assert.ok(m.subgroup && validSubgroups.has(m.subgroup), `invalid subgroup ${m.subgroup}`);
        assert.ok(m.citationId && g25.G25_CITATIONS[m.citationId], `missing citation ${m.citationId}`);
        assert.match(g25.G25_CITATIONS[m.citationId].url, /^https:\/\/doi\.org\/10\./);
        assert.ok(m.lat >= -60 && m.lat <= 78 && m.lon >= -180 && m.lon <= 180);
      }

      // Check every ancient record in the shard including real sequenced AADR Y-DNA
      let shardYDna = 0;
      for (const c of loaded.ancientCohorts) {
        assert.equal(c.worldScope, scope);
        assert.ok(!seenIds.has(c.id), `duplicate ancient shard id ${c.id}`);
        assert.ok(!seenRawKeys.has(c.rawKey), `duplicate ancient shard rawKey ${c.rawKey}`);
        seenIds.add(c.id);
        seenRawKeys.add(c.rawKey);
        assert.ok(g25.G25_CITATIONS[c.citationId], `missing citation ${c.citationId}`);
        assert.match(g25.G25_CITATIONS[c.citationId].url, /^https:\/\/doi\.org\/10\./);
        assert.ok(c.lat >= -60 && c.lat <= 78 && c.lon >= -180 && c.lon <= 180);
        if (c.ySubcladeShares) {
          shardYDna++;
          const keys = Object.keys(c.ySubcladeShares);
          assert.ok(keys.length > 0);
          for (const k of keys) {
            assert.ok(validSubclades.has(k), `invalid ancient Y-DNA clade ${k} on ${c.id}`);
          }
        }
      }
      assert.ok(shardYDna > 0, `Shard ${scope} must carry real sequenced ancient Y-DNA`);
      assert.equal(shardYDna, entry.yDnaEnrichedAncientCount);
      totalYDnaAncient += shardYDna;
    }

    assert.equal(totalYDnaAncient, manifest.totalYDnaEnrichedAncient);
    assert.equal(summedMod, extCorpus.EXTENDED_MODERN_POPULATIONS.length);
    assert.equal(summedAnc, extCorpus.EXTENDED_ANCIENT_COHORTS.length);

    // loadRegionShard('global') loads all 7 shards in parallel and matches extendedCorpus exactly
    const globalLoaded = await corpusShards.loadRegionShard('global');
    assert.equal(globalLoaded.scope, 'global');
    assert.equal(globalLoaded.modernPopulations.length, summedMod);
    assert.equal(globalLoaded.ancientCohorts.length, summedAnc);

    // Fail-closed check for invalid and prototype-polluting scope identifiers
    await assert.rejects(() => corpusShards.loadRegionShard('not_a_region'), RangeError);
    await assert.rejects(() => corpusShards.loadRegionShard('constructor'), RangeError);
    await assert.rejects(() => corpusShards.loadRegionShard('__proto__'), RangeError);
  });

  it('keeps full-shard declustered Ordinary Kriging (< 300 ms), ancient Y-DNA Kriging, and scope-targeted CLI/MCP fast across all 7 shards', async () => {
    g25.clearKrigingCache();
    const targetByScope = {
      europe: 'mod_de_ni',
      mena: 'mod_lebanese',
      south_asia: 'mod_punjabi',
      east_asia: 'mod_han',
      southeast_asia: 'mod_vietnamese',
      sub_saharan_africa: 'mod_luhya',
      americas: 'mod_quechua',
    };
    const coreById = new Map(g25.MODERN_POPULATIONS.map(m => [m.id, m]));

    for (const scope of regionalScopes) {
      const shard = await corpusShards.loadRegionShard(scope);
      const region = g25.getWorldScope(scope).defaultRegion;
      const target = coreById.get(targetByScope[scope]).coords;

      const t0 = performance.now();
      const modGrid = g25.computeEpochKrigingHeatmap(target, 'modern', region, 0.15, {
        worldScope: scope,
        extraModern: shard.modernPopulations,
      });
      const modMs = performance.now() - t0;
      assert.ok(modMs < 300, `Shard ${scope} modern Kriging took ${modMs.toFixed(1)} ms (ceiling 300 ms)`);
      assert.ok(modGrid.anchors.length > 0 && Number.isFinite(modGrid.minDist));

      const t1 = performance.now();
      const ancGrid = g25.computeEpochKrigingHeatmap(target, 'iron_age', region, 0.15, {
        worldScope: scope,
        extraAncient: shard.ancientCohorts,
      });
      const ancMs = performance.now() - t1;
      assert.ok(ancMs < 300, `Shard ${scope} iron_age Kriging took ${ancMs.toFixed(1)} ms (ceiling 300 ms)`);
      assert.ok(ancGrid.anchors.length > 0 && Number.isFinite(ancGrid.minDist));
    }

    // Ancient Y-DNA Kriging using real sequenced AADR v66.p1 ancient males in Americas (Q-M3) & East Asia (O2-M122)
    const amrShard = await corpusShards.loadRegionShard('americas');
    const amrY = g25.computeMultiHaplogroupKriging(['Q-M3'], 'medieval', 'subclade', 'americas', {
      extraAncient: amrShard.ancientCohorts,
      gridSize: { cols: 48, rows: 32 },
    });
    assert.ok(amrY.points.length >= 100, `expected >= 100 ancient Americas Y-DNA points, got ${amrY.points.length}`);
    assert.ok(amrY.maxFreq >= 0.5);

    const easShard = await corpusShards.loadRegionShard('east_asia');
    const easY = g25.computeMultiHaplogroupKriging(['O2-M122'], 'iron_age', 'subclade', 'east_asia', {
      extraAncient: easShard.ancientCohorts,
      gridSize: { cols: 48, rows: 32 },
    });
    assert.ok(easY.points.length >= 80, `expected >= 80 ancient East Asia Y-DNA points, got ${easY.points.length}`);

    // Scope-targeted shard loading in CLI and MCP
    const cliStats = await runCli(['catalog', '--kind', 'stats', '--json']);
    assert.equal(cliStats.exitCode, 0);
    assert.equal(cliStats.data.manifest.version, '1.7.0');
    assert.ok(cliStats.data.stats.totalCombinedCount >= 14_000);

    const cliScopesExt = await runCli(['catalog', '--kind', 'scopes', '--extended', '--json']);
    assert.equal(cliScopesExt.exitCode, 0);
    const sasScope = cliScopesExt.data.scopes.find(s => s.id === 'south_asia');
    assert.ok(sasScope && sasScope.ancientCount >= 200);

    const cliMenaExt = await runCli(['kriging', '--target', 'mod_lebanese', '--scope', 'mena', '--extended', '--json']);
    assert.equal(cliMenaExt.exitCode, 0);
    assert.equal(cliMenaExt.data.extended, true);
    assert.equal(cliMenaExt.data.region, 'mena');

    const mcpScopesExt = await handleMcpMessage({
      jsonrpc: '2.0',
      id: 950,
      method: 'tools/call',
      params: { name: 'g25_catalog', arguments: { kind: 'scopes', extended: true } },
    });
    assert.equal(mcpScopesExt.result.isError, false);
    const mcpScopesData = JSON.parse(mcpScopesExt.result.content[0].text);
    assert.ok(mcpScopesData.scopes.find(s => s.id === 'americas').ancientCount >= 700);

    const mcpKrigAmr = await handleMcpMessage({
      jsonrpc: '2.0',
      id: 951,
      method: 'tools/call',
      params: { name: 'g25_kriging_summary', arguments: { target: 'mod_quechua', scope: 'americas', extended: true } },
    });
    assert.equal(mcpKrigAmr.result.isError, false);
  });

  it('enforces all 10 v1.7 review-engine regressions across shards, Y-DNA, manifest parity, citations, and viewport-aware Kriging', async () => {
    const manifest = corpusShards.CORPUS_SHARD_MANIFEST;

    // Fix #6: Per-region totalIndividuals includes core + shard individuals and sums exactly to manifest.totalIndividuals
    const regionIndSum = Object.values(manifest.regions).reduce((acc, r) => acc + r.totalIndividuals, 0);
    assert.equal(regionIndSum, manifest.totalIndividuals);
    for (const scope of regionalScopes) {
      const r = manifest.regions[scope];
      assert.ok(r.totalIndividuals > r.shardIndividuals, `${scope} totalIndividuals must include core individuals`);
    }

    // Fix #1 & #2 & #3 & #5: Audit all 7 shards for join purity, geographic envelopes, Y-DNA hygiene, display hygiene, and normalized shares
    const europeShard = await corpusShards.loadRegionShard('europe');
    const menaShard = await corpusShards.loadRegionShard('mena');
    const sasShard = await corpusShards.loadRegionShard('south_asia');
    const easShard = await corpusShards.loadRegionShard('east_asia');
    const seaShard = await corpusShards.loadRegionShard('southeast_asia');
    const ssaShard = await corpusShards.loadRegionShard('sub_saharan_africa');
    const amrShard = await corpusShards.loadRegionShard('americas');

    assert.equal(
      menaShard.modernPopulations.filter(m => m.country === 'China').length,
      0,
      'shardMena must contain zero China-country modern records (blocks Berber T41 collision)',
    );
    assert.equal(
      sasShard.modernPopulations.filter(m => m.country === 'United States').length,
      0,
      'shardSouthAsia must contain zero United States-country modern records',
    );
    assert.equal(
      easShard.modernPopulations.filter(m => /tlingit/i.test(m.rawKey)).length,
      0,
      'shardEastAsia must contain zero Tlingit records',
    );

    const inScopeEnvelope = (scope, lat, lon) => {
      switch (scope) {
        case 'europe':
          return lat >= 27.5 && lat <= 73.0 && lon >= -55.0 && lon <= 65.0;
        case 'mena':
          return lat >= 10.0 && lat <= 47.0 && lon >= -20.0 && lon <= 76.0;
        case 'south_asia':
          return lat >= 4.0 && lat <= 44.0 && lon >= 52.0 && lon <= 99.0;
        case 'east_asia':
          return lat >= 15.0 && lat <= 76.0 && lon >= 40.0 && lon <= 180.0;
        case 'southeast_asia':
          return lat >= -48.0 && lat <= 30.0 && (lon >= 91.0 || lon <= -130.0);
        case 'sub_saharan_africa':
          return lat >= -37.0 && lat <= 25.0 && lon >= -26.0 && lon <= 60.0;
        case 'americas':
          return lat >= -57.0 && lat <= 84.0 && (lon <= -25.0 || lon >= 165.0);
        default:
          return false;
      }
    };

    const allShards = [europeShard, menaShard, sasShard, easShard, seaShard, ssaShard, amrShard];
    for (const sh of allShards) {
      for (const rec of [...sh.modernPopulations, ...sh.ancientCohorts]) {
        const ctry = rec.country ?? rec.region;
        // Fix #5: Zero (n <N>) display leaks
        assert.equal(
          /\(n\s+\d+\)/i.test(rec.display),
          false,
          `Merged display must not leak (n N): ${rec.rawKey} -> ${rec.display}`,
        );
        // Fix #5: Every ySubcladeShares sums to 1.0 within 1e-3
        if (rec.ySubcladeShares) {
          const ySum = Object.values(rec.ySubcladeShares).reduce((a, b) => a + b, 0);
          assert.ok(Math.abs(ySum - 1) < 1e-3, `ySubcladeShares sum ${ySum} must equal 1.0 on ${rec.id}`);
        }
        // Fix #2: Strict Cuba, Argentina, and Americas bounds across all records
        if (ctry === 'Cuba') {
          assert.ok(rec.lat >= 19 && rec.lat <= 24 && rec.lon >= -86 && rec.lon <= -73, `Bad Cuba coord on ${rec.id}`);
        }
        if (ctry === 'Argentina') {
          assert.ok(rec.lat >= -56 && rec.lat <= -21 && rec.lon >= -74 && rec.lon <= -53, `Bad Argentina coord on ${rec.id}`);
        }
        if (sh.scope === 'americas') {
          assert.ok(rec.lon <= -25 || rec.lon >= 165, `Americas point ${rec.id} has non-Americas lon ${rec.lon}`);
        }
        if (!rec.id.startsWith('xmod_') && !rec.id.startsWith('x_')) {
          assert.ok(
            inScopeEnvelope(sh.scope, rec.lat, rec.lon),
            `AADR record ${rec.id} (${ctry}: ${rec.lat}, ${rec.lon}) fell outside ${sh.scope} envelope`,
          );
        }
      }
    }

    // Fix #3: Y-DNA clade hygiene across shards
    assert.equal(
      europeShard.ancientCohorts.filter(c => c.ySubcladeShares && 'A-M13' in c.ySubcladeShares).length,
      0,
      'Europe must have zero A-M13 miscalls',
    );
    assert.equal(
      amrShard.ancientCohorts.filter(c => c.ySubcladeShares && 'A-M13' in c.ySubcladeShares).length,
      0,
      'Americas must have zero A-M13 miscalls',
    );
    assert.equal(
      [...europeShard.ancientCohorts, ...menaShard.ancientCohorts].filter(
        c => c.ySubcladeShares && 'M-P256' in c.ySubcladeShares,
      ).length,
      0,
      'Europe and MENA must have zero M-P256 miscalls',
    );
    const euroH2Miscalls = europeShard.ancientCohorts.filter(
      c =>
        c.ySubcladeShares &&
        'H-M69' in c.ySubcladeShares &&
        /Baalberge|I6542|I15941|BOU2|BG72|R118|WET370|2H07|CDP00|I2520/i.test(c.rawKey),
    );
    assert.equal(euroH2Miscalls.length, 0, 'European Neolithic H2-P96 samples must never map to H-M69');
    assert.ok(
      ssaShard.ancientCohorts.filter(c => c.ySubcladeShares && 'A-M13' in c.ySubcladeShares).length >= 4,
      'Sub-Saharan Africa must retain authentic derived A-M13 ancient males',
    );
    assert.ok(
      seaShard.ancientCohorts.filter(c => c.ySubcladeShares && 'M-P256' in c.ySubcladeShares).length >= 6,
      'Southeast Asia / Oceania must retain authentic derived M-P256 ancient males',
    );

    // Fix #4: Fail-closed invalid scopes
    await assert.rejects(() => corpusShards.loadRegionShard('not_a_region'), RangeError);
    await assert.rejects(() => corpusShards.loadRegionShard('constructor'), RangeError);

    // Fix #8: Citations hygiene, preprint deduplication, and accurate preprint journal labeling
    for (const [id, cit] of Object.entries(g25.G25_CITATIONS)) {
      const combined = `${cit.authors} ${cit.title} ${cit.journal}`;
      assert.equal(/&(?:amp|lt|gt|quot|#39|apos);/i.test(combined), false, `HTML entity leaked in citation ${id}`);
      assert.notEqual(cit.journal, 'Peer-Reviewed Genomics Journal', `Placeholder journal in citation ${id}`);
    }
    assert.equal(Object.hasOwn(g25.G25_CITATIONS, 'aadr_gerber2024'), false, 'bioRxiv duplicate aadr_gerber2024 must be removed');
    assert.equal(g25.G25_CITATIONS.aadr_gerber2024_2?.doi, '10.1126/sciadv.adq5864');
    assert.equal(g25.G25_CITATIONS.aadr_nedoluzhko2022?.journal, 'Research Square Preprint');

    // Fix #9: Iran_ShahriSokhta_BA2 routes to south_asia and south_asia_bronze (Indus Periphery)
    const sisBa2 = extCorpus.EXTENDED_ANCIENT_COHORTS.filter(c => /shahr[_-]?i[_-]?sokhta.*ba2/i.test(c.rawKey));
    assert.ok(sisBa2.length >= 3, 'Expected Iran_ShahriSokhta_BA2 cohorts in extended corpus');
    for (const c of sisBa2) {
      assert.equal(c.worldScope, 'south_asia', `${c.rawKey} must route to south_asia`);
      assert.equal(c.parentGroup, 'Indus Periphery (IVC)');
      assert.ok(c.models.includes('south_asia_bronze'), `${c.rawKey} must promote into south_asia_bronze`);
      assert.equal(c.models.includes('mena_copper_bronze'), false);
    }

    // Fix #7: Viewport-aware CLI and MCP Kriging loads both Europe and MENA shards for Mediterranean
    const cliMed = await runCli([
      'kriging',
      '--target', 'mod_lebanese',
      '--scope', 'europe',
      '--region', 'mediterranean',
      '--extended',
      '--json',
    ]);
    assert.equal(cliMed.exitCode, 0, `CLI Mediterranean extended Kriging failed: ${cliMed.stderr}`);
    assert.ok(cliMed.data.totalAnchors > 1200, `Expected Europe + MENA Mediterranean anchors (> 1200), got ${cliMed.data.totalAnchors}`);
    assert.ok(
      cliMed.data.nearestAnchors.some(a => a.id.startsWith('xmod_lebanese') || a.id.startsWith('m17_israel')),
      'Mediterranean extended Kriging with --scope europe must include MENA shard anchors',
    );

    const cliWorld = await runCli([
      'kriging',
      '--target', 'mod_de_ni',
      '--scope', 'europe',
      '--region', 'world',
      '--extended',
      '--json',
    ]);
    assert.equal(cliWorld.exitCode, 0);
    assert.ok(cliWorld.data.totalAnchors > 4000, `Expected all-7-shard world anchors (> 4000), got ${cliWorld.data.totalAnchors}`);

    const mcpMed = await handleMcpMessage({
      jsonrpc: '2.0',
      id: 960,
      method: 'tools/call',
      params: {
        name: 'g25_kriging_summary',
        arguments: { target: 'mod_lebanese', scope: 'europe', region: 'mediterranean', extended: true },
      },
    });
    assert.equal(mcpMed.result.isError, false);
    const mcpMedData = JSON.parse(mcpMed.result.content[0].text);
    assert.ok(mcpMedData.totalAnchors > 1200);
    assert.ok(mcpMedData.nearestAnchors.some(a => a.id.startsWith('xmod_lebanese') || a.id.startsWith('m17_israel')));

    // Fix #10: MCP tools/list descriptions reflect the 14,700+ regional-sharded corpus
    const mcpToolsResp = await handleMcpMessage({ jsonrpc: '2.0', id: 961, method: 'tools/list', params: {} });
    const toolsByName = new Map(mcpToolsResp.result.tools.map(t => [t.name, t]));
    assert.match(toolsByName.get('g25_catalog').inputSchema.properties.extended.description, /14,700\+/);
    assert.match(toolsByName.get('g25_closest').inputSchema.properties.extended.description, /14,700\+/);
    assert.doesNotMatch(toolsByName.get('g25_catalog').inputSchema.properties.extended.description, /4,800/);
    assert.doesNotMatch(toolsByName.get('g25_closest').inputSchema.properties.extended.description, /4,800/);
  });

  it('exposes adjacent Periphery Groups across all 7 World Regions, 5 epochs, Pies, Y-DNA, Territories, and Migration Flow', () => {
    // Europe periphery exposes Egyptian & Coptic, Maghrebi, Levantine, Anatolian, Caucasian
    const euModPeriph = g25.listPeripheryEpochGroups('modern', 'subgroup', 'europe').map(g => g.group);
    assert.ok(euModPeriph.includes('Egyptian & Coptic'), 'Europe periphery must include Egyptian & Coptic');
    assert.ok(euModPeriph.includes('Maghrebi & Amazigh (Berber)'), 'Europe periphery must include Maghrebi');
    assert.ok(euModPeriph.includes('Levantine & Jewish Diaspora'), 'Europe periphery must include Levantine');
    assert.ok(!euModPeriph.includes('Northern Sinitic'), 'Europe periphery must not pull unrelated East Asian groups');

    // Adding Egyptian & Coptic directly onto Europe Modern Pies works cleanly
    const euPiesWithEgypt = g25.computeMapAncestryPies('modern', 'modern', 'europe', {
      granularity: 'subgroup',
      worldScope: 'europe',
      addedGroups: ['Egyptian & Coptic'],
    });
    assert.ok(euPiesWithEgypt.length >= 60);
    const euPiesWithPeriph = g25.computeMapAncestryPies('modern', 'modern', 'europe', {
      granularity: 'subgroup',
      worldScope: 'europe',
      includePeriphery: true,
    });
    assert.ok(
      euPiesWithPeriph.some(pt => pt.slices.some(s => s.key === 'Egyptian & Coptic' || s.key === 'Maghrebi & Amazigh (Berber)')),
      'Europe modern pies with includePeriphery must include North African / Egyptian periphery slices',
    );

    // Every non-global region has non-empty adjacent periphery groups and periphery Y-DNA clades
    for (const scope of regionalScopes) {
      assert.ok(g25.getPeripheryScopes(scope).length >= 1, `${scope} must define peripheryScopes`);
      const periphMod = g25.listPeripheryEpochGroups('modern', 'parent', scope);
      assert.ok(periphMod.length >= 2, `${scope} must expose >= 2 modern periphery parent groups`);
      const periphIa = g25.listPeripheryEpochGroups('iron_age', 'parent', scope);
      assert.ok(periphIa.length >= 1, `${scope} must expose >= 1 Iron Age periphery group`);
      const periphY = g25.getPeripheryHaplogroupKey('subclade', scope);
      assert.ok(periphY.length >= 1, `${scope} must expose >= 1 periphery Y-DNA subclade`);
      assert.ok(
        g25.getHaplogroupKey('subclade', scope, true).length > g25.getHaplogroupKey('subclade', scope, false).length,
        `${scope} includePeriphery Y-DNA key must expand over native key`,
      );
    }
    assert.deepEqual(g25.listPeripheryEpochGroups('modern', 'parent', 'global'), []);
    assert.deepEqual(g25.getPeripheryHaplogroupKey('subclade', 'global'), []);

    // Territories & Migration Flow with periphery groups
    const terrEuNative = g25.computePeopleGroupTerritories('modern', 'parent', 'europe', {
      worldScope: 'europe',
      gridSize: { cols: 48, rows: 32 },
    });
    const terrEuPeriph = g25.computePeopleGroupTerritories('modern', 'parent', 'europe', {
      worldScope: 'europe',
      includePeriphery: true,
      gridSize: { cols: 48, rows: 32 },
    });
    assert.ok(terrEuPeriph.groups.length > terrEuNative.groups.length);
    assert.ok(terrEuPeriph.groups.some(g => g.key === 'North African & Egyptian'));

    const migPeriph = g25.computeMigrationFlow(
      'iron_age',
      'modern',
      { kind: 'ancestry', sourceBasis: 'modern', group: 'Egyptian & Coptic', granularity: 'subgroup', adcPenalty: 0.25 },
      'europe',
      { worldScope: 'europe', includePeriphery: true, gridSize: { cols: 40, rows: 28 } },
    );
    assert.ok(Number.isFinite(migPeriph.maxAbsDelta) && migPeriph.maxAbsDelta >= 0);
  });
});
