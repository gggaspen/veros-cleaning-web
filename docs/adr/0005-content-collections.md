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
- Unknown business values use `P()` and are listed by `pnpm check:placeholders`; `--strict` blocks production (F1-05).
- Testimonials and credentials render in production only with `verified: true` and a `source`.
- The schemas keep the content ready to migrate to a CMS in Phase 3 (F3-01).

## Alternatives considered

- **Headless CMS now:** cost and attack surface without need, since the developer manages content. Re-evaluated in F3-01, preferring **Keystatic** (git-based) behind Cloudflare Access; Payload with Postgres on Railway only if roles or heavy media are needed.
