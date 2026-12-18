#!/usr/bin/env node
/**
 * Deterministic systemic corpus anomaly auditor for open-human-genetics-engine (m35-2).
 *
 * Evaluates every cohort across all 5 epochs (copper_bronze, iron_age, migration,
 * medieval, modern) x 7 world regions on:
 *   1. Own-group vs closest-foreign-group Euclidean 25D G25 distance (`dOwn - dBestForeign`),
 *      separating systemic cluster/geography misclassifications from n <= 2 individual outliers.
 *   2. 350 km spatial-neighborhood discordance (both raw 25D genetic distance to >= 2 local
 *      neighbors AND modeled lead-group discordance under BOTH `sourceBasis = epoch` and
 *      `sourceBasis = 'migration'` for parent + subgroup granularities).
 *   3. n <= 2 Kriging / Hybrid Territory local bullseye impact.
 *
 * Preserves all documented historical enclaves, isolates, and multi-individual (n >= 3)
 * contact zones via an explicit, transparent allowlist.
 *
 * Usage:
 *   node scripts/audit-corpus-anomalies.mjs [--json] [--top 40]
 */

import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(REPO_ROOT, 'dist');

export const REGIONAL_SCOPES = [
  'europe',
  'mena',
  'south_asia',
  'east_asia',
  'southeast_asia',
  'sub_saharan_africa',
  'americas',
];

export const ALL_EPOCHS = ['copper_bronze', 'iron_age', 'migration', 'medieval', 'modern'];
export const ANCIENT_EPOCHS = ['copper_bronze', 'iron_age', 'migration', 'medieval'];

/**
 * Explicit scientific allowlist of genuine documented historical enclaves, linguistic isolates,
 * and endemic populations that are legitimately genetically distinct from their geographic
 * neighbors and must NEVER be falsely quarantined as n <= 2 migrant noise.
 */
export const DOCUMENTED_ENCLAVE_ALLOWLIST_RE = new RegExp(
  [
    '\\b(?:',
    'volga[_\\s-]?german|kalmyk|magyar|conqueror|arpadian|avar|cuman|pecheneg|khazar',
    '|ashkenazi|sephard|mizrahi|romaniote|karaite|jew(?:ish)?|samaritan|druze|maronite|copt',
    '|roma(?:ni)?|sinti|basque|sardinia\\w*|corsica\\w*|maltese|gagauz',
    '|saami|sami|levanluhta|finnic|karelian|veps|ingrian|mordov|mari|udmurt|komi|chuvash|tatar|bashkir|nogai',
    '|siddi|parsi|cochin|bene[_\\s-]?israel|knanaya|onge|jarawa|andaman|nihali|korku|santhal|munda|irula|paniya',
    '|afrikaner|boer|coloured|baster|cape|malagasy|madagascar',
    '|mbuti|biaka|baka|ju[_/\'\\s-]?hoan|san|khoisan|khoe|hadza|sandawe|shum[_\\s-]?laka|mota|oakhurst|ballito|kasteelberg|chencherere|nuwayrat',
    '|uyghur|uygur|hui|salar|dongxiang|bonan|tibetan|sherpa|ladakh|changpa|brokpa|monpa|tujia|miao|hmong|yao|yi|naxi|lisu|dai|zhuang|li|she|gaoshan|amis|atayal',
    '|aeta|agta|ati|batak|mamanwa|semang|jehai|kensiu|asli|papuan|melanesian|lapita|watom|nebira|eriama|australian|murray',
    '|amur|okhotsk|yakut|yukaghir|chukchi|koryak|nivkh|primorye|ephesus',
    '|himera|empuries|ampurias|massalia|olbia|chersonesos|pantikapaion|tanais|bosporan|phocaea|magna[_\\s-]?graecia|carthage|punic|phoenician|kerkouane|motya|tharos',
    '|greenlander|inuit|yupik|aleut|athabaskan|tlingit|na[_\\s-]?dene',
    ')\\b',
  ].join(''),
  'i',
);

export const EXPLICIT_CANARY_IDS = new Set([
  'xmod_afrikaner',
  'xmod_abazin',
  'xmod_adiyan_kerala',
  'xmod_altai_kizhi',
  'xmod_aeta',
  'xmod_xegwi',
  'xmod_algonquin_european_mixed',
]);

