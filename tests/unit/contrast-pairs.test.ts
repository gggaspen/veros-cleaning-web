import { describe, expect, it } from "vitest";
import tokensCss from "../../src/styles/tokens.css?raw";
import {
  contrastRatio,
  parseColourTokens,
} from "../../src/lib/design/contrast";
import {
  CONTRAST_PAIRS,
  LIGHT_SURFACES,
  MIN_RATIO,
  NEVER_SMALL_TEXT,
} from "../../src/lib/design/contrast-pairs";

const tokens = parseColourTokens(tokensCss);

function token(name: string): string {
  const hex = tokens.get(name);
  if (!hex) throw new Error(`--color-${name} is not in tokens.css`);
  return hex;
}

describe("contrastRatio", () => {
  it("matches the WCAG reference values", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#ffffff", "#ffffff")).toBe(1);
    // The best-known AA boundary greys on white.
    expect(contrastRatio("#767676", "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#777777", "#ffffff")).toBeLessThan(4.5);
  });

  it("rejects anything that is not #rrggbb", () => {
    expect(() => contrastRatio("#fff", "#000000")).toThrow();
  });
});

describe("contrast pairs", () => {
  it("reads every colour token", () => {
    const declared = tokensCss.match(/--color-[a-z0-9-]+:/g) ?? [];
    expect(tokens.size).toBeGreaterThan(0);
    expect(tokens.size).toBe(declared.length);
  });

  it.each(CONTRAST_PAIRS)(
    "$foreground on $background passes as $use",
    ({ foreground, background, use }) => {
      // No rounding: 4.49 fails.
      expect(
        contrastRatio(token(foreground), token(background)),
      ).toBeGreaterThanOrEqual(MIN_RATIO[use]);
    },
  );

  it("never uses a decorative colour for normal text on a light surface", () => {
    const wrong = CONTRAST_PAIRS.filter(
      (pair) =>
        pair.use === "text" &&
        NEVER_SMALL_TEXT.includes(pair.foreground) &&
        LIGHT_SURFACES.includes(pair.background),
    );
    expect(wrong).toEqual([]);
  });
});
