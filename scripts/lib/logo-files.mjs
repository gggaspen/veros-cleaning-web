// @ts-check
// Builds the standalone logo files from src/lib/brand/logo.ts and the colour tokens (F1-02).
// Used by scripts/build-logo.mjs (writes them) and tests/unit/logo.test.ts (fails if they drift).
// Standalone images cannot read CSS variables, so they carry the hex values of tokens.css. The
// blades are repeated instead of using <use>: these files also go to tools that do not support it.
import {
  BLADE,
  BLADE_ANGLE,
  BLADES,
  LAYOUTS,
  LOGO_TOKENS,
  WORDS,
  wordTransform,
} from "../../src/lib/brand/logo.ts";

/** @typedef {import("../../src/lib/brand/logo.ts").LogoLayout} LogoLayout */
/** @typedef {import("../../src/lib/brand/logo.ts").BladeColour} BladeColour */
/** @typedef {"colour" | "navy" | "white"} Tone */
/** @typedef {Record<BladeColour, string>} Palette */

const NAME = "Vero's Cleaning";
const LOGO_DIR = "src/assets/logo";
/** @type {LogoLayout[]} */
const LAYOUT_NAMES = ["horizontal", "stacked", "icon"];

/** @param {Map<string, string>} tokens @param {string} name */
function token(tokens, name) {
  const value = tokens.get(name);
  if (value === undefined) throw new Error(`Unknown colour token: ${name}`);
  return value;
}

/**
 * @param {Map<string, string>} tokens
 * @returns {Record<Tone, Palette>}
 */
function palettes(tokens) {
  const ink = token(tokens, LOGO_TOKENS.ink);
  const white = token(tokens, "surface");
  return {
    colour: {
      ink,
      brand: token(tokens, LOGO_TOKENS.brand),
      silver: token(tokens, LOGO_TOKENS.silver),
    },
    navy: { ink, brand: ink, silver: ink },
    white: { ink: white, brand: white, silver: white },
  };
}

/** @param {(colour: BladeColour) => string} paint attribute that colours a blade */
function swirl(paint) {
  return BLADES.map((colour, index) => {
    const turn = index ? ` transform="rotate(${index * BLADE_ANGLE})"` : "";
    return `<path ${paint(colour)}${turn} d="${BLADE}"/>`;
  }).join("");
}

/** @param {LogoLayout} layout @param {Palette} palette */
function artwork(layout, palette) {
  const { scale, words } = LAYOUTS[layout];
  const text = words.map(
    (placement) =>
      `<path fill="${palette.ink}" transform="${wordTransform(placement, scale)}" d="${WORDS[placement.word]}"/>`,
  );
  return swirl((colour) => `fill="${palette[colour]}"`) + text.join("");
}

/** @param {string} viewBox @param {string} body */
function document(viewBox, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"><title>${NAME}</title>${body}</svg>\n`;
}

/**
 * Every generated SVG, by path from the repo root.
 * @param {Map<string, string>} tokens colour tokens, from parseColourTokens()
 * @returns {Map<string, string>}
 */
export function logoFiles(tokens) {
  const tones = palettes(tokens);
  /** @type {Map<string, string>} */
  const files = new Map();
  for (const layout of LAYOUT_NAMES) {
    for (const [tone, palette] of Object.entries(tones)) {
      const suffix = tone === "colour" ? "" : `-${tone}`;
      files.set(
        `${LOGO_DIR}/logo-${layout}${suffix}.svg`,
        document(LAYOUTS[layout].viewBox, artwork(layout, palette)),
      );
    }
  }

  // Navy disappears on a dark tab strip, so those blades turn white there.
  const { ink, brand, silver } = tones.colour;
  const css = `.i{fill:${ink}}.b{fill:${brand}}.s{fill:${silver}}@media(prefers-color-scheme:dark){.i{fill:${tones.white.ink}}}`;
  files.set(
    "public/favicon.svg",
    document(
      LAYOUTS.icon.viewBox,
      `<style>${css}</style>${swirl((colour) => `class="${colour.charAt(0)}"`)}`,
    ),
  );
  return files;
}

/**
 * Sources of the PNG files: SVG, size and target path. Chromium rasterizes them.
 * @param {Map<string, string>} tokens
 */
export function logoRasters(tokens) {
  const { colour } = palettes(tokens);
  const surface = token(tokens, "surface");
  const mist = token(tokens, "mist");
  /** @param {number} width @param {number} height @param {string} body */
  const canvas = (width, height, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`;
  return [
    {
      path: "public/apple-touch-icon.png",
      width: 180,
      height: 180,
      // Opaque: iOS paints transparent pixels black.
      svg: canvas(
        180,
        180,
        `<path fill="${surface}" d="M0 0h180v180H0z"/><g transform="translate(90 90) scale(1.4)">${artwork("icon", colour)}</g>`,
      ),
    },
    {
      path: "public/og/default.png",
      width: 1200,
      height: 630,
      // The logo stays inside the central 630 px square that some apps crop to.
      svg: canvas(
        1200,
        630,
        `<path fill="${surface}" d="M0 0h1200v630H0z"/><g transform="translate(1130 90) scale(7.2)">${swirl(() => `fill="${mist}"`)}</g><g transform="translate(600 255) scale(3.1)">${artwork("stacked", colour)}</g>`,
      ),
    },
  ];
}
