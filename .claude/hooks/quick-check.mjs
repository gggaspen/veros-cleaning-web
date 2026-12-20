#!/usr/bin/env node
// Stop: run `pnpm check:quick` (astro check + eslint + unit tests) before Claude ends its turn.
// If it fails, exit 2 with a summary so Claude does not finish with a broken build (plan §11.3).
// Respects stop_hook_active to avoid loops. Pure Node, no dependencies.
//
// Skips the run when the working tree is clean, or when it is identical to the last green run
// (fingerprint cached in node_modules/.cache), so turns without code changes stay fast.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";

const MAX_LINES = 60;

async function readStdin() {
  let data = "";
  for await (const chunk of process.stdin) data += chunk;
  return data;
}

let input = {};
try {
  input = JSON.parse(await readStdin());
} catch {
  // Run anyway with defaults.
}

// Second stop in a row after we already blocked once: let Claude finish.
if (input?.stop_hook_active === true) process.exit(0);

const projectDir = resolve(
  process.env.CLAUDE_PROJECT_DIR || input?.cwd || process.cwd(),
);
const cacheFile = join(
  projectDir,
  "node_modules",
  ".cache",
  "quick-check.json",
);

function git(args) {
  const r = spawnSync("git", args, {
    cwd: projectDir,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  return r.status === 0 ? r.stdout : null;
}

function fingerprint() {
  const status = git(["status", "--porcelain", "--untracked-files=all"]);
  if (status === null) return null; // Not a git repo: always run.
  if (status.trim() === "") return "clean";
  const hash = createHash("sha256");
  hash.update(git(["rev-parse", "HEAD"]) ?? "");
  hash.update(status);
  hash.update(git(["diff", "HEAD"]) ?? "");
  // Untracked files are not in `git diff`: include their size and mtime.
  for (const line of status.split("\n")) {
    if (!line.startsWith("??")) continue;
    const path = join(projectDir, line.slice(3).trim());
    try {
      const s = statSync(path);
      hash.update(`${path}:${s.size}:${s.mtimeMs}`);
    } catch {
      // Deleted between calls: ignore.
    }
  }
  return hash.digest("hex");
}

const fp = fingerprint();
if (fp === "clean") process.exit(0);
if (fp && existsSync(cacheFile)) {
  try {
    if (JSON.parse(readFileSync(cacheFile, "utf8")).lastGreen === fp)
      process.exit(0);
  } catch {
    // Corrupt cache: run the check.
  }
}

const result = spawnSync("pnpm", ["run", "--silent", "check:quick"], {
  cwd: projectDir,
  encoding: "utf8",
  shell: process.platform === "win32", // pnpm is a .cmd shim on Windows
  timeout: 300_000,
  maxBuffer: 64 * 1024 * 1024,
});

if (result.status === 0) {
  if (fp) {
    try {
      mkdirSync(join(projectDir, "node_modules", ".cache"), {
        recursive: true,
      });
      writeFileSync(
        cacheFile,
        JSON.stringify({ lastGreen: fp, at: new Date().toISOString() }),
      );
    } catch {
      // Cache is an optimisation only.
    }
  }
  process.exit(0);
}

// Strip ANSI colour codes (ESC[...m) from the tool output.
const ANSI = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, "g");
const output = `${result.stdout ?? ""}\n${result.stderr ?? ""}`.replace(
  ANSI,
  "",
);
const lines = output.split(/\r?\n/).filter((l) => l.trim() !== "");
const tail = lines.slice(-MAX_LINES).join("\n");
const why = result.error
  ? `could not run: ${result.error.message}`
  : `exit code ${result.status}`;

console.error(
  `Stop hook: \`pnpm check:quick\` failed (${why}). Do not finish the turn with a broken build: ` +
    `fix the errors below, or tell the developer why you cannot.\n\n${tail}`,
);
process.exit(2);
