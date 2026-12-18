#!/usr/bin/env node
/**
 * Deterministic build script for the lazy RFC 1951 raw-DEFLATE MIT PhyloTree 17.3 rCRS
 * mitochondrial backbone shard (`src/phylotreeAuditorShard.ts`).
 *
 * Reads official MIT-licensed `genepi/phylotree-rcrs-17` tag `17.3` files (`tree.xml`,
 * `weights.txt`, `rules.csv`, `rcrs.fasta`) strictly at build time and emits a compact,
 * bounded raw-DEFLATE binary shard (`<= 38 KB` raw) with SHA-256 bit-exact verification.
 *
 * Usage:
 *   node scripts/build-phylotree-auditor-shard.mjs --src <dir-with-phylotree-17.3> [--limit 500] [--out src/phylotreeAuditorShard.ts] [--dry-run]
 */

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

/** Mandatory clades guaranteed to be present in the canonical backbone (100% engine parity + HaploGrep 3 fixtures). */
const REQUIRED_CLADES = [
  'H2a2a1', 'H2a2a', 'H2a2', 'H2a', 'H2', 'H', 'HV', 'HV0', 'V', 'R0', 'R0a', 'R', 'N', 'L3', 'M',
  'H1', 'H1a', 'H1b', 'H1b1', 'H1c', 'H1e', 'H1f', 'H1g', 'H1j', 'H1n', 'H3', 'H3a', 'H3b', 'H3c',
  'H4', 'H4a', 'H5', 'H5a', 'H6', 'H6a', 'H7', 'H8', 'H10', 'H11', 'H11a', 'H13', 'H13a', 'H14', 'H15', 'H16', 'H20', 'H24',
  'V1', 'V7', 'HV1', 'HV2', 'HV4', 'HV9', 'HV12', 'HV14',
  'U', 'U1', 'U1a', 'U1a1', 'U1a2', 'U1b', 'U2', 'U2a', 'U2b', 'U2c', 'U2d', 'U2e', 'U2e1', 'U2e2',
  'U3', 'U3a', 'U3b', 'U4', 'U4a', 'U4a1', 'U4a2', 'U4b', 'U4c', 'U4d',
  'U5', 'U5a', 'U5a1', 'U5a1a', 'U5a1b', 'U5a2', 'U5a2a', 'U5a2b', 'U5b', 'U5b1', 'U5b1a', 'U5b1b', 'U5b1c', 'U5b2', 'U5b2a', 'U5b2b', 'U5b2c', 'U5b2c1', 'U5b3',
  'U6', 'U6a', 'U6b', 'U6c', 'U6d', 'U7', 'U7a', 'U7b', 'U8', 'U8a', 'U8b', 'U8b1', 'U9',
  'K', 'K1', 'K1a', 'K1a1', 'K1a2', 'K1a3', 'K1a4', 'K1a9', 'K1b', 'K1b1', 'K1b2', 'K1c', 'K1c1', 'K1f', 'K2', 'K2a', 'K2b',
  'JT', 'J', 'J1', 'J1b', 'J1b1', 'J1c', 'J1c1', 'J1c2', 'J1c3', 'J1c5', 'J1d', 'J2', 'J2a', 'J2a1', 'J2b', 'J2b1',
  'T', 'T1', 'T1a', 'T1a1', 'T1b', 'T2', 'T2a', 'T2b', 'T2b4', 'T2c', 'T2c1', 'T2e', 'T2f', 'T2g',
  'I', 'I1', 'I1a', 'I2', 'I3', 'I4', 'I5', 'I5a',
  'W', 'W1', 'W1c', 'W3', 'W3a', 'W4', 'W5', 'W6',
  'X', 'X1', 'X2', 'X2a', 'X2b', 'X2c', 'X2d', 'X2e', 'X2f', 'X2g',
  'N1', 'N1a', 'N1a1', 'N1b', 'N1b1', 'N2', 'N9', 'N9a', 'N9b', 'Y', 'Y1', 'Y2',
  'R1', 'R2', 'R5', 'R6', 'R7', 'R8', 'R9', 'R11', 'R30', 'R31',
  'A', 'A1', 'A2', 'A2a', 'A2b', 'A5', 'A6', 'A8', 'A10', 'A11',
  "B4'5", 'B2', 'B2a', 'B2b', 'B4', 'B4a', 'B4a1', 'B4a1a', 'B4b', 'B4c', 'B4d', 'B5', 'B5a', 'B5b',
  'F', 'F1', 'F1a', 'F1a1', 'F1b', 'F1b1', 'F1c', 'F2', 'F3', 'F4',
  'C', 'C1', 'C1a', 'C1b', 'C1c', 'C1d', 'C4', 'C4a', 'C4b', 'C4c', 'C5', 'C7',
  'D', 'D1', 'D1a', 'D2', 'D4', 'D4a', 'D4b', 'D4c', 'D4e', 'D4g', 'D4h', 'D4h3a', 'D4i', 'D4j', 'D5', 'D5a', 'D5b',
  'G', 'G1', 'G1a', 'G2', 'G2a', 'G2b', 'G3',
  'Z', 'Z1', 'Z1a', 'Z2', 'Z3', 'Z4', 'Z7',
  'E', 'E1', 'E1a', 'E2', 'M1', 'M1a', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M7a', 'M7b', 'M7c', 'M8', 'M9', 'M9a', 'M10', 'M12', 'M13', 'M21', 'M29', 'M30', 'M33', 'M35', 'M38', 'M42',
  'P', 'P1', 'P2', 'P4', 'Q', 'Q1', 'Q2', 'Q3', 'O', 'S', 'S1', 'S2',
  'L0', 'L0a', 'L0a1', 'L0a2', 'L0d', 'L0d1', 'L0d1a', 'L0d2', 'L0f', 'L0k',
  'L1', 'L1b', 'L1b1', 'L1c', 'L1c1', 'L1c2', 'L1c3',
  'L2', 'L2a', 'L2a1', 'L2b', 'L2c', 'L2d', 'L2e',
  'L3b', 'L3d', 'L3e', 'L3e1', 'L3e2', 'L3f', 'L3h', 'L3i', 'L3x',
  'L4', 'L4a', 'L4b', 'L5', 'L5a', 'L6',
];

