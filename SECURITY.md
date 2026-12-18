# Security Policy

## Scope

`open-human-genetics-engine` (formerly `g25-ancestry-engine`) is a zero-runtime-dependency, 100% client-side computational library designed to execute entirely inside a browser or local Node runtime without network requests, DOM manipulation, dynamic code evaluation, or server transmission of user-supplied genetic coordinate strings or raw DNA files.

## Built-In Defensive Controls

- **Pure computation isolation:** `scripts/check-code-hygiene.mjs` blocks network APIs (`fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`), DOM sinks (`document`, `window`, `innerHTML`), dynamic execution (`eval`, `new Function`), framework imports, and Node builtin imports across `src/`.
- **Adversarial input hardening:** `src/parser.ts` enforces strict payload size (`MAX_RAW_CHARS = 512,000`), line (`MAX_LINES = 1,000`), and sample (`MAX_PARSED_SAMPLES = 500`) caps, linear-time quote stripping immune to ReDoS, and strict 25-component finite number checks; `src/solver.ts` and `src/kriging.ts` enforce prototype-safe `Map`/`Set` and `Object.hasOwn` lookups.
- **Supply-chain minimization:** Zero runtime dependencies (`dependencies: {}`) and minimal devDependencies verified at `100%` `https://registry.npmjs.org/` provenance with sha512 integrity hashes by `scripts/check-public-leaks.mjs`.
- **Zero-leak enforcement:** `npm run check:leaks` and `gitleaks protect --staged --no-banner` block committed credentials, tokens, private keys, AWS ARNs, `.env` files, local OS paths, personal email addresses, and `sourceMappingURL` references.

## Reporting a Vulnerability

Please report suspected security defects privately via GitHub Security Advisories on `CameronImmesoete/open-human-genetics-engine` rather than opening a public issue with exploit details. Include reproduction inputs, affected module paths, and observed vs. expected behavior.
