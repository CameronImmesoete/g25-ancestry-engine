#!/usr/bin/env node
/**
 * Deterministic build script for the lazy RFC 1951 raw-DEFLATE rsID Explorer shard
 * (`src/rsidExplorerShard.ts`) from verified clean-room GRCh37 SNP catalog and
 * Crossref HTTP 200 DOI JSON artifacts.
 *
 * Usage:
 *   node scripts/build-rsid-explorer-shard.mjs --catalog <catalog.json> --dois <verified-dois.json> [--out src/rsidExplorerShard.ts] [--dry-run]
 */

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { deflateRawSync } from 'node:zlib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--dry-run') {
      args.dryRun = true;
    } else if (token.startsWith('--')) {
      const key = token.slice(2);
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) {
        throw new Error(`Missing value for --${key}`);
      }
      args[key] = val;
      i++;
    }
  }
  return args;
}

const DOMAIN_ORDER = [
  'pharmacogenomics',
  'nutrigenomics_metabolism',
  'pigmentation_morphology',
  'sensory_taste_olfaction',
  'ancient_selection',
  'athletics_circadian_sleep',
  'immune_hla_longevity',
  'array_qc_diagnostics',
];

const TIER_ORDER = ['Tier A', 'Tier B', 'Tier C'];
const OVERLAP_ORDER = ['traits_catalog', 'aim_panel_only', 'net_new'];
const IMPACT_ORDER = ['typical', 'notable', 'elevated'];

function normalizeChromStr(chrom) {
  return String(chrom).replace(/^chr/i, '').toUpperCase();
}

const RS = '\x1e'; // record separator inside TSV cells
const US = '\x1f'; // unit separator inside TSV cells

function assertCleanTsvField(val, label) {
  const s = String(val ?? '');
  if (/[\t\r\n\x1e\x1f]/.test(s)) {
    throw new Error(`Illegal control character in TSV field ${label}`);
  }
  return s;
}

