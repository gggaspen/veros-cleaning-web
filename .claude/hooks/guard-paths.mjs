#!/usr/bin/env node
// PreToolUse (Edit|Write): block edits to secrets and to the lockfile.
// Exit 2 blocks the tool call and shows stderr to Claude (plan §11.3).
// Pure Node, no dependencies.
import { basename } from "node:path";

const RULES = [
  {
    test: (name) => name.startsWith(".env"),
    reason:
      "secret files (.env*) are off-limits. Ask the developer to edit it; never read or write secrets.",
  },
  {
    test: (name) => name.startsWith(".dev.vars"),
    reason:
      "secret files (.dev.vars) are off-limits. Ask the developer to edit it; never read or write secrets.",
  },
  {
    test: (name) => name === "pnpm-lock.yaml",
    reason:
      "pnpm-lock.yaml is generated. Change package.json and run pnpm (ask before adding dependencies).",
  },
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
  process.exit(0); // Not a hook payload: nothing to guard.
}

const filePath = input?.tool_input?.file_path;
if (typeof filePath !== "string" || filePath === "") process.exit(0);

const name = basename(filePath.replaceAll("\\", "/")).toLowerCase();
const rule = RULES.find((r) => r.test(name));

if (rule) {
  console.error(
    `Blocked by .claude/hooks/guard-paths.mjs: ${filePath} — ${rule.reason}`,
  );
  process.exit(2);
}
process.exit(0);