/**
 * Documented Copper & Bronze Age steppe-into-Europe and Neolithic-BA Siberian contact horizons
 * where two genetically divergent archaeological cultures genuinely co-occurred within 350 km.
 */
export const COPPER_BRONZE_DOCUMENTED_STEPPE_RE =
  /\b(?:yamnaya|afanasievo|okunevo|glazkovo|serovo|isakovo|corded[_\s-]?ware|bell[_\s-]?beaker|trypillia|cucuteni|kuznetsk|bazaikha|afontova|dolgoe|srubnaya|seima[_\s-]?turbino|rostovka)\b/i;

export function isPost1492AmericasCline(rec) {
  return (
    rec.isModern &&
    rec.worldScope === 'americas' &&
    (rec.parentGroup === 'Americas Post-1492 Admixed' ||
      rec.macroGroup === 'Americas Post-1492 Admixed' ||
      /Post-1492|European-Mixed|SSA-Mixed|Mestizo/i.test(`${rec.parentGroup ?? rec.macroGroup ?? ''} ${rec.rawKey ?? ''}`))
  );
}

export function isAllowlistedEnclave(rec) {
  if (EXPLICIT_CANARY_IDS.has(rec.id)) return true;
  const hay = `${rec.id} ${rec.rawKey} ${rec.display ?? ''} ${rec.parentGroup ?? rec.macroGroup ?? ''} ${rec.subgroup ?? ''}`;
  return DOCUMENTED_ENCLAVE_ALLOWLIST_RE.test(hay);
}

export function isAllowlistedCopperBronzeHorizon(rec) {
  if (rec.epoch !== 'copper_bronze') return false;
  return COPPER_BRONZE_DOCUMENTED_STEPPE_RE.test(`${rec.rawKey ?? ''} ${rec.display ?? ''} ${rec.parentGroup ?? ''}`);
}

export function euclidean25(a, b) {
  let sum = 0;
  for (let i = 0; i < 25; i++) {
    const d = a[i] - b[i];
    sum += d * d;
  }
  return Math.sqrt(sum);
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = d => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  let dLonDeg = lon2 - lon1;
  if (dLonDeg > 180) dLonDeg -= 360;
  else if (dLonDeg < -180) dLonDeg += 360;
  const dLon = toRad(dLonDeg);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
}

function medianSorted(sorted) {
  const n = sorted.length;
  if (n === 0) return 0;
  const m = Math.floor(n / 2);
  return n % 2 === 1 ? sorted[m] : (sorted[m - 1] + sorted[m]) / 2;
}

function coordMedian(vecs) {
  const med = new Array(25);
  for (let k = 0; k < 25; k++) {
    med[k] = medianSorted(vecs.map(v => v[k]).sort((a, b) => a - b));
  }
  return med;
}

/**
 * Run the full systemic anomaly audit across all 5 epochs x 7 world regions.
 */