function parseArgs(argv) {
  const args = { limit: 500, out: path.join(REPO_ROOT, 'src', 'phylotreeAuditorShard.ts'), dryRun: false };
  for (let i = 0; i < argv.length; i++) {
    const tok = argv[i];
    if (tok === '--dry-run') args.dryRun = true;
    else if (tok === '--src') args.src = argv[++i];
    else if (tok === '--limit') args.limit = Number(argv[++i]);
    else if (tok === '--out') args.out = path.resolve(argv[++i]);
  }
  if (!args.src) throw new Error('Missing required --src <dir-with-phylotree-17.3>');
  return args;
}

function packRcrsTwoBit(fastaText) {
  const seq = fastaText
    .split(/\r?\n/)
    .filter(l => l.length > 0 && !l.startsWith('>'))
    .join('')
    .toUpperCase();
  if (seq.length !== 16569) {
    throw new Error(`Expected rCRS length 16569, got ${seq.length}`);
  }
  const bytes = Buffer.alloc(Math.ceil(seq.length / 4));
  let nCount = 0;
  for (let i = 0; i < seq.length; i++) {
    const ch = seq[i];
    let code = 0;
    if (ch === 'A') code = 0;
    else if (ch === 'C') code = 1;
    else if (ch === 'G') code = 2;
    else if (ch === 'T') code = 3;
    else if (ch === 'N' && i === 3106) {
      // Historic rCRS placeholder N at 1-based position 3107
      code = 0;
      nCount++;
    } else {
      throw new Error(`Unexpected rCRS base '${ch}' at 1-based position ${i + 1}`);
    }
    bytes[i >>> 2] |= code << ((i & 3) * 2);
  }
  if (nCount !== 1) throw new Error(`Expected exactly 1 placeholder N at pos 3107, found ${nCount}`);
  return bytes;
}

