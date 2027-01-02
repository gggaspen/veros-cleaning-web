// Geometry of the logo (F1-02): the only place it is defined. The inline sprite
// (src/components/brand/LogoSprite.astro) and the standalone files (scripts/build-logo.mjs) read it.
// The swirl was fitted to the average blade of logo-instagram.jpg: one blade, repeated every 45
// degrees around the origin. Edit the shape here, then run `node scripts/build-logo.mjs`.

/** One blade, tip up. The origin is the centre of the swirl and the tips reach a radius of 50. */
export const BLADE =
  "M-3.48-2.59a18 18 0 0 1-17.95-18.57c.17-10.48 8-20.5 18.53-28.64-1.1 11 .69 16.7-1.75 22.18-5.49 12.32-3.33 12.14 1.17 25.03z";

/**
 * The smallest whole-number box around BLADE, to draw one blade on its own. SwirlReveal.astro
 * places each blade with these numbers, as percentages of the swirl: change both together.
 */
export const BLADE_VIEW_BOX = "-22 -50 20 48";

export type BladeColour = "ink" | "brand" | "silver";

/** Clockwise from the top blade, in the order of the original logo. */
export const BLADES: readonly BladeColour[] = [
  "ink",
  "brand",
  "silver",
  "ink",
  "brand",
  "silver",
  "ink",
  "brand",
];

export const BLADE_ANGLE = 360 / BLADES.length;

/** Colour token behind each blade colour; the wordmark is always "ink". */
export const LOGO_TOKENS: Readonly<Record<BladeColour, string>> = {
  ink: "ink-900",
  brand: "brand-500",
  silver: "silver-300",
};

/**
 * Wordmark: Rubik SemiBold 2.300 (OFL 1.1) as outlines, with its kerning. Baseline at y = 0, left
 * edge at x = 0, 700 units of cap height. The site does not load Rubik.
 */
