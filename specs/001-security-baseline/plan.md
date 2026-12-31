# 001 — Security baseline: plan

Spec: [spec.md](spec.md) (`Status: done`, 2026-12-31) · Related: F0-04b (this plan), F0-01b, F1-14, F1-16

## Approach

Option A of the spec: Astro writes the fetch directives and the hashes into a `<meta>` CSP on every prerendered page, and `public/_headers` sends a second, orthogonal policy plus the other security headers. Nothing custom sits on the security path; every weak spot of A is closed by a test (guards G1 to G3).

**One source for every expected value.** `scripts/lib/security-policy.mjs` (plain ESM with JSDoc types, like the other Node tooling) exports:

- `META_CSP_DIRECTIVES`: the FR-1 directives. `astro.config.ts` imports them, so the config and the tests cannot drift.
- `GLOBAL_HEADERS`, `ASSET_HEADERS`, `WORKERS_DEV_HEADERS`: the FR-3 table, with `HSTS_STAGES` and `HSTS_STAGE` (FR-5, stage 0).
- `ALLOWED_ORIGINS`: the FR-7 allow-list, `[]` for now, each future entry `{ origin, directives, adr }`.
- `FETCH_DIRECTIVES` and `HEADER_ONLY_DIRECTIVES`: the two sides of G2.
- `expectedHeaders(env)`: the FR-4 table for `preview`, `staging` and `production`.

`scripts/lib/headers-file.mjs` parses `_headers` (rules, header lines, `! Header` removals) and is used by the contract test.

**Tests, by where they run.**

- Vitest (`pnpm test`, and the `_headers` and `security.txt` contracts also in `check:quick`): FR-8 a, c, f (file part) and the redaction test of AC-14.
- Playwright on the local build (`pnpm test:e2e`): `tests/e2e/security.spec.ts` for FR-8 b and g. A new `firefox-security` project runs only that file; Chromium and WebKit run everything. CI installs Firefox.
- After deploy: `scripts/check-headers.mjs <url> <preview|staging|production>` (FR-8 d, f response part) and `tests/remote/*.spec.ts` with `playwright.remote.config.ts` (FR-8 e). Both read `CF_ACCESS_CLIENT_ID` and `CF_ACCESS_CLIENT_SECRET` from the environment, send them only to the deployed origin (Playwright: a `context.route` scoped to that origin), and never print request headers.

**Behind Access (FR-9).** The developer creates the service token and the Service Auth policies in the dashboard and stores the two secrets in the GitHub environments `preview` and `staging`. `deploy.yml` passes them only to the steps that need them.

**Observatory (FR-10).** `@mdn/mdn-http-observatory@1.7.2` (latest on 2026-12-22, published 2026-10-26: outside the 3-day quarantine), installed with npm in an isolated folder outside the repo (not `pnpm dlx`, which skips the `postinstall` script that downloads `conf/hsts-preload.json`) and run once from the developer's machine against staging with the service token, after checking A-4 in its source. The JSON goes to `docs/runbook/log.md`.

**Docs.** `docs/runbook/cloudflare-settings.md` (new: H1 to H8 with value, date and evidence; Z1 to Z14 pending F0-01b), `CLAUDE.md` non-negotiable 2 (FR-2), HSTS stage 0 entry in `docs/runbook/log.md` (FR-5).

## Affected files

