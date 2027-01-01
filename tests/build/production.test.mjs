// F1-05: what each DEPLOY_ENV lets into the HTML. Runs real builds, with the internal pages on:
// /dev/content/ renders every review and credential there is.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const ASTRO = join(ROOT, "node_modules/astro/bin/astro.mjs");
const temp = mkdtempSync(join(tmpdir(), "veros-build-"));
afterAll(() => rmSync(temp, { recursive: true, force: true }));

/** Sections of the home that exist only with something to show. business.credentials is empty. */
const REVIEWS = 'id="reviews-title"';
const TRUST = 'data-section="trust"';

// Whole pages in an assertion would flood the log: compare booleans.
/** Builds, and returns every HTML file as one string. */
function build(deployEnv) {
  // NODE_ENV=test and the other variables of Vitest stay: they must not change the result.
  const outDir = join(temp, deployEnv || "empty");
  const env = { ...process.env, DEV_PAGES: "true", DEPLOY_ENV: deployEnv };
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [ASTRO, "build", "--outDir", outDir],
    { cwd: ROOT, encoding: "utf8", env, timeout: 60_000 },
  );
  if (status !== 0) return { status, output: stdout + stderr, html: "" };
  const html = readdirSync(outDir, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".html"))
    .map((file) => readFileSync(join(outDir, file), "utf8"))
    .join("\n");
  return { status, output: stdout + stderr, html };
}

describe("astro build", () => {
  it("shows sample reviews and the badge outside production", () => {
    const { status, output, html } = build("staging");
    expect(status, output).toBe(0);
    expect(html.includes("Sample review 1."), "Sample review 1.").toBe(true);
    expect(html.includes(REVIEWS), "reviews section").toBe(true);
    expect(html.includes(TRUST), "credentials").toBe(false);
    expect(
      html.includes("data-placeholder-count"),
      "data-placeholder-count",
    ).toBe(true);
  });

  it("renders no unverified review and no badge in production", () => {
    const { status, output, html } = build("production");
    expect(status, output).toBe(0);
    expect(html.includes("Reviews (0)"), "Reviews (0)").toBe(true);
    expect(html.match(/Sample (review|client|source)/)).toBeNull();
    // The whole section, with its title, and not only the cards (F1-06).
    expect(html.includes(REVIEWS), "reviews section").toBe(false);
    expect(html.includes(TRUST), "credentials").toBe(false);
    expect(html.includes("data-placeholder"), "data-placeholder").toBe(false);
  });

  it("counts as production when DEPLOY_ENV is empty", () => {
    const { status, output, html } = build("");
    expect(status, output).toBe(0);
    expect(html.includes("Reviews (0)"), "Reviews (0)").toBe(true);
    expect(html.includes("data-placeholder"), "data-placeholder").toBe(false);
  });

  it("fails with a value that is not on the list", () => {
    const { status, output } = build("prod");
    expect(status).not.toBe(0);
    expect(output).toContain("DEPLOY_ENV");
  });
});
