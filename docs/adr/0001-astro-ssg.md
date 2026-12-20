# ADR-0001: Astro 7 in static (SSG) mode

- **Status:** Accepted
- **Date:** 2026-12-19
- **Source:** plan §2.1

## Context

The site is a marketing site for a local cleaning business: content plus light interaction, whose job is to turn visits into calls and messages. It needs top Core Web Vitals, typed content, optimized images, a strict CSP and first-class hosting on Cloudflare. The developer is an Angular expert, new to Astro.

Options compared: Astro 7 (SSG), Angular 21 with SSG/prerender, Next.js (App Router, static export).

| Criterion             | Astro 7 (SSG)                                     | Angular 21                             | Next.js                       |
| --------------------- | ------------------------------------------------- | -------------------------------------- | ----------------------------- |
| JS shipped by default | 0 KB, islands opt-in                              | Angular runtime + hydration            | React runtime + hydration     |
| Fit for a static site | Core use case                                     | Built for apps                         | Built for apps and full-stack |
| Typed content         | Content collections with Zod                      | Manual                                 | Manual or libraries           |
| Images                | `astro:assets` (AVIF/WebP at build)               | NgOptimizedImage (needs loader or CDN) | `next/image` (best on Vercel) |
| CSP with hashes       | Native (`security.csp`, stable since 6.0)         | Manual                                 | Manual or middleware          |
| View Transitions      | Native (cross-document) or ClientRouter           | Own router                             | Experimental                  |
| Cloudflare hosting    | First class (Cloudflare acquired Astro, Jan 2026) | Generic                                | Best on Vercel                |

## Decision

Use **Astro 7 (7.5.x) in SSG mode**. Each page ships only the JS it needs (budget ≤ 50 KB gz, target 30). CSP, fonts, images, i18n and content collections come built in, with no extra dependencies.

## Consequences

- Interactivity is written in vanilla TypeScript inside Astro-processed `<script>` tags. **No UI framework islands without a new ADR.**
- Output is portable static HTML (see ADR-0002 exit strategy).
- The developer learns Astro, but it is plain HTML, TS and CSS without magic.
- If Phase 3 needs a rich client area, it can be a separate Angular app on a subdomain.

## Alternatives considered

- **Angular 21 (SSG/prerender):** the developer's expertise, but it ships a runtime and hydration that must be fought to reach the budget; it is designed for apps, and this is not one.
- **Next.js (static export):** React runtime and hydration, best hosted on Vercel, worse fit for Cloudflare.
