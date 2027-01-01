// F1-05: the badge that lists the sample data, on every site but production.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { distPagePaths } from "../../scripts/lib/dist-pages.mjs";

// Same rule as src/config/deploy-env.ts: without the variable, the build is a production one.
const production = (process.env["DEPLOY_ENV"] || "production") === "production";

const badge = (page: Page) =>
  page.getByRole("complementary", { name: "Sample data" });

/** How many the guard of the production deploy finds. */
function guardCount(): number {
  const { stdout } = spawnSync("node", ["scripts/check-placeholders.mjs"], {
    encoding: "utf8",
  });
  return Number(/(\d+) values to confirm/.exec(stdout)?.[1] ?? 0);
}

test("every page has the badge, except in production", () => {
  // The logo page and the styleguide do not use the layout.
  const pages = distPagePaths().filter(
    (path) => !/^\/dev\/(logo|styleguide)\//.test(path),
  );
  expect(pages.length).toBeGreaterThan(0);
  for (const path of pages) {
    const html = readFileSync(join("dist", path, "index.html"), "utf8");
    expect(html.includes("data-placeholder-count"), path).toBe(!production);
  }
});

for (const { name, viewport } of [
  { name: "phone", viewport: { width: 390, height: 664 } },
  { name: "small phone", viewport: { width: 320, height: 568 } },
  { name: "phone held sideways", viewport: { width: 844, height: 390 } },
  { name: "desktop", viewport: { width: 1280, height: 720 } },
])
  test(`the badge lists what the guard finds, clear of the action bar (${name})`, async ({
    page,
  }) => {
    test.skip(production, "production has no badge");
    await page.setViewportSize(viewport);
    await page.goto("/");

    const count = guardCount();
    const summary = badge(page).locator("summary");
    await expect(summary).toHaveText(`Sample data: ${String(count)}`);

    const bar = page.getByRole("navigation", { name: "Quick contact" });
    const header = page.getByRole("banner");
    const expectClear = async (part: Locator) => {
      const box = await part.boundingBox();
      if (!box) throw new Error("Nothing to measure");
      const top = (await header.boundingBox()) ?? { y: 0, height: 0 };
      // Desktop has no action bar.
      const bottom = (await bar.isVisible()) ? await bar.boundingBox() : null;
      expect(box.y).toBeGreaterThanOrEqual(top.y + top.height);
      expect(box.y + box.height).toBeLessThanOrEqual(
        bottom?.y ?? viewport.height,
      );
      expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
    };
    await expectClear(badge(page));

    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(badge(page).locator("[data-placeholder]")).toHaveCount(count);
    const list = page.getByRole("region", { name: "Data to confirm" });
    await expect(list).toBeVisible();
    await expectClear(list);

    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id }) => id)).toEqual([]);
  });
