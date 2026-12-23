#!/usr/bin/env node
// Pre-commit secret scan (plan §7.1 T12). Runs gitleaks on the staged changes.
// Fails with a clear message if gitleaks is not installed.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";

const INSTALL_HELP = `
gitleaks is not installed, so the pre-commit secret scan cannot run.
Install it, open a new terminal and commit again:

  Windows:  winget install --id Gitleaks.Gitleaks -e
  macOS:    brew install gitleaks
  Linux:    https://github.com/gitleaks/gitleaks#installing

See README.md > Requirements. Do not skip this hook: it stops a secret
before it enters a commit. GitHub push protection only catches the token
formats it knows, at push time, when the secret is already in history.
`;

function findGitleaks() {
  const onPath = spawnSync("gitleaks", ["version"], { stdio: "ignore" });
  if (onPath.status === 0) return "gitleaks";

  // winget adds this folder to PATH, but terminals opened before the install do not see it.
  if (process.platform === "win32" && process.env.LOCALAPPDATA) {
    const winget = join(
      process.env.LOCALAPPDATA,
      "Microsoft",
      "WinGet",
      "Links",
      "gitleaks.exe",
    );
    if (existsSync(winget)) return winget;
  }
  return null;
}

const bin = findGitleaks();
if (!bin) {
  console.error(INSTALL_HELP);
  process.exit(1);
}

const result = spawnSync(
  bin,
  ["git", "--pre-commit", "--staged", "--redact", "--no-banner", "--verbose"],
  {
    stdio: "inherit",
  },
);

if (result.status !== 0) {
  console.error(
    "\ngitleaks found potential secrets in the staged changes. Commit aborted.",
  );
}
process.exit(result.status ?? 1);
