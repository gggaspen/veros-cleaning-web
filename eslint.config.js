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
