// @ts-check
// The neutral images that hold the place of the photos until F1-12: sizes and artwork.
// Used by scripts/build-placeholder-images.mjs, which draws them.
import { BLADE, BLADE_ANGLE, BLADES } from "../../src/lib/brand/logo.ts";

/** @typedef {{ name: string, width: number, height: number, angle: number, x: number, y: number, drops?: number }} Shot */

const SERVICES = [
  "regular-home-cleaning",
  "deep-cleaning",
  "move-in-move-out",
  "post-construction",
  "airbnb-turnover",
  "office-cleaning",
];

/**
 * The proportions are the final ones: 4:3 the hero, 3:2 the services, 4:5 the showcase.
 * x and y: centre of the swirl, as a fraction of the image.
 * @type {Shot[]}
 */
export const SHOTS = [
  // Chrome ignores images with too few bytes per pixel when it looks for the LCP element. The
  // drops give this one the weight of a light photo, so the LCP baseline of F1-06 is the image.
  {
    name: "hero",
    width: 1600,
    height: 1200,
    angle: 12,
    x: 0.66,
    y: 0.52,
    drops: 4000,
  },
  ...SERVICES.map((id, index) => ({
    name: `service-${id}`,
    width: 960,
    height: 640,
    angle: index * 7,
    x: index % 2 ? 0.2 : 0.8,
    y: index % 3 ? 0.75 : 0.3,
  })),
  ...[1, 2, 3, 4].map((number) => ({
    name: `showcase-${number}`,
    width: 800,
    height: 1000,
    angle: number * 11,
    x: number % 2 ? 0.75 : 0.25,
    y: number > 2 ? 0.3 : 0.7,
  })),
];

/**
 * Water drops on a window. Always the same ones: the generator has a fixed seed.
 * @param {number} count @param {number} width @param {number} height
 * @param {(name: string) => string} token
 */
function dropsOnGlass(count, width, height, token) {
  let seed = 1;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return Array.from({ length: count }, () => {
    const r = 3 + 13 * random() ** 3;
    const x = random() * width;
    const y = random() * height;
    const opacity = 0.3 + 0.45 * random();
    return (
      `<circle cx="${x}" cy="${y}" r="${r}" fill="${token("surface")}" opacity="${opacity}"/>` +
      `<path d="M${x - r * 0.7} ${y + r * 0.5}a${r} ${r} 0 0 0 ${r * 1.4} 0" fill="none" stroke="${token("brand-500")}" stroke-width="${r * 0.18}" opacity=".5"/>`
    );
  }).join("");
}

/**
 * @param {Shot} shot
 * @param {Map<string, string>} tokens colours of tokens.css
 */
export function placeholderSvg(
  { width, height, angle, x, y, drops = 0 },
  tokens,
) {
  /** @param {string} name */
  const token = (name) => {
    const value = tokens.get(name);
    if (value === undefined) throw new Error(`Unknown colour token: ${name}`);
    return value;
  };
  const scale = Math.max(width, height) / 95;
  const blades = BLADES.map(
    (_, index) =>
      `<path transform="rotate(${index * BLADE_ANGLE})" fill="${token(index % 2 ? "sky-300" : "surface")}" opacity="${index % 2 ? 0.3 : 0.7}" d="${BLADE}"/>`,
  ).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${token("surface-2")}"/><stop offset="1" stop-color="${token("sky-300")}" stop-opacity=".55"/></linearGradient></defs><rect width="100%" height="100%" fill="${token("mist")}"/><rect width="100%" height="100%" fill="url(#g)"/><g transform="translate(${x * width} ${y * height}) scale(${scale}) rotate(${angle})">${blades}</g>${dropsOnGlass(drops, width, height, token)}</svg>`;
}
