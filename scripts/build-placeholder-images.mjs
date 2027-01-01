#!/usr/bin/env node
// @ts-check
// Draws the neutral images of the home (F1-06) in src/assets/images/. Run it by hand and commit
// the result; F1-12 replaces them with the final photos and deletes this script:
//   node scripts/build-placeholder-images.mjs
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { parseColourTokens } from "../src/lib/design/contrast.ts";
import { placeholderSvg, SHOTS } from "./lib/placeholder-images.mjs";

const DIR = "src/assets/images";
mkdirSync(DIR, { recursive: true });
const tokens = parseColourTokens(readFileSync("src/styles/tokens.css", "utf8"));

const browser = await chromium.launch();
try {
  for (const shot of SHOTS) {
    const { name, width, height } = shot;
    const page = await browser.newPage({ viewport: { width, height } });
    await page.setContent(
      `<!doctype html><style>body{margin:0}svg{display:block}</style>${placeholderSvg(shot, tokens)}`,
    );
    const path = `${DIR}/${name}.jpg`;
    const data = await page.screenshot({ path, type: "jpeg", quality: 82 });
    console.log(`${path} ${(data.length / 1024).toFixed(1)} KB`);
    await page.close();
  }
} finally {
  await browser.close();
}
