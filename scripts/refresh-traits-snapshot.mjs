#!/usr/bin/env node
/**
 * On-demand maintenance script (Node >= 22) that verifies bundled GRCh37 coordinates,
 * ref/alt alleles, ClinVar clinical significance, and gnomAD continental allele frequencies
 * for TRAITS_CATALOG and AIM_PANEL against public NIH MyVariant.info (hg19).
 *
 * Never runs in browser runtime and never scrapes SNPedia.
 * Usage: node scripts/refresh-traits-snapshot.mjs
 */

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const MYVARIANT_ENDPOINT = 'https://myvariant.info/v1/query?assembly=hg19';
const ENSEMBL_GRCH37_ENDPOINT = 'https://grch37.rest.ensembl.org/variation/human?pops=1';
const ENSEMBL_GRCH38_ENDPOINT = 'https://rest.ensembl.org/variation/human?pops=1';
const AF_DRIFT_THRESHOLD = 0.015;
const QUERY_FIELDS = [
  'dbsnp.rsid',
  'dbsnp.chrom',
  'dbsnp.hg19',
  'dbsnp.ref',
  'dbsnp.alt',
  'dbsnp.gene.symbol',
  'gnomad_genome.af',
  'gnomad_exome.af',
  'dbnsfp.1000gp3',
  'clinvar.rcv.clinical_significance',
].join(',');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

function parseCatalogFromSource(srcPath) {
  const source = readFileSync(srcPath, 'utf8');

  const aimSectionMatch = source.match(/export const AIM_PANEL[\s\S]*?=\s*\[([\s\S]*?)\n\];/);
  const aims = [];
  if (aimSectionMatch) {
    const aimRe =
      /\{\s*rsid:\s*'([^']+)',\s*chrom:\s*(\d+),\s*posHg19:\s*(\d+),\s*ref:\s*'([ACGT])',\s*alt:\s*'([ACGT])',\s*af:\s*\{\s*EUR_NFE:\s*([\d.]+),\s*EUR_FIN:\s*([\d.]+),\s*AFR:\s*([\d.]+),\s*EAS:\s*([\d.]+),\s*SAS:\s*([\d.]+),\s*AMR:\s*([\d.]+)\s*\}\s*\}/g;
    let m;
    while ((m = aimRe.exec(aimSectionMatch[1])) !== null) {
      aims.push({
        rsid: m[1],
        chrom: Number(m[2]),
        posHg19: Number(m[3]),
        ref: m[4],
        alt: m[5],
        af: {
          EUR_NFE: Number(m[6]),
          EUR_FIN: Number(m[7]),
          AFR: Number(m[8]),
          EAS: Number(m[9]),
          SAS: Number(m[10]),
          AMR: Number(m[11]),
        },
      });
    }
  }

  const traitsSectionMatch = source.match(/export const TRAITS_CATALOG[\s\S]*?=\s*\[([\s\S]*?)\n\];/);
  const traits = [];
  if (traitsSectionMatch) {
    const traitRe =
      /rsid:\s*'([^']+)',\s*gene:\s*'([^']+)',\s*chrom:\s*'([^']+)',\s*posHg19:\s*(\d+),\s*ref:\s*'([ACGT])',\s*alt:\s*'([ACGT])'/g;
    let m;
    while ((m = traitRe.exec(traitsSectionMatch[1])) !== null) {
      traits.push({
        rsid: m[1],
        gene: m[2],
        chrom: m[3],
        posHg19: Number(m[4]),
        ref: m[5],
        alt: m[6],
      });
    }
  }

  const ydnaSectionMatch = source.match(/export const YDNA_SNP_PANEL[\s\S]*?=\s*\[([\s\S]*?)\n\];/);
  const ysnps = [];
  if (ydnaSectionMatch) {
    const yRe =
      /\{\s*rsid:\s*'([^']+)',\s*snpName:\s*'([^']+)',\s*cladeId:\s*'([^']+)',\s*depth:\s*(\d+),\s*posHg19:\s*(\d+),\s*ancestralAllele:\s*'([ACGT])',\s*derivedAllele:\s*'([ACGT])'\s*\}/g;
    let m;
    while ((m = yRe.exec(ydnaSectionMatch[1])) !== null) {
      ysnps.push({
        rsid: m[1],
        snpName: m[2],
        cladeId: m[3],
        depth: Number(m[4]),
        posHg19: Number(m[5]),
        ancestralAllele: m[6],
        derivedAllele: m[7],
      });
    }
  }

  return { aims, traits, ysnps };
}

