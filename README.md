# veros-cleaning-web

Marketing website for **Vero's Cleaning**, a house-cleaning business in Langley, BC.
Static site built with Astro 7 (SSG), TypeScript strict and Tailwind CSS 4, deployed to Cloudflare Workers static assets.

## Requirements

- **Node 26** (`.nvmrc`). With nvm-windows: `nvm install 26.15.1 && nvm use 26.15.1`.
- **pnpm 12** (`packageManager` in `package.json`; pnpm switches to the pinned version automatically).
- **gitleaks** for the pre-commit secret scan. The hook fails with instructions if it is missing:
  - Windows: `winget install --id Gitleaks.Gitleaks -e` (open a new terminal afterwards)
  - macOS: `brew install gitleaks`
  - Linux: see https://github.com/gitleaks/gitleaks#installing

## Setup

```sh
pnpm install                              # also installs the lefthook git hooks (prepare script)
pnpm exec playwright install chromium webkit
```

The install is hardened (`pnpm-workspace.yaml`): versions younger than 3 days are not resolved and dependency build scripts must be explicitly allowed. See [ADR-0008](docs/adr/0008-pnpm-supply-chain.md).

## Commands

| Command                                    | What it does                                                            |
| ------------------------------------------ | ----------------------------------------------------------------------- |
| `pnpm dev` / `pnpm build` / `pnpm preview` | Astro dev server / production build to `dist/` / serve `dist/`          |
| `pnpm check`                               | `astro check` (TypeScript strict)                                       |
| `pnpm lint` / `pnpm format`                | ESLint + Prettier check + no-hex script / Prettier write                |
| `pnpm test`                                | Vitest (unit + Claude Code hook contract tests)                         |
| `pnpm test:e2e`                            | Playwright (Chromium desktop, WebKit iPhone) on the production build    |
| `pnpm lhci`                                | Lighthouse CI with budgets (stub until F1-06)                           |
| `pnpm check:placeholders [--strict]`       | Placeholder guard; `--strict` is the production gate (stub until F1-05) |
| `pnpm check:quick`                         | What the Claude Code Stop hook runs                                     |

Pre-commit (lefthook): gitleaks on the staged diff, then lint-staged (Prettier + ESLint on staged files). Do not skip it.

## Docs

- [`CLAUDE.md`](CLAUDE.md) — working rules for Claude Code (and humans): non-negotiables, conventions, workflow, Definition of Done.
- [`docs/plan/`](docs/plan/) — [plan](docs/plan/plan.md), [roadmap](docs/plan/roadmap.md) (tasks and acceptance criteria), [session prompts](docs/plan/session-prompts.md) (status and changelog), [model guide](docs/plan/model-guide.md).
- [`docs/adr/`](docs/adr/) — architecture decisions.
- [`specs/`](specs/) — Spec-Driven Development for tasks that need it.
