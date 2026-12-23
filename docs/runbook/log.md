# Operations log

Rollbacks, incidents and drills, newest first. One entry each: when (UTC), what, from and to, why, how long, follow-up.
HSTS stage changes (spec 001 FR-5) are logged here too.

## 2026-12-23 · HSTS stage 0 · F0-04b

- **What:** first `Strict-Transport-Security` header, in the `/*` rule of `public/_headers` (spec 001 FR-5, stage 0).
- **From:** no HSTS header.
- **To:** `max-age=300; includeSubDomains` on preview and staging (`*.workers.dev`, HTTPS-only). Production has no URL yet.
- **Why:** security baseline. Five minutes keeps a mistake cheap while the site lives on `workers.dev`.
- **Next stage:** stage 1 (same value) in F1-16, when production goes live on the custom domain; stage 2 one week later (FR-5).
- **Rollback:** publish a lower `max-age` (`max-age=0` clears it).

## 2026-12-23 00:19 UTC · Rollback drill (staging) · F0-03

- **What:** timed rollback with `incident.md` §1, Option B (Wrangler CLI from the developer's machine).
- **From:** `0f6807a0-5a1e-4d77-8070-6a455305373b` (`main @ e61829b`, "Our new website is coming soon.").
- **To:** `3e7c6f8f-512e-4053-a696-0552946648d6` (`main @ 4253f3c`, "Website under construction.").
- **Steps:** `wrangler deployments list --env staging` → `wrangler rollback <id> --env staging --message "F0-03 rollback drill" --yes` → `wrangler deployments status --env staging` (100% on `3e7c6f8f`) → `pnpm smoke <staging-url> access` (302 to Access, OK).
- **Time:** 9 seconds (00:19:20 → 00:19:29). Target: under 2 minutes.
- **Follow-up:** none. The next merge to `main` (the F0-03 closing PR) deploys a new version again.
