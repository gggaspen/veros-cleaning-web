// F1-01: the build that ships to staging and production has no internal page (ADR-0011).
// With DEV_PAGES=true (as in PR previews) the styleguide exists instead, and the security and
// font suites cover it too, since they visit every page in dist/.
import { expect, test } from "@playwright/test";
import { distPagePaths } from "../../scripts/lib/dist-pages.mjs";

const enabled = process.env["DEV_PAGES"] === "true";

test("dist/ has /dev/ pages only when DEV_PAGES is on", () => {
  const found = distPagePaths().filter((path) => path.startsWith("/dev"));
  expect(found).toEqual(enabled ? ["/dev/styleguide/"] : []);
});

test("the styleguide is only served when DEV_PAGES is on", async ({
  request,
}) => {
  const response = await request.get("/dev/styleguide/");
  expect(response.status()).toBe(enabled ? 200 : 404);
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
