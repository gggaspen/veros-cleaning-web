# Vero's Cleaning — website

Marketing site for Vero's Cleaning, a house-cleaning business in Langley, BC, Canada.
Goal: turn visitors into calls, texts and (Phase 2) quote requests. Premium "clean" look, tasteful motion.
Static-first: Astro 7 (SSG) on Cloudflare Workers static assets. No server code until Phase 2.

- Talk to the developer in Spanish (rioplatense). Code, comments, commits: English.
- Site copy: Canadian English (colour, neighbour, centre; -ize verbs).

## Commands

- `pnpm dev` · `pnpm build` · `pnpm preview`
- `pnpm check` — astro check (TS strict)
- `pnpm lint` — eslint + prettier --check + no-hex script · `pnpm format` — prettier --write
- `pnpm test` — vitest (unit + hook contract tests)
- `pnpm test:e2e` — playwright on the production build (axe, CSP-violation, no-cookies, reduced-motion suites as they land)
- `pnpm lhci` — Lighthouse CI on dist/ with the budgets of `lighthouserc.json`; build first, and run nothing else meanwhile
- `pnpm check:placeholders [--strict]` — list PLACEHOLDER data; --strict fails (production gate)
- `pnpm check:quick` — what the Stop hook runs (astro check + eslint + unit tests)
- `pnpm validate:html` — html-validate on dist/ · `pnpm smoke <url> <access|public>` — post-deploy check
- Deploys only from GitHub Actions (`deploy.yml`, ADR-0011). Locally, `wrangler` is for rollback only (`docs/runbook/incident.md`).

`DEPLOY_ENV` (`preview`, `staging`, `production`; ADR-0011): a build without it is a production one, with no badge or unverified reviews.
To see what the demo shows: `DEPLOY_ENV=staging pnpm build`.

## Map

- `src/config/business.ts` — single source of truth for name, phone, email, hours, socials. Unknown values use `P()`. Node runs it as it is
  (placeholder guard): erasable TypeScript only, `.ts` in relative imports. Links of
  the header, menu and footer: `src/config/navigation.ts`. (F1-03)
- `src/content/` + `src/content.config.ts` — services, areas, faqs, testimonials: one JSON per entry, id = file name, required
  `placeholder` (F1-05). Schemas in `src/lib/content/schemas.ts`; pages read them only through `src/lib/content/entries.ts`.
- `src/components/{ui,sections,layout,forms}` — primitives / page sections / chrome / forms (Phase 2)
- `src/components/layout/BaseLayout.astro` — every page uses it; its props are the page's SEO (`SeoHead`). (F1-03)
- Home (F1-06): `src/pages/index.astro` and `src/components/sections/`, each one inside `src/components/ui/Section.astro`. The hero image
  is set once, in `src/lib/hero-image.ts` (`<picture>` and preload). Copy for Vero to confirm: `docs/content/copy-review.md`, keep it in step.
- Services (F1-08): `src/pages/services/index.astro` and `[slug].astro`, one page per entry (`serviceHref(id)`). The header's list is
  `ServicesMenu.astro`; the one of the mobile menu is in `MobileNav.astro`. A new service also needs its `view-transition-name` rule in
  `src/components/sections/ServiceImage.astro` (test). Structured data: builders in `src/lib/seo/json-ld.ts`, typed with `schema-dts`.
- Transitions between pages (F1-08): native, no script. The `@view-transition` rule lives alone in `src/styles/view-transition.css` and
  `astro.config.ts` keeps it in a chunk of its own, so Astro writes it in `<head>`: in an external stylesheet Chromium often drops it.
  Never give a `view-transition-name` to something with `backdrop-filter` at rest (it turns the blur off; see `Header.astro`).
- Motion (F1-07): durations and the scroll utilities `.reveal-up` / `.wipe-in` in `src/styles/motion.css`. The intro of the hero is
  `src/components/sections/SwirlReveal.astro`, off unless `<html data-intro>`: the script of `BaseLayout.astro` sets it on the first
  page of a visit.
- `src/assets/images/` — neutral placeholders until F1-12 (`node scripts/build-placeholder-images.mjs`), listed in `images.manifest.json` (test).
- Contact (F1-04): `src/lib/contact/` builds the links, `src/i18n/en.ts` the prefilled messages. Service and area pages pass `topic` to
  `BaseLayout`. Quote buttons spread `{...QUOTE_LINK}` (opens `ContactSheet`). Email only through `EmailLink`; every CTA has `data-event`.
- `src/lib/brand/logo.ts` — logo geometry, single source. Pages use `LogoSprite` + `Logo` (`src/components/brand/`). After
  changing it, run `node scripts/build-logo.mjs`: it rewrites the logo SVGs, favicon and PNGs. (F1-02)
- `src/dev/` — internal pages (`/dev/styleguide/`, `/dev/logo/`, `/dev/layout/`, `/dev/content/`), only in `pnpm dev` and PR previews. Register them in
  `scripts/lib/dev-pages.mjs`; test them with `DEV_PAGES=true` (ADR-0011).
- `src/lib/` — pure TS: contact links, schema.org builders, SEO, motion helpers
- `src/styles/tokens.css` — design tokens (Tailwind 4 `@theme`). The only place raw colours may appear
  (`scripts/check-no-hex.mjs`). `fonts.css` declares the fonts: no Astro Fonts API (spec 001 A-5). (F1-01)
