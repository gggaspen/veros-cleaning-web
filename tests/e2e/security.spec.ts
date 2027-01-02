// Spec 001 FR-8 b and g: the meta CSP on the local production build (`astro preview` sends no
// headers, so only the meta policy is active here; the header half is checked after deploy).
// Runs on Chromium, WebKit and Firefox (project firefox-security).
import { expect, test, type Page } from "@playwright/test";
import { injectCanary, watchCsp } from "../support/csp";
import { distPagePaths } from "../../scripts/lib/dist-pages.mjs";
import { cspProblems, parseCsp } from "../../scripts/lib/security-policy.mjs";

/** Static checks on the HTML as served, parsed by the browser (not the live DOM). */
async function inspectHtml(page: Page, html: string) {
  return page.evaluate((source) => {
    const doc = new DOMParser().parseFromString(source, "text/html");
    const metas = [
      ...doc.querySelectorAll('meta[http-equiv="content-security-policy" i]'),
    ];
    const jsTypes = ["", "module", "text/javascript", "application/javascript"];
    const isExecutable = (el: Element) =>
      (el.localName === "script" &&
        jsTypes.includes(
          (el.getAttribute("type") ?? "").trim().toLowerCase(),
        )) ||
      el.localName === "style" ||
      (el.localName === "link" &&
        (el.getAttribute("rel") ?? "")
          .toLowerCase()
          .split(/\s+/)
          .includes("stylesheet"));
    const beforeMeta: string[] = [];
    for (const el of doc.querySelectorAll("*")) {
      if (el === metas[0]) break;
      if (isExecutable(el)) beforeMeta.push(el.outerHTML.slice(0, 80));
    }
    const styleAttrs = [...doc.querySelectorAll("[style]")].map(
      (el) => el.localName,
    );
    const handlers = [...doc.querySelectorAll("*")].flatMap((el) =>
      el
        .getAttributeNames()
        .filter((name) => name.startsWith("on"))
        .map((name) => `${el.localName}[${name}]`),
    );
    return {
      policies: metas.map((m) => m.getAttribute("content") ?? ""),
      beforeMeta,
      styleAttrs,
      handlers,
    };
  }, html);
}

test("every built page has one valid meta CSP, first, and no CSP violation", async ({
  page,
}) => {
  test.slow(); // one test for the whole site
  const paths = distPagePaths();
  expect(paths.length).toBeGreaterThan(0);
  const consoleErrors = await watchCsp(page);

  for (const path of paths) {
    await test.step(path, async () => {
      const response = await page.goto(path, { waitUntil: "load" });
      expect(response?.ok(), `${path} status`).toBe(true);
      // Asked for again: Playwright cannot always decode the body of a page in Firefox.
      const html = await (await page.request.get(path)).text();
      const found = await inspectHtml(page, html);

      // AC-1: exactly one meta, FR-1 policy, origins within FR-7.
      expect(found.policies, `${path}: CSP metas`).toHaveLength(1);
      const policy = found.policies[0] ?? "";
      expect(
        parseCsp(policy).get("default-src"),
        `${path}: default-src`,
      ).toEqual(["'self'"]);
      expect(cspProblems(policy, { side: "meta" }), `${path}: policy`).toEqual(
        [],
      );

      // AC-4 (G1): nothing executable precedes the policy.
      expect(found.beforeMeta, `${path}: before the CSP meta`).toEqual([]);

      // FR-2: no style attributes, no inline event handlers.
      expect(found.styleAttrs, `${path}: style="" attributes`).toEqual([]);
      expect(found.handlers, `${path}: inline handlers`).toEqual([]);

      // AC-2: zero violations once the page has loaded.
      await page.waitForLoadState("networkidle");
      const violations = await page.evaluate(() => window.__cspViolations);
      expect(violations, `${path}: violations`).toEqual([]);
    });
  }
  expect(consoleErrors, "CSP console errors").toEqual([]);
});

test("an injected inline script does not run (G3 canary)", async ({ page }) => {
  await watchCsp(page);
  await page.goto("/");
  const ran = await injectCanary(page);

  // AC-3: blocked, and reported. A missing or broken policy fails here instead of passing
  // the "0 violations" test above by accident.
  await expect
    .poll(() =>
      page.evaluate(() => window.__cspViolations.map((v) => v.directive)),
    )
    .toContainEqual(expect.stringMatching(/^script-src/));
  expect(ran).toBe(false);
});

test("no page sets a cookie or stores more than the visit flag (FR-8 g)", async ({
  page,
  context,
}) => {
  test.slow();
  for (const path of distPagePaths()) {
    await page.goto(path, { waitUntil: "networkidle" });
    // The only client storage of the site: the flag of BaseLayout.astro (F1-07). A constant,
    // never sent, gone with the tab.
    const stored = await page.evaluate(() => ({
      local: { ...localStorage },
      session: { ...sessionStorage },
    }));
    expect(stored.local, path).toEqual({});
    expect({ visited: "1" }, path).toMatchObject(stored.session);
  }
  // AC-12
  expect(await context.cookies()).toEqual([]);
});
