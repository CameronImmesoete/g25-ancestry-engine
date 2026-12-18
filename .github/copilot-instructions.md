# Copilot Repository Instructions

Follow [`AGENTS.md`](../AGENTS.md) and [`docs/QUALITY_CONTRACT.md`](../docs/QUALITY_CONTRACT.md) as the authoritative engineering contract for `open-human-genetics-engine` (formerly `g25-ancestry-engine`).

- Keep `src/` 100% pure TypeScript with zero runtime dependencies, zero React/Next/DOM/Node imports, zero network calls, and explicit `.js` ESM relative specifiers.
- Preserve the Apache-2.0 license posture (`LICENSE`, mandatory Section 4(d) attribution in `NOTICE`, and `CITATION.cff` parity; no duplicate license files).
- Cite every ancient cohort in `src/datasets.ts` against a verified peer-reviewed DOI in `src/citations.ts` with zero orphan citations.
- Run `npm run check:all` and `gitleaks protect --staged --no-banner` before pushing.
- Keep all Markdown prose direct and safe-if-public (YAML frontmatter on every `docs/**/*.md`, zero em/en dashes, zero spaced double hyphens, zero banned filler words, zero secrets, OS paths, or private repository references).