- `wrangler.jsonc` — Workers: production, `env.staging`, `env.preview` (ADR-0011). `.github/workflows/` — ci, deploy, scheduled.
- `public/_headers` — noindex on workers.dev (F0-03) + security headers. CSP hashes come from Astro `security.csp` (meta tag). (F0-04)
- `scripts/lib/security-policy.mjs` — expected headers, meta CSP directives, HSTS stage, origin allow-list. Used by
  `astro.config.ts` and the security tests; `public/.well-known/security.txt` (renew `Expires` yearly). (F0-04)
- `docs/adr/` — read before changing stack, infra, or adding a third party. `docs/runbook/` — incidents and rollback.
- `docs/plan/roadmap.md` — tasks with IDs (e.g. F1-07) and acceptance criteria.
- `docs/plan/session-prompts.md` — per-task prompts, status index and changelog (living document).
- `docs/plan/plan.md` — full plan (design, security, SEO, testing, runbook).
- `specs/` — SDD specs (`specs/README.md`).
- `.claude/` — hooks, skills (`/do-task`, `/close-task`, `/new-spec`, `/audit`, `/monthly-report`) and read-only reviewer agents.

## Non-negotiables

1. Never invent business facts (reviews, ratings, prices, certifications, years, team, stats).
   Use `business.ts` / collections. Testimonials and badges render in production only if `verified: true`.
2. Security: no new third-party origin (script, font, iframe, API) without an ADR + an entry in
   `ALLOWED_ORIGINS` (`scripts/lib/security-policy.mjs`) + CSP update + test (spec 001).
   CSP authoring rules (spec 001 FR-2): Astro hashes bundled `<script>` and `<style>` only, never `is:inline`.
   An `is:inline` script goes in `<body>` with its hash added by hand to `security.csp.scriptDirective.hashes`;
   never in `<head>`. No `style=""` attributes (use a class or a `<style>` block), no inline event handlers.
   No `set:html` (lint error); the only exception is the JSON-LD component (escaped `<`, constant data).
3. Performance budget (docs/quality/budgets.md) is a hard requirement. Check it before adding JS, fonts or images.
   Prefer bundled scripts: a classic `is:inline` one stops the parser until the CSS arrives, and an early async module
   was no faster and needs its CSP hash kept by hand (measured in F1-07, see budgets.md).
4. Accessibility: WCAG 2.2 AA. Keyboard path, visible focus, semantic HTML first, ARIA last.
5. Motion: only transform/opacity/clip-path. Wrap scroll effects in `@supports (animation-timeline: view())`.
   Scroll timelines use longhands, never the `animation` shorthand (the CSS minifier breaks it; see `Header.astro`).
   Every animation has a `prefers-reduced-motion` path. LCP elements (hero image, H1) never start at opacity 0.
6. Privacy: no cookies, no fingerprinting, no embeds (Maps, Instagram, YouTube) without ADR.
7. AI images: never depict "our team" or fake before/after. Log every image in `images.manifest.json`.

## Conventions

- TypeScript strict, no `any`. Zod for anything external or user-provided.
- Components: `PascalCase.astro`, typed `interface Props`. One component per file.
- Styling: Tailwind utilities backed by tokens; scoped `<style>` for complex components.
- Scripts: vanilla TS in Astro `<script>` (bundled). No UI framework islands without ADR.
- Images: `astro:assets` `<Picture>` only, explicit `sizes`, meaningful `alt` (decorative → `alt=""`).
- Branches: `task/F1-07-hero-swirl`. Commits: Conventional Commits. One task per PR.
- Node tooling scripts are `.mjs` (no `@types/node` yet).

## Workflow

1. Find the task in `docs/plan/roadmap.md`. Read its acceptance criteria (AC) first. `/do-task <ID>` runs this flow.
2. If the task says **SDD: yes**: work in `specs/NNN-slug/` (`/new-spec`).
   spec.md → ask me to approve (status: approved) → plan.md → tasks.md → implement task by task.
   Do not write production code before the spec is approved.
3. If **SDD: no**: implement directly, small diff, then verify.
4. Before claiming done: run the Definition of Done and paste the evidence.
5. **Close every task by running `/close-task <ID>`** (the standard closing of `docs/plan/session-prompts.md` §2.1):
   it verifies the DoD and updates docs/plan/session-prompts.md (status, affected future prompts, changelog).
   If the session runs out of room before the task is done, do the partial closing (§2.2) instead.
6. If a requirement conflicts with performance/a11y/security, stop and tell me — don't silently trade off.

## Definition of Done

- [ ] Every AC met, with evidence (command output, screenshot, or trace summary)
- [ ] `pnpm check && pnpm lint && pnpm test && pnpm test:e2e` green; `pnpm lhci` within budget
- [ ] axe: 0 violations; keyboard path verified for new interactive UI
- [ ] Reduced-motion verified for new animations
- [ ] No new third-party origins (or ADR + CSP + test)
- [ ] Docs/ADR updated if behaviour or config changed

## Hooks (`.claude/settings.json`)

- PreToolUse `guard-paths` blocks edits to `.env*`, `.dev.vars` and `pnpm-lock.yaml`.
- PostToolUse `format-and-lint` runs Prettier + `eslint --fix` on the edited file; remaining errors come back to you.
- Stop `quick-check` runs `pnpm check:quick` (skipped if the tree is clean or unchanged since the last green run).
  If it reports errors, fix them before ending the turn.

## Don't

- Smooth-scroll / scroll-jacking libs, custom cursors, auto-advancing carousels, autoplay media with sound.
- Cloudflare features that inject scripts (Rocket Loader, Email Obfuscation, auto Web Analytics).
- Hand-edit `pnpm-lock.yaml`; read or write `.env*` / `.dev.vars`; add dependencies without asking.
- Put the business email as plain text in HTML.
- Skip git hooks (`--no-verify`, `LEFTHOOK=0`).
