// @ts-check
import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";
import astro from "eslint-plugin-astro";
import globals from "globals";

export default defineConfig(
  {
    ignores: [
      "dist/",
      ".astro/",
      "node_modules/",
      "playwright-report/",
      "test-results/",
      "blob-report/",
      "coverage/",
      ".lighthouseci/",
      ".wrangler/",
    ],
  },
  js.configs.recommended,
  tseslint.configs.strict,
  astro.configs.recommended,
  {
    // Site code runs in the browser.
    files: ["src/**/*.{ts,astro}"],
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    // Spec 001 FR-2: set:html bypasses escaping (T3). The only allowed use is the JSON-LD
    // component, which escapes "<" and takes constant data; it disables this rule on that line.
    files: ["**/*.astro"],
    rules: { "astro/no-set-html-directive": "error" },
  },
  {
    // Tooling, scripts, Claude Code hooks and tests run in Node.
    files: [
      "*.{js,mjs,ts}",
      "scripts/**/*.{js,mjs,ts}",
      ".claude/hooks/**/*.mjs",
      "tests/**/*.{js,mjs,ts}",
    ],
    languageOptions: { globals: { ...globals.node } },
  },
);
