// @ts-check
// Lists the HTML pages of the production build, for the security e2e suite (spec 001 FR-8 b).
import { readdirSync } from "node:fs";

/**
 * URL paths of every HTML file in `dist/` (`index.html` -> `/`, `about/index.html` -> `/about/`).
 * @param {string} [distDir]
 * @returns {string[]}
 */
export function distPagePaths(distDir = "dist") {
  /** @type {string[]} */
  const files = readdirSync(distDir, { recursive: true, encoding: "utf8" });
  return files
    .map((file) => file.replaceAll("\\", "/"))
    .filter((file) => file.endsWith(".html"))
    .map((file) => `/${file}`.replace(/(^|\/)index\.html$/, "$1"))
    .sort();
}
