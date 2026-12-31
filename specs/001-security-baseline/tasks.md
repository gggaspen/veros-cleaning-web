# 001 — Security baseline: tasks

Spec: [spec.md](spec.md) · Plan: [plan.md](plan.md)

Each task fits in one Claude Code session at most, ships with its tests and leaves the build green. Tick them as they are done. 👤 marks a step the developer does in a dashboard; Claude guides it and records the evidence.

- [x] **T1** — Policy module (`scripts/lib/security-policy.mjs`, `headers-file.mjs`), `public/_headers` with FR-3 and HSTS stage 0, HSTS entry in `docs/runbook/log.md` · covers FR-3, FR-4, FR-5, FR-7 / AC-5, AC-17 · verify: `pnpm test` (`headers-contract.test.ts`)
- [x] **T2** — `security.csp` in `astro.config.ts` from the policy module; FR-2 authoring rules: ESLint `astro/no-set-html-directive` error, `CLAUDE.md` non-negotiable 2 · covers FR-1, FR-2 · verify: `pnpm build` (meta in `dist/index.html`), `pnpm lint`, `pnpm check`
- [x] **T3** — `tests/e2e/security.spec.ts` (one meta, FR-1, allow-list, G1, G3, 0 violations, no `style=""`/`on*=`, no cookies) and the `firefox-security` Playwright project; Firefox in `ci.yml` · covers FR-8 b, g / AC-1 to AC-4, AC-12 · verify: `pnpm test:e2e` on three engines
- [x] **T4** — `security.txt` (👤 enable Private vulnerability reporting on GitHub) and its unit test · covers FR-6 / AC-11 (file) · verify: `pnpm test` (`security-txt.test.ts`)
- [x] **T5** — Repo security contract test · covers FR-8 c / AC-13 · verify: `pnpm test` (`repo-contract.test.ts`)
- [x] **T6** — 👤 Access service token (confirms A-1), Service Auth policy on preview and staging, secrets in GitHub environments `preview` and `staging` · covers FR-9 / AC-14 (secrets) · verify: `gh secret list` with and without `--env` · evidence (2026-12-31): token `veros-ci` (expires 2027-12-23) in the Service Auth policy `ci-service-token` of both apps, so A-1 holds; both secrets listed in `preview` and `staging`, none in `production` or at repository level; PR #12 preview job (run 52887384809): `check-headers: OK`, remote suite 4/4
- [x] **T7** — `scripts/check-headers.mjs` + `pnpm check:headers`, its unit test against a local server (values, duplicates, redaction), and the remote Playwright suite (`playwright.remote.config.ts`, frame and CSP specs) with the token scoped to the origin · covers FR-8 d, e, f / AC-6, AC-8 to AC-11, AC-14 (log) · verify: `pnpm test`; local run against the PR preview
- [x] **T8** — Wire T7 into `deploy.yml` (preview: access smoke + headers + remote browser checks; staging: headers; production: headers) and `scheduled.yml`; push and check the first preview (confirms A-2) · covers AC-6 to AC-9, AC-10 (wiring) · verify: green `preview` job on the PR
- [x] **T9** — 👤 Cloudflare checklist H1–H8 with value, date and evidence; Z1–Z14 pending F0-01b, in `docs/runbook/cloudflare-settings.md` · covers FR-11 / AC-15 · verify: review of the file · evidence: H1 to H8 closed on 2026-12-31, no open items; Z1 to Z14 pending
- [x] **T10** — After merge to `main`: staging headers check, Observatory scan through Access (check A-4 first, then A-3), JSON in `docs/runbook/log.md` · covers FR-10 / AC-16 · verify: grade A+ in the JSON · evidence: staging run 52888390227 (`main @ dafd2f7`), `check-headers: OK`; scan of 2026-12-31 13:50 UTC, A+, score 145, 12 of 12 tests; A-3 and A-4 confirmed
- [x] **T11** — Final verification: every AC with evidence, `security-reviewer` on the diff and blocking findings fixed, spec `Status: done`, `/close-task F0-04b`. · evidence: table below; `security-reviewer` ran on the diff of PR #8 with no blocking findings

## Acceptance criteria: evidence (2026-12-31)

Local runs on `main @ dafd2f7`: `pnpm check` 0 errors, `pnpm lint` clean, `pnpm test` 56 of 56, `pnpm test:e2e` 11 of 11 in three engines. `pnpm lhci` is still a stub (F1-06). Remote runs: preview 52887384809 (PR #12) and staging 52888390227.

| AC               | Status            | Evidence                                                                                                                                                                        |
| ---------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-1, AC-2, AC-4 | ✅                | `tests/e2e/security.spec.ts`, "every built page has one valid meta CSP, first, and no CSP violation": Chromium, WebKit, Firefox                                                 |
| AC-3             | ✅                | `tests/e2e/security.spec.ts`, "an injected inline script does not run (G3 canary)": three engines                                                                               |
| AC-5             | ✅                | `tests/unit/headers-contract.test.ts`                                                                                                                                           |
| AC-6             | ✅                | `check-headers: OK` on preview and staging: `/`, a `/_astro/*` asset, a missing path (404), the `/index.html` redirect and `security.txt`                                       |
| AC-7             | ✅                | `pnpm smoke <url> access` OK on preview and staging (302 to `*.cloudflareaccess.com`)                                                                                           |
| AC-8             | ✅                | `tests/remote/frame.spec.ts` on the preview: Chromium and WebKit                                                                                                                |
| AC-9             | ✅                | `tests/remote/csp.spec.ts` on the preview: Chromium and WebKit                                                                                                                  |
| AC-10            | Deferred to F1-16 | Production has no public URL yet. The check is wired in `deploy.yml` and `scheduled.yml`                                                                                        |
| AC-11            | ✅                | `tests/unit/security-txt.test.ts`; `GET /.well-known/security.txt` answers 200 as `text/plain; charset=utf-8` in both remote runs                                               |
| AC-12            | ✅                | `tests/e2e/security.spec.ts`, "no page sets a cookie": three engines                                                                                                            |
| AC-13            | ✅                | `tests/unit/repo-contract.test.ts`                                                                                                                                              |
| AC-14            | ✅                | `gh secret list`: both secrets in `preview` and `staging`, none in `production` or at repository level; redaction in `tests/unit/check-headers.test.ts`; masked in the run logs |
| AC-15            | ✅                | `docs/runbook/cloudflare-settings.md`: H1 to H8 with value, date and evidence; Z1 to Z14 pending for F0-01b                                                                     |
| AC-16            | ✅                | `docs/runbook/log.md`, entry of 2026-12-31: A+, 145, no failed test                                                                                                             |
| AC-17            | ✅                | `tests/unit/headers-contract.test.ts`; `max-age=300; includeSubDomains` (stage 0) in both remote runs                                                                           |
