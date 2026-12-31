# ADR-0003: Tailwind CSS 4.3 with `@theme` design tokens

- **Status:** Accepted
- **Date:** 2026-12-19
- **Source:** plan §2.3, §6.1

## Context

The brand direction ("Fresh Air", plan §4) needs a consistent, token-driven visual system that is fast to iterate on with Claude Code, with zero runtime cost and a CSS budget of ≤ 30 KB gz.

## Decision

Use **Tailwind CSS 4.3** in its CSS-first form: tokens declared in `@theme` in `src/styles/tokens.css`, integrated through `@tailwindcss/vite`. Complex components add scoped CSS in Astro `<style>` blocks.

## Consequences

- Utilities are backed by semantic tokens; a future dark mode only redefines variables.
- **Raw colours (`#…`, `rgb(`) are only allowed in `tokens.css`**, enforced by `scripts/check-no-hex` in `pnpm lint` (real check lands in F1-01).
- Tailwind's default palette and type scale are reset (`--color-*: initial`, `--text-*: initial`): only our tokens generate utilities.
- Fonts are plain `@font-face` rules in `src/styles/fonts.css`, not Astro's Fonts API, which writes an inline `<style>` before the CSP meta (spec 001, A-5).
- Contrast pairs are unit-tested (`src/lib/design/contrast-pairs.ts`, F1-01).

## Alternatives considered

- **CSS-in-JS:** unnecessary runtime and bytes for a static site.
- **Plain vanilla CSS:** slower to iterate with Claude Code and less consistent across components.