export async function runCorpusAnomalyAudit() {
  const imp = f => import(pathToFileURL(path.join(DIST_DIR, f)).href);
  const datasets = await imp('datasets.js');
  const ext = await imp('extendedCorpus.js');
  const ws = await imp('worldScopes.js');
  const solver = await imp('solver.js');

  const coreAncIds = new Set(datasets.ANCIENT_COHORTS.map(c => c.id));
  const coreModIds = new Set(datasets.MODERN_POPULATIONS.map(m => m.id));

  // Normalize all cohorts into a single unified audit list tagged with worldScope, epoch, parentGroup, subgroup, isCore
  const allRecords = [];
  for (const c of ext.ALL_ANCIENT_COHORTS) {
    const scope = ws.inferAncientWorldScope(c);
    const epoch = c.epoch ?? ANCIENT_EPOCHS.find(e => solver.cohortMatchesEpoch(c, e));
    if (!scope || !epoch) continue;
    allRecords.push({
      id: c.id,
      rawKey: c.rawKey,
      display: c.display,
      region: c.region,
      worldScope: scope,
      epoch,
      parentGroup: c.parentGroup,
      subgroup: c.subgroup,
      n: c.n ?? 1,
      lat: c.lat,
      lon: c.lon,
      coords: c.coords,
      models: c.models ?? [],
      isCore: coreAncIds.has(c.id),
      isModern: false,
    });
  }
  for (const m of ext.ALL_MODERN_POPULATIONS) {
    const scope = ws.inferModernWorldScope(m);
    if (!scope) continue;
    allRecords.push({
      id: m.id,
      rawKey: m.rawKey,
      display: m.display,
      region: m.country,
      worldScope: scope,
      epoch: 'modern',
      parentGroup: m.macroGroup,
      subgroup: m.subgroup,
      n: m.n ?? 1,
      lat: m.lat,
      lon: m.lon,
      coords: m.coords,
      models: [],
      isCore: coreModIds.has(m.id),
      isModern: true,
    });
  }

  // Partition by (worldScope, epoch)
  const byBucket = new Map();
  for (const rec of allRecords) {
    const bk = `${rec.worldScope}|${rec.epoch}`;
    if (!byBucket.has(bk)) byBucket.set(bk, []);
    byBucket.get(bk).push(rec);
  }

  // Build prepared centroid simplex solvers per (worldScope, basisEpoch, granularity) for fast exact modeling
  const preparedCache = new Map();
  function getPreparedFor(scope, basisEpoch, granularity) {
    const key = `${scope}|${basisEpoch}|${granularity}`;
    if (preparedCache.has(key)) return preparedCache.get(key);
    const presetId = ws.epochToPresetIdForScope(basisEpoch, scope);
    if (!presetId) {
      preparedCache.set(key, null);
      return null;
    }
    const { sources } = solver.buildPresetSources(presetId, granularity);
    if (!sources || sources.length === 0) {
      preparedCache.set(key, null);
      return null;
    }
    const prep = solver.prepareCentroidSimplex(sources);
    preparedCache.set(key, prep);
    return prep;
  }

  function topModeledGroup(prep, coords) {
    if (!prep) return null;
    const sol = solver.solveCentroidSimplex(prep, coords, 0.25);
    const byGrp = new Map();
    for (let i = 0; i < sol.weights.length; i++) {
      const grp = prep.sources[i].group;
      byGrp.set(grp, (byGrp.get(grp) ?? 0) + sol.weights[i]);
    }
    let bestG = '';
    let bestShare = -1;
    for (const [g, sh] of byGrp.entries()) {
      if (sh > bestShare) {
        bestShare = sh;
        bestG = g;
      }
    }
    return { group: bestG, share: bestShare, distance: sol.distance };
  }

  const groupDiscordant = [];
  const spatialBullseyes = [];
  const modeledBullseyes = [];
  const summaryByScopeEpoch = {};

  for (const scope of REGIONAL_SCOPES) {
    for (const epoch of ALL_EPOCHS) {
      const bk = `${scope}|${epoch}`;
      const items = byBucket.get(bk) ?? [];
      summaryByScopeEpoch[bk] = {
        totalCohorts: items.length,
        nLe2Count: items.filter(x => x.n <= 2).length,
        highGroupGapCount: 0,
        spatialBullseyeCount: 0,
        modeledBullseyeCount: 0,
      };
      if (items.length < 4) continue;

      // 1. Own-group vs closest-foreign-group Euclidean distance (using robust median centroids for both parentGroup & subgroup)
      const byParent = new Map();
      const bySubgroup = new Map();
      for (const it of items) {
        if (!byParent.has(it.parentGroup)) byParent.set(it.parentGroup, []);
        byParent.get(it.parentGroup).push(it);
        if (!bySubgroup.has(it.subgroup)) bySubgroup.set(it.subgroup, []);
        bySubgroup.get(it.subgroup).push(it);
      }
      const parentCentroids = new Map();
      for (const [pg, list] of byParent.entries()) {
        // Prefer core + n >= 2 anchors when forming reference centroid so n=1 misclassifications don't pull it
        const strong = list.filter(x => x.isCore || x.n >= 2);
        const basis = strong.length >= 2 ? strong : list;
        parentCentroids.set(pg, coordMedian(basis.map(x => x.coords)));
      }
      const subgroupCentroids = new Map();
      for (const [sg, list] of bySubgroup.entries()) {
        if (list.length < 2) continue;
        const strong = list.filter(x => x.isCore || x.n >= 2);
        const basis = strong.length >= 2 ? strong : list;
        subgroupCentroids.set(sg, coordMedian(basis.map(x => x.coords)));
      }

      for (const it of items) {
        const ownC = parentCentroids.get(it.parentGroup);
        if (!ownC) continue;
        const dOwnParent = euclidean25(it.coords, ownC);
        const ownSubC = subgroupCentroids.get(it.subgroup);
        const dOwn = ownSubC ? Math.min(dOwnParent, euclidean25(it.coords, ownSubC)) : dOwnParent;
        let bestForeign = null;
        let dBestForeign = Infinity;
        for (const [pg, cent] of parentCentroids.entries()) {
          if (pg === it.parentGroup) continue;
          const d = euclidean25(it.coords, cent);
          if (d < dBestForeign) {
            dBestForeign = d;
            bestForeign = pg;
          }
        }
        const gap = dOwn - dBestForeign;
        if (bestForeign && !isPost1492AmericasCline(it) && dOwn >= 0.14 && gap >= 0.045) {
          summaryByScopeEpoch[bk].highGroupGapCount++;
          groupDiscordant.push({
            id: it.id,
            rawKey: it.rawKey,
            display: it.display,
            region: it.region,
            worldScope: scope,
            epoch,
            n: it.n,
            isCore: it.isCore,
            allowlisted: isAllowlistedEnclave(it),
            lat: it.lat,
            lon: it.lon,
            parentGroup: it.parentGroup,
            subgroup: it.subgroup,
            bestForeign,
            dOwn: Number(dOwn.toFixed(4)),
            dBestForeign: Number(dBestForeign.toFixed(4)),
            gap: Number(gap.toFixed(4)),
          });
        }
      }

      // 2. 350 km spatial neighbor discordance (raw 25D distance + modeled lead-group under epoch & migration)
      const prepSameParent = epoch !== 'modern' ? getPreparedFor(scope, epoch, 'parent') : null;
      const prepSameSub = epoch !== 'modern' ? getPreparedFor(scope, epoch, 'subgroup') : null;
      const prepMigSub =
        epoch !== 'modern' && epoch !== 'migration' ? getPreparedFor(scope, 'migration', 'subgroup') : null;

      // Precompute modeled lead groups for items in this bucket once
      const modSameParent = prepSameParent ? items.map(x => topModeledGroup(prepSameParent, x.coords)) : null;
      const modSameSub = prepSameSub ? items.map(x => topModeledGroup(prepSameSub, x.coords)) : null;
      const modMigSub = prepMigSub ? items.map(x => topModeledGroup(prepMigSub, x.coords)) : null;

      for (let i = 0; i < items.length; i++) {
        const it = items[i];
        if (it.n > 2 || it.isCore) continue;
        const allowlisted = isAllowlistedEnclave(it) || isAllowlistedCopperBronzeHorizon(it) || isPost1492AmericasCline(it);

        // Find all local neighbors within 350 km
        const nbrIndices = [];
        for (let j = 0; j < items.length; j++) {
          if (j === i) continue;
          const km = haversineKm(it.lat, it.lon, items[j].lat, items[j].lon);
          if (km <= 350) nbrIndices.push({ j, km });
        }
        if (nbrIndices.length < 2) continue;

        // Weighted consensus of local neighbors' 25D coordinates & genetic distances
        const nbrVecs = nbrIndices.map(({ j }) => items[j].coords);
        const localMed = coordMedian(nbrVecs);
        const dToLocal = euclidean25(it.coords, localMed);
        const nbrDists = nbrVecs.map(v => euclidean25(v, localMed)).sort((a, b) => a - b);
        const localMedD = medianSorted(nbrDists);
        const localMad = medianSorted(nbrDists.map(d => Math.abs(d - localMedD)).sort((a, b) => a - b));
        const localZ = (dToLocal - localMedD) / Math.max(0.008, 1.4826 * localMad);

        // Check local neighbor parentGroup consensus
        const pgCounts = new Map();
        for (const { j } of nbrIndices) {
          const pg = items[j].parentGroup;
          pgCounts.set(pg, (pgCounts.get(pg) ?? 0) + Math.max(1, items[j].n));
        }
        let localConsensusPg = '';
        let localConsensusWeight = 0;
        let totalLocalWeight = 0;
        for (const [pg, w] of pgCounts.entries()) {
          totalLocalWeight += w;
          if (w > localConsensusWeight) {
            localConsensusWeight = w;
            localConsensusPg = pg;
          }
        }
        const localConsensusFrac = totalLocalWeight > 0 ? localConsensusWeight / totalLocalWeight : 0;

        // Check severe raw 25D spatial bullseye (sits far outside its local 350 km neighborhood)
        if (!allowlisted && dToLocal >= 0.085 && localZ >= 3.5 && nbrIndices.length >= 3) {
          summaryByScopeEpoch[bk].spatialBullseyeCount++;
          spatialBullseyes.push({
            id: it.id,
            rawKey: it.rawKey,
            display: it.display,
            region: it.region,
            worldScope: scope,
            epoch,
            n: it.n,
            lat: it.lat,
            lon: it.lon,
            parentGroup: it.parentGroup,
            subgroup: it.subgroup,
            localNeighborCount: nbrIndices.length,
            localConsensusPg,
            dToLocal: Number(dToLocal.toFixed(4)),
            localMedD: Number(localMedD.toFixed(4)),
            localZ: Number(localZ.toFixed(2)),
          });
        }

        // Check modeled-lead-group bullseye under BOTH sourceBasis=epoch and sourceBasis=migration
        if (!allowlisted && !it.isModern) {
          const checkModelBasis = (basisLabel, modeledArr) => {
            if (!modeledArr) return null;
            const selfMod = modeledArr[i];
            if (!selfMod || selfMod.share < 0.45) return null;
            const nbrLeadCounts = new Map();
            let totalNbr = 0;
            let sameLeadCount = 0;
            for (const { j } of nbrIndices) {
              const nm = modeledArr[j];
              if (!nm) continue;
              const w = Math.max(1, items[j].n);
              totalNbr += w;
              nbrLeadCounts.set(nm.group, (nbrLeadCounts.get(nm.group) ?? 0) + w);
              if (nm.group === selfMod.group) sameLeadCount += w;
            }
            if (totalNbr < 3) return null;
            let topNbrG = '';
            let topNbrW = 0;
            for (const [g, w] of nbrLeadCounts.entries()) {
              if (w > topNbrW) {
                topNbrW = w;
                topNbrG = g;
              }
            }
            const topFrac = topNbrW / totalNbr;
            const selfFrac = sameLeadCount / totalNbr;
            // Flag when >= 75% of local 350 km neighbor weight models as topNbrG, <= 5% models as
            // selfMod.group, AND self sits >= 0.055 G25 units from local neighborhood median!
            if (topNbrG !== selfMod.group && topFrac >= 0.75 && selfFrac <= 0.05 && dToLocal >= 0.055) {
              return {
                basis: basisLabel,
                selfLead: selfMod.group,
                selfShare: Number(selfMod.share.toFixed(3)),
                localLead: topNbrG,
                localFrac: Number(topFrac.toFixed(3)),
              };
            }
            return null;
          };

          const hitSameParent = checkModelBasis(`${epoch}:parent`, modSameParent);
          const hitSameSub = checkModelBasis(`${epoch}:subgroup`, modSameSub);
          const hitMigSub = checkModelBasis('migration:subgroup', modMigSub);
          const hits = [hitSameParent, hitSameSub, hitMigSub].filter(Boolean);
          if (hits.length > 0) {
            summaryByScopeEpoch[bk].modeledBullseyeCount++;
            modeledBullseyes.push({
              id: it.id,
              rawKey: it.rawKey,
              display: it.display,
              region: it.region,
              worldScope: scope,
              epoch,
              n: it.n,
              lat: it.lat,
              lon: it.lon,
              parentGroup: it.parentGroup,
              subgroup: it.subgroup,
              localNeighborCount: nbrIndices.length,
              localConsensusPg,
              localConsensusFrac: Number(localConsensusFrac.toFixed(3)),
              dToLocal: Number(dToLocal.toFixed(4)),
              localZ: Number(localZ.toFixed(2)),
              hits,
            });
          }
        }
      }
    }
  }

  // Group cluster misclassifications: >= 3 cohorts sharing (worldScope, epoch, parentGroup, bestForeign, region)
  const clusterMap = new Map();
  for (const r of groupDiscordant) {
    const ck = `${r.worldScope}|${r.epoch}|${r.region}|${r.parentGroup} -> ${r.bestForeign}`;
    if (!clusterMap.has(ck)) clusterMap.set(ck, []);
    clusterMap.get(ck).push(r);
  }
  const clusterMisclassifications = [...clusterMap.entries()]
    .filter(([, arr]) => arr.length >= 3)
    .map(([key, arr]) => ({
      cluster: key,
      count: arr.length,
      indivs: arr.reduce((a, x) => a + x.n, 0),
      medianGap: Number(medianSorted(arr.map(x => x.gap).sort((a, b) => a - b)).toFixed(4)),
      samples: arr.slice(0, 5).map(x => `${x.id} (${x.rawKey}, n=${x.n}, dOwn=${x.dOwn}, dBest=${x.dBestForeign})`),
    }))
    .sort((a, b) => b.count - a.count);

  groupDiscordant.sort((a, b) => b.gap - a.gap);
  spatialBullseyes.sort((a, b) => b.dToLocal - a.dToLocal);
  modeledBullseyes.sort((a, b) => b.dToLocal - a.dToLocal);

  return {
    totalAudited: allRecords.length,
    summaryByScopeEpoch,
    clusterMisclassifications,
    groupDiscordant,
    spatialBullseyes,
    modeledBullseyes,
  };
}

