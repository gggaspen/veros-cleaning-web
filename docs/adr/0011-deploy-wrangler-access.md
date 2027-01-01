# ADR-0011: Deploy with Wrangler 4 from GitHub Actions; demo on workers.dev behind Cloudflare Access

- **Status:** Accepted
- **Date:** 2026-12-20
- **Source:** F0-03 (plan §3 environments, §11.7); completes ADR-0002

## Context

ADR-0002 put the site on a Cloudflare Worker with static assets and left two decisions to F0-03: which CLI deploys it, and how the demo is protected while there is no domain (F0-01b is on hold until Vero approves the demo).

Checked in the official docs on 2026-12-20:

- **`cf` CLI** (`cf` 1.0 released 2026-12-08, now 1.2.0). Wrangler 4.175 shows a banner saying `cf` is "Cloudflare's recommended default CLI", to use alongside Wrangler. Wrangler is not deprecated, and `cf` runs Wrangler underneath for Wrangler projects. For a prebuilt directory `cf deploy ./dist` creates an assets-only Worker. But the Worker name comes from `package.json` or `cloudflare.config.ts` (no `--name`), separate Workers need a function-form config with `--mode` (not documented for the directory form), there is no rollback command, `_headers` is not mentioned, and there is no official GitHub Action.
- **Wrangler 4** (4.175.0): `assets.directory` in `wrangler.jsonc`, named environments (`env.staging`), `wrangler versions upload --preview-alias` for per-PR version URLs (`<alias>-<worker>.<subdomain>.workers.dev`), ND-JSON output for CI (`WRANGLER_OUTPUT_FILE_PATH`), `wrangler rollback [version-id]` and `_headers` rules that match hostnames (`https://:worker.:subdomain.workers.dev/*`).
- **Cloudflare Access on workers.dev:** supported. Turning on Access for a Worker (Worker → Settings → Domains & Routes → Enable Cloudflare Access, or the Access tab) protects its `workers.dev` hostname and its previews. It needs Zero Trust set up on the account; the Free plan (up to 50 users) asks for a payment method but does not charge.

## Decision

1. **Wrangler 4, pinned as a devDependency** (lockfile + pnpm quarantine, ADR-0008), run with `pnpm exec wrangler` in GitHub Actions. No `wrangler-action`: one less third-party action. `esbuild` and `workerd` build scripts stay denied (not needed for assets-only deploys).
2. **Three Workers**, one per environment in `wrangler.jsonc`:

   | Environment | Worker                       | Trigger                      | URL                                                    |
   | ----------- | ---------------------------- | ---------------------------- | ------------------------------------------------------ |
   | Preview     | `veros-cleaning-web-preview` | Each PR (same-repo branches) | `pr-<N>-veros-cleaning-web-preview.<sub>.workers.dev`  |
   | Staging     | `veros-cleaning-web-staging` | Push to `main`               | `veros-cleaning-web-staging.<sub>.workers.dev`         |
   | Production  | `veros-cleaning-web`         | Tag `v*` or dispatch on main | Custom domain from F0-01b (`workers_dev: false` until) |

   Previews live in their own Worker so PR builds never enter the staging version history (a rollback there cannot land on a PR build).

3. **Access protects the preview and staging Workers** (whole Worker, "All traffic", a policy that admits only the developer; enabled 2026-12-21 on preview and 2026-12-22 on staging). Every `workers.dev` hostname also sends `X-Robots-Tag: noindex, nofollow` (`public/_headers`), and the staging deploy fails if an anonymous request is not redirected to `*.cloudflareaccess.com` (`pnpm smoke <url> access`).
4. **What CI tested is what gets deployed:** `deploy.yml` calls `ci.yml` and deploys its `dist` artifact to staging and production. Production also runs `check:placeholders --strict`.
   Staging and production never deploy from the same run (push to `main` against tag or dispatch), so each run builds and tests the site for one of them. `deploy.yml` says which with the `deploy_env` input of `ci.yml`, which sets `DEPLOY_ENV` (F1-05, 2026-12-31).
   - **`DEPLOY_ENV`** is `development`, `preview`, `staging` or `production`. In production, reviews and credentials that are not `verified`, and `DevPlaceholderBadge`, are not in the HTML at all.
   - **It fails closed:** a build without it, or with an empty value, is a production one; a value that is not on the list stops the build. Only `astro dev` defaults to `development` (`scripts/lib/deploy-env.mjs`).
   - PRs build `staging` in `ci.yml` and `preview` in the `preview` job. `tests/build/production.test.mjs` runs real builds of both kinds in every CI run, and `tests/unit/repo-contract.test.ts` guards the wiring.
5. **Internal pages (`/dev/*`) exist only in `astro dev` and PR previews** (F1-01, 2026-12-31). They live in `src/dev/`, outside `src/pages/`, and `scripts/lib/dev-pages.mjs` gives them a route only in dev or when the build has `DEV_PAGES=true`. Only the `preview` job sets it, and that job already builds its own `dist/`, so point 4 holds. If the variable is forgotten the pages are missing, not public. `tests/unit/dev-pages.test.ts` and `tests/e2e/dev-pages.spec.ts` guard it.
6. One API token (Account › Workers Scripts › Edit, this account only, with an expiry date) stored as `CLOUDFLARE_API_TOKEN` in the GitHub environments `preview`, `staging` and `production`. The account ID is a repository variable.

## Consequences

- Rollback in seconds: `wrangler rollback <version-id> --env <env>` or the dashboard (`docs/runbook/incident.md`).
- The demo is private by default. Showing it to Vero means adding her email to the Access policy (Free plan: up to 50 users).
- When F0-01b adds the domain: production gets a `routes` entry with `custom_domain: true`, `PRODUCTION_URL` is set, and staging moves to `staging.<domain>` (Access stays). The `workers.dev` noindex rule stays for the remaining hostnames.
- Wrangler prints a `cf` banner on every run.
- **Workers Builds must stay disconnected** on all three Workers. `veros-cleaning-web` was found connected to this repo (probably when it was created in the dashboard from a Git repository): on the merge of PR #1 (2026-12-21) Workers Builds built `main` and deployed it to production outside the tag, the `production` environment and `check:placeholders --strict`. No harm, since `workers_dev: false` kept it off the web. Disconnected on 2026-12-22. Sign that it is back: a "Workers Builds: …" check on a PR or commit.
- Access blocks anonymous checks against preview and staging, such as MDN HTTP Observatory or header tests (they get the 302 to Access). F0-04 has to choose how to test those (Access service token, or a public URL).
- **Re-evaluate `cf`** when it documents rollback and per-environment Workers for a prebuilt directory (or Wrangler announces an end of support). Migration: `cf migrate --dry-run`, then a new ADR.

## Alternatives considered

- **`DEPLOY_ENV`: a second build in the `production` job:** slower, and it ships a build that no test has seen.
- **`DEPLOY_ENV`: deciding in the browser by hostname:** one build for both, but the unverified reviews would be in the public HTML.
- **`cf` 1.x now:** the default CLI going forward, but 12 days old and missing the documented rollback and multi-Worker flow this pipeline needs.
- **`cloudflare/wrangler-action`:** works, but adds a third-party action when `pnpm exec wrangler` already does the job.
- **Workers Builds (Cloudflare's git integration):** no token in GitHub, but it builds separately from what CI tested (plan §11.7) and deploys without the GitHub environments' gates (see Consequences).
- **Unlisted URL with only `noindex`:** the fallback if Access had not supported `workers.dev`; weaker, since anyone with the link sees the demo.
