#!/usr/bin/env node
// PostToolUse (Edit|Write): format the edited file with Prettier and run `eslint --fix` on it.
// If errors remain, exit 2: nothing is undone, but Claude receives the errors to fix (plan §11.3).
// Pure Node, no dependencies: it calls the project's own Prettier and ESLint binaries.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { extname, isAbsolute, join, relative, resolve } from "node:path";

const PRETTIER_EXT = new Set([
  ".ts",
  ".mts",
  ".cts",
  ".js",
  ".mjs",
  ".cjs",
  ".astro",
  ".json",
  ".md",
  ".css",
  ".yaml",
  ".yml",
  ".html",
]);
const ESLINT_EXT = new Set([
  ".ts",
  ".mts",
  ".cts",
  ".js",
  ".mjs",
  ".cjs",
  ".astro",
]);
const SKIP_DIRS = [
  "node_modules",
  "dist",
  ".astro",
  ".git",
  "playwright-report",
  "test-results",
];

async function readStdin() {
  let data = "";
  for await (const chunk of process.stdin) data += chunk;
  return data;
}

let input;
try {
  input = JSON.parse(await readStdin());
} catch {
  process.exit(0);
}

const projectDir = resolve(
  process.env.CLAUDE_PROJECT_DIR || input?.cwd || process.cwd(),
);
const rawPath = input?.tool_input?.file_path;
if (typeof rawPath !== "string" || rawPath === "") process.exit(0);

const file = isAbsolute(rawPath)
  ? resolve(rawPath)
  : resolve(projectDir, rawPath);
const rel = relative(projectDir, file);

// Only files inside the project, outside generated folders, that still exist.
if (rel.startsWith("..") || isAbsolute(rel)) process.exit(0);
if (SKIP_DIRS.some((dir) => rel.split(/[\\/]/).includes(dir))) process.exit(0);
if (!existsSync(file)) process.exit(0);

const ext = extname(file).toLowerCase();
const problems = [];

function run(bin, args) {
  const binPath = join(projectDir, bin);
  if (!existsSync(binPath)) {
    return { skipped: `${bin} not found (run pnpm install)` };
  }
  return spawnSync(process.execPath, [binPath, ...args], {
    cwd: projectDir,
    encoding: "utf8",
    timeout: 60_000,
  });
}

if (PRETTIER_EXT.has(ext)) {
  const r = run("node_modules/prettier/bin/prettier.cjs", [
    "--write",
    "--ignore-unknown",
    "--log-level",
    "warn",
    rel,
  ]);
  if (r.skipped) problems.push(`Prettier skipped: ${r.skipped}`);
  else if (r.status !== 0)
    problems.push(`Prettier failed on ${rel}:\n${r.stderr || r.stdout}`);
}

if (ESLINT_EXT.has(ext)) {
  const r = run("node_modules/eslint/bin/eslint.js", [
    "--fix",
    "--no-warn-ignored",
    rel,
  ]);
  if (r.skipped) problems.push(`ESLint skipped: ${r.skipped}`);
  else if (r.status !== 0)
    problems.push(`ESLint errors remain in ${rel}:\n${r.stdout || r.stderr}`);
}

if (problems.length > 0) {
  console.error(
    `format-and-lint: the file was saved, but fix these before moving on:\n\n${problems.join("\n\n")}`,
  );
  process.exit(2);
}
process.exit(0);
