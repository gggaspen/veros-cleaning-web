// Spec 001 AC-9: the deployed home page works with both CSP halves (meta + header) over HTTPS.
import { expect, test } from "@playwright/test";
import { injectCanary, watchCsp } from "../support/csp";
import { authorizeAccess } from "./access";
import { GLOBAL_HEADERS } from "../../scripts/lib/security-policy.mjs";

test("home loads through Access with both policies and 0 violations", async ({
  page,
  context,
  baseURL,
}) => {
  await authorizeAccess(context, baseURL ?? "");
  const consoleErrors = await watchCsp(page);

  const response = await page.goto("/", { waitUntil: "networkidle" });
  expect(response?.status(), "not bounced to the Access login").toBe(200);
  expect(response?.headers()["content-security-policy"]).toBe(
    GLOBAL_HEADERS["Content-Security-Policy"],
  );
  await expect(
    page.locator('meta[http-equiv="content-security-policy" i]'),
  ).toHaveCount(1);
  await expect(page.locator("main")).toBeVisible();

  expect(await page.evaluate(() => window.__cspViolations)).toEqual([]);
  expect(consoleErrors).toEqual([]);

  // G3 with both policies active.
  expect(await injectCanary(page)).toBe(false);
});
