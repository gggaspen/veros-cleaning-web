# Performance budget

Hard requirement (CLAUDE.md, non-negotiable 3). `pnpm lhci` checks it on every PR and deploy, with
the limits in `lighthouserc.json`. To change a limit, change both files and say why in the PR.

## Limits

| Metric              | Limit (lab, emulated phone on 4G)         | Checked by                                   | Field target (p75) |
| ------------------- | ----------------------------------------- | -------------------------------------------- | ------------------ |
| Lighthouse          | Perf ≥ 95 · A11y 100 · SEO 100 · BP ≥ 95  | `pnpm lhci`                                  | —                  |
| LCP                 | ≤ 2.0 s                                   | `pnpm lhci`                                  | < 2.5 s            |
| CLS                 | ≤ 0.05                                    | `pnpm lhci`                                  | < 0.1              |
| INP                 | TBT ≤ 150 ms, as a proxy                  | `pnpm lhci`                                  | < 200 ms           |
| JavaScript per page | ≤ 50 KB compressed (aim for 30)           | `pnpm lhci`, external files only (see below) | —                  |
| CSS                 | ≤ 30 KB compressed                        | `pnpm lhci`                                  | —                  |
| Fonts               | ≤ 90 KB, 2 preloaded files                | `pnpm lhci`, `tests/e2e/fonts.spec.ts`       | —                  |
| Hero image (AVIF)   | ≤ 60 KB up to 828 px wide, ≤ 120 KB above | `tests/e2e/home.spec.ts`                     | —                  |
| First load          | ≤ 500 KB                                  | `pnpm lhci`                                  | —                  |

The field targets come from Cloudflare Web Analytics, once it is on.

Astro puts small scripts inside the HTML, so Lighthouse counts them as part of the document and
reports 0 KB of scripts. Look at the size of the document too when you add JavaScript.

## How it is measured

- `pnpm build && pnpm lhci`: Lighthouse 13.9 through `@lhci/cli` 0.18, emulated phone with
  simulated throttling, 3 runs, and the limits apply to the median run.
- It uses Playwright's Chromium, the same version on every machine.
- The reports stay in `.lighthouseci/` (not in git). Nothing is uploaded.
- Run it with nothing else using the CPU.
- Pages measured: `/`. F1-08 adds `/services/deep-cleaning/` and F1-09 adds `/contact/` to
  `lighthouserc.json`, when those pages stop being provisional.
- `pnpm lhci <url>` measures a public site: the weekly check uses it once production has a domain.

## LCP baseline for F1-07

F1-07 may not make the LCP more than 100 ms worse than this. Compare the production build.

| Measured on 2027-01-01 (F1-06), median of 3          | Production   | Staging  |
| ---------------------------------------------------- | ------------ | -------- |
| **LCP, simulated throttling** (`pnpm lhci`)          | **1,485 ms** | 1,485 ms |
| **LCP, applied throttling** (4G and CPU 4x for real) | **2,060 ms** | —        |
| CLS                                                  | 0            | 0        |
| TBT (simulated)                                      | 0 ms         | 0 ms     |
| First load                                           | 123 KB       | 124 KB   |
| Perf · A11y · Best practices · SEO                   | 100 each     | 100 each |

- Compare like with like: `pnpm lhci` with the first row. A DevTools trace (CPU 4x, 4G) is closer to
  the second, but measure the page before and after with the same tool. The second row comes from
  Lighthouse with `throttlingMethod: "devtools"`; the 2.0 s limit applies only to the first.
- Runs of the same build vary by about 60 ms.

## What the intro of the hero costs (F1-07)

Measured on 2027-01-01 on the production build, on the first page of a session (the intro plays).

| Measure                                                             | Before (main)         | With the intro        |
| ------------------------------------------------------------------- | --------------------- | --------------------- |
| `pnpm lhci`, LCP, median of 3                                       | 1,485 ms              | **1,485 ms**          |
| Scripted traces (Slow 4G, CPU 4x), 10 reloads each, LCP median      | 2,078 ms              | 2,100 ms              |
| DevTools trace, same conditions, when the image is in the 1st frame | 2,189 · 2,200 · 2,224 | 2,238 · 2,253 · 2,266 |
| DevTools trace, when the image comes one frame later                | 2,370 · 2,387         | 2,342 · 2,352 · 2,376 |
| Lighthouse: Perf · A11y · Best practices · SEO                      | 100 each              | 100 each              |
| CLS · TBT (simulated)                                               | 0 · 0 ms              | 0 · 0 ms              |
| Before the first paint, compressed: document and both stylesheets   | 20,156 B              | 21,014 B              |
| JavaScript added (inline module, before compression)                | —                     | 519 B                 |

