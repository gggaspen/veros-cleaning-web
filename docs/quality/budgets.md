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

- The LCP element is the hero image (`main img`, 768 px wide AVIF, 32 KB).
- **The baseline is only valid with the same image.** It is a placeholder (drops on glass), lighter
  than the limit for a photo. F1-12 changes it, so F1-12 has to measure again and replace this table.
- Chrome ignores images with very few bytes per pixel when it chooses the LCP element. That is why
  the placeholder has texture: a flat gradient would move the LCP to the H1.
