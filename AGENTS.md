# Agent Guidelines

## Repository Overview

Standalone, zero-runtime-dependency, 100% client-side pure TypeScript Global25 (G25) population genetics engine (`g25-ancestry-engine` `v1.12.0`, `53` `src/` modules, `27,268` verified cited cohorts across `63,696` individuals and `6,063` real Y-DNA calls, `14` RFC 1951 raw-DEFLATE binary leaf sub-shards each `<= 172.8 KB` raw and `1.631 MB` combined, `56/56` global Known Group Pinning default ON, Migration Period default, `Gallic & Gallo-Roman`, `Continental`/`Insular Celtic`, 3-way `Iberian`, `Baltic-Finnic` vs `Volga-Uralic`, and `Sarmatian & Alan` vs `Khazar` Migration taxonomy, Y-DNA `Ancestral Groups`, 1-to-4-channel RGB Blend with `Affinity` default and `%` alt mode, HYDE 3.3 + Natural Earth overlays, `modern_1900`/`modern_2026` eras, and lazy `367` Famous Historical Figures) powering [immesoete.cam/tools/g25/](https://immesoete.cam/tools/g25/). See [README.md](README.md) for API overview, [docs/QUALITY_CONTRACT.md](docs/QUALITY_CONTRACT.md) for authoritative quality, security, coverage, and performance minimums, and [docs/STATE.md](docs/STATE.md) for shipped architecture and local verification gates.

## Open-Source License and Mandatory Attribution

`g25-ancestry-engine` is licensed under **Apache-2.0** (`LICENSE`) with mandatory Section 4(d) attribution in `NOTICE` crediting Cam Immesoete (`https://immesoete.cam`) and `CITATION.cff` software citation metadata. `scripts/check-repo-policy.mjs` enforces `LICENSE` (`Apache-2.0`), `NOTICE`, `CITATION.cff`, and `package.json` `"license": "Apache-2.0"` parity while forbidding duplicate license files (`LICENSE.md`, `LICENSE.txt`, `LICENCE`, `COPYING`). Downstream websites (such as `campersonalwebsite`) maintain their own separate copyright posture.

## Monthly Batched Dependency Maintenance

`.github/dependabot.yml` runs strictly on a monthly schedule (`interval: monthly`, `open-pull-requests-limit: 1`) with single catch-all groups for `minor`/`patch` dev-dependency updates and `security-updates`, ignoring `semver-major` bumps so security and build tooling stay current without PR notification spam.

## Four-Way Checks-and-Balances Contract

Every change moves **Code, Tests, Docs, and Plan/STATE** together so none self-certifies:

1. **Code:** Strict, pure TypeScript under `src/` with zero React, Next.js, DOM, network, or Node builtin imports, zero runtime dependencies, and explicit `.js` relative ESM specifiers.
2. **Tests:** All 6 chained gates in `npm run check:all`, covering unit, integration, empirical benchmark, contract/schema, property/fuzz, performance budgets, determinism, mutation/false-green, and coverage gates.
3. **Docs:** Keep `README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `SECURITY.md`, `docs/QUALITY_CONTRACT.md`, and `.github/copilot-instructions.md` aligned with code and budgets.
4. **Plan/STATE:** Create or update `docs/plans/<slug>.md` for features and architecture changes, and keep `docs/STATE.md` current.

Every floor and budget in [`docs/QUALITY_CONTRACT.md`](docs/QUALITY_CONTRACT.md) is a minimum, never a ceiling. Never weaken, skip, or disable a gate. Presence is enforced by [`.github/PULL_REQUEST_TEMPLATE.md`](.github/PULL_REQUEST_TEMPLATE.md), and truthfulness is verified through independent pre-merge review.

## PR Rules

- One PR per branch, one branch per task
- Start PRs as drafts and complete every section of `.github/PULL_REQUEST_TEMPLATE.md`
- Never close a PR to open a replacement; fix in place
- Never push or force-push directly to `main`
- Squash merge only (`main` keeps linear history)
- Branches auto-delete after merge
- Branch naming: `user/CameronImmesoete/<description>`

## Personal-Local CI Policy and Local Validation Gates

GitHub Actions is disabled for this personal repository, so local validation gates on Node `>=22.18.0` are authoritative and must pass before pushing:

```bash
npm run check:all
gitleaks protect --staged --no-banner
```

`npm run check:all` runs:

```bash
npm run lint
npm run typecheck
npm run build
npm run test:coverage
npm run check:policy
npm run check:leaks
```

## Public-Repo Security and Hygiene Rules

This repository is public:

- Never commit secrets, credentials, API tokens, private keys, AWS ARNs, or `.env` files
- Never embed local OS paths, enterprise hostnames, private package feeds, private repository names, personal email addresses, or `sourceMappingURL` comments
- Never include AI model names, internal workstation/tool names, or open vulnerability counts in Markdown files
- Keep `dependencies` empty (`{}`) and keep `package-lock.json` at `100%` `https://registry.npmjs.org/` provenance with integrity hashes
- Every ancient cohort added to `src/datasets.ts` or `src/shard*.ts` must cite a Crossref-verified peer-reviewed DOI in `src/citations.ts` (`331` primary entries, `442` unique DOIs across all five exported citation tables) with zero orphan citation IDs
- Maintain direct technical prose across all Markdown files (YAML frontmatter on every `docs/**/*.md`, zero em dashes, zero en dashes, zero spaced double hyphens, zero banned filler words)
