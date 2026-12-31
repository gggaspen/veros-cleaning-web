// F1-05: the guard as the production deploy runs it, on a small copy of the repo.
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, beforeEach, describe, expect, it } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const temp = mkdtempSync(join(tmpdir(), "veros-guard-"));
afterAll(() => rmSync(temp, { recursive: true, force: true }));

const write = (file, text) => writeFileSync(join(temp, file), text);
const business = (value) =>
  write(
    "src/config/business.ts",
    `import { P } from "./placeholders.ts";\nexport const business = { phone: ${value} };\nvoid P;\n`,
  );
const area = (placeholder) =>
  write(
    "src/content/areas/surrey.json",
    JSON.stringify({ placeholder, name: "Surrey" }),
  );

function guard(args = [], cwd = temp) {
  const { status, stdout, stderr } = spawnSync(
    process.execPath,
    [join(temp, "scripts/check-placeholders.mjs"), ...args],
    { cwd, encoding: "utf8" },
  );
  return { status, output: stdout + stderr };
}

beforeEach(() => {
  mkdirSync(join(temp, "src/config"), { recursive: true });
  mkdirSync(join(temp, "src/content/areas"), { recursive: true });
  mkdirSync(join(temp, "scripts/lib"), { recursive: true });
  write("package.json", '{ "type": "module" }');
  write("src/content.config.ts", "");
  for (const file of [
    "scripts/check-placeholders.mjs",
    "scripts/lib/find-placeholders.mjs",
    "src/config/placeholders.ts",
  ])
    cpSync(join(ROOT, file), join(temp, file));
  business('"+16045550123"');
  area(false);
});

describe("check-placeholders", () => {
  it("passes, also with --strict, when everything is confirmed", () => {
    expect(guard()).toMatchObject({ status: 0 });
    expect(guard(["--strict"])).toMatchObject({ status: 0 });
  });

  it("lists file, field and value, and only --strict fails", () => {
    business('P("PHONE", "+16045550123")');
    area(true);
    for (const [args, status] of [
      [[], 0],
      [["--strict"], 1],
    ]) {
      const result = guard(args);
      expect(result.status).toBe(status);
      expect(result.output).toContain("2 values to confirm");
      expect(result.output).toContain(
        'src/config/business.ts:2  PHONE  "+16045550123"',
      );
      expect(result.output).toContain(
        'src/content/areas/surrey.json  name (whole entry)  "Surrey"',
      );
    }
  });

  it("fails when it cannot find the data, instead of saying OK", () => {
    rmSync(join(temp, "src/content"), { recursive: true });
    expect(guard()).toMatchObject({ status: 1 });
    expect(guard([], join(temp, "src"))).not.toMatchObject({ status: 0 });
  });
});
