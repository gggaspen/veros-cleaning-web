// Colour pairs the site may use, by token name (plan §6.1). tests/unit/contrast-pairs.test.ts
// checks each one against the values in tokens.css. Using a new combination? Add it here first.

/** `text`: normal text. `large-text`: 24 px, or 18.66 px bold, and up. `ui`: icons, borders, focus. */
export type ContrastUse = "text" | "large-text" | "ui";

export interface ContrastPair {
  foreground: string;
  background: string;
  use: ContrastUse;
}

/** WCAG 2.2 AA: 1.4.3 (text) and 1.4.11 (non-text). */
export const MIN_RATIO: Record<ContrastUse, number> = {
  text: 4.5,
  "large-text": 3,
  ui: 3,
};

/** Plan §4.2: these never colour normal text on a light background. */
export const NEVER_SMALL_TEXT = ["brand-500", "silver-300", "silver-600"];

export const LIGHT_SURFACES = ["surface", "surface-2", "mist"];

const onEveryLightSurface = (
  foreground: string,
  use: ContrastUse,
): ContrastPair[] =>
  LIGHT_SURFACES.map((background) => ({ foreground, background, use }));

export const CONTRAST_PAIRS: ContrastPair[] = [
  // Text on light backgrounds
  ...onEveryLightSurface("ink-900", "text"),
  ...onEveryLightSurface("ink-700", "text"),
  ...onEveryLightSurface("muted", "text"),
  ...onEveryLightSurface("brand-600", "text"),
  ...onEveryLightSurface("brand-700", "text"),
  ...onEveryLightSurface("success-700", "text"),
  { foreground: "ink-900", background: "fresh-300", use: "text" },

  // Text on dark and brand backgrounds
  { foreground: "surface", background: "ink-900", use: "text" },
  { foreground: "mist", background: "ink-900", use: "text" },
  { foreground: "sky-300", background: "ink-900", use: "text" },
  { foreground: "surface", background: "brand-600", use: "text" },
  { foreground: "surface", background: "brand-700", use: "text" },

  // Large text, icons and focus ring
  ...onEveryLightSurface("brand-500", "large-text"),
  ...onEveryLightSurface("brand-500", "ui"),
  { foreground: "brand-500", background: "ink-900", use: "ui" },

  // Control borders. Only on `surface`: silver-600 is 2.8:1 on surface-2 and 2.6:1 on mist.
  { foreground: "silver-600", background: "surface", use: "ui" },
];
