# ADR-0008: pnpm 12 with release quarantine and explicit build approvals

- **Status:** Accepted
- **Date:** 2026-12-19 (implementation notes 2026-12-20, F0-02)
- **Source:** plan §2.3, §7.1 (T2), §11.4

## Context

With no server and no database, the npm supply chain is one of the main attack vectors (T2): a malicious version or a compromised `postinstall` can run on the developer's machine and in CI.

## Decision

Use **pnpm 12** with, in `pnpm-workspace.yaml`:

- `minimumReleaseAge: 4320` (3 days, in minutes): versions younger than that are not resolved;
- `strictDepBuilds: true`: the install fails if a dependency wants to run a build script that is not listed;
- `allowBuilds`: an explicit, minimal list, reviewed for every entry.

Plus: lockfile committed and installed with `--frozen-lockfile` in CI, Dependabot with cooldown, `osv-scanner` and `pnpm audit` in CI, few dependencies, GitHub Actions pinned by SHA, and `pnpm add` requiring the developer's approval in Claude Code.

## Consequences

- New releases wait 3 days. In F0-02 this applied to pnpm itself (12.30.1 → pinned **12.30.0**) and to `@playwright/test` (1.66.1 → **1.66.0**). Upgrade when they mature. pnpm moved to 12.30.1 on 2026-12-22 (F0-03); Playwright 1.66.1 comes through Dependabot.
- `allowBuilds` as of F0-02: `sharp: true`; `lefthook: false` (its `postinstall` only runs `lefthook install`, which the visible `prepare` script already does); `esbuild` removed because Astro 7.5 no longer depends on it.
- Every new build-script request must be shown to the developer before it is allowed.

## Alternatives considered

- **npm:** no release quarantine and no build-script blocking by default.
- **Bun:** ecosystem maturity and the developer's familiarity.
