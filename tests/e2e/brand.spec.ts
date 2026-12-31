// F1-02: icons, web manifest and the base share image are linked, served and the right size.
import { expect, test } from "@playwright/test";

test("the home links its icons and manifest, and they load", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const links = {
    'link[rel="icon"]': "/favicon.svg",
    'link[rel="apple-touch-icon"]': "/apple-touch-icon.png",
    'link[rel="manifest"]': "/site.webmanifest",
  };
  for (const [selector, href] of Object.entries(links)) {
    await expect(page.locator(selector)).toHaveAttribute("href", href);
    expect((await request.get(href)).status()).toBe(200);
  }
  const manifest = (await (await request.get("/site.webmanifest")).json()) as {
    icons: { src: string }[];
  };
  expect(manifest.icons.length).toBeGreaterThan(0);
  for (const { src } of manifest.icons)
    expect((await request.get(src)).status()).toBe(200);
});

for (const [src, width, height] of [
  ["/apple-touch-icon.png", 180, 180],
  ["/og/default.png", 1200, 630],
] as const) {
  test(`${src} is ${String(width)}x${String(height)}`, async ({ page }) => {
    await page.goto("/");
    const size = await page.evaluate(async (url) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      return [image.naturalWidth, image.naturalHeight];
    }, src);
    expect(size).toEqual([width, height]);
  });
}
