// F1-01: the internal /dev/ pages never reach staging or production (ADR-0011).
import { describe, expect, it } from "vitest";
import { defaultDeployEnv } from "../../scripts/lib/deploy-env.mjs";
import { DEV_PAGES, devPagesEnabled } from "../../scripts/lib/dev-pages.mjs";
import { parseColourTokens } from "../../src/lib/design/contrast";
import styleguide from "../../src/dev/styleguide.astro?raw";
import tokensCss from "../../src/styles/tokens.css?raw";

const workflows = import.meta.glob<string>("/.github/workflows/*.{yml,yaml}", {
  query: "?raw",
  import: "default",
  eager: true,
});
const publicPages = Object.keys(
  import.meta.glob("/src/pages/**/*", { query: "?raw" }),
);

describe("dev pages", () => {
  it("are on in astro dev and off in a build, unless DEV_PAGES is exactly true", () => {
    expect(devPagesEnabled("dev", undefined)).toBe(true);
    expect(devPagesEnabled("build", undefined)).toBe(false);
    expect(devPagesEnabled("build", "")).toBe(false);
    expect(devPagesEnabled("build", "false")).toBe(false);
    expect(devPagesEnabled("build", "true")).toBe(true);
  });

  it("live under /dev/ and outside src/pages/", () => {
    for (const page of DEV_PAGES) {
      expect(page.pattern).toMatch(/^\/dev\//);
      expect(page.entrypoint).toMatch(/^\.\/src\/dev\//);
    }
    expect(publicPages.length).toBeGreaterThan(0);
    expect(publicPages.filter((path) => /\/pages\/dev\b/.test(path))).toEqual(
      [],
    );
  });

  it("are turned on only by the preview job of deploy.yml", () => {
    const setters = Object.entries(workflows).flatMap(([path, text]) =>
      [...text.matchAll(/^\s*DEV_PAGES:/gm)].map((match) => ({
        file: path.split("/").pop(),
        // The job a line belongs to: the last two-space key above it.
        job: [
          ...text.slice(0, match.index).matchAll(/^ {2}([\w-]+):\s*$/gm),
        ].at(-1)?.[1],
      })),
    );
    expect(setters).toEqual([{ file: "deploy.yml", job: "preview" }]);
  });
});

describe("DEPLOY_ENV", () => {
  it("is development only in astro dev: a build without it is a production one", () => {
    expect(defaultDeployEnv("dev")).toBe("development");
    for (const command of ["build", "preview", "sync"])
      expect(defaultDeployEnv(command)).toBe("production");
  });
});

describe("styleguide", () => {
  it("has a swatch rule for every colour token", () => {
    const missing = [...parseColourTokens(tokensCss).keys()].filter(
      (name) =>
        !styleguide.includes(`[data-bg="${name}"]`) ||
        !styleguide.includes(`[data-fg="${name}"]`),
    );
    expect(missing).toEqual([]);
  });
});
