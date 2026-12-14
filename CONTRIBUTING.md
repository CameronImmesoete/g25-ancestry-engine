# Contributing to g25-ancestry-engine

Rules of entry for humans and autonomous agents working in this repository. All rights reserved; not open source; no license granted.

## Prerequisites

- Node `>=22.18.0` (matching `.node-version`)
- npm (`package-lock.json` only; no `yarn.lock`)
- Clean git worktree on a feature branch named `user/CameronImmesoete/<description>`

## Workflow

1. **Plan first:** For new features, statistical models, dataset expansions, or contract changes, add or update a design plan under `docs/plans/<slug>.md` with required YAML frontmatter (`title`, `audience`, `last_reviewed`, `review_cadence_days`, `owner`).
2. **Implement cleanly:** Keep `src/` 100% pure TypeScript with zero runtime dependencies, zero React/Next/DOM/Node imports, zero network calls, and explicit `.js` ESM relative import specifiers so both `NodeNext` (`dist/`) and TypeScript bundlers resolve cleanly.
3. **Verify scientific provenance:** Every ancient cohort in `src/datasets.ts` must map to a valid peer-reviewed DOI record in `src/citations.ts`, and every citation record must be referenced by at least one cohort.
4. **Expand tests with behavior:** Add deterministic unit, property/fuzz, performance, and regression tests in `tests/engine.test.mjs` for every new feature or bug fix. Any security, leak, or policy rule change requires a matching mutation/false-green test.
5. **Run all local gates before pushing:**

```bash
npm run check:all
gitleaks protect --staged --no-banner
```

6. **Open a draft PR:** Fill out every section of `.github/PULL_REQUEST_TEMPLATE.md` with measured outputs, update `docs/STATE.md`, complete independent pre-merge review, resolve all review threads, and squash-merge into `main`.

## Prohibited Changes

- Adding any runtime dependency to `package.json` `dependencies`
- Adding a `LICENSE`, `LICENSE.md`, `LICENSE.txt`, `LICENCE`, `COPYING`, or `yarn.lock` file
- Weakening coverage thresholds, performance budgets, SAST checks, or leak rules in `docs/QUALITY_CONTRACT.md`
- Committing non-public npm registry URLs, secrets, local OS paths, personal emails, or unverified citations
