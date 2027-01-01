#!/usr/bin/env node
// @ts-check
// Lighthouse CI on a phone, against the budgets of docs/quality/budgets.md (lighthouserc.json).
//   pnpm lhci                  the pages of dist/, as it was last built
//   pnpm lhci https://site/    the same paths on a public site (scheduled.yml)
// The reports stay in .lighthouseci/: there is no upload step, so nothing leaves this machine.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "@playwright/test";

const CONFIG = "lighthouserc.json";
const site = process.argv[2];
let config = CONFIG;

if (site) {
  const { ci } = JSON.parse(readFileSync(CONFIG, "utf8"));
  delete ci.collect.staticDistDir;
  ci.collect.url = ci.collect.url.map(
    (/** @type {string} */ path) => new URL(path, site).href,
  );
  mkdirSync(".lighthouseci", { recursive: true });
  config = ".lighthouseci/remote.json";
  writeFileSync(config, JSON.stringify({ ci }));
} else if (!existsSync("dist/index.html")) {
  console.error("lhci: dist/ is empty. Run `pnpm build` first.");
  process.exit(1);
}

const cli = createRequire(import.meta.url).resolve("@lhci/cli/src/cli.js");
// The browser of the e2e tests: a fixed version, so the numbers can be compared. Like Playwright,
// without the sandbox, which Ubuntu does not allow for it. It only opens our own pages.
const env = { ...process.env, CHROME_PATH: chromium.executablePath() };
const steps = [["collect", "--settings.chromeFlags=--no-sandbox"], ["assert"]];
for (const [command = "", ...flags] of steps) {
  const { status } = spawnSync(
    process.execPath,
    [cli, command, `--config=${config}`, ...flags],
    { stdio: "inherit", env },
  );
  if (status !== 0) process.exit(status ?? 1);
}