export const WORDS = {
  veros:
    "M250 0q-16 0-26-8-9-9-13-21L1-670l-1-9q0-8 6-15 6-6 15-6h105q15 0 24 8 8 9 10 16l156 489 155-489q3-7 11-16 8-8 23-8h105q9 0 15 6 6 7 6 15l-1 9L420-29q-3 12-12 21-10 8-27 8Zm506 0q-11 0-18-7t-7-18v-650q0-11 7-18t18-7h453q11 0 18 7t7 18v80q0 10-7 17t-18 7H885v157h302q11 0 18 7t7 18v74q0 10-7 17t-18 7H885v162h332q11 0 18 7t7 18v79q0 11-7 18t-18 7Zm630 0q-11 0-18-7t-7-18v-650q0-11 7-18t18-7h265q125 0 197 58 72 57 72 165 0 73-35 122t-94 73l141 250q3 6 3 11 0 8-6 15-6 6-15 6h-111q-18 0-27-10-9-9-13-17l-122-229h-121v231q0 11-7 18t-18 7Zm134-383h128q55 0 82-25 26-25 26-70t-26-71-82-26h-128Zm798 393q-91 0-157-30t-103-90q-37-61-40-153l-1-85 1-87q3-90 40-151 38-62 104-93 67-31 156-31 88 0 154 31 67 31 105 93 38 61 40 151l2 87-2 85q-3 92-40 153-37 60-103 90t-156 30m0-129q58 0 96-35 37-36 39-114l2-82-2-82q-1-52-19-85t-48-49q-29-15-68-15t-69 15q-30 16-47 49-18 33-20 85l-1 82 1 82q3 78 40 114 37 35 96 35m415-354q-9 0-14-6t-4-16l28-182q2-13 10-23t24-10h104q8 0 13 6 6 6 6 13t-3 12l-70 180q-4 10-11 18-8 8-23 8Zm508 483q-96 0-161-28-64-28-97-73t-35-96q0-8 6-15 6-6 15-6h107q13 0 20 6 7 5 13 13 7 17 23 33 15 16 42 26 27 11 67 11 65 0 97-21 33-21 33-57 0-26-17-42-18-16-56-29-37-13-99-28-75-16-127-42-53-25-80-66-26-40-26-100t33-106q33-47 93-74 60-26 143-26 67 0 119 18 51 18 86 47 34 29 52 62t19 64q0 8-6 15-6 6-15 6h-112q-10 0-18-4t-13-14q-6-26-35-46-30-19-77-19-49 0-77 18-29 18-29 55 0 24 15 40 14 17 48 30 35 12 92 27 88 18 143 43t81 64q26 40 26 100 0 67-38 115-37 48-102 73-66 26-153 26",
  cleaning:
    "M302 10q-94 0-160-32-65-31-101-92Q5-174 1-261l-1-88 1-90q4-86 41-147 36-60 102-92t158-32q67 0 122 17t95 49 62 75 24 96q0 9-7 15-6 6-15 6H469q-12 0-19-6t-11-20q-15-59-50-81t-87-22q-62 0-98 34t-39 113q-3 82 0 168 3 79 39 113t98 34q52 0 88-23 35-22 49-80 4-15 11-20 7-6 19-6h114q9 0 15 6 7 6 7 15-2 53-24 96t-62 75-95 49-122 17M742 0q-11 0-18-7t-7-18v-650q0-11 7-18t18-7h111q11 0 18 7t7 18v541h310q11 0 18 7t7 18v84q0 11-7 18t-18 7Zm588 0q-11 0-18-7t-7-18v-650q0-11 7-18t18-7h453q11 0 18 7t7 18v80q0 10-7 17t-18 7h-324v157h302q11 0 18 7t7 18v74q0 10-7 17t-18 7h-302v162h332q11 0 18 7t7 18v79q0 11-7 18t-18 7Zm564 0q-9 0-15-6-6-7-6-15l1-9 238-643q3-11 12-19t25-8h128q16 0 25 8t12 19l238 643 1 9q0 8-6 15-6 6-15 6h-104q-15 0-22-7t-9-13l-43-112h-282l-43 112q-2 6-9 13t-22 7Zm215-261h207l-103-288ZM2664 0q-11 0-18-7t-7-18v-650q0-11 7-18t18-7h91q15 0 22 7l9 11 267 417v-410q0-11 7-18t17-7h102q11 0 18 7t7 18v650q0 10-7 17-7 8-18 8h-92q-15 0-21-8l-10-10-266-404v397q0 11-7 18t-18 7Zm713 0q-11 0-18-7t-7-18v-650q0-11 7-18t18-7h113q11 0 18 7t7 18v650q0 11-7 18t-18 7Zm311 0q-11 0-18-7t-7-18v-650q0-11 7-18t18-7h91q15 0 22 7l9 11 267 417v-410q0-11 7-18t17-7h102q11 0 18 7t7 18v650q0 10-7 17-7 8-18 8h-92q-15 0-21-8l-10-10-266-404v397q0 11-7 18t-18 7Zm969 10q-94 0-161-32-66-31-102-92-37-60-40-146l-1-92 1-93q3-84 40-143 36-59 104-90 67-32 159-32 74 0 130 19t94 49q38 31 58 67t21 69q0 9-6 16-6 6-16 6h-124q-10 0-16-4-5-4-9-12-7-18-23-36-15-19-41-32t-68-13q-63 0-99 33-37 33-40 108-3 86 0 175 3 78 40 112 38 34 101 34 41 0 73-15 33-14 52-45t19-79v-25h-109q-10 0-17-7-7-8-7-18v-64q0-11 7-18t17-7h245q11 0 18 7t7 18v109q0 86-38 147-37 61-106 94-70 32-163 32",
} as const;

export type LogoLayout = "horizontal" | "stacked" | "icon";

interface Placement {
  word: keyof typeof WORDS;
  x: number;
  y: number;
}

interface Layout {
  viewBox: string;
  /** Font units to viewBox units. */
  scale: number;
  words: readonly Placement[];
}

/** The swirl is always at the origin; the words are placed around it. */
export const LAYOUTS: Readonly<Record<LogoLayout, Layout>> = {
  icon: { viewBox: "-50 -50 100 100", scale: 1, words: [] },
  horizontal: {
    viewBox: "-50 -50 592 100",
    scale: 0.054,
    words: [
      { word: "veros", x: 66, y: 18.9 },
      { word: "cleaning", x: 273.25, y: 18.9 },
    ],
  },
  stacked: {
    viewBox: "-57 -50 114 142.5",
    scale: 0.0228,
    words: [
      { word: "veros", x: -40.3, y: 69.5 },
      { word: "cleaning", x: -56.6, y: 92 },
    ],
  },
};

export function wordTransform({ x, y }: Placement, scale: number): string {
  return `translate(${x} ${y}) scale(${scale})`;
}
