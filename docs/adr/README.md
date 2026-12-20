# Architecture Decision Records

Decisions that shape the stack, infrastructure and third parties. Read the relevant ADR before changing any of them; a change needs a new ADR (or a superseding one), not a silent edit.

Format: Status · Context · Decision · Consequences · Alternatives considered. Numbering is sequential (`NNNN-kebab-title.md`). Source: `docs/plan/plan.md` §2.

| ADR                                       | Title                                                            | Status   |
| ----------------------------------------- | ---------------------------------------------------------------- | -------- |
| [0001](0001-astro-ssg.md)                 | Astro 7 in static (SSG) mode                                     | Accepted |
| [0002](0002-cloudflare-workers-static.md) | Cloudflare Workers static assets; Railway reserved for state     | Accepted |
| [0003](0003-tailwind-tokens.md)           | Tailwind CSS 4.3 with `@theme` tokens                            | Accepted |
| [0004](0004-motion-css-first.md)          | CSS-native motion first, Motion 15 `mini` for JS sequences       | Accepted |
| [0005](0005-content-collections.md)       | Content collections in the repo, no CMS in the MVP               | Accepted |
| [0006](0006-cookieless-analytics.md)      | Umami Cloud + Cloudflare Web Analytics, cookieless               | Accepted |
| [0007](0007-email-resend.md)              | Resend for transactional email, Cloudflare Email Routing inbound | Accepted |
| [0008](0008-pnpm-supply-chain.md)         | pnpm 12 with release quarantine and explicit build approvals     | Accepted |
| [0009](0009-node-26-lts.md)               | Node 26 LTS runtime (TypeScript pinned to 6.0.x)                 | Accepted |
| [0010](0010-quote-form-astro-action.md)   | Phase 2 quote form as an Astro Action in the same Worker         | Accepted |
| [0011](0011-deploy-wrangler-access.md)    | Deploy with Wrangler 4; demo on workers.dev behind Access        | Accepted |

Next free number: **0012**.
