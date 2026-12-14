## Summary

<!-- Describe what this PR changes, why it is needed, and how it preserves pure-TypeScript client-side execution. -->

## Code Changes

- <!-- Key modules, algorithms, datasets, or scripts modified -->

## Mandatory Local Verification Gates

GitHub Actions is disabled for this personal repository; all local gates on Node `>=22.18.0` are authoritative and must pass cleanly before merge:

- [ ] `npm run lint` (`scripts/check-code-hygiene.mjs`: zero framework/DOM/network/eval/any/cycle violations, valid `.js` ESM specifiers)
- [ ] `npm run typecheck` (`tsc --noEmit` clean in strict `NodeNext` mode)
- [ ] `npm run build` (`dist/*.js` and `dist/*.d.ts` emitted cleanly with zero source maps)
- [ ] `npm run test:coverage` (unit, integration, empirical benchmark, schema/contract, property/fuzz, performance budgets, determinism, mutation, and `>= 85%` coverage thresholds)
- [ ] `npm run check:policy` (governance files, YAML frontmatter, writing style, safe-if-public doc rules, anti-license posture, zero runtime dependencies, `check:all` ratchet)
- [ ] `npm run check:leaks` (tracked and untracked repo files, zero secrets/OS paths/personal emails/source maps, `100%` `https://registry.npmjs.org/` lockfile provenance with integrity hashes)
- [ ] `gitleaks protect --staged --no-banner` (`0` findings)

<!-- Paste measured command outputs, test counts, coverage percentages, and latency timings here. -->

## Feature-Expansion and Ratchet Confirmation

- [ ] No gate, coverage floor, or latency budget in `docs/QUALITY_CONTRACT.md` was weakened, bypassed, or disabled
- [ ] New behavior includes deterministic regression tests (and mutation tests for security, leak, or policy changes)
- [ ] Any new ancient cohorts include verified peer-reviewed DOI citations in `src/citations.ts` with zero orphan references

## Documentation and Four-Way Sync

- [ ] Four-way sync verified: Code, Tests, Docs (`README.md`, `AGENTS.md`, `CONTRIBUTING.md`, `SECURITY.md`, `docs/QUALITY_CONTRACT.md`), and Plan/STATE (`docs/plans/<slug>.md`, `docs/STATE.md`)
- [ ] Safe-if-public prose verified on all touched Markdown files (YAML frontmatter on `docs/**/*.md`, zero banned dashes or filler words, zero private repo names or internal host references)

## Pre-Merge Review and Rollback

- [ ] Independent Code, Math, and Security/Zero-Leak review completed with `0` open MEDIUM or higher findings
- **Risks:** <!-- Note any downstream consumer API, numerical parity, or dataset impacts -->
- **Rollback:** Revert the squash commit on `main`.