async function loadBundledCatalog() {
  const distPath = path.join(repoRoot, 'dist', 'traitsCatalog.js');
  if (existsSync(distPath)) {
    const mod = await import(pathToFileURL(distPath).href);
    return {
      aims: mod.AIM_PANEL ?? [],
      traits: mod.TRAITS_CATALOG ?? [],
      ysnps: mod.YDNA_SNP_PANEL ?? [],
    };
  }
  const srcPath = path.join(repoRoot, 'src', 'traitsCatalog.ts');
  return parseCatalogFromSource(srcPath);
}

async function queryEnsemblBatch(endpoint, rsids) {
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'User-Agent': 'open-human-genetics-engine-snapshot-audit/2.0',
        },
        body: JSON.stringify({ ids: rsids }),
      });
      if (resp.ok) return resp.json();
      lastErr = new Error(`Ensembl HTTP ${resp.status}: ${resp.statusText}`);
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

async function queryMyVariantBatch(rsids) {
  const resp = await fetch(MYVARIANT_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'open-human-genetics-engine-snapshot-audit/2.0',
    },
    body: JSON.stringify({
      q: rsids,
      scopes: 'dbsnp.rsid',
      fields: QUERY_FIELDS,
    }),
  });
  if (!resp.ok) {
    throw new Error(`MyVariant.info HTTP ${resp.status}: ${resp.statusText}`);
  }
  return resp.json();
}

function clampAf(val) {
  return Number(Math.min(0.995, Math.max(0.005, val)).toFixed(6));
}

function extractClinvarSignificances(row) {
  const rcv = row?.clinvar?.rcv;
  const list = Array.isArray(rcv) ? rcv : rcv ? [rcv] : [];
  const sigs = new Set();
  for (const item of list) {
    if (typeof item?.clinical_significance === 'string' && item.clinical_significance.length > 0) {
      sigs.add(item.clinical_significance);
    }
  }
  return [...sigs].sort();
}

function pickBestLiveRow(rows, expectedRef, expectedAlt) {
  if (!rows || rows.length === 0) return null;
  const exact = rows.find(r => r?.dbsnp?.ref === expectedRef && r?.dbsnp?.alt === expectedAlt);
  if (exact) return exact;
  return [...rows].sort((a, b) => (b?.gnomad_genome?.af?.af ?? -1) - (a?.gnomad_genome?.af?.af ?? -1))[0];
}