- The LCP element is still the hero image in every run. The layer of blades is SVG shapes, which
  are never LCP candidates, and Chrome does not discount an image that something covers.
- Long tasks with CPU 4x: the same ones before and after, compared within the same outcome (next
  section). The first style and layout of the page (600 to 700 ms), the layout at the load event
  (about 220 ms) and a few of 60 to 90 ms. In the final build the task that runs the module scripts
  takes about 10 ms more (62 · 66 → 69 · 79 ms); no task is new, and the animation does no work on
  the main thread.
- Like for like, the intro costs between 0 and 60 ms of LCP. **But the DevTools trace has two
  outcomes, about 170 ms apart, and on that day main got the fast one (3 traces of 3) and the
  final build the slow one (2 of 2).** Read the next section before comparing two builds.

### The first frame of the home is a race (found in F1-07)

When the last stylesheet is in, Chrome has two things ready: the module scripts of the page and the
first frame. All the work is the same, but the order changes the LCP of the DevTools trace:

- **Scripts first:** one of them forces the layout of the page (about 550 ms with CPU 4x), the
  image arrives meanwhile, and the first frame has it. LCP about 2,200 ms. First paint = LCP.
- **Frame first:** the frame does that layout and paints the text; the image arrives while it is
  committed and waits for the scripts and a second frame. LCP about 2,370 ms, first paint earlier.

What decides it, in those traces, is whether the compositor is already receiving frames from the
display when the stylesheet is in. In that profile it starts about 1.5 s after the navigation:
every trace with the CSS in before 1,505 ms got "scripts first", every one after 1,507 ms got
"frame first", main or not (20 traces). The CSS arrives at 1,465 to 1,536 ms, so the home sits on
that edge: main got the fast outcome in 7 traces of 9, the builds of this task in 4 of 11. The
intro adds 858 B to what comes before the first paint, which moves the arrival a little later.

- **Compare like with like.** Check which outcome each trace had (first paint equal to LCP, or
  not) before reading a difference. Medians of three traces mix the two.
- **Every byte before the first paint pushes the home over that edge** in this profile (CSS, HTML,
  a heavier photo in F1-12), with or without the intro. Outside the DevTools trace both builds get
  "frame first": Lighthouse CI and the scripted reloads show no difference.
- The way out is not to shave bytes but to shorten that first layout (F1-11).

Where the script of the intro goes was tried three ways:

- A classic `is:inline` script in `<body>` stops the parser until the CSS arrives, and the first
  frame always comes before it: `DOMContentLoaded` moved from about 1.5 s to 2.6 s in the trace.
- An `is:inline` async module at the start of `<body>` runs before the CSS and does not stop the
  parser, but it was no faster in the trace, and it needs its CSP hash kept by hand.
- **A script bundled by Astro (kept)** runs with the other modules when the CSS is in. Prefer
  bundled scripts, and keep `is:inline` for what cannot work otherwise.

The intro never starts over an image that is already on screen (it would show, be covered and
show again): that happened to returning visitors, who have the image cached, when the first frame
came before the script. The script skips the intro then (see `BaseLayout.astro`). In 96 loads
(new and returning visit, no throttling and Slow 4G, CPU 1x and 4x, 12 each) it never covered a
painted image; it played on all 48 first visits, and on returning visits only on the fast machine.

- The LCP element is the hero image (`main img`, 768 px wide AVIF, 32 KB).
- **The baseline is only valid with the same image.** It is a placeholder (drops on glass), lighter
  than the limit for a photo. F1-12 changes it, so F1-12 has to measure again and replace this table.
- Chrome ignores images with very few bytes per pixel when it chooses the LCP element. That is why
  the placeholder has texture: a flat gradient would move the LCP to the H1.
