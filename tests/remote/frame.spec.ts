// Spec 001 AC-8 (T4, clickjacking): a page on another origin cannot frame the deployed site.
import { expect, test } from "@playwright/test";
import { authorizeAccess } from "./access";

// An origin we control only inside the browser: the page is served by route.fulfill.
const ATTACKER = "https://attacker.example/";

test("a cross-origin page cannot frame the site", async ({
  page,
  context,
  baseURL,
}) => {
  const target = new URL("/", baseURL ?? "").href;
  await authorizeAccess(context, target);
  await context.route(ATTACKER, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: `<!doctype html><title>attacker</title><iframe src="${target}" title="victim"></iframe>`,
    }),
  );

  // Positive control: the framed request really reached the site (not the Access login).
  const framed = page.waitForResponse((res) => res.url() === target);
  await page.goto(ATTACKER, { waitUntil: "load" });
  const response = await framed;
  expect(response.status(), "framed request served by the site").toBe(200);
  expect(response.headers()["content-security-policy"]).toContain(
    "frame-ancestors 'none'",
  );

  // The browser must refuse to render it.
  const frame = page.frames().find((f) => f !== page.mainFrame());
  const rendered = frame
    ? await frame
        .evaluate(() => document.querySelector("main") !== null)
        .catch(() => false)
    : false;
  expect(rendered, "site rendered inside a cross-origin frame").toBe(false);
});
