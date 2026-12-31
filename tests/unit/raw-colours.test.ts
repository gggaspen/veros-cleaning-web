import { describe, expect, it } from "vitest";
import { findRawColours } from "../../scripts/lib/raw-colours.mjs";

const matches = (source: string) =>
  findRawColours(source).map((found) => found.match);

describe("findRawColours", () => {
  it.each([
    ["color: #fff;", "#fff"],
    ["color:#FFF8", "#FFF8"],
    ["background: #13253b", "#13253b"],
    ["--x: #13253b80;", "#13253b80"],
    ['<div class="bg-[#13253b]">', "#13253b"],
    ['<path fill="#4a8fc6" />', "#4a8fc6"],
    ["border: 1px solid rgb(0 0 0 / 0.1)", "rgb("],
    ["color: RGBA(0,0,0,1)", "RGBA("],
    ["color: hsl(210 50% 20%)", "hsl("],
    ["color: oklch(60% 0.1 240)", "oklch("],
    ["color: color(display-p3 1 0 0)", "color(display-p3"],
  ])("finds the colour in %s", (source, expected) => {
    expect(matches(source)).toEqual([expected]);
  });

  it.each([
    "color: var(--color-ink-900);",
    "color: color-mix(in oklab, var(--color-ink-900) 50%, transparent);",
    '<a href="#faq">',
    '<a href="#add">',
    '<a href="/services/#cafe">',
    "<use href={`#add`} />",
    "clip-path: url(#abc);",
    "Vero&#8217;s",
    "this.#cache = 1;",
    "const x = getColor(srgb);",
  ])("ignores %s", (source) => {
    expect(matches(source)).toEqual([]);
  });

  it("reports line and column", () => {
    expect(findRawColours("a\n  #fff #000")).toEqual([
      { line: 2, column: 3, match: "#fff" },
      { line: 2, column: 8, match: "#000" },
    ]);
  });
});
