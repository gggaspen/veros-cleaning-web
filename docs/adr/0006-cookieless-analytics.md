# ADR-0006: Cookieless analytics with Umami Cloud and Cloudflare Web Analytics

- **Status:** Accepted
- **Date:** 2026-12-19
- **Source:** plan §2.3, §8.3, §9.4

## Context

The business needs traffic, sources and **conversion events** (call, SMS, WhatsApp, email, contact sheet), plus real-user Core Web Vitals. Canada has no cookie-specific law, but cookies or personal data would require consent and a banner, extra weight and a broader CSP.

## Decision

- **Umami Cloud Hobby** for traffic and conversion events (no cookies; free for 1 site and 100K events/month, 6-month retention).
- **Cloudflare Web Analytics** (manual snippet, not the automatic injection) for field Core Web Vitals (no cookies, free).

## Consequences

- No cookie banner; the privacy policy discloses both providers and their countries (F1-10, F1-14).
- Two origins are added to the CSP (`script-src`, `connect-src`); the exact domains are verified and recorded here in F1-14, with a test.
- Analytics loads only when `DEPLOY_ENV=production`, deferred.
- Monthly history beyond Umami's 6 months is kept in `reports/` (OP-R).

## Alternatives considered

- **GA4:** needs consent and a banner, and is heavy.
- **Plausible:** very good, but USD 9/month.
- **Cloudflare Web Analytics alone:** does not support custom events.
