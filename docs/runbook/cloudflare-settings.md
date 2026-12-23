# Cloudflare settings

Hardening checklist of spec 001 (FR-11, AC-15). Each item records its value, the date it was checked (UTC) and the evidence. Review it every quarter, together with the access review of threat T1, and whenever a token is created or rotated.

Account plan: Zero Trust **Free** ("Teams Free Base", renews 2027-01-21); Workers **Free**.

## Applies now (account and Workers)

| #   | Setting                                                                    | Value                                                                                                                                                                                                                                                          | Checked    | Evidence                                                                                                                                                                                       | Status  |
| --- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| H1  | Passkey or 2FA on the account; recovery codes stored                       | 2FA on, one security key ("auth1-dic-2026", added 2026-12-19). No TOTP app, no email factor. Google login linked. Recovery codes: not confirmed                                                                                                                | 2026-12-23 | Dashboard, My Profile → Authentication (read by the developer)                                                                                                                                 | ⚠️ open |
| H2  | No Global API Key in use; one scoped API token per purpose, with an expiry | Two API tokens, both without expiry: "CLOUDFLARE_API_TOKEN_VERITO" (Workers Scripts: Edit, this account; the GitHub deploy token) and "veros-cleaning-web build token" (27 Edit permissions, every account and **every zone**). Global API Key: no usage shown | 2026-12-23 | Dashboard, My Profile → API Tokens (read by the developer)                                                                                                                                     | ⚠️ open |
| H3  | Access protects the preview and staging Workers                            | Apps "veros-cleaning-web-preview" and "veros-cleaning-web-staging", each covering the Worker's production and preview URLs                                                                                                                                     | 2026-12-23 | Anonymous `GET` of the staging URL and of `pr-8-veros-cleaning-web-preview…workers.dev` answers `302` to `plain-waterfall-3f37.cloudflareaccess.com`; `pnpm smoke <url> access` in each deploy | ✅      |
| H4  | Access policies: the developer, plus the Service Auth policy of FR-9       | Both apps: "Cloudflare account members" (Allow, members of this account) and "ci-service-token" (Service Auth, token `veros-ci`, added 2026-12-23). Session duration 24 h                                                                                      | 2026-12-23 | Zero Trust → Access → Applications → Policies                                                                                                                                                  | ✅      |
| H5  | Production Worker has `workers_dev: false` and `preview_urls: false`       | `wrangler.jsonc` top level: both `false`. Worker "veros-cleaning-web" has no routes and no Access app (nothing to protect)                                                                                                                                     | 2026-12-23 | `tests/unit/repo-contract.test.ts`; `GET https://veros-cleaning-web.gggaspen.workers.dev/` answers `404`                                                                                       | ✅      |
| H6  | Workers Builds disconnected on the three Workers (ADR-0011)                | No "Workers Builds" check on PRs                                                                                                                                                                                                                               | 2026-12-23 | Checks of PR #7 and PR #8: `preview`, `quality`, `security`, `ci`, `staging`, `production` only. Settings → Build of each Worker: not yet confirmed                                            | ⚠️ open |
| H7  | `workers.dev` hostnames are `noindex`                                      | `X-Robots-Tag: noindex, nofollow` on `https://:worker.:subdomain.workers.dev/*` (`public/_headers`). On PR preview URLs Cloudflare replaces it with its own `noindex`                                                                                          | 2026-12-23 | `pnpm check:headers <url> preview\|staging` after each deploy (FR-8 d); PR 8 preview, run 51399709005: OK                                                                                      | ✅      |
| H8  | Service token of FR-9 exists, with its expiry date                         | `veros-ci`, created 2026-12-23, **expires 2027-12-23**. Only service token of the account. Its ID and secret are GitHub environment secrets of `preview` and `staging` only                                                                                    | 2026-12-23 | Zero Trust → Access controls → Service credentials; `gh secret list --env preview\|staging`; `gh secret list` (repository level) shows none                                                    | ✅      |

### Open items

- **H1:** add a second factor (TOTP app) as a fallback for the single security key, and store the recovery codes in the password manager.
- **H2:** delete "veros-cleaning-web build token" once H6 is confirmed (it looks like the token Workers Builds creates, and it reaches every zone of the account, not only this project). Give "CLOUDFLARE_API_TOKEN_VERITO" an expiry date and record its rotation here.
- **H6:** confirm in each Worker → Settings → Build that no repository is connected.

## Rotation calendar

| Credential                              | Where it is used                             | Expires             | Rotate                                                                              |
| --------------------------------------- | -------------------------------------------- | ------------------- | ----------------------------------------------------------------------------------- |
| Service token `veros-ci`                | GitHub environments `preview`, `staging`     | 2027-12-23          | Before 2027-12-01, together with the `Expires` of `public/.well-known/security.txt` |
| API token "CLOUDFLARE_API_TOKEN_VERITO" | GitHub environments (`CLOUDFLARE_API_TOKEN`) | none (open item H2) | —                                                                                   |

## Pending: needs the domain (F0-01b)

Z1 to Z14 of spec 001 FR-11 depend on a zone. There is no domain in the demo phase, so all of them are **pending for F0-01b**.

| #   | Setting                                                                                        | Status           |
| --- | ---------------------------------------------------------------------------------------------- | ---------------- |
| Z1  | SSL/TLS mode Full (strict)                                                                     | pending (F0-01b) |
| Z2  | Always Use HTTPS on                                                                            | pending (F0-01b) |
| Z3  | Minimum TLS 1.2, TLS 1.3 on                                                                    | pending (F0-01b) |
| Z4  | Automatic HTTPS Rewrites on                                                                    | pending (F0-01b) |
| Z5  | DNSSEC active                                                                                  | pending (F0-01b) |
| Z6  | CAA only for Cloudflare's CAs, with `iodef`                                                    | pending (F0-01b) |
| Z7  | WAF Free Managed Ruleset on; the single rate-limiting rule stays unused (reserved for Phase 2) | pending (F0-01b) |
| Z8  | Bot Fight Mode off                                                                             | pending (F0-01b) |
| Z9  | Nothing injects scripts: Rocket Loader, Email Obfuscation and automatic Web Analytics off      | pending (F0-01b) |
| Z10 | `www` answers `301` to the apex; production has no `workers.dev` URL                           | pending (F0-01b) |
| Z11 | `staging.<domain>` behind Access, with its `noindex` rule                                      | pending (F0-01b) |
| Z12 | Registrar lock and auto-renew on                                                               | pending (F0-01b) |
| Z13 | SPF and DMARC published                                                                        | pending (F0-01b) |
| Z14 | `security.txt` public, with `Canonical`                                                        | pending (F0-01b) |

How each item is verified is in spec 001, FR-11.
