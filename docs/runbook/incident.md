# Runbook: incidents

Plan §13.5. Deploy tooling: ADR-0011. Keep this file short enough to follow under stress.

## Who and where

- **Technical owner:** the developer (GitHub `gggaspen`, Cloudflare account owner).
- **Legal owner (privacy, Phase 2+):** Vero.
- **Status pages:** <https://www.cloudflarestatus.com> · <https://www.githubstatus.com>
- **Workers:** `veros-cleaning-web` (production) · `veros-cleaning-web-staging` (staging/demo) · `veros-cleaning-web-preview` (PR previews).
- **Deploy history:** GitHub → Actions → _Deploy_ · Cloudflare dashboard → Workers & Pages → _Worker_ → Deployments.

## 1. Rollback (target: under 2 minutes)

A rollback switches traffic back to an earlier **version** of the Worker. It does not rebuild anything, so it is instant.
Bindings are unchanged (the site has none until Phase 2). Only the 100 most recent versions are available.

### Option A: dashboard (no tools needed)

1. Cloudflare dashboard → **Workers & Pages** → the Worker (e.g. `veros-cleaning-web-staging`) → **Deployments**.
2. On the last good version: **⋯ → Rollback** → write the reason → confirm.
3. Check the site (see _Verify_ below).

### Option B: CLI (from the repo, on the developer's machine)

```sh
pnpm exec wrangler login --scopes account:read user:read workers_scripts:write   # browser OAuth, once per machine
pnpm exec wrangler deployments list --env staging          # find the last good Version ID
pnpm exec wrangler rollback <VERSION_ID> --env staging --message "Rollback: <reason>" --yes
```

- Production: drop `--env staging` and use `--env=""` (the top-level config is production).
- Always pass the Version ID. Without it Wrangler picks "the version uploaded before the latest", which may not be the last one that was deployed.
- `deployments list` shows deployments newest first, each with its version ID, date and message (`main @ <sha>`, `v1.2.0 @ <sha>`).

### Verify

- Staging (behind Access): open the URL in a signed-in browser and check the expected content; `pnpm smoke <staging-url> access` must still pass.
- Production: `pnpm smoke <production-url> public`.
- Write down the time, the version you rolled back from and to, and why (GitHub issue or `docs/runbook/log.md`).

### Afterwards

A rollback is temporary: the next merge to `main` (or the next `v*` tag) deploys again. Fix forward with a PR, or `git revert` the bad commit and merge it, so `main` matches what is live.

**Tested:** 2026-12-23 00:19 UTC, on staging with Option B: **9 seconds** from `deployments list` to a passing smoke check, rolling back from `0f6807a0` (`main @ e61829b`) to `3e7c6f8f` (`main @ 4253f3c`). Details in [`log.md`](log.md).

## 2. Site down

1. Check cloudflarestatus.com. If Cloudflare is down, wait; there is nothing to fix on our side.
2. Check the last run of _Deploy_ in GitHub Actions and the Worker's Deployments tab.
3. If the outage started with a deploy: **rollback** (section 1).

## 3. Defacement or compromise

1. **Rollback** to a known good version (section 1).
2. Revoke and rotate: the Cloudflare API token (My Profile → API Tokens → Roll/Delete; then update the `CLOUDFLARE_API_TOKEN` secret in the GitHub environments `preview`, `staging`, `production`), GitHub sessions and personal access tokens, Cloudflare sessions.
3. Review the Cloudflare audit log (Manage Account → Audit Log) and the GitHub security log.
4. Deploy again from a verified commit (tag or `main`).

## 4. Personal data breach (Phase 2+)

Contain; assess the real risk of significant harm (PIPEDA); if it applies, report to the OPC and notify the people affected; record the incident. Vero is the legal owner; the developer is the technical contact.
