# ADR-0004: CSS-native motion first; Motion 15 `mini` only for JS sequences

- **Status:** Accepted
- **Date:** 2026-12-19
- **Source:** plan §2.3, §4.4, §4.5

## Context

The site should feel premium, with one strong brand moment (the hero "Swirl Reveal") and discreet micro-interactions, without hurting LCP, CLS or INP, and with a full `prefers-reduced-motion` path. Scroll-driven animations and cross-document View Transitions are Baseline as of late 2026.

## Decision

- **CSS first:** scroll-driven animations (`animation-timeline`), View Transitions, `@starting-style`, `linear()` easing; only compositor properties (`transform`, `opacity`, `clip-path`, sparing `filter`).
- **Motion 15 `mini`** (`animate`, 3.2 KB) plus `inView` (0.5 KB) only for sequences that truly need JS.
- **No GSAP and no WebGL in the MVP.**

## Consequences

- Scroll effects are wrapped in `@supports (animation-timeline: view())`; older browsers see complete static content.
- Every animation has a reduced-motion path; LCP elements (hero image, H1) never start at `opacity: 0`.
- Anything that needs JS or leaves the compositor must justify itself inside the performance budget (plan §10.4) and is reviewed by `perf-reviewer`.

## Alternatives considered

- **GSAP 3.15:** free and excellent but heavier; plan B if a complex timeline appears.
- **WebGL / Three.js:** not justified by the concept; heavy on mid-range Android.
- **Lenis / smooth-scroll libraries:** break scroll expectations and accessibility.
