// Spec 001 FR-8 c, AC-13: supply-chain and configuration guarantees that must not regress (T1, T2, T6, T12).
import { describe, expect, it } from "vitest";
import gitignore from "../../.gitignore?raw";
import workspace from "../../pnpm-workspace.yaml?raw";
import wranglerText from "../../wrangler.jsonc?raw";

const workflows = import.meta.glob<string>("/.github/workflows/*.{yml,yaml}", {
  query: "?raw",
  import: "default",
  eager: true,
});

/** Strips // and /* comments (outside strings) and trailing commas from JSONC. */
function parseJsonc(source: string): unknown {
  let out = "";
  let inString = false;
  for (let i = 0; i < source.length; i++) {
    const char = source[i];
    const next = source[i + 1];
    if (inString) {
      out += char;
      if (char === "\\") out += source[++i] ?? "";
      else if (char === '"') inString = false;
    } else if (char === '"') {
      inString = true;
      out += char;
    } else if (char === "/" && next === "/") {
      while (i < source.length && source[i] !== "\n") i++;
      out += "\n";
    } else if (char === "/" && next === "*") {
      i = source.indexOf("*/", i + 2) + 1;
    } else {
      out += char;
    }
  }
  return JSON.parse(out.replace(/,(\s*[}\]])/g, "$1"));
}

describe("GitHub Actions workflows", () => {
  const entries = Object.entries(workflows);

  it("are all found", () => {
    expect(entries.map(([path]) => path.split("/").pop()).sort()).toEqual(
      expect.arrayContaining(["ci.yml", "deploy.yml", "scheduled.yml"]),
    );
  });

  it.each(entries)(
    "%s pins every action to a full commit SHA",
    (_path, text) => {
      const uses = [
        ...text.matchAll(/^\s*-?\s*uses:\s*["']?([^\s"'#]+)/gm),
      ].map((m) => m[1] ?? "");
      const unpinned = uses.filter(
        (ref) =>
          !ref.startsWith("./") &&
          !/^[\w.-]+\/[\w./-]+@[0-9a-f]{40}$/.test(ref),
      );
      expect(unpinned).toEqual([]);
    },
  );

  it.each(entries)("%s sets top-level permissions", (_path, text) => {
    expect(text).toMatch(/^permissions:/m);
  });
});

// ADR-0011: the build hides unverified data only if it is told that it is for production.
describe("DEPLOY_ENV", () => {
  const read = (name: string) =>
    (workflows[`/.github/workflows/${name}`] ?? "").replace(/\s+/g, " ");
  const main = "github.event_name == 'push' && github.ref == 'refs/heads/main'";

  it("is staging only in the run that deploys staging, and production in the rest", () => {
    const deploy = read("deploy.yml");
    expect(deploy).toContain(
      `deploy_env: \${{ ${main} && 'staging' || 'production' }}`,
    );
    expect(deploy).toContain(`name: staging needs: ci if: ${main} runs-on`);
  });

  it("reaches the build of ci.yml, without a default that could hide a mistake", () => {
    const ci = read("ci.yml");
    expect(ci).toMatch(
      /deploy_env: description: .+? type: string required: true/,
    );
    expect(ci).toContain(
      "DEPLOY_ENV: ${{ github.event_name == 'pull_request' && 'staging' || inputs.deploy_env }}",
    );
  });
});

describe("pnpm-workspace.yaml", () => {
  it("keeps the quarantine of at least 3 days", () => {
    const minutes = Number(/^minimumReleaseAge:\s*(\d+)/m.exec(workspace)?.[1]);
    expect(minutes).toBeGreaterThanOrEqual(4320);
  });

  it("keeps strictDepBuilds and an explicit allowBuilds list", () => {
    expect(workspace).toMatch(/^strictDepBuilds:\s*true\s*$/m);
    expect(workspace).toMatch(/^allowBuilds:\s*$/m);
  });
});

describe(".gitignore", () => {
  it("ignores env and dev-vars files", () => {
    const lines = gitignore.split(/\r?\n/).map((line) => line.trim());
    expect(lines).toEqual(
      expect.arrayContaining([".env", ".env.*", ".dev.vars", ".dev.vars.*"]),
    );
  });
});

describe("wrangler.jsonc", () => {
  const config = parseJsonc(wranglerText) as {
    main?: string;
    workers_dev?: boolean;
    preview_urls?: boolean;
    env?: Record<string, { main?: string }>;
  };

  it("keeps production off workers.dev and preview URLs (H5)", () => {
    expect(config.workers_dev).toBe(false);
    expect(config.preview_urls).toBe(false);
  });

  it("has no Worker script, so nothing is billable (T6)", () => {
    expect(config.main).toBeUndefined();
    for (const env of Object.values(config.env ?? {}))
      expect(env.main).toBeUndefined();
  });
});
