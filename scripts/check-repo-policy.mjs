#!/usr/bin/env node
// Zero-dependency repository governance and documentation policy gate.
// Usage: node scripts/check-repo-policy.mjs [rootDir]

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REQUIRED_FILES = [
  'AGENTS.md',
  '.github/CODEOWNERS',
  '.github/PULL_REQUEST_TEMPLATE.md',
  '.github/dependabot.yml',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'README.md',
  'LICENSE',
  'NOTICE',
  'CITATION.cff',
  'docs/STATE.md',
  'docs/QUALITY_CONTRACT.md',
  '.node-version',
  '.editorconfig',
];

export const REQUIRED_DIRS = ['docs/plans', 'src', 'tests', 'scripts'];

export const FORBIDDEN_ROOT_FILES = ['LICENSE.md', 'LICENSE.txt', 'LICENCE', 'COPYING', 'yarn.lock'];

export const REQUIRED_CHECK_ALL_GATES = [
  'npm run lint',
  'npm run typecheck',
  'npm run build',
  'npm run test:coverage',
  'npm run check:policy',
  'npm run check:leaks',
];

const SKIP_DOC_DIRS = new Set(['node_modules', 'dist', '.git', '.cache', 'coverage']);

const BANNED_FILLER_WORD_RE = new RegExp(
  [
    '\\b(?:',
    'act', 'ually',
    '|obvi', 'ously',
    '|ens', 'ure|ens', 'ures|ens', 'ured|ens', 'uring',
    '|rob', 'ust',
    '|straight', 'forward',
    '|compre', 'hensive',
    '|de', 'lve|de', 'lves|de', 'lved|de', 'lving',
    '|fos', 'ter|fos', 'ters|fos', 'tered|fos', 'tering',
    '|faci', 'litate|faci', 'litates|faci', 'litated|faci', 'litating',
    '|more', 'over',
    '|further', 'more',
    '|th', 'us',
    '|he', 'nce',
    '|there', 'by',
    '|whi', 'lst',
    '|amo', 'ngst',
    '|leve', 'rage|leve', 'rages|leve', 'raged|leve', 'raging',
    '|uti', 'lize|uti', 'lizes|uti', 'lized|uti', 'lizing',
    ')\\b',
  ].join(''),
  'gi',
);

const SAFE_PUBLIC_DOC_RULES = [
  {
    id: 'unsafe-public-doc-model',
    description: 'AI model name reference in repository doc',
    re: new RegExp(
      [
        '\\b(?:',
        'Claude\\s+', 'Opus',
        '|Claude\\s+', 'Sonnet',
        '|GPT', '-5',
        '|GPT', '-6',
        '|Gemini\\s+', '4',
        ')\\b',
      ].join(''),
      'gi',
    ),
  },
  {
    id: 'unsafe-public-doc-vuln-count',
    description: 'Explicit open vulnerability count in repository doc',
    re: new RegExp(['\\b\\d+\\s+open\\s+(?:Dependabot\\s+)?', 'alerts?\\b'].join(''), 'gi'),
  },
  {
    id: 'contradictory-oss-license',
    description: 'Contradictory open-source license claim (engine is Apache-2.0 with NOTICE attribution)',
    re: new RegExp(['\\b(?:MIT\\s+', 'License|GPLv?3)\\b'].join(''), 'gi'),
  },
];

function normalizeRelPath(relPath) {
  return relPath.replace(/\\/g, '/').replace(/^\.\//, '');
}

function walkMarkdownDir(dir, absRoot, out) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DOC_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkMarkdownDir(full, absRoot, out);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      out.push(normalizeRelPath(path.relative(absRoot, full)));
    }
  }
}

export function discoverMarkdownDocs(absRoot) {
  const root = path.resolve(absRoot);
  const found = [];
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      found.push(entry.name);
    }
  }
  for (const sub of ['docs', '.github']) {
    const subDir = path.join(root, sub);
    if (existsSync(subDir) && statSync(subDir).isDirectory()) {
      walkMarkdownDir(subDir, root, found);
    }
  }
  return [...new Set(found)].sort();
}

