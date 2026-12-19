#!/usr/bin/env node
// Zero-dependency public-leak and lockfile provenance scanner for open-human-genetics-engine.
// Usage: node scripts/check-public-leaks.mjs --repo [rootDir]

import { execFileSync } from 'node:child_process';
import { existsSync, lstatSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ALLOWED_EMAIL_DOMAINS = new Set(['noreply.github.com', 'users.noreply.github.com']);
const PUBLIC_NPM_REGISTRY_PREFIX = 'https://registry.npmjs.org/';
const LOCKFILE_BASENAMES = new Set(['package-lock.json']);
const SKIP_BINARY_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.woff', '.woff2', '.pdf', '.zip', '.gz', '.wasm', '.ohge',
]);

const TEXT_RULES = [
  {
    id: 'private-key',
    description: 'Private key block header',
    re: new RegExp(['-----', 'BEGIN [A-Z ]*PRIVATE ', 'KEY-----'].join(''), 'g'),
  },
  {
    id: 'github-token',
    description: 'GitHub personal or OAuth token',
    re: new RegExp(['\\b(?:gh', '[pousr]_[A-Za-z0-9_]{20,}|github_', 'pat_[A-Za-z0-9_]{20,})\\b'].join(''), 'g'),
  },
  {
    id: 'aws-access-key',
    description: 'AWS access or STS key ID',
    re: new RegExp(['\\b(?:AK', 'IA|AS', 'IA)[0-9A-Z]{16}\\b'].join(''), 'g'),
  },
  {
    id: 'openai-api-key',
    description: 'Provider secret key (OpenAI/Anthropic sk-*)',
    re: new RegExp(['\\bsk', '-(?:ant-api\\d+-|proj-)?[A-Za-z0-9_-]{20,}\\b'].join(''), 'g'),
  },
  {
    id: 'google-api-key',
    description: 'Google API key',
    re: new RegExp(['\\bAI', 'za[0-9A-Za-z_-]{35}\\b'].join(''), 'g'),
  },
  {
    id: 'npm-token',
    description: 'npm access token',
    re: new RegExp(['\\bnp', 'm_[A-Za-z0-9]{20,}\\b'].join(''), 'g'),
  },
  {
    id: 'pypi-token',
    description: 'PyPI API token',
    re: new RegExp(['\\bpy', 'pi-[A-Za-z0-9_-]{20,}\\b'].join(''), 'g'),
  },
  {
    id: 'slack-token',
    description: 'Slack token',
    re: new RegExp(['\\bxox', '[baprs]-[A-Za-z0-9-]{10,}\\b'].join(''), 'g'),
  },
  {
    id: 'local-os-path',
    description: 'Local OS user or tools path',
    re: new RegExp(
      [
        '(?:^|[\\s"\'`(=,:;[{])(',
        '[A-Za-z]:(?:\\\\{1,2}|\\/)Users(?:\\\\{1,2}|\\/)',
        '|\\/Users\\/[A-Za-z0-9._-]+\\/',
        '|\\/home\\/[A-Za-z0-9._-]+\\/',
        '|[A-Za-z]:(?:\\\\{1,2}|\\/)\\.tools\\b',
        ')',
      ].join(''),
      'g',
    ),
  },
  {
    id: 'enterprise-ghe-host',
    description: 'Enterprise GitHub hostname',
    re: new RegExp(['\\b[a-z0-9-]+\\.ghe', '\\.com\\b'].join(''), 'gi'),
  },
  {
    id: 'private-package-feed',
    description: 'Private package registry URL',
    re: new RegExp(['\\b[a-z0-9-]+\\.pkgs\\.(?:visualstudio', '|dev\\.azure)\\.com\\b'].join(''), 'gi'),
  },
  {
    id: 'aws-arn-account',
    description: 'AWS ARN containing a 12-digit account ID',
    re: new RegExp(['\\barn:', 'aws:[a-z0-9-]+:[a-z0-9-]*:\\d{12}:'].join(''), 'g'),
  },
  {
    id: 'source-map-ref',
    description: 'Source map comment reference',
    re: new RegExp(['sourceMapping', 'URL='].join(''), 'g'),
  },
];

const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

