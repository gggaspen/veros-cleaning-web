# ADR-0005: Content collections in the repo; no CMS in the MVP

- **Status:** Accepted
- **Date:** 2026-12-19
- **Source:** plan §2.3, §0

## Context

Content (services, areas, FAQs, testimonials) is managed by the developer, not by Vero. Real business data is still missing, so content must be typed, validated and clearly marked as placeholder until confirmed.

## Decision

Use **Astro content collections** (Markdown/JSON with Zod schemas) stored in the repo. **No CMS in the MVP.**

## Consequences

- Every content change is a commit that goes through CI and deploy.
- Unknown business values use `P()`, and unconfirmed entries have `placeholder: true`, a required field. `pnpm check:placeholders` lists both; `--strict` blocks production (F1-05).
- The guard runs on plain Node, which strips the types of `business.ts` (Node 26). So that file and what it imports only use erasable TypeScript, with the `.ts` extension in relative imports. No `@types/node` or bundler needed.
- The entries are JSON, one file each, and the file name is the id and the slug. The areas we serve live only in `src/content/areas/`, not in `business.ts`.
- Testimonials and credentials render in production only with `verified: true` and a `source`. Pages get them through `getTestimonials()` and `getCredentials()` (`src/lib/content/entries.ts`), which apply the rule.
- The schemas keep the content ready to migrate to a CMS in Phase 3 (F3-01).

## Alternatives considered

- **Headless CMS now:** cost and attack surface without need, since the developer manages content. Re-evaluated in F3-01, preferring **Keystatic** (git-based) behind Cloudflare Access; Payload with Postgres on Railway only if roles or heavy media are needed.
