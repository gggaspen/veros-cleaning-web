// F1-02: the committed logo files match their source, their colours and their weight budget.
import { describe, expect, it } from "vitest";
import { logoFiles } from "../../scripts/lib/logo-files.mjs";
import { parseColourTokens } from "../../src/lib/design/contrast";
import { BLADE_ANGLE, BLADES, LOGO_TOKENS } from "../../src/lib/brand/logo";
import manifestJson from "../../public/site.webmanifest?raw";
import tokensCss from "../../src/styles/tokens.css?raw";

const tokens = parseColourTokens(tokensCss);
const expected = logoFiles(tokens);
const committed = import.meta.glob<string>(
  ["/src/assets/logo/*.svg", "/public/favicon.svg"],
  { query: "?raw", import: "default", eager: true },
);
const MAX_BYTES = 6 * 1024;

describe("logo files", () => {
  it("are the ones build-logo.mjs writes (run it after changing the logo)", () => {
    const actual = Object.entries(committed).map(([path, svg]) => [
      path.slice(1),
      svg.replaceAll("\r\n", "\n"),
    ]);
    expect(new Map(actual as [string, string][])).toEqual(expected);
  });

  it.each([...expected])("%s is within 6 KB and CSP-safe", (_path, svg) => {
    expect(new TextEncoder().encode(svg).length).toBeLessThanOrEqual(MAX_BYTES);
    expect(svg).not.toMatch(/\sstyle=|<script|\son\w+=|href=/);
  });

  it("only use the colours of the tokens", () => {
    const allowed = new Set(
      [...Object.values(LOGO_TOKENS), "surface"].map((name) =>
        tokens.get(name),
      ),
    );
    for (const svg of expected.values())
      for (const [hex] of svg.matchAll(/#[0-9a-f]{3,8}\b/gi))
        expect(allowed).toContain(hex);
  });
});

describe("swirl", () => {
  it("has 8 blades, 45 degrees apart, in the order of the original", () => {
    expect(BLADE_ANGLE).toBe(45);
    expect(BLADES.join(" ")).toBe(
      "ink brand silver ink brand silver ink brand",
    );
  });
});

describe("site.webmanifest", () => {
  it("uses the token colours", () => {
    const manifest = JSON.parse(manifestJson) as Record<string, unknown>;
    expect(manifest["name"]).toBe("Vero's Cleaning");
    expect(manifest["theme_color"]).toBe(tokens.get("surface"));
    expect(manifest["background_color"]).toBe(tokens.get("surface"));
  });
});
