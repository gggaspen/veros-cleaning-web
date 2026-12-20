# ADR-0010: Phase 2 quote form as an Astro Action in the same Worker

- **Status:** Accepted (detailed in the F2-01 spec)
- **Date:** 2026-12-19
- **Source:** plan §2.3, §3 (sequence diagram), §7.1 (T9–T11)

## Context

Phase 2 adds a quote request form. It handles personal data (name, contact, area, message) and is an abuse target (bots, spam relay, oversized payloads). The rest of the site stays static.

## Decision

Implement it as an **Astro Action** with on-demand rendering (`@astrojs/cloudflare` adapter 15) in the **same Worker**, with Turnstile, honeypot, time-trap, rate limiting (WAF rule + in-app) and Zod validation. **Leads are not stored**: the Action only sends the email (ADR-0007).

## Consequences

- One deploy and one platform; the rest of the site stays prerendered.
- Worker responses do not receive `public/_headers`: security headers are applied by Astro middleware.
- CSP adds `https://challenges.cloudflare.com` to `script-src` and `frame-src` (Turnstile).
- Logs record only result, error code and country, never personal data (T11). The privacy policy gains a "Quote requests" section.
- The full design, threat model and abuse test suite live in `specs/002-quote-pipeline/` (F2-01, SDD).

## Alternatives considered

- **Separate API on Railway:** another service, another deploy and more cost for a single endpoint.
- **SaaS form service:** personal data in one more third party, a wider CSP, and cost.
