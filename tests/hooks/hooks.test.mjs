// Contract tests for the Claude Code hooks in .claude/hooks (plan §11.3).
// Each hook is spawned like Claude Code does: JSON on stdin, exit code + stderr out.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const ROOT = resolve(import.meta.dirname, "../..");
const HOOKS = join(ROOT, ".claude", "hooks");

function runHook(name, payload, env = {}) {
  const r = spawnSync(process.execPath, [join(HOOKS, name)], {
    input: JSON.stringify(payload),
    encoding: "utf8",
    env: { ...process.env, CLAUDE_PROJECT_DIR: ROOT, ...env },
    timeout: 60_000,
  });
  return { code: r.status, stderr: r.stderr };
}

const edit = (filePath) => ({
  hook_event_name: "PreToolUse",
  tool_name: "Edit",
  tool_input: { file_path: filePath },
});

describe("guard-paths (PreToolUse)", () => {
  it.each([
    ".env",
    ".env.local",
    ".env.production",
    ".dev.vars",
    "pnpm-lock.yaml",
    "C:\\dev\\veros-cleaning-web\\.env",
    "/repo/sub/.ENV",
  ])("blocks %s with exit 2", (p) => {
    const { code, stderr } = runHook("guard-paths.mjs", edit(p));
    expect(code).toBe(2);
    expect(stderr).toMatch(/Blocked by .claude\/hooks\/guard-paths.mjs/);
  });

  it.each([
    "src/lib/example.ts",
    "README.md",
    "docs/env-setup.md",
    "src/environment.ts",
  ])("allows %s", (p) => {
    expect(runHook("guard-paths.mjs", edit(p)).code).toBe(0);
  });

  it("ignores payloads without a file path", () => {
    expect(runHook("guard-paths.mjs", { tool_input: {} }).code).toBe(0);
  });
});

describe("format-and-lint (PostToolUse)", () => {
  // Inside the project (not in an ignored folder) so the Prettier and ESLint configs apply.
  const dir = mkdtempSync(join(ROOT, "tests", "hooks", "tmp-"));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it("formats a badly formatted .ts file and exits 0", () => {
    const file = join(dir, "ugly.ts");
    writeFileSync(
      file,
      "export   const  answer:number=42\nexport function  double( n:number ){return n*2}\n",
    );

    const { code, stderr } = runHook("format-and-lint.mjs", {
      tool_name: "Write",
      tool_input: { file_path: file },
    });

    expect(stderr).toBe("");
    expect(code).toBe(0);
    expect(readFileSync(file, "utf8")).toBe(
      "export const answer: number = 42;\nexport function double(n: number) {\n  return n * 2;\n}\n",
    );
  });

  it("reports remaining ESLint errors with exit 2", () => {
    const file = join(dir, "bad.ts");
    writeFileSync(file, "export const value: any = 1;\n");

    const { code, stderr } = runHook("format-and-lint.mjs", {
      tool_name: "Write",
      tool_input: { file_path: file },
    });

    expect(code).toBe(2);
    expect(stderr).toMatch(/no-explicit-any/);
  });

  it("ignores files outside the project", () => {
    const { code } = runHook("format-and-lint.mjs", {
      tool_name: "Write",
      tool_input: { file_path: resolve(ROOT, "..", "outside.ts") },
    });
    expect(code).toBe(0);
  });
});

describe("quick-check (Stop)", () => {
  it("exits 0 immediately when stop_hook_active is true", () => {
    const { code } = runHook("quick-check.mjs", {
      hook_event_name: "Stop",
      stop_hook_active: true,
    });
    expect(code).toBe(0);
  });
});