async function main() {
  const { aims, traits, ysnps } = await loadBundledCatalog();
  const uniqueRsids = [...new Set([...traits.map(t => t.rsid), ...aims.map(a => a.rsid)])].sort();

  const rawRows = [];
  for (let i = 0; i < uniqueRsids.length; i += 100) {
    const chunk = uniqueRsids.slice(i, i + 100);
    const batch = await queryMyVariantBatch(chunk);
    rawRows.push(...batch);
  }

  const byRsid = new Map();
  for (const row of rawRows) {
    if (!row || row.notfound || typeof row.query !== 'string') continue;
    const list = byRsid.get(row.query) ?? [];
    list.push(row);
    byRsid.set(row.query, list);
  }

  // Fetch genuine 1000G Phase 3 SAS frequencies from Ensembl GRCh37 (+ GRCh38 fallback for gnomADg:sas)
  const ensemblSas37 = new Map();
  const ensemblSas38 = new Map();
  const aimRefMap = new Map(aims.map(a => [a.rsid, a.ref]));
  const aimAltMap = new Map(aims.map(a => [a.rsid, a.alt]));
  const aimRsids = aims.map(a => a.rsid);
  for (let i = 0; i < aimRsids.length; i += 40) {
    const chunk = aimRsids.slice(i, i + 40);
    const ensRows = await queryEnsemblBatch(ENSEMBL_GRCH37_ENDPOINT, chunk);
    for (const [rsid, info] of Object.entries(ensRows)) {
      const ref = aimRefMap.get(rsid);
      const alt = aimAltMap.get(rsid);
      const pops = Array.isArray(info?.populations) ? info.populations : [];
      const exact = pops.find(p => p.population === '1000GENOMES:phase_3:SAS' && p.allele === alt);
      if (exact && typeof exact.frequency === 'number') {
        ensemblSas37.set(rsid, exact.frequency);
      } else {
        const refEntry = pops.find(p => p.population === '1000GENOMES:phase_3:SAS' && p.allele === ref);
        if (refEntry && typeof refEntry.frequency === 'number') {
          ensemblSas37.set(rsid, Math.max(0, Math.min(1, 1 - refEntry.frequency)));
        }
      }
    }
  }
  const missingSas = aimRsids.filter(r => !ensemblSas37.has(r));
  if (missingSas.length > 0) {
    const ens38 = await queryEnsemblBatch(ENSEMBL_GRCH38_ENDPOINT, missingSas);
    for (const [rsid, info] of Object.entries(ens38)) {
      const ref = aimRefMap.get(rsid);
      const alt = aimAltMap.get(rsid);
      const primaryMap = (info?.mappings ?? []).find(m => m?.coord_system === 'chromosome');
      const alleleParts = String(primaryMap?.allele_string ?? '').split('/');
      const isFlipped = alleleParts[0] === alt && alleleParts[1] === ref;
      const pops = Array.isArray(info?.populations) ? info.populations : [];
      // When GRCh37->GRCh38 flipped REF/ALT (e.g. rs1871534), prefer gnomADg:sas / gnomADe:sas over lifted 1000G
      const match = isFlipped
        ? pops.find(p => p.population === 'gnomADg:sas' && p.allele === alt) ??
          pops.find(p => p.population === 'gnomADe:sas' && p.allele === alt)
        : pops.find(p => p.population === '1000GENOMES:phase_3:SAS' && p.allele === alt) ??
          pops.find(p => p.population === 'gnomADg:sas' && p.allele === alt) ??
          pops.find(p => p.population === 'gnomADe:sas' && p.allele === alt);
      if (match && typeof match.frequency === 'number') {
        ensemblSas38.set(rsid, match.frequency);
      }
    }
  }

  // Verify YDNA_SNP_PANEL coordinates and alleles against Ensembl GRCh37
  const ydnaDiffs = [];
  if (ysnps.length > 0) {
    const yEns = await queryEnsemblBatch(ENSEMBL_GRCH37_ENDPOINT, ysnps.map(y => y.rsid));
    for (const y of ysnps) {
      const info = yEns[y.rsid];
      const mapY = (info?.mappings ?? []).find(m => m?.seq_region_name === 'Y');
      if (!mapY) {
        ydnaDiffs.push({ rsid: y.rsid, snpName: y.snpName, issue: 'not_found_on_chrY_grch37' });
        continue;
      }
      const alleles = String(mapY.allele_string ?? '').split('/');
      const diffs = {};
      if (Number(mapY.start) !== y.posHg19) diffs.posHg19 = { bundled: y.posHg19, live: Number(mapY.start) };
      if (!alleles.includes(y.ancestralAllele) || !alleles.includes(y.derivedAllele)) {
        diffs.alleles = { bundled: `${y.ancestralAllele}/${y.derivedAllele}`, live: mapY.allele_string };
      }
      if (Object.keys(diffs).length > 0) ydnaDiffs.push({ rsid: y.rsid, snpName: y.snpName, diffs });
    }
  }

  const traitDiffs = [];
  const clinvarSummary = [];
  for (const marker of traits) {
    const best = pickBestLiveRow(byRsid.get(marker.rsid), marker.ref, marker.alt);
    if (!best) {
      traitDiffs.push({ rsid: marker.rsid, issue: 'not_found_in_myvariant' });
      continue;
    }
    const ds = best.dbsnp ?? {};
    const liveChrom = String(ds.chrom ?? '');
    const livePos = Number(ds.hg19?.start ?? 0);
    const liveRef = String(ds.ref ?? '');
    const liveAlt = String(ds.alt ?? '');
    const diffs = {};
    if (liveChrom !== String(marker.chrom)) diffs.chrom = { bundled: marker.chrom, live: liveChrom };
    if (livePos !== marker.posHg19) diffs.posHg19 = { bundled: marker.posHg19, live: livePos };
    if (liveRef !== marker.ref) diffs.ref = { bundled: marker.ref, live: liveRef };
    if (liveAlt !== marker.alt) diffs.alt = { bundled: marker.alt, live: liveAlt };
    if (Object.keys(diffs).length > 0) {
      traitDiffs.push({ rsid: marker.rsid, diffs });
    }
    const sigs = extractClinvarSignificances(best);
    if (sigs.length > 0) {
      clinvarSummary.push({ rsid: marker.rsid, gene: marker.gene, clinicalSignificance: sigs });
    }
  }

  const aimDiffs = [];
  for (const marker of aims) {
    const best = pickBestLiveRow(byRsid.get(marker.rsid), marker.ref, marker.alt);
    if (!best) {
      aimDiffs.push({ rsid: marker.rsid, issue: 'not_found_in_myvariant' });
      continue;
    }
    const ds = best.dbsnp ?? {};
    const af = best.gnomad_genome?.af ?? {};
    const exAf = best.gnomad_exome?.af ?? {};
    const gp3Sas = best.dbnsfp?.['1000gp3']?.sas?.af;
    const diffs = {};
    if (String(ds.chrom ?? '') !== String(marker.chrom)) {
      diffs.chrom = { bundled: marker.chrom, live: String(ds.chrom ?? '') };
    }
    if (Number(ds.hg19?.start ?? 0) !== marker.posHg19) {
      diffs.posHg19 = { bundled: marker.posHg19, live: Number(ds.hg19?.start ?? 0) };
    }
    if (String(ds.ref ?? '') !== marker.ref) diffs.ref = { bundled: marker.ref, live: String(ds.ref ?? '') };
    if (String(ds.alt ?? '') !== marker.alt) diffs.alt = { bundled: marker.alt, live: String(ds.alt ?? '') };

    // Require genuine GRCh37 SAS frequency (Ensembl GRCh37 1000G -> dbNSFP 1000gp3 -> gnomAD exome GRCh37 -> GRCh38 fallback) — NEVER fall back to global af!
    const sasRaw =
      typeof af.af_sas === 'number'
        ? af.af_sas
        : ensemblSas37.has(marker.rsid)
          ? ensemblSas37.get(marker.rsid)
          : typeof gp3Sas === 'number'
            ? gp3Sas
            : typeof exAf.af_sas === 'number'
              ? exAf.af_sas
              : ensemblSas38.has(marker.rsid)
                ? ensemblSas38.get(marker.rsid)
                : null;
    const liveAf = {
      EUR_NFE: typeof af.af_nfe === 'number' ? clampAf(af.af_nfe) : null,
      EUR_FIN: typeof af.af_fin === 'number' ? clampAf(af.af_fin) : null,
      AFR: typeof af.af_afr === 'number' ? clampAf(af.af_afr) : null,
      EAS: typeof af.af_eas === 'number' ? clampAf(af.af_eas) : null,
      SAS: typeof sasRaw === 'number' ? clampAf(sasRaw) : null,
      AMR: typeof af.af_amr === 'number' ? clampAf(af.af_amr) : null,
    };
    const afDrifts = {};
    for (const [pop, liveVal] of Object.entries(liveAf)) {
      const bundledVal = marker.af[pop];
      if (liveVal === null || Math.abs(liveVal - bundledVal) > AF_DRIFT_THRESHOLD) {
        afDrifts[pop] = { bundled: bundledVal, live: liveVal };
      }
    }
    if (Object.keys(afDrifts).length > 0) diffs.af = afDrifts;
    if (Object.keys(diffs).length > 0) {
      aimDiffs.push({ rsid: marker.rsid, diffs });
    }
  }

  const report = {
    source: `${MYVARIANT_ENDPOINT} + ${ENSEMBL_GRCH37_ENDPOINT}`,
    checkedAt: new Date().toISOString(),
    counts: {
      uniqueRsidsQueried: uniqueRsids.length,
      traitsChecked: traits.length,
      aimsChecked: aims.length,
      ysnpsChecked: ysnps.length,
      traitDiffCount: traitDiffs.length,
      aimDiffCount: aimDiffs.length,
      ydnaDiffCount: ydnaDiffs.length,
      clinvarAnnotatedTraits: clinvarSummary.length,
    },
    ok: traitDiffs.length === 0 && aimDiffs.length === 0 && ydnaDiffs.length === 0,
    traitDiffs,
    aimDiffs,
    ydnaDiffs,
    clinvarSummary,
  };

  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  if (!report.ok) {
    process.exitCode = 1;
  }
}

main().catch(err => {
  process.stderr.write(`refresh-traits-snapshot failed: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exitCode = 1;
});