function stripCodeAndComments(markdown) {
  const lines = markdown.split(/\r?\n/);
  const out = [];
  let inFence = false;
  let inFrontMatter = false;
  let inHtmlComment = false;

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    if (i === 0 && raw.trim() === '---') {
      inFrontMatter = true;
      out.push('');
      continue;
    }
    if (inFrontMatter) {
      if (raw.trim() === '---') inFrontMatter = false;
      out.push('');
      continue;
    }
    if (/^\s*```/.test(raw)) {
      inFence = !inFence;
      out.push('');
      continue;
    }
    if (inFence) {
      out.push('');
      continue;
    }
    let line = raw;
    if (inHtmlComment) {
      const endIdx = line.indexOf('-->');
      if (endIdx === -1) {
        out.push('');
        continue;
      }
      line = line.slice(endIdx + 3);
      inHtmlComment = false;
    }
    line = line.replace(/<!--[\s\S]*?-->/g, ' ');
    const openIdx = line.indexOf('<!--');
    if (openIdx !== -1) {
      line = line.slice(0, openIdx);
      inHtmlComment = true;
    }
    if (/^\s*(?:---|---+\s*)$/.test(line) || /^\s*\|?[\s:|-]+\|[\s:|-]*$/.test(line)) {
      out.push('');
      continue;
    }
    out.push(line.replace(/`[^`]*`/g, ' '));
  }
  return out;
}

