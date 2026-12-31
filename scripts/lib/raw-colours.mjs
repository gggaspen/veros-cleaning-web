// @ts-check
// Finds raw colours in source text (plan §6.1, ADR-0003). Used by scripts/check-no-hex.mjs.

/**
 * #rgb, #rgba, #rrggbb and #rrggbbaa. Not matched: HTML entities (`&#8217;`), URL fragments
 * (`/faq/#add`, `href="#add"`) and SVG references (`url(#add)`).
 */
const HEX =
  /(?<![\w&/-])(?<!href=["'{`]{1,2})(?<!url\(["']?)#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/gi;

/** CSS colour functions. `color-mix()` over tokens is fine and does not match. */
const COLOUR_FUNCTION =
  /(?<![\w-])(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(|(?<![\w-])color\(\s*(?:from|srgb|display-p3|a98-rgb|prophoto-rgb|rec2020|xyz)/gi;

/**
 * @param {string} source
 * @returns {{ line: number, column: number, match: string }[]}
 */
export function findRawColours(source) {
  return source.split("\n").flatMap((text, index) =>
    [...text.matchAll(HEX), ...text.matchAll(COLOUR_FUNCTION)]
      .map((found) => ({
        line: index + 1,
        column: found.index + 1,
        match: found[0],
      }))
      .sort((a, b) => a.column - b.column),
  );
}
