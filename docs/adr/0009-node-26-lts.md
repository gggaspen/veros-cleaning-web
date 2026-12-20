# ADR-0009: Node 26 LTS runtime (TypeScript pinned to 6.0.x)

- **Status:** Accepted
- **Date:** 2026-12-19 (TypeScript note 2026-12-20, F0-02)
- **Source:** plan §2.3

## Context

Tooling (Astro, Vite, Vitest, Playwright, ESLint) and CI need a supported Node line for the life of the project. Node 26 "Lithium" became Active LTS on 2026-10-28; Node 24 is in maintenance. From v27, Node ships one major per year and all are LTS.

## Decision

- **Node 26 LTS**: `.nvmrc` = `26`, `engines.node` = `>=26`, CI uses the version in `.nvmrc`. Installed locally with nvm-windows (26.15.1 in F0-02).
- **TypeScript is pinned to 6.0.x**, not 7.x. TypeScript 7.1 exists, but `@astrojs/check` 0.9.12 requires `^5 || ^6` and `typescript-eslint` 8.76 requires `<6.1.0`.

## Consequences

- Upgrade to TypeScript 7 only when `@astrojs/check` and `typescript-eslint` support it, as an OP-U task.
- Node's native type stripping is available, but repo tooling scripts are `.mjs` for now because `@types/node` is not a dependency yet (`types/node-globals.d.ts` is a temporary shim for `process` in `playwright.config.ts`).

## Alternatives considered

- **Node 24:** in maintenance; would need a major upgrade during the project.