function validateDocFrontmatter(text, rel, findings) {
  const lines = text.split(/\r?\n/);
  if (lines[0]?.trim() !== '---') {
    findings.push({
      rule: 'missing-doc-frontmatter',
      file: rel,
      detail: 'Document under docs/ must start with YAML frontmatter (---)',
    });
    return;
  }
  let endIdx = -1;
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].trim() === '---') {
      endIdx = i;
      break;
    }
  }
  if (endIdx === -1) {
    findings.push({
      rule: 'missing-doc-frontmatter',
      file: rel,
      detail: 'Unclosed YAML frontmatter block',
    });
    return;
  }

  const fields = new Map();
  for (let i = 1; i < endIdx; i++) {
    const match = lines[i].match(/^([a-z_]+)\s*:\s*(.*)$/i);
    if (match) {
      fields.set(match[1].toLowerCase(), match[2].trim().replace(/^['"]|['"]$/g, ''));
    }
  }

  const requiredKeys = ['title', 'audience', 'last_reviewed', 'review_cadence_days', 'owner'];
  const missing = requiredKeys.filter(k => !fields.get(k));
  if (missing.length > 0) {
    findings.push({
      rule: 'missing-doc-frontmatter',
      file: rel,
      detail: `YAML frontmatter missing required field(s): ${missing.join(', ')}`,
    });
    return;
  }

  const reviewed = fields.get('last_reviewed') ?? '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(reviewed)) {
    findings.push({
      rule: 'missing-doc-frontmatter',
      file: rel,
      detail: `YAML frontmatter last_reviewed must use YYYY-MM-DD format (got "${reviewed}")`,
    });
  }

  const cadence = fields.get('review_cadence_days') ?? '';
  if (!/^[1-9]\d*$/.test(cadence)) {
    findings.push({
      rule: 'missing-doc-frontmatter',
      file: rel,
      detail: `YAML frontmatter review_cadence_days must be a positive integer (got "${cadence}")`,
    });
  }
}

function validatePackageContracts(absRoot, findings) {
  const pkgPath = path.join(absRoot, 'package.json');
  if (!existsSync(pkgPath) || !statSync(pkgPath).isFile()) {
    findings.push({
      rule: 'missing-check-all-gate',
      file: 'package.json',
      detail: 'package.json is missing',
    });
    return;
  }
  let pkg;
  try {
    pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
  } catch (err) {
    findings.push({
      rule: 'missing-check-all-gate',
      file: 'package.json',
      detail: `Invalid package.json: ${err instanceof Error ? err.message : String(err)}`,
    });
    return;
  }

  const runtimeDeps = pkg?.dependencies && typeof pkg.dependencies === 'object' ? Object.keys(pkg.dependencies) : [];
  if (runtimeDeps.length > 0) {
    findings.push({
      rule: 'non-zero-runtime-deps',
      file: 'package.json',
      detail: `Engine must remain zero-runtime-dependency (found: ${runtimeDeps.join(', ')})`,
    });
  }

  if (pkg?.license !== 'Apache-2.0') {
    findings.push({
      rule: 'invalid-package-license',
      file: 'package.json',
      detail: `package.json license must be "Apache-2.0" (got "${String(pkg?.license ?? '')}")`,
    });
  }

  const noticePath = path.join(absRoot, 'NOTICE');
  if (existsSync(noticePath) && statSync(noticePath).isFile()) {
    const noticeTxt = readFileSync(noticePath, 'utf8');
    if (!noticeTxt.includes('Cam Immesoete') || !noticeTxt.includes('immesoete.cam')) {
      findings.push({
        rule: 'invalid-notice-attribution',
        file: 'NOTICE',
        detail: 'NOTICE must credit Cam Immesoete and link to https://immesoete.cam',
      });
    }
  }

  const checkAll = typeof pkg?.scripts?.['check:all'] === 'string' ? pkg.scripts['check:all'] : '';
  for (const gate of REQUIRED_CHECK_ALL_GATES) {
    if (!checkAll.includes(gate)) {
      findings.push({
        rule: 'missing-check-all-gate',
        file: 'package.json',
        detail: `scripts["check:all"] must include "${gate}"`,
      });
    }
  }
}

export function auditRepoPolicy(rootDir) {
  const absRoot = path.resolve(rootDir);
  const findings = [];

  if (!existsSync(absRoot) || !statSync(absRoot).isDirectory()) {
    return {
      ok: false,
      findings: [{ rule: 'root-missing', file: '.', detail: `Directory does not exist: ${absRoot}` }],
    };
  }

  for (const rel of REQUIRED_FILES) {
    const full = path.join(absRoot, rel);
    if (!existsSync(full) || !statSync(full).isFile()) {
      findings.push({
        rule: 'required-file-missing',
        file: rel,
        detail: `Required governance file is missing: ${rel}`,
      });
    }
  }

  for (const rel of REQUIRED_DIRS) {
    const full = path.join(absRoot, rel);
    if (!existsSync(full) || !statSync(full).isDirectory()) {
      findings.push({
        rule: 'required-dir-missing',
        file: rel,
        detail: `Required directory is missing: ${rel}`,
      });
    }
  }

  const forbiddenRootSet = new Set(FORBIDDEN_ROOT_FILES.map(f => f.toLowerCase()));
  for (const entry of readdirSync(absRoot, { withFileTypes: true })) {
    if (forbiddenRootSet.has(entry.name.toLowerCase())) {
      findings.push({
        rule: 'forbidden-file-present',
        file: entry.name,
        detail: `Forbidden root file must not exist: ${entry.name}`,
      });
    }
  }

  validatePackageContracts(absRoot, findings);

  const discoveredDocs = discoverMarkdownDocs(absRoot);
  for (const rel of discoveredDocs) {
    const full = path.join(absRoot, rel);
    if (!existsSync(full) || !statSync(full).isFile()) continue;
    const text = readFileSync(full, 'utf8');
    const rawLines = text.split(/\r?\n/);

    if (rel.startsWith('docs/')) {
      validateDocFrontmatter(text, rel, findings);
    }

    for (let i = 0; i < rawLines.length; i++) {
      for (const rule of SAFE_PUBLIC_DOC_RULES) {
        rule.re.lastIndex = 0;
        let m;
        while ((m = rule.re.exec(rawLines[i])) !== null) {
          findings.push({
            rule: rule.id,
            file: rel,
            detail: `Line ${i + 1}: ${rule.description}: "${m[0]}"`,
          });
        }
      }
    }

    const proseLines = stripCodeAndComments(text);
    for (let i = 0; i < proseLines.length; i++) {
      const line = proseLines[i];
      if (line.includes('\u2014')) {
        findings.push({ rule: 'banned-dash', file: rel, detail: `Line ${i + 1}: em dash (U+2014) disallowed` });
      }
      if (line.includes('\u2013')) {
        findings.push({ rule: 'banned-dash', file: rel, detail: `Line ${i + 1}: en dash (U+2013) disallowed` });
      }
      if (/(?:^|\s)--(?:\s|$)/.test(line)) {
        findings.push({ rule: 'banned-dash', file: rel, detail: `Line ${i + 1}: spaced double hyphen disallowed` });
      }
      BANNED_FILLER_WORD_RE.lastIndex = 0;
      let wm;
      while ((wm = BANNED_FILLER_WORD_RE.exec(line)) !== null) {
        findings.push({
          rule: 'banned-filler-word',
          file: rel,
          detail: `Line ${i + 1}: banned filler word "${wm[0]}" disallowed`,
        });
      }
    }
  }

  return { ok: findings.length === 0, findings, docsChecked: discoveredDocs.length };
}

function main() {
  const target = process.argv[2] ?? process.cwd();
  const result = auditRepoPolicy(target);
  if (!result.ok) {
    for (const f of result.findings) {
      console.error(`POLICY [${f.rule}] ${f.file} - ${f.detail}`);
    }
    process.exit(1);
  }
  console.log(`[check-repo-policy] PASS (${result.docsChecked} docs checked, 0 findings)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