function packGenotypesTsv(genotypes, ref, alt) {
  if (!/^[ACGT]$/.test(ref) || !/^[ACGT]$/.test(alt)) {
    throw new Error(`Invalid ref/alt alleles: ${ref}/${alt}`);
  }
  const keys = Object.keys(genotypes).sort();
  const out = [];
  for (const k of keys) {
    const ann = genotypes[k];
    const impIdx = IMPACT_ORDER.indexOf(ann.impact);
    if (impIdx < 0) {
      throw new Error(`Invalid genotype impact "${ann.impact}" for key "${k}"`);
    }
    out.push(
      [
        assertCleanTsvField(k, 'gt.key'),
        assertCleanTsvField(ann.label, 'gt.label'),
        assertCleanTsvField(ann.summary, 'gt.summary'),
        String(impIdx),
      ].join(US),
    );
  }
  return out.join(RS);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.catalog || !args.dois) {
    console.error(
      'Usage: node scripts/build-rsid-explorer-shard.mjs --catalog <catalog.json> --dois <verified-dois.json> [--out src/rsidExplorerShard.ts] [--dry-run]',
    );
    process.exit(1);
  }

  const catalogRaw = JSON.parse(readFileSync(path.resolve(args.catalog), 'utf8'));
  const doisRaw = JSON.parse(readFileSync(path.resolve(args.dois), 'utf8'));

  const traitsMod = await import(pathToFileURL(path.join(REPO_ROOT, 'dist', 'traitsCatalog.js')).href);
  const traitCitMod = await import(pathToFileURL(path.join(REPO_ROOT, 'dist', 'traitCitations.js')).href);
  const g25CitMod = await import(pathToFileURL(path.join(REPO_ROOT, 'dist', 'citations.js')).href);
  const inflateMod = await import(pathToFileURL(path.join(REPO_ROOT, 'dist', 'inflateRaw.js')).href);
  const traitsByRsid = new Map(traitsMod.TRAITS_CATALOG.map(m => [m.rsid, m]));

  // Index existing engine citations by lowercase DOI so overlapping DOIs are referenced without duplicating strings
  // sourceTag: 0 = TRAIT_CITATIONS, 1 = G25_CITATIONS
  const existingCitByDoi = new Map();
  for (const [k, v] of Object.entries(traitCitMod.TRAIT_CITATIONS)) {
    if (v?.doi) existingCitByDoi.set(v.doi.toLowerCase(), [0, k]);
  }
  for (const [k, v] of Object.entries(g25CitMod.G25_CITATIONS)) {
    if (v?.doi && !existingCitByDoi.has(v.doi.toLowerCase())) {
      existingCitByDoi.set(v.doi.toLowerCase(), [1, k]);
    }
  }

  const STAR_DIPLOTYPE_RE =
    /\*[0-9]+[A-Za-z0-9]*\/\*[0-9]+[A-Za-z0-9]*|\b(?:Normal|Poor|Intermediate|Rapid|Ultra-?rapid)\s+Metabolizer\b/i;
  const STAR_TITLE_RE =
    /\*[0-9]+[A-Za-z0-9]*\/\*[0-9]+[A-Za-z0-9]*|\*[0-9]+[A-Za-z0-9]*(?![A-Za-z0-9:])|\b(?:Normal|Poor|Intermediate|Rapid|Ultra-?rapid)\s+Metabolizer\b/i;
  const hasStarTitleLeak = title => STAR_TITLE_RE.test(String(title).replace(/\bHLA-[A-Z0-9-]+\*[0-9:]+\b/gi, ''));

  // Empirically verified Ensembl GRCh37 / 1000G Phase 3 / gnomAD corrections applied
  // deterministically at compile time without mutating external blueprint inputs.
  const VERIFIED_SAS_AF = {
    rs3892097: 0.1074,
    rs1065852: 0.1666,
    rs28371725: 0.1264,
    rs28371706: 0.0013,
    rs10741657: 0.6618,
    rs713598: 0.3409,
    rs1726866: 0.6415,
    rs10246939: 0.3579,
    rs10772420: 0.5248,
    rs10845295: 0.3182,
    rs35455589: 0.0209,
    rs7454108: 0.0683,
    rs8176746: 0.256,
    rs505922: 0.4353,
  };
  const VERIFIED_GLOBAL_AF = {
    rs182549: 0.1633,
    rs1800562: 0.0126,
    rs1805007: 0.0186,
    rs1805008: 0.0146,
    rs1805009: 0.0034,
    rs2549794: 0.6597,
    rs11096957: 0.5,
    rs1042713: 0.4756,
    rs1144566: 0.986,
    rs1042522: 0.5429,
    rs1061170: 0.7334,
  };

  const applyVerifiedCorrections = rawMarker => {
    const m = { ...rawMarker, af: { ...rawMarker.af } };
    if (Object.hasOwn(VERIFIED_SAS_AF, m.rsid)) {
      m.af.SAS = VERIFIED_SAS_AF[m.rsid];
    }
    if (Object.hasOwn(VERIFIED_GLOBAL_AF, m.rsid)) {
      m.af.global = VERIFIED_GLOBAL_AF[m.rsid];
    }
    if (m.rsid === 'rs762551') {
      m.title = 'CYP1A2 Caffeine Metabolism Inducibility Variant (c.-163C>A)';
    }
    if (m.rsid === 'rs11230664' && m.genotypes?.CC?.summary) {
      m.genotypes = {
        ...m.genotypes,
        CC: {
          ...m.genotypes.CC,
          summary: m.genotypes.CC.summary.replace(
            'Predominant in sub-Saharan Africa (~69% AFR AF)',
            'Predominant across West, Central, East, and Southern Africa (~69% AFR AF)',
          ),
        },
      };
    }
    if (m.rsid === 'rs2814778') {
      if (typeof m.mechanism === 'string') {
        m.mechanism = m.mechanism.replace(
          'near-fixed (~96% AF) in sub-Saharan Africa.',
          'near-fixed (~96% AF) across West, Central, East, and Southern Africa.',
        );
      }
      if (typeof m.selectionContext === 'string') {
        m.selectionContext = m.selectionContext.replace(
          'Sub-Saharan African P. vivax selective sweep (~42 ka)',
          'African P. vivax selective sweep (~42 ka)',
        );
      }
    }
    if (m.rsid === 'rs1050828' && typeof m.selectionContext === 'string') {
      m.selectionContext = m.selectionContext.replace(
        'Sub-Saharan African malaria selection on chrX',
        'African malaria selection on chrX',
      );
    }
    if (m.rsid === 'rs10756819' && m.genotypes?.GG?.summary) {
      m.genotypes = {
        ...m.genotypes,
        GG: {
          ...m.genotypes.GG,
          summary: m.genotypes.GG.summary.replace(
            'Ancestral state predominant in sub-Saharan Africa (~92% AFR).',
            'Ancestral state predominant across West, Central, East, and Southern Africa (~92% AFR).',
          ),
        },
      };
    }
    if (m.rsid === 'rs145946881') {
      // Tishkoff et al. (2007) East African -14010 G>C on minus-strand MCM6 is palindromic C>G on GRCh37 + strand.
      m.ref = 'C';
      m.alt = 'G';
      m.effectAllele = 'G';
      m.isPalindromic = true;
      m.title = 'East African Lactase Persistence Enhancer (-14010G>C, GRCh37 + C>G)';
      m.af = { global: 0.0034, EUR: 0, AFR: 0.0129, EAS: 0, SAS: 0, AMR: 0 };
      m.genotypes = {
        GG: {
          label: 'Homozygous G/G (-14010*C) convergent lactase persistence',
          summary:
            'Two derived G alleles on GRCh37 + strand (-14010*C on MCM6) sustain adult LCT expression via an independent East African pastoralist sweep.',
          impact: 'notable',
        },
        CG: {
          label: 'Heterozygous C/G (-14010*C) convergent lactase persistence',
          summary:
            'One derived G allele on GRCh37 + strand (-14010*C) supports dominant adult lactase persistence.',
          impact: 'notable',
        },
        CC: {
          label: 'Reference C/C at -14010',
          summary: 'Ancestral base at the East African -14010 enhancer locus.',
          impact: 'typical',
        },
      };
    }
    return m;
  };

  // Verify zero coordinate/allele discrepancies against TRAITS_CATALOG and zero orphan DOIs
  const allCitations = doisRaw.citations ?? {};
  const citationIds = Object.keys(allCitations).sort();
  const citationIdxById = new Map(citationIds.map((id, i) => [id, i]));
  const referencedDois = new Set(catalogRaw.cleanRoomProvenance?.coreReferenceDoiIds ?? []);

  for (const panel of catalogRaw.pharmwatchPanels ?? []) {
    for (const id of panel.doiIds ?? []) referencedDois.add(id);
  }

  const seenRsids = new Set();
  const subgroups = [];
  const subgroupIdxByName = new Map();
  const internSubgroup = name => {
    let idx = subgroupIdxByName.get(name);
    if (idx === undefined) {
      idx = subgroups.length;
      subgroups.push(name);
      subgroupIdxByName.set(name, idx);
    }
    return idx;
  };

  let overlapCounts = { traits_catalog: 0, aim_panel_only: 0, net_new: 0 };
  const packedMarkers = [];

  for (const rawM of catalogRaw.markers) {
    const m = applyVerifiedCorrections(rawM);
    if (seenRsids.has(m.rsid)) {
      throw new Error(`Duplicate rsID in catalog: ${m.rsid}`);
    }
    seenRsids.add(m.rsid);

    // Fail-closed compile-time checks: global AF inside continental envelope and zero star-allele diplotype leaks
    const contAfs = [m.af.EUR, m.af.AFR, m.af.EAS, m.af.SAS, m.af.AMR];
    const minCont = Math.min(...contAfs);
    const maxCont = Math.max(...contAfs);
    if (m.af.global < minCont - 1e-6 || m.af.global > maxCont + 1e-6) {
      throw new Error(`af.global (${m.af.global}) outside continental range [${minCont}, ${maxCont}] on ${m.rsid}`);
    }
    if (hasStarTitleLeak(m.title)) {
      throw new Error(`OD-N5-01 star-allele wording in curated title of ${m.rsid}: ${m.title}`);
    }
    for (const [k, gt] of Object.entries(m.genotypes)) {
      if (STAR_DIPLOTYPE_RE.test(`${gt.label} ${gt.summary}`)) {
        throw new Error(`OD-N5-01 star-allele wording in curated genotype ${m.rsid}:${k}: ${gt.label}`);
      }
    }

    const domIdx = DOMAIN_ORDER.indexOf(m.domain);
    const tierIdx = TIER_ORDER.indexOf(m.evidenceTier);
    const ovIdx = OVERLAP_ORDER.indexOf(m.engineOverlap);
    if (domIdx < 0 || tierIdx < 0 || ovIdx < 0) {
      throw new Error(`Invalid enum on ${m.rsid}: domain=${m.domain} tier=${m.evidenceTier} overlap=${m.engineOverlap}`);
    }
    overlapCounts[m.engineOverlap]++;

    const doiIdxs = m.doiIds.map(id => {
      const idx = citationIdxById.get(id);
      if (idx === undefined) {
        throw new Error(`Missing verified DOI "${id}" referenced by ${m.rsid}`);
      }
      referencedDois.add(id);
      return idx;
    });

    const afStr = [m.af.global, m.af.EUR, m.af.AFR, m.af.EAS, m.af.SAS, m.af.AMR]
      .map(v => Math.round(v * 10000))
      .join(',');
    const doiStr = doiIdxs.join(',');
    const gtTsv = packGenotypesTsv(m.genotypes, m.ref, m.alt);
    const sgIdx = internSubgroup(m.subgroup);

    let flags = 0;
    if (m.isPalindromic) flags |= 1;
    if (m.clinicalConsentGate) flags |= 2;

    const existing = traitsByRsid.get(m.rsid);
    const isTraitsOverlap = m.engineOverlap === 'traits_catalog';
    if (isTraitsOverlap) {
      if (!existing) {
        throw new Error(`Marker ${m.rsid} marked traits_catalog but absent from TRAITS_CATALOG`);
      }
      if (
        normalizeChromStr(existing.chrom) !== normalizeChromStr(m.chrom) ||
        existing.posHg19 !== m.posHg19 ||
        existing.ref !== m.ref ||
        existing.alt !== m.alt
      ) {
        throw new Error(
          `Discrepancy on ${m.rsid}: TRAITS_CATALOG=(${existing.chrom}:${existing.posHg19} ${existing.ref}>${existing.alt}) vs catalog=(${m.chrom}:${m.posHg19} ${m.ref}>${m.alt})`,
        );
      }
    }

    // Optional extras packed as key=value separated by RS (omitted when empty)
    const extraParts = [];
    if (m.drugs && m.drugs.length > 0) extraParts.push(`d=${m.drugs.map(s => assertCleanTsvField(s, 'drugs')).join(US)}`);
    if (m.pharmwatchGene) extraParts.push(`p=${assertCleanTsvField(m.pharmwatchGene, 'pharmwatchGene')}`);
    if (m.ancientMapId) extraParts.push(`a=${assertCleanTsvField(m.ancientMapId, 'ancientMapId')}`);
    if (m.selectionContext) extraParts.push(`s=${assertCleanTsvField(m.selectionContext, 'selectionContext')}`);
    if (m.searchAliases && m.searchAliases.length > 0) {
      extraParts.push(`q=${m.searchAliases.map(s => assertCleanTsvField(s, 'searchAliases')).join(US)}`);
    }
    const extrasStr = extraParts.join(RS);

    // Zero-duplication TSV marker row:
    //   ovIdx === 0 (traits_catalog): rsid \t 0 \t effect \t flags \t dom \t sg \t tier \t chipMask \t deltaGene \t deltaTitle \t mechanism \t gtOverrides \t af \t dois \t extras
    //   ovIdx > 0 (aim_panel_only | net_new): rsid \t ovIdx \t gene \t chrom \t posHg19 \t ref \t alt \t effect \t flags \t dom \t sg \t tier \t chipMask \t title \t mechanism \t gtTsv \t af \t dois \t extras
    if (isTraitsOverlap) {
      const deltaGene = m.gene === existing.gene ? '' : assertCleanTsvField(m.gene, 'gene');
      const deltaTitle = hasStarTitleLeak(existing.title) ? assertCleanTsvField(m.title, 'title') : '';

      const gtOverrides = [];
      for (const k of Object.keys(m.genotypes).sort()) {
        const curGt = m.genotypes[k];
        const baseGt = existing.genotypes[k];
        const curImp = IMPACT_ORDER.indexOf(curGt.impact);
        const baseImp = IMPACT_ORDER.indexOf(baseGt.impact);
        if (STAR_DIPLOTYPE_RE.test(`${baseGt.label} ${baseGt.summary}`)) {
          gtOverrides.push(
            [
              assertCleanTsvField(k, 'gt.key'),
              assertCleanTsvField(curGt.label, 'gt.label'),
              assertCleanTsvField(curGt.summary, 'gt.summary'),
              String(curImp),
            ].join(US),
          );
        } else if (curImp !== baseImp) {
          gtOverrides.push([assertCleanTsvField(k, 'gt.key'), String(curImp)].join(US));
        }
      }

      packedMarkers.push(
        [
          assertCleanTsvField(m.rsid, 'rsid'),
          '0',
          assertCleanTsvField(m.effectAllele, 'effectAllele'),
          String(flags),
          String(domIdx),
          String(sgIdx),
          String(tierIdx),
          String(m.chipMask),
          deltaGene,
          deltaTitle,
          assertCleanTsvField(m.mechanism, 'mechanism'),
          gtOverrides.join(RS),
          afStr,
          doiStr,
          extrasStr,
        ].join('\t'),
      );
    } else {
      packedMarkers.push(
        [
          assertCleanTsvField(m.rsid, 'rsid'),
          String(ovIdx),
          assertCleanTsvField(m.gene, 'gene'),
          assertCleanTsvField(normalizeChromStr(m.chrom), 'chrom'),
          String(m.posHg19),
          assertCleanTsvField(m.ref, 'ref'),
          assertCleanTsvField(m.alt, 'alt'),
          assertCleanTsvField(m.effectAllele, 'effectAllele'),
          String(flags),
          String(domIdx),
          String(sgIdx),
          String(tierIdx),
          String(m.chipMask),
          assertCleanTsvField(m.title, 'title'),
          assertCleanTsvField(m.mechanism, 'mechanism'),
          gtTsv,
          afStr,
          doiStr,
          extrasStr,
        ].join('\t'),
      );
    }
  }

  // Zero-orphan DOI check
  const orphans = citationIds.filter(id => !referencedDois.has(id));
  if (orphans.length > 0) {
    throw new Error(`Found ${orphans.length} orphan DOIs: ${orphans.join(', ')}`);
  }

  // Compact TSV citation table (eliminates JSON array overhead across 170 entries):
  //   - Overlapping DOI already in TRAIT_CITATIONS or G25_CITATIONS: "id\t0|1\texistingId"
  //   - Net-new verified DOI: "id\tauthors\tyear\ttitle\tjournal\tdoi"
  const EMBARGOED_DOIS = new Set(['10.1038/s41586-026-10358-1']);
  const citationLines = citationIds.map(id => {
    const c = allCitations[id];
    if (!c.doi || !c.url || !c.url.startsWith('https://doi.org/')) {
      throw new Error(`Citation ${id} missing canonical https://doi.org/ URL`);
    }
    if (EMBARGOED_DOIS.has(String(c.doi).toLowerCase())) {
      throw new Error(`H8-A-02: Embargoed DOI "${c.doi}" forbidden on citation "${id}"`);
    }
    const shared = existingCitByDoi.get(c.doi.toLowerCase());
    if (shared) {
      return `${c.id}\t${shared[0]}\t${shared[1]}`;
    }
    for (const field of [c.id, c.authors, c.title, c.journal, c.doi]) {
      if (String(field).includes('\t') || String(field).includes('\n')) {
        throw new Error(`Citation ${id} contains illegal TSV control char`);
      }
    }
    return `${c.id}\t${c.authors}\t${c.year}\t${c.title}\t${c.journal}\t${c.doi}`;
  });
  const packedCitationsTsv = citationLines.join('\n');

  // Compact PHARMWATCH panels: [gene, knownLof, tagSnps, cnvBool(0|1), typicalRange, blindSpotSummary, doiIdxs]
  const packedPharmwatch = catalogRaw.pharmwatchPanels.map(p => [
    p.gene,
    p.knownCpicOrClinvarLof,
    p.catalogTagSnps,
    p.hasStructuralCnvBlindSpot ? 1 : 0,
    p.typicalDtcAssayedRange,
    p.blindSpotSummary,
    p.doiIds.map(id => {
      const idx = citationIdxById.get(id);
      if (idx === undefined) throw new Error(`Missing DOI ${id} in PHARMWATCH panel ${p.gene}`);
      return idx;
    }),
  ]);

  // Compact haplotype interpreters: [id, title, rsids, requiresConsentGate(0|1), note]
  const packedHaplotypes = catalogRaw.haplotypeInterpreters.map(h => [
    h.id,
    h.title,
    h.rsids,
    h.requiresConsentGate ? 1 : 0,
    h.note,
  ]);

  const metaPayload = {
    v: catalogRaw.schemaVersion,
    ms: catalogRaw.milestone,
    gb: catalogRaw.genomeBuild,
    sc: catalogRaw.strandConvention,
    pr: [
      catalogRaw.cleanRoomProvenance.policy,
      catalogRaw.cleanRoomProvenance.coreReferenceDoiIds.map(id => citationIdxById.get(id)),
    ],
    bn: [
      catalogRaw.bioethicsAndYmylNotice.privacy,
      catalogRaw.bioethicsAndYmylNotice.nonDiagnostic,
      catalogRaw.bioethicsAndYmylNotice.pharmwatchDecision,
    ],
    dom: catalogRaw.domains.map(d => [d.id, d.label, d.shortLabel, d.defaultConsentGated ? 1 : 0]),
    et: [
      catalogRaw.evidenceTiers['Tier A'],
      catalogRaw.evidenceTiers['Tier B'],
      catalogRaw.evidenceTiers['Tier C'],
    ],
    cp: catalogRaw.chipProfiles.map(c => [c.id, c.bit, c.label, c.platform, c.approxSnps, c.era]),
    sg: subgroups,
    pw: packedPharmwatch,
    hp: packedHaplotypes,
  };

  // Framed UTF-8 payload: [4B magic "RSID"][4B metaLen][metaJson][4B ciLen][ciTsv][mkTsv]
  const metaBuf = Buffer.from(JSON.stringify(metaPayload), 'utf8');
  const ciBuf = Buffer.from(packedCitationsTsv, 'utf8');
  const mkBuf = Buffer.from(packedMarkers.join('\n'), 'utf8');
  const hdr = Buffer.alloc(12);
  hdr.write('RSID', 0, 4, 'ascii');
  hdr.writeUInt32LE(metaBuf.length, 4);
  hdr.writeUInt32LE(ciBuf.length, 8);
  const rawBytes = Buffer.concat([hdr, metaBuf, ciBuf, mkBuf]);

  const deflated = deflateRawSync(rawBytes, { level: 9 });
  const b64 = deflated.toString('base64');

  // 4 KiB-aligned ceiling <= 1.55x actual inflated size
  const maxInflatedBytes = Math.ceil((rawBytes.length * 1.4) / 4096) * 4096;
  const roundTrip = inflateMod.inflateRawBase64(b64, maxInflatedBytes);
  const shaOrig = createHash('sha256').update(rawBytes).digest('hex');
  const shaBack = createHash('sha256').update(roundTrip).digest('hex');
  if (shaOrig !== shaBack) {
    throw new Error(`SHA-256 mismatch on round-trip: ${shaOrig} !== ${shaBack}`);
  }

  console.log(
    JSON.stringify(
      {
        markers: packedMarkers.length,
        overlapCounts,
        citations: citationLines.length,
        orphanCitations: orphans.length,
        pharmwatchPanels: packedPharmwatch.length,
        haplotypeInterpreters: packedHaplotypes.length,
        inflatedBytes: rawBytes.length,
        maxInflatedBytes,
        ceilingRatio: Number((maxInflatedBytes / rawBytes.length).toFixed(3)),
        deflatedBytes: deflated.length,
        base64Chars: b64.length,
        sha256: shaOrig,
      },
      null,
      2,
    ),
  );

  if (b64.length > 65_000) {
    throw new Error(`Base64 payload ${b64.length} chars exceeds 65,000-byte budget`);
  }

  if (args.dryRun) return;

  const outPath = path.resolve(REPO_ROOT, args.out ?? 'src/rsidExplorerShard.ts');
  const outSource = [
    '/**',
    ' * Lazy-loaded RFC 1951 raw-DEFLATE delta shard for the clean-room local rsID Explorer (`m30-1`).',
    ` * Compiled from ${packedMarkers.length} verified GRCh37/hg19 SNPs (${overlapCounts.traits_catalog} TRAITS_CATALOG delta, ${overlapCounts.aim_panel_only} AIM-panel, ${overlapCounts.net_new} net-new) and ${citationLines.length} Crossref HTTP 200 DOIs (0 orphans).`,
    ' * Never imported statically by `src/index.ts` (0 B eager First-Load JS).',
    ' */',
    '',
    `export const RSID_EXPLORER_MAX_INFLATED_BYTES = ${maxInflatedBytes} as const;`,
    `export const RSID_EXPLORER_PAYLOAD_SHA256 = '${shaOrig}' as const;`,
    `export const RSID_EXPLORER_DELTA_B64 = '${b64}';`,
    '',
  ].join('\n');

  writeFileSync(outPath, outSource, 'utf8');
  console.log(`Wrote ${outPath} (${Buffer.byteLength(outSource, 'utf8')} bytes)`);
}

main().catch(err => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
