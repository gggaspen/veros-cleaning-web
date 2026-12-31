import { expect, test } from "@playwright/test";

test("home renders with Canadian English and a single h1", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle(
    "House Cleaning in Langley, BC | Vero's Cleaning",
  );
  await expect(page.locator("html")).toHaveAttribute("lang", "en-CA");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("main")).toBeVisible();
});