function normalizeRelPath(relPath) {
  return relPath.replace(/\\/g, '/').replace(/^\.\//, '');
}

function lineOfIndex(text, index) {
  let line = 1;
  for (let i = 0; i < index; i++) {
    if (text.charCodeAt(i) === 10) line++;
  }
  return line;
}

function isEnvFile(relPath) {
  const base = path.posix.basename(normalizeRelPath(relPath));
  if (!/^\.env(?:\..+)?$/i.test(base)) return false;
  return base.toLowerCase() !== '.env.example';
}

function isAllowedEmail(email) {
  const lower = email.toLowerCase();
  const at = lower.lastIndexOf('@');
  if (at === -1) return false;
  return ALLOWED_EMAIL_DOMAINS.has(lower.slice(at + 1));
}

function loadCustomDenylist(absRoot) {
  const terms = new Set();
  const envRaw = process.env.PUBLIC_LEAK_DENYLIST;
  if (typeof envRaw === 'string' && envRaw.trim().length > 0) {
    for (const part of envRaw.split(/[\r\n,;]+/)) {
      const cleaned = part.trim();
      if (cleaned && !cleaned.startsWith('#')) terms.add(cleaned);
    }
  }
  const localFile = path.join(absRoot, '.leak-denylist.local');
  if (existsSync(localFile) && statSync(localFile).isFile()) {
    const raw = readFileSync(localFile, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const cleaned = line.trim();
      if (cleaned && !cleaned.startsWith('#')) terms.add(cleaned);
    }
  }
  return [...terms];
}

export function scanText(content, relPath, customDenylist = []) {
  const normalized = normalizeRelPath(relPath);
  const findings = [];
  for (const rule of TEXT_RULES) {
    rule.re.lastIndex = 0;
    let m;
    while ((m = rule.re.exec(content)) !== null) {
      findings.push({
        rule: rule.id,
        file: normalized,
        line: lineOfIndex(content, m.index),
        detail: rule.description,
      });
    }
  }
  if (Array.isArray(customDenylist) && customDenylist.length > 0) {
    const lowerContent = content.toLowerCase();
    for (const rawTerm of customDenylist) {
      const term = String(rawTerm ?? '').trim();
      if (!term) continue;
      const needle = term.toLowerCase();
      let idx = lowerContent.indexOf(needle);
      while (idx !== -1) {
        findings.push({
          rule: 'custom-denylist-term',
          file: normalized,
          line: lineOfIndex(content, idx),
          detail: 'Matched local leak denylist entry',
        });
        idx = lowerContent.indexOf(needle, idx + needle.length);
      }
    }
  }
  EMAIL_RE.lastIndex = 0;
  let em;
  while ((em = EMAIL_RE.exec(content)) !== null) {
    if (!isAllowedEmail(em[0])) {
      findings.push({
        rule: 'unexpected-email',
        file: normalized,
        line: lineOfIndex(content, em.index),
        detail: `Unexpected email address: ${em[0]}`,
      });
    }
  }
  return findings;
}

export function scanLockfileRegistry(content, relPath) {
  const normalized = normalizeRelPath(relPath);
  const findings = [];
  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch (err) {
    findings.push({
      rule: 'invalid-lockfile-json',
      file: normalized,
      line: 0,
      detail: `Unable to parse lockfile JSON: ${err instanceof Error ? err.message : String(err)}`,
    });
    return findings;
  }

  if (parsed && typeof parsed.packages === 'object' && parsed.packages !== null) {
    for (const [pkgPath, entry] of Object.entries(parsed.packages)) {
      if (pkgPath === '' || !entry || typeof entry !== 'object') continue;
      if (entry.link === true || entry.inBundle === true || entry.bundled === true) continue;
      if (typeof entry.resolved !== 'string' || !entry.resolved.startsWith(PUBLIC_NPM_REGISTRY_PREFIX)) {
        findings.push({
          rule: 'non-public-npm-registry',
          file: normalized,
          line: 0,
          detail: `Lockfile package "${pkgPath}" resolved URL must use ${PUBLIC_NPM_REGISTRY_PREFIX}`,
        });
      } else if (typeof entry.integrity !== 'string' || entry.integrity.trim().length === 0) {
        findings.push({
          rule: 'missing-lockfile-integrity',
          file: normalized,
          line: 0,
          detail: `Lockfile package "${pkgPath}" is missing an integrity hash`,
        });
      }
    }
  }
  return findings;
}

export function scanRepo(rootDir) {
  const absRoot = path.resolve(rootDir);
  const customDenylist = loadCustomDenylist(absRoot);
  const raw = execFileSync(
    'git',
    ['-C', absRoot, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'],
    { encoding: 'utf8' },
  );
  const entries = raw.split('\0').filter(Boolean);
  const findings = [];
  let scannedFiles = 0;

  for (const entry of entries) {
    const full = path.join(absRoot, entry);
    let lst;
    try {
      lst = lstatSync(full);
    } catch {
      continue;
    }
    const rel = normalizeRelPath(entry);
    if (lst.isSymbolicLink()) {
      findings.push({
        rule: 'symlink-not-allowed',
        file: rel,
        line: 0,
        detail: 'Repository symlinks are rejected fail-closed by the public leak scanner',
      });
      continue;
    }
    if (!lst.isFile()) continue;
    if (path.posix.basename(rel) === '.leak-denylist.local') continue;
    scannedFiles++;

    if (isEnvFile(rel)) {
      findings.push({ rule: 'env-file', file: rel, line: 0, detail: 'Committed environment file' });
      continue;
    }
    const ext = path.extname(rel).toLowerCase();
    if (SKIP_BINARY_EXTENSIONS.has(ext)) continue;

    const text = readFileSync(full, 'utf8');
    if (LOCKFILE_BASENAMES.has(path.posix.basename(rel))) {
      findings.push(...scanLockfileRegistry(text, rel));
    }
    findings.push(...scanText(text, rel, customDenylist));
  }

  return { ok: findings.length === 0, scannedFiles, findings };
}

function main() {
  const args = process.argv.slice(2).filter(a => a !== '--repo');
  const target = args[0] ?? process.cwd();
  const result = scanRepo(target);
  if (!result.ok) {
    for (const f of result.findings) {
      console.error(`LEAK [${f.rule}] ${f.file}:${f.line} - ${f.detail}`);
    }
    process.exit(1);
  }
  console.log(`[check-public-leaks] PASS (${result.scannedFiles} files scanned, 0 findings)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
