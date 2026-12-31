#!/usr/bin/env node
// @ts-check
// Writes the logo SVGs, favicon.svg, apple-touch-icon.png and the base OG image (F1-02).
// Run it by hand after changing src/lib/brand/logo.ts or the logo colours, and commit the result:
//   node scripts/build-logo.mjs
// The PNGs are committed, not built: they change once in years, and rasterizing at build time
// would need a new dependency. Playwright (already here for the tests) draws them.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { chromium } from "@playwright/test";
import { parseColourTokens } from "../src/lib/design/contrast.ts";
import { logoFiles, logoRasters } from "./lib/logo-files.mjs";

/** @param {string} path @param {string | Uint8Array} data */
function write(path, data) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, data);
  console.log(`${path} ${(data.length / 1024).toFixed(1)} KB`);
}

const tokens = parseColourTokens(readFileSync("src/styles/tokens.css", "utf8"));
for (const [path, svg] of logoFiles(tokens)) write(path, svg);

const browser = await chromium.launch();
try {
  for (const { path, width, height, svg } of logoRasters(tokens)) {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.setContent(
      `<!doctype html><style>body{margin:0}svg{display:block}</style>${svg}`,
    );
    write(path, await page.screenshot());
    await page.close();
  }
} finally {
  await browser.close();
}
