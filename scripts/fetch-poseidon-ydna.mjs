#!/usr/bin/env node
/**
 * Build-time helper to fetch and cache open-access 2024-2026 Poseidon Community Archive
 * .janno + .bib metadata files (for Y-DNA, coordinates, and BibTeX DOIs) and the strictly
 * published Akbari2026Published_* G25 subset into --input-dir (never committed to repo).
 *
 * Usage:
 *   node scripts/fetch-poseidon-ydna.mjs --input-dir <dir>
 */

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const POSEIDON_API_ROOT =
  'https://api.github.com/repos/poseidon-framework/community-archive/contents';
const POSEIDON_RAW_ROOT =
  'https://raw.githubusercontent.com/poseidon-framework/community-archive/master';
const AKBARI_LIST_URL =
  'https://www.exploreyourdna.com/liste/222/g25-ancient-samples-undated';

const HEADERS = { 'User-Agent': 'open-human-genetics-engine-etl/2.0.0 (https://immesoete.cam/tools/g25/)' };

function parseArgs(argv) {
  let inputDir = process.env.G25_AADR_V66_DIR ?? '';
  let refresh = false;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--input-dir' && i + 1 < argv.length) inputDir = argv[++i];
    else if (argv[i] === '--refresh') refresh = true;
  }
  return { inputDir, refresh };
}

async function fetchText(url) {
  const res = await fetch(url, { headers: HEADERS, redirect: 'follow' });
  if (!res.ok) return null;
  return res.text();
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: HEADERS, redirect: 'follow' });
  if (!res.ok) return null;
  return res.json();
}

async function main() {
  const { inputDir, refresh } = parseArgs(process.argv.slice(2));
  if (!inputDir) {
    console.error('Usage: node scripts/fetch-poseidon-ydna.mjs --input-dir <dir> [--refresh]');
    process.exit(1);
  }
  const poseidonDir = path.join(inputDir, 'poseidon');
  mkdirSync(poseidonDir, { recursive: true });

  const rootItems = await fetchJson(POSEIDON_API_ROOT);
  if (!Array.isArray(rootItems)) {
    throw new Error('Failed to list Poseidon community-archive root directory');
  }
  const pkgs = rootItems
    .filter(x => x.type === 'dir' && /^202[3-6]_/.test(x.name))
    .map(x => x.name)
    .sort();

  console.log(`Found ${pkgs.length} 2023-2026 Poseidon packages.`);

  let downloadedJanno = 0;
  let downloadedBib = 0;
  let cachedCount = 0;

  for (const pkg of pkgs) {
    const jannoOut = path.join(poseidonDir, `${pkg}.janno`);
    const bibOut = path.join(poseidonDir, `${pkg}.bib`);
    if (!refresh && existsSync(jannoOut)) {
      cachedCount++;
      continue;
    }
    // Try direct canonical naming first (avoids GitHub API rate limits)
    let jannoText = await fetchText(`${POSEIDON_RAW_ROOT}/${pkg}/${pkg}.janno`);
    let bibText = await fetchText(`${POSEIDON_RAW_ROOT}/${pkg}/${pkg}.bib`);

    if (!jannoText) {
      const files = await fetchJson(`${POSEIDON_API_ROOT}/${pkg}`);
      if (Array.isArray(files)) {
        const jf = files.find(f => f.name.endsWith('.janno'));
        const bf = files.find(f => f.name.endsWith('.bib'));
        if (jf?.download_url) jannoText = await fetchText(jf.download_url);
        if (bf?.download_url) bibText = await fetchText(bf.download_url);
      }
    }
    if (jannoText) {
      writeFileSync(jannoOut, jannoText, 'utf8');
      downloadedJanno++;
    }
    if (bibText) {
      writeFileSync(bibOut, bibText, 'utf8');
      downloadedBib++;
    }
  }
  console.log(
    `Poseidon sync complete: ${downloadedJanno} .janno downloaded, ${downloadedBib} .bib downloaded, ${cachedCount} cached.`,
  );

  // Fetch strictly published Akbari2026Published_* G25 subset (ZERO Akbari2026Unpublished_* rows)
  const akbariOut = path.join(inputDir, 'Akbari2026Published_G25.txt');
  if (refresh || !existsSync(akbariOut)) {
    try {
      const html = await fetchText(AKBARI_LIST_URL);
      if (html) {
        const lines = html
          .replace(/<[^>]+>/g, '\n')
          .split(/\r?\n/)
          .map(l => l.trim())
          .filter(
            l =>
              /^Akbari2026Published_[^,]+(?:,-?\d+(?:\.\d+)?){25}$/.test(l) &&
              !/Unpublished/i.test(l),
          );
        const unique = [...new Set(lines)].sort();
        writeFileSync(akbariOut, unique.join('\n') + (unique.length ? '\n' : ''), 'utf8');
        console.log(`Cached ${unique.length} Akbari2026Published_* G25 rows.`);
      }
    } catch (err) {
      console.warn('Akbari2026Published fetch skipped:', err instanceof Error ? err.message : String(err));
    }
  } else {
    console.log('Akbari2026Published_G25.txt already cached.');
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
