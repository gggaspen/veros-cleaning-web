#!/usr/bin/env node
// Lists the data that Vero has not confirmed yet: file, field and value. With --strict it exits 1
// if there is any: the gate of the production deploy (deploy.yml, plan §0 and §15.1).
// Node runs business.ts as it is (type stripping), so that file and its imports can only use
// erasable TypeScript, and need the .ts extension in their relative imports.

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  codePlaceholders,
  contentPlaceholders,
  formatFindings,
} from "./lib/find-placeholders.mjs";

const strict = process.argv.includes("--strict");
const REQUIRED = ["src/config/business.ts", "src/content.config.ts"];

const paths = readdirSync("src", { recursive: true, encoding: "utf8" })
  .map((file) => join("src", file).replaceAll("\\", "/"))
  .filter((file) => /\.(?:astro|json|[cm]?[jt]s)$/.test(file))
  .sort();

// A wrong working directory or a renamed file must not pass as "nothing found".
const missing = REQUIRED.filter((file) => !paths.includes(file));
if (!paths.some((file) => file.startsWith("src/content/")))
  missing.push("src/content/");
if (missing.length > 0) {
  console.error(`check:placeholders: not found: ${missing.join(", ")}`);
  process.exit(1);
}

await import("../src/config/business.ts");
const { placeholders } = await import("../src/config/placeholders.ts");

const files = paths.map((path) => ({ path, text: readFileSync(path, "utf8") }));
const findings = [
  ...codePlaceholders(files, placeholders()),
  ...contentPlaceholders(files),
];

if (findings.length === 0) {
  console.log("check:placeholders: OK, no placeholders left.");
} else {
  const message = `check:placeholders: ${findings.length} values to confirm:\n${formatFindings(findings)}`;
  if (strict) {
    console.error(`${message}\nProduction cannot ship sample data (--strict).`);
    process.exit(1);
  }
  console.log(message);
}
