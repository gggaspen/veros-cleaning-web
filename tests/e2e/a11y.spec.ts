// Accessibility of every page in dist/, WCAG 2.2 AA plus axe's best practices (F1-03).
// axe cannot judge text over the header's glass: its tint is chosen for that (Header.astro).
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { distPagePaths } from "../../scripts/lib/dist-pages.mjs";
import { settled } from "../support/settled";

const TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];

/** axe takes seconds per page, so the pages are split between tests that run in parallel. */
const GROUPS = 8;
const pagesOf = (group: number) =>
  distPagePaths().filter((_, index) => index % GROUPS === group);

async function violations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(TAGS)
    .analyze();
  return violations.map(({ id, nodes }) => ({
    id,
    targets: nodes.map(({ target }) => target.join(" ")),
  }));
}

for (let group = 0; group < GROUPS; group++) {
  const name = `pages ${String(group + 1)}/${String(GROUPS)}`;

  test(`axe finds nothing (${name})`, async ({ page }) => {
    const paths = pagesOf(group);
    const { width } = page.viewportSize() ?? { width: 1280 };
    expect(paths.length).toBeGreaterThan(0);
    for (const path of paths) {
      await page.goto(path);
      // The whole page in the window: a button half behind the sticky bar looks too small to axe.
      const height = await page.evaluate(
        () => document.documentElement.scrollHeight,
      );
      await page.setViewportSize({ width, height });
      expect.soft(await violations(page), path).toEqual([]);
    }
  });

  // The menu exists below 64rem; the sheet has a phone and a desktop shape, both on one page.
  for (const { what, width, selector, dialogName } of [
    { what: "menu", width: 390, selector: "#menu-open", dialogName: "Menu" },
    {
      what: "contact sheet",
      width: 390,
      selector: "[data-open-contact]",
      dialogName: "Get a free quote",
    },
    {
      what: "contact modal",
      width: 1280,
      selector: "[data-open-contact]",
      dialogName: "Get a free quote",
    },
  ])
    test(`axe finds nothing with the ${what} open (${name})`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 });
      for (const path of pagesOf(group)) {
        await page.goto(path);
        const opener = page.locator(selector).filter({ visible: true }).first();
        // /dev/logo/ and /dev/styleguide/ do not use the layout.
        if (path.startsWith("/dev/") && (await opener.count()) === 0) continue;
        await opener.click();
        const dialog = page.getByRole("dialog", { name: dialogName });
        await expect(dialog).toBeVisible();
        // Contrast is only right once the panel has stopped moving.
        await settled(dialog);
        expect.soft(await violations(page), path).toEqual([]);
      }
    });
}

// The same on every page: one light page and the home are enough.
for (const path of ["/", "/services/deep-cleaning/"])
  test(`axe finds nothing with the list of services open (${path})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 844 });
    await page.goto(path);
    await page.locator(".services-menu summary").click();
    const list = page.locator(".services-menu ul");
    await expect(list).toBeVisible();
    await settled(list);
    expect(await violations(page)).toEqual([]);
  });