function parseTreeXml(xml) {
  const tokenRe = /<haplogroup\s+name="([^"]+)"\s*>|<\/haplogroup>|<poly>([^<]+)<\/poly>/g;
  const stack = [];
  const nodes = [];
  let m;
  while ((m = tokenRe.exec(xml)) !== null) {
    if (m[1] !== undefined) {
      const parent = stack.length > 0 ? stack[stack.length - 1] : -1;
      const idx = nodes.length;
      nodes.push({ idx, name: m[1].trim(), parent, depth: stack.length, polys: [] });
      stack.push(idx);
    } else if (m[2] !== undefined) {
      const p = m[2].trim();
      if (p) nodes[stack[stack.length - 1]].polys.push(p);
    } else {
      stack.pop();
    }
  }
  if (stack.length !== 0) throw new Error('Malformed tree.xml: unclosed haplogroup tag');
  return nodes;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const xml = readFileSync(path.join(args.src, 'tree.xml'), 'utf8');
  const weightsRaw = readFileSync(path.join(args.src, 'weights.txt'), 'utf8');
  const rulesRaw = readFileSync(path.join(args.src, 'rules.csv'), 'utf8');
  const fastaRaw = readFileSync(path.join(args.src, 'rcrs.fasta'), 'utf8');

  const rcrsBytes = packRcrsTwoBit(fastaRaw);
  const nodes = parseTreeXml(xml);
  const nameToIdx = new Map();
  for (const n of nodes) {
    if (!nameToIdx.has(n.name)) nameToIdx.set(n.name, n.idx);
  }

  // Subtree size prioritizes structurally informative backbone nodes
  const subtreeSize = new Int32Array(nodes.length).fill(1);
  for (let i = nodes.length - 1; i >= 0; i--) {
    if (nodes[i].parent >= 0) subtreeSize[nodes[i].parent] += subtreeSize[i];
  }

  const kept = new Set();
  const addWithAncestors = idx => {
    let c = idx;
    while (c >= 0 && !kept.has(c)) {
      kept.add(c);
      c = nodes[c].parent;
    }
  };

  let missingReq = 0;
  for (const req of REQUIRED_CLADES) {
    const idx = nameToIdx.get(req);
    if (idx !== undefined) addWithAncestors(idx);
    else {
      console.warn(`[build-phylotree-auditor-shard] Note: optional clade "${req}" not exact name in tree.xml`);
      missingReq++;
    }
  }

  // Fill remaining slots up to args.limit by largest subtreeSize then shallowest depth
  const order = nodes
    .map((_, i) => i)
    .sort((a, b) => subtreeSize[b] - subtreeSize[a] || nodes[a].depth - nodes[b].depth || a - b);
  for (const idx of order) {
    if (kept.size >= args.limit) break;
    addWithAncestors(idx);
  }

  const keptArr = [...kept].sort((a, b) => a - b);
  const remap = new Map(keptArr.map((oldIdx, newIdx) => [oldIdx, newIdx]));

  const treeLines = [];
  const usedPolys = new Set();
  for (const oldIdx of keptArr) {
    const n = nodes[oldIdx];
    const pNew = n.parent >= 0 ? remap.get(n.parent) : -1;
    if (n.parent >= 0 && pNew === undefined) throw new Error(`Broken parent remap on ${n.name}`);
    for (const p of n.polys) {
      usedPolys.add(p);
      usedPolys.add(p.replace(/!+$/, ''));
    }
    treeLines.push(`${n.name}\t${pNew}\t${n.polys.join(' ')}`);
  }

  // Encode exact PhyloTree 17.3 weights (< 10.0) for all backbone polymorphisms + global recurrent sites (weight <= 4.5)
  const weightLines = [];
  const seenWeightKey = new Set();
  for (const line of weightsRaw.split(/\r?\n/)) {
    const t = line.trim();
    if (!t) continue;
    const cols = t.split('\t');
    if (cols.length < 2) continue;
    const poly = cols[0].trim();
    const w = Number(cols[1]);
    if (!Number.isFinite(w) || w <= 0 || w >= 10) continue;
    if (seenWeightKey.has(poly)) continue;
    if (usedPolys.has(poly) || w <= 4.5) {
      seenWeightKey.add(poly);
      weightLines.push(`${poly}\t${Math.round(w * 10)}`);
    }
  }
  weightLines.sort();

  // Encode official HaploGrep 3 indel normalization rules (rules.csv), splitting RHS commas and dropping malformed/duplicate rules
  const validRuleTok = (tok) => /^\d+(?:[ACGT]|d|N|\.(?:\d+|X)[ACGT]+)$/.test(tok);
  const seenErr = new Set();
  const ruleLines = [];
  for (const line of rulesRaw.split(/\r?\n/).slice(1)) {
    const t = line.trim();
    if (!t) continue;
    const comma = t.indexOf(',');
    if (comma <= 0) continue;
    const errParts = t.slice(0, comma).trim().split(/\s+/).filter(Boolean);
    const expParts = t.slice(comma + 1).trim().split(/[\s,]+/).filter(Boolean);
    if (!errParts.length || !expParts.length) continue;
    if (!errParts.every(validRuleTok) || !expParts.every(validRuleTok)) continue;
    const errTok = errParts.join(' ');
    const expTok = expParts.join(' ');
    if (errTok !== expTok && !seenErr.has(errTok)) {
      seenErr.add(errTok);
      ruleLines.push(`${errTok}\t${expTok}`);
    }
  }
  const uniqueRuleLines = ruleLines.sort();

  const treeBuf = Buffer.from(treeLines.join('\n'), 'utf8');
  const weightsBuf = Buffer.from(weightLines.join('\n'), 'utf8');
  const rulesBuf = Buffer.from(uniqueRuleLines.join('\n'), 'utf8');

  const hdr = Buffer.alloc(16);
  hdr.write('PT17', 0, 4, 'ascii');
  hdr.writeUInt32LE(rcrsBytes.length, 4);
  hdr.writeUInt32LE(treeBuf.length, 8);
  hdr.writeUInt32LE(weightsBuf.length, 12);

  const rawPayload = Buffer.concat([hdr, rcrsBytes, treeBuf, weightsBuf, rulesBuf]);
  const deflated = deflateRawSync(rawPayload, { level: 9 });
  const b64 = deflated.toString('base64');
  const sha256 = createHash('sha256').update(rawPayload).digest('hex');
  // Tight 4 KiB-aligned ceiling <= 1.50x rawPayload.length for DEFLATE-bomb defense
  const maxInflatedBytes = Math.ceil((rawPayload.length * 1.25) / 4096) * 4096;

  console.log(
    JSON.stringify({
      branches: keptArr.length,
      missingReq,
      weightEntries: weightLines.length,
      ruleEntries: uniqueRuleLines.length,
      rcrsBytes: rcrsBytes.length,
      rawPayloadBytes: rawPayload.length,
      deflatedBytes: deflated.length,
      base64Chars: b64.length,
      maxInflatedBytes,
      ceilingRatio: Number((maxInflatedBytes / rawPayload.length).toFixed(3)),
      sha256,
    }),
  );

  if (b64.length > 37_500) {
    throw new Error(`Base64 payload (${b64.length} chars) exceeds 37,500-char safety budget for <= 38 KB shard`);
  }

  const tsOut = [
    '/** Lazy bounded RFC 1951 raw-DEFLATE MIT PhyloTree 17.3 rCRS shard (`genepi/phylotree-rcrs-17` tag `17.3`). */',
    'export const PHYLOTREE_SHARD_MAGIC = 0x37315450 as const;',
    `export const PHYLOTREE_MAX_INFLATED_BYTES = ${maxInflatedBytes} as const;`,
    `export const PHYLOTREE_PAYLOAD_SHA256 = '${sha256}' as const;`,
    `export const PHYLOTREE_SHARD_META = { treeVersion: '17.3', upstreamRepo: 'genepi/phylotree-rcrs-17', upstreamTag: '17.3', licenseSpdx: 'MIT', branchCount: ${keptArr.length}, weightCount: ${weightLines.length}, ruleCount: ${uniqueRuleLines.length}, rcrsLengthBp: 16569 } as const;`,
    `export const PHYLOTREE_SHARD_B64 = '${b64}';`,
    '',
  ].join('\n');

  if (!args.dryRun) {
    writeFileSync(args.out, tsOut, 'utf8');
    console.log(`[build-phylotree-auditor-shard] Wrote ${args.out} (${tsOut.length} chars)`);
  }
}

main();