function main() {
  const args = process.argv.slice(2);
  const asJson = args.includes('--json');
  const topIdx = args.indexOf('--top');
  const topN = topIdx >= 0 && args[topIdx + 1] ? Math.max(5, Number(args[topIdx + 1])) : 30;

  runCorpusAnomalyAudit()
    .then(report => {
      if (asJson) {
        console.log(JSON.stringify(report, null, 2));
        return;
      }
      console.log(`=== m35-2 Systemic Corpus Anomaly Audit (${report.totalAudited} cohorts across 7 scopes x 5 epochs) ===`);
      console.log(`High own-vs-foreign gap (dOwn>=0.14, gap>=0.045): ${report.groupDiscordant.length} (${report.groupDiscordant.filter(x => !x.isCore && x.n <= 2 && !x.allowlisted).length} unallowlisted n<=2 shard)`);
      console.log(`Cluster misclassifications (>=3 cohorts):         ${report.clusterMisclassifications.length}`);
      console.log(`350km raw spatial bullseyes (n<=2, d>=0.085, z>=3.5): ${report.spatialBullseyes.length}`);
      console.log(`350km modeled lead-group bullseyes (n<=2):        ${report.modeledBullseyes.length}`);

      console.log('\n--- Top Systemic Cluster Misclassifications ---');
      for (const cl of report.clusterMisclassifications.slice(0, topN)) {
        console.log(`  [${cl.count} coh / ${cl.indivs} ind, medGap=${cl.medianGap}] ${cl.cluster}`);
        for (const s of cl.samples.slice(0, 2)) console.log(`      ${s}`);
      }

      console.log('\n--- Top Unallowlisted High-Gap Cohorts (all n, including core) ---');
      for (const r of report.groupDiscordant.filter(x => !x.allowlisted).slice(0, topN)) {
        console.log(
          `  [${r.worldScope}/${r.epoch}] ${r.id} (n=${r.n}${r.isCore ? ',CORE' : ''}) ${r.parentGroup} -> ${r.bestForeign} dOwn=${r.dOwn} dBest=${r.dBestForeign} gap=${r.gap} | ${r.rawKey}`,
        );
      }

      console.log('\n--- Top 350km Raw Spatial Bullseyes (n<=2) ---');
      for (const r of report.spatialBullseyes.slice(0, topN)) {
        console.log(
          `  [${r.worldScope}/${r.epoch}] ${r.id} (n=${r.n}, ${r.lat},${r.lon}) dLoc=${r.dToLocal} z=${r.localZ} nbrs=${r.localNeighborCount} (${r.localConsensusPg}) | ${r.rawKey}`,
        );
      }

      console.log('\n--- Top 350km Modeled Lead-Group Bullseyes (n<=2) ---');
      for (const r of report.modeledBullseyes.slice(0, topN)) {
        const hStr = r.hits.map(h => `${h.basis}:${h.selfLead}(${h.selfShare}) vs ${h.localLead}(${h.localFrac})`).join(' ; ');
        console.log(
          `  [${r.worldScope}/${r.epoch}] ${r.id} (n=${r.n}, ${r.lat},${r.lon}) dLoc=${r.dToLocal} | ${hStr} | ${r.rawKey}`,
        );
      }
    })
    .catch(err => {
      console.error(err);
      process.exit(1);
    });
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
