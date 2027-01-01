// F1-01: the build that ships to staging and production has no internal page (ADR-0011).
// With DEV_PAGES=true (as in PR previews) the styleguide exists instead, and the security and
// font suites cover it too, since they visit every page in dist/.
import { expect, test } from "@playwright/test";
import { distPagePaths } from "../../scripts/lib/dist-pages.mjs";

const enabled = process.env["DEV_PAGES"] === "true";
const DEV_PATHS = [
  "/dev/content/",
  "/dev/layout/",
  "/dev/logo/",
  "/dev/styleguide/",
];

test("dist/ has /dev/ pages only when DEV_PAGES is on", () => {
  const found = distPagePaths().filter((path) => path.startsWith("/dev"));
  expect(found).toEqual(enabled ? DEV_PATHS : []);
});

for (const path of DEV_PATHS) {
  test(`${path} is only served when DEV_PAGES is on`, async ({ request }) => {
    const response = await request.get(path);
    expect(response.status()).toBe(enabled ? 200 : 404);
  });
}

test("the logo page draws every version in its colours, without horizontal scroll", async ({
  page,
}) => {
  test.skip(!enabled, "needs DEV_PAGES=true");
  await page.goto("/dev/logo/");
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  const logos = page.getByRole("img", { name: /^(New logo|Logo|Icon)/ });
  await expect(logos).toHaveCount(17);
  for (const logo of await logos.all()) {
    const box = await logo.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(16);
    expect(box?.height).toBeGreaterThanOrEqual(16);
  }
  const word = (name: string) =>
    page.getByRole("img", { name, exact: true }).locator(".word").first();
  await expect(word("Logo, stacked, navy")).toHaveCSS(
    "fill",
    "rgb(19, 37, 59)",
  );
  await expect(word("Logo, stacked, white")).toHaveCSS(
    "fill",
    "rgb(255, 255, 255)",
  );
});

test("the styleguide has no horizontal scroll, and keyboard focus is visible", async ({
  page,
}) => {
  test.skip(!enabled, "needs DEV_PAGES=true");
  await page.goto("/dev/styleguide/");
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);

  const button = page.getByRole("button", { name: "Default" }).first();
  // A key press first: :focus-visible only matches keyboard modality.
  await page.keyboard.press("Shift");
  await button.focus();
  await expect(button).toHaveCSS("outline-style", "solid");
  await expect(button).toHaveCSS("outline-width", "2px");
});
