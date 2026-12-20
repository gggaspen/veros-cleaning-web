# ADR-0007: Resend for transactional email (Phase 2); Cloudflare Email Routing for inbound

- **Status:** Accepted (re-checked in F2-01)
- **Date:** 2026-12-19
- **Source:** plan §2.3, §7.1 (T8, T10)

## Context

Phase 2 adds a quote form whose submissions must reach Vero by email, reliably and without becoming a spam relay. The domain also needs an inbound address (`hello@<domain>`) without paying for a mailbox.

## Decision

- **Resend** for transactional email (free up to 3,000/month and 100/day), with SPF, DKIM and DMARC aligned.
- **Cloudflare Email Routing** for inbound: `hello@` and `dmarc@` forward to an inbox.

## Consequences

- The Resend API key is a Worker secret; email is sent through the JSON API, never hand-built SMTP.
- `to` is fixed (Vero); the customer goes only in a validated `reply_to`; no confirmation email to the customer in Phase 2 (T10).
- DNS records for DKIM and the DMARC ramp (`none` → `quarantine` → `reject`) are handled in F2-04.
- Domain and inbound routing are deferred with the domain itself (F0-01b).

## Alternatives considered

- **Cloudflare Email Service:** public beta; on the Free plan it only sends to verified addresses. Useful to notify Vero without an API key; revisit in F2-01 or when it goes GA.
- **Postmark:** from USD 15/month.
- **Amazon SES:** more complex to operate for this volume.
