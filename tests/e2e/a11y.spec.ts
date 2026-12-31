// Accessibility of every page in dist/, WCAG 2.2 AA plus axe's best practices (F1-03).
// axe cannot judge text over the header's glass: its tint is chosen for that (Header.astro).
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { distPagePaths } from "../../scripts/lib/dist-pages.mjs";

const TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];

/** axe takes seconds per page, so the pages are split between tests that run in parallel. */
const GROUPS = 3;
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
    expect(paths.length).toBeGreaterThan(0);
    for (const path of paths) {
      await page.goto(path);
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
        await dialog.evaluate((el) =>
          Promise.all(
            el.getAnimations({ subtree: true }).map((a) => a.finished),
          ),
        );
        expect.soft(await violations(page), path).toEqual([]);
      }
    });
}