| File                                                    | Change                                                                                                     |
| ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `scripts/lib/security-policy.mjs`                       | New. Expected values, allow-list, directive groups (FR-1, FR-3, FR-4, FR-5, FR-7)                          |
| `scripts/lib/headers-file.mjs`                          | New. `_headers` parser                                                                                     |
| `astro.config.ts`                                       | `security.csp` with SHA-256 and `META_CSP_DIRECTIVES` (FR-1)                                               |
| `public/_headers`                                       | Security headers of FR-3; the `workers.dev` rule stays as it is                                            |
| `public/.well-known/security.txt`                       | New (FR-6)                                                                                                 |
| `eslint.config.js`                                      | `astro/no-set-html-directive`: error (FR-2)                                                                |
| `CLAUDE.md`                                             | Non-negotiable 2 reworded; map line for the new files (FR-2)                                               |
| `tests/unit/headers-contract.test.ts`                   | New (FR-8 a, AC-5, AC-17)                                                                                  |
| `tests/unit/security-txt.test.ts`                       | New (FR-8 f file part, AC-11)                                                                              |
| `tests/unit/repo-contract.test.ts`                      | New (FR-8 c, AC-13)                                                                                        |
| `tests/unit/check-headers.test.ts`                      | New. The remote checker against a local server: pass, fail, duplicate header, secret never printed (AC-14) |
| `tests/e2e/security.spec.ts`                            | New (FR-8 b and g; AC-1 to AC-4, AC-12; FR-2 checks on the built HTML)                                     |
| `playwright.config.ts`                                  | `firefox-security` project; Chromium and WebKit unchanged                                                  |
| `scripts/check-headers.mjs`                             | New (FR-8 d, f response part; AC-6, AC-10, AC-11, AC-17)                                                   |
| `playwright.remote.config.ts`, `tests/remote/*.spec.ts` | New (FR-8 e; AC-8, AC-9)                                                                                   |
| `package.json`                                          | Scripts `check:headers`, `test:remote`; no new dependency                                                  |
| `.github/workflows/ci.yml`                              | Install Firefox for the e2e run                                                                            |
| `.github/workflows/deploy.yml`                          | Preview: headers check and remote browser checks. Staging: headers check. Production: headers check        |
| `.github/workflows/scheduled.yml`                       | Production health: headers check (runs once `PRODUCTION_URL` exists)                                       |
| `scripts/smoke.mjs`                                     | Comment only: points to `check-headers.mjs`                                                                |
| `docs/runbook/cloudflare-settings.md`                   | New (FR-11, AC-15)                                                                                         |
| `docs/runbook/log.md`                                   | HSTS stage 0 entry; Observatory scan JSON (AC-16)                                                          |
| `specs/001-security-baseline/{spec,plan,tasks}.md`      | This plan, the task list, `Status: done` at the end                                                        |

## Data flow

1. `pnpm build`: Astro hashes every bundled script and style and writes one CSP meta per page (directives from `security-policy.mjs` + `script-src`/`style-src` with hashes). `public/_headers` and `public/.well-known/security.txt` are copied to `dist/` unchanged.
2. CI (`quality` job): Vitest checks `_headers`, `security.txt` and the repo contract against `security-policy.mjs`. Playwright serves `dist/` with `astro preview` (meta policy only, no headers) and checks every page in three engines.
3. Deploy (`deploy.yml`): Wrangler uploads `dist/`. Cloudflare serves the files with the `_headers` rules; Access sits in front of preview and staging.
4. Post-deploy: `check-headers.mjs` requests `/`, a nested page (when one exists), a missing path, a `/_astro/*` asset found in the home HTML and `/.well-known/security.txt` with the service token, and compares each response with `expectedHeaders(env)`. On preview, Playwright also opens the site through Access and frames it from a fake cross-origin page. Logs show URL, status, header names and response values; request headers are never logged.

## Test plan

