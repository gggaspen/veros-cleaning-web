---
name: audit
description: Full quality audit of the site - runs the checks (types, lint, unit, e2e, placeholders, Lighthouse CI, headers, links) and dispatches the read-only security, accessibility and performance reviewers, then summarises blocking and non-blocking findings. Use for quarterly reviews, before releases (F1-15) or when the developer asks for an audit.
argument-hint: "[scope: full | diff]"
---

# Audit ($ARGUMENTS)

Talk to the developer in Spanish (rioplatense). Scope: `full` (default) reviews the whole site; `diff` reviews `git diff main...HEAD`.
This skill **runs tools**; the analysis is done by the subagents. Do not fix anything here: report.

## 1. Build and automated checks

Run each command, keep the summarised output and the pass/fail state. Do not stop at the first failure.

| Check                                                | Command                                                      | Available from                       |
| ---------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------ |
| Types                                                | `pnpm check`                                                 | F0-02                                |
| Lint + format + no-hex                               | `pnpm lint`                                                  | F0-02 (no-hex real from F1-01)       |
| Unit + hook tests                                    | `pnpm test`                                                  | F0-02                                |
| Build                                                | `pnpm build`                                                 | F0-02                                |
| E2E (axe, CSP, cookies, reduced motion as they land) | `pnpm test:e2e`                                              | F0-02                                |
| Placeholders                                         | `pnpm check:placeholders` (and `--strict` before production) | real from F1-05                      |
| Lighthouse CI vs budget                              | `pnpm lhci`                                                  | real from F1-06                      |
| Security headers on preview/staging                  | e2e header suite / `curl -sI <url>`                          | F0-04                                |
| Links                                                | `lychee` (internal; external weekly in CI)                   | F0-03                                |
| Dependencies                                         | `pnpm audit --prod --audit-level=high`                       | F0-02 (osv-scanner in CI from F0-03) |

If a check is still a stub or does not exist yet, mark it **"pendiente (<task ID>)"**, never as passed.

## 2. Reviewers (in parallel, read-only)

Dispatch the three subagents with the same scope and the relevant command outputs:

- `security-reviewer` — CSP, headers, dependencies, secrets, inputs, third-party origins.
- `a11y-reviewer` — semantics, keyboard and focus, contrast, motion and reduced motion.
- `perf-reviewer` — JS/CSS/fonts/images against the budget in plan §10.4 / `docs/quality/budgets.md`, LCP risks.

## 3. Report

One summary in Spanish:

1. Table of checks: ✅ / ❌ / ⏳ pendiente, with one line of evidence each.
2. Findings grouped as **Bloqueantes** and **No bloqueantes**, each with file:line, why it matters and the suggested fix.
3. Recommended next steps; if a blocker is large, propose a new task ID for `docs/plan/session-prompts.md`.
