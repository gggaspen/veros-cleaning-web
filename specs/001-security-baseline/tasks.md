# 001 — Security baseline: tasks

Spec: [spec.md](spec.md) · Plan: [plan.md](plan.md)

Each task fits in one Claude Code session at most, ships with its tests and leaves the build green. Tick them as they are done. 👤 marks a step the developer does in a dashboard; Claude guides it and records the evidence.

- [x] **T1** — Policy module (`scripts/lib/security-policy.mjs`, `headers-file.mjs`), `public/_headers` with FR-3 and HSTS stage 0, HSTS entry in `docs/runbook/log.md` · covers FR-3, FR-4, FR-5, FR-7 / AC-5, AC-17 · verify: `pnpm test` (`headers-contract.test.ts`)
- [x] **T2** — `security.csp` in `astro.config.ts` from the policy module; FR-2 authoring rules: ESLint `astro/no-set-html-directive` error, `CLAUDE.md` non-negotiable 2 · covers FR-1, FR-2 · verify: `pnpm build` (meta in `dist/index.html`), `pnpm lint`, `pnpm check`
- [x] **T3** — `tests/e2e/security.spec.ts` (one meta, FR-1, allow-list, G1, G3, 0 violations, no `style=""`/`on*=`, no cookies) and the `firefox-security` Playwright project; Firefox in `ci.yml` · covers FR-8 b, g / AC-1 to AC-4, AC-12 · verify: `pnpm test:e2e` on three engines
- [ ] **T4** — `security.txt` (👤 enable Private vulnerability reporting on GitHub) and its unit test · covers FR-6 / AC-11 (file) · verify: `pnpm test` (`security-txt.test.ts`)
- [ ] **T5** — Repo security contract test · covers FR-8 c / AC-13 · verify: `pnpm test` (`repo-contract.test.ts`)
- [ ] **T6** — 👤 Access service token (confirms A-1), Service Auth policy on preview and staging, secrets in GitHub environments `preview` and `staging` · covers FR-9 / AC-14 (secrets) · verify: `gh secret list` with and without `--env`
- [ ] **T7** — `scripts/check-headers.mjs` + `pnpm check:headers`, its unit test against a local server (values, duplicates, redaction), and the remote Playwright suite (`playwright.remote.config.ts`, frame and CSP specs) with the token scoped to the origin · covers FR-8 d, e, f / AC-6, AC-8 to AC-11, AC-14 (log) · verify: `pnpm test`; local run against the PR preview
- [ ] **T8** — Wire T7 into `deploy.yml` (preview: access smoke + headers + remote browser checks; staging: headers; production: headers) and `scheduled.yml`; push and check the first preview (confirms A-2) · covers AC-6 to AC-9, AC-10 (wiring) · verify: green `preview` job on the PR
- [ ] **T9** — 👤 Cloudflare checklist H1–H8 with value, date and evidence; Z1–Z14 pending F0-01b, in `docs/runbook/cloudflare-settings.md` · covers FR-11 / AC-15 · verify: review of the file
- [ ] **T10** — After merge to `main`: staging headers check, Observatory scan through Access (check A-4 first, then A-3), JSON in `docs/runbook/log.md` · covers FR-10 / AC-16 · verify: grade A+ in the JSON
- [ ] **T11** — Final verification: every AC with evidence, `security-reviewer` on the diff and blocking findings fixed, spec `Status: done`, `/close-task F0-04b`.