| Spec item (FR / AC)                                                          | Test type               | Test file or command                                                                          |
| ---------------------------------------------------------------------------- | ----------------------- | --------------------------------------------------------------------------------------------- |
| AC-1 (one meta, FR-1 policy, allow-list), FR-1                               | e2e (3 engines)         | `tests/e2e/security.spec.ts`                                                                  |
| AC-2 (0 violations, 0 CSP console errors)                                    | e2e (3 engines)         | `tests/e2e/security.spec.ts`                                                                  |
| AC-3 (G3 canary)                                                             | e2e / abuse (3 engines) | `tests/e2e/security.spec.ts`                                                                  |
| AC-4 (G1 meta first)                                                         | e2e (3 engines)         | `tests/e2e/security.spec.ts`                                                                  |
| FR-2 (no `style=""`, no `on*=` handlers in `dist/`)                          | e2e                     | `tests/e2e/security.spec.ts`                                                                  |
| FR-2 (`set:html`)                                                            | lint                    | `pnpm lint` (`astro/no-set-html-directive`: error)                                            |
| AC-5, AC-17 (`_headers` = FR-3, G2, one rule per header, limits, HSTS stage) | unit                    | `tests/unit/headers-contract.test.ts`                                                         |
| AC-6, AC-17 (remote headers, exactly once)                                   | post-deploy             | `pnpm check:headers <url> preview\|staging` in `deploy.yml`                                   |
| AC-7 (anonymous 302 to Access)                                               | post-deploy             | `pnpm smoke <url> access` (existing; added to preview)                                        |
| AC-8 (cross-origin frame blocked, Chromium + WebKit)                         | remote e2e              | `tests/remote/frame.spec.ts`                                                                  |
| AC-9 (home through Access, 0 violations, both policies)                      | remote e2e              | `tests/remote/csp.spec.ts`                                                                    |
| AC-10 (production public headers)                                            | post-deploy, weekly     | `check:headers <url> production` wired in `deploy.yml` and `scheduled.yml`; verified in F1-16 |
| AC-11 (`security.txt` file and response)                                     | unit + post-deploy      | `tests/unit/security-txt.test.ts`; `check-headers.mjs`                                        |
| AC-12 (no cookies)                                                           | e2e                     | `tests/e2e/security.spec.ts`                                                                  |
| AC-13 (supply-chain and config contract)                                     | unit                    | `tests/unit/repo-contract.test.ts`                                                            |
| AC-14 (secrets only in `preview`/`staging`; never printed)                   | manual + unit           | `gh secret list` (with and without `--env`); `tests/unit/check-headers.test.ts`               |
| AC-15 (H1–H8 with evidence; Z1–Z14 pending)                                  | manual                  | `docs/runbook/cloudflare-settings.md`, reviewed in `/close-task F0-04b`                       |
| AC-16 (Observatory A+ on staging through Access)                             | manual                  | `@mdn/mdn-http-observatory@1.7.2`, npm in an isolated folder; JSON in `docs/runbook/log.md`   |

Assumptions: A-1 when the token is created (T6). A-2 on the first preview with the headers (T8). A-3 and A-4 with the scan (T10). A-5 has no page with fonts yet: it stays open and is handed to F1-01's prompt.

## Rollout and rollback

- **Rollout:** PR → preview (headers, remote browser checks) → merge → staging (headers check) → Observatory scan on staging. Production is not deployed in this task (no domain until F0-01b); its checks are wired and run from F1-16.
- **Config and secrets to create (the developer, in the dashboard):** Access service token `veros-ci` (1 year); a Service Auth policy on the Access applications of preview and staging; `CF_ACCESS_CLIENT_ID` and `CF_ACCESS_CLIENT_SECRET` in the GitHub environments `preview` and `staging`; GitHub "Private vulnerability reporting" on.
- **Rollback:** a header or CSP problem on staging → `docs/runbook/incident.md` §1 (rollback in seconds), then revert the PR. HSTS stage 0 is `max-age=300`, so a wrong HSTS clears itself in five minutes. A broken post-deploy check blocks only that job; it never changes what is served.

## Risks

- **A-1 fails** (no service tokens on Zero Trust Free): the remote checks with token cannot run. Stop and report (spec). The anonymous Access check still runs.
- **A-2 fails** (the edge does not apply `_headers` on 404 or redirects like `wrangler dev`): the check fails on the first preview. Stop and report.
- **Duplicate headers are hard to see from `fetch`**, which joins them with `, `. The checker compares exact values, so a duplicate shows up as a mismatch (`v, v`); the unit test covers it.
- **WebKit and `upgrade-insecure-requests` over `http://localhost`** (fact 12): no impact locally, because `astro preview` sends no headers. Remote tests run over HTTPS.
- **Fake cross-origin page for AC-8:** a `route.fulfill` on an invented HTTPS origin. If an engine refuses it, fall back to `about:blank` + `document.write`, which is still cross-origin to the preview.
- **CI time:** Firefox adds about a minute to `quality`; it runs one spec file.
- **Stacked branch:** this branch starts from `task/F0-04a-security-baseline-spec` (PR #7, open). Merge #7 first; then this PR is rebased onto `main`.
