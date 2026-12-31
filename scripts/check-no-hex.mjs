#!/usr/bin/env node
// @ts-check
// Fails if a raw colour (#hex, rgb(), hsl(), oklch()...) appears in src/ outside
// src/styles/tokens.css (plan §6.1, ADR-0003). Runs in `pnpm lint`.
// SVG files are not checked: a standalone image cannot read CSS variables.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { findRawColours } from "./lib/raw-colours.mjs";

const ROOT = "src";
const TOKENS = "src/styles/tokens.css";
const CHECKED = /\.(?:astro|css|ts|mts|js|mjs|tsx|jsx|html|md|mdx|json)$/;

const files = readdirSync(ROOT, { recursive: true, encoding: "utf8" })
  .map((file) => join(ROOT, file).replaceAll("\\", "/"))
  .filter((file) => CHECKED.test(file));

// A wrong working directory or a renamed file must not pass as "nothing found".
if (!files.includes(TOKENS)) {
  console.error(
    `check-no-hex: ${TOKENS} not found. Run it from the repo root.`,
  );
  process.exit(1);
}

const problems = files
  .filter((file) => file !== TOKENS)
  .flatMap((file) =>
    findRawColours(readFileSync(file, "utf8")).map(
      ({ line, column, match }) => `  ${file}:${line}:${column}  ${match}`,
    ),
  );

if (problems.length > 0) {
  console.error(
    `check-no-hex: raw colours outside ${TOKENS}. Use a token instead:\n${problems.join("\n")}`,
  );
  process.exit(1);
}
console.log(`check-no-hex: OK (${files.length} files).`);
