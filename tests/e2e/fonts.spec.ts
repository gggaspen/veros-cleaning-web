// F1-01: self-hosted fonts within the budget of plan §10.4.
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { distPagePaths } from "../../scripts/lib/dist-pages.mjs";

const MAX_BYTES = 90 * 1024;
const MAX_PRELOADS = 2;

test("the built fonts weigh 90 KB or less", () => {
  const fonts = readdirSync("dist", { recursive: true, encoding: "utf8" })
    .filter((file) => /\.(woff2?|ttf|otf)$/.test(file))
    .map((file) => statSync(join("dist", file)).size);
  expect(fonts.length).toBeGreaterThan(0);
  expect(fonts.reduce((sum, size) => sum + size, 0)).toBeLessThanOrEqual(
    MAX_BYTES,
  );
});

test("every page preloads at most 2 fonts, and the CSS uses those same files", async ({
  page,
}) => {
  for (const path of distPagePaths()) {
    await test.step(path, async () => {
      await page.goto(path, { waitUntil: "load" });
      const { preloads, faces } = await page.evaluate(async () => {
        await document.fonts.ready;
        const links = document.querySelectorAll<HTMLLinkElement>(
          'link[rel="preload"][as="font"]',
        );
        // Every url() of the @font-face rules, resolved against its stylesheet.
        const urls = [...document.styleSheets].flatMap((sheet) =>
          [...sheet.cssRules]
            .filter((rule) => rule instanceof CSSFontFaceRule)
            .flatMap((rule) =>
              [...rule.cssText.matchAll(/url\("?([^")]+)"?\)/g)].map(
                (m) => new URL(m[1] ?? "", sheet.href ?? document.baseURI).href,
              ),
            ),
        );
        return { preloads: [...links].map((link) => link.href), faces: urls };
      });
      expect(preloads.length).toBeGreaterThan(0);
      expect(preloads.length).toBeLessThanOrEqual(MAX_PRELOADS);
      // A different URL would download the font twice.
      for (const href of preloads) expect(faces).toContain(href);
    });
  }
});

test("the text renders in Manrope", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" });
  const loaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts]
      .filter((face) => face.status === "loaded")
      .map((face) => face.family.replaceAll('"', ""));
  });
  expect(loaded).toContain("Manrope");
});
