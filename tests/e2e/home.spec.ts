// F1-06: the sections of the home, its headings and the loading of its images.
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { business } from "../../src/config/business";
import { quoteMessage } from "../../src/i18n/en";
import { smsHref, whatsappHref } from "../../src/lib/contact/links";
import { telHref } from "../../src/lib/contact/phone";

// Same rule as src/config/deploy-env.ts: without the variable, the build is a production one.
const production = (process.env["DEPLOY_ENV"] || "production") === "production";

test("home renders with Canadian English and its sections in order", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page).toHaveTitle(
    "House Cleaning in Langley, BC | Vero's Cleaning",
  );
  await expect(page.locator("html")).toHaveAttribute("lang", "en-CA");
  await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    "House cleaning in Langley that feels like fresh air",
  );
  const titles = await page
    .locator("main h2")
    .evaluateAll((all) =>
      all.map((h2) => (h2.textContent ?? "").replace(/\s+/g, " ").trim()),
    );
  expect(titles).toEqual([
    "Cleaning that fits your home",
    "Why Vero's",
    "How it works",
    "A home that feels calm",
    // Only sample reviews so far.
    ...(production ? [] : ["What clients say"]),
    "Langley and nearby",
    "Good to know",
    "Ready for a fresher home?",
  ]);
});

test("has one h1, no skipped heading level, and a name on every section", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveCount(1);
  for (const role of ["banner", "main", "contentinfo"] as const)
    await expect(page.getByRole(role)).toHaveCount(1);

  const levels = await page
    .locator("main :is(h1, h2, h3, h4, h5, h6)")
    .evaluateAll((all) => all.map(({ localName }) => Number(localName[1])));
  expect(levels[0]).toBe(1);
  levels.reduce((previous, level) => {
    expect(level).toBeLessThanOrEqual(previous + 1);
    return level;
  });

  const unnamed = await page
    .locator("main section")
    .evaluateAll((all) =>
      all
        .filter(
          (section) =>
            !document
              .getElementById(section.getAttribute("aria-labelledby") ?? "")
              ?.textContent?.trim(),
        )
        .map((section) => section.outerHTML.slice(0, 80)),
    );
  expect(unnamed).toEqual([]);
});

test("each service card leads to its page, from anywhere on it", async ({
  page,
}) => {
  await page.goto("/");
  const cards = page
    .getByRole("region", { name: "Cleaning that fits your home" })
    .getByRole("article");
  await expect(cards).toHaveCount(6);
  await cards.nth(1).click({ position: { x: 40, y: 40 } }); // on the image
  await expect(page).toHaveURL(/\/services\/deep-cleaning\/$/);
});

test.describe("images", () => {
  test("the hero comes first, and once; the rest are lazy", async ({
    page,
    browserName,
  }) => {
    const requests: string[] = [];
    page.on("request", (request) => {
      if (/\/hero\.[^/]+$/.test(request.url())) requests.push(request.url());
    });
    await page.goto("/", { waitUntil: "load" });

    const hero = page.locator("main img").first();
    await expect(hero).toHaveAttribute("fetchpriority", "high");
    await expect(hero).toHaveAttribute("loading", "eager");
    await expect(hero).toBeInViewport();
    await expect(hero).toHaveCSS("opacity", "1");
    await expect
      .poll(() =>
        hero.evaluate(
          (img: HTMLImageElement) => img.complete && img.currentSrc,
        ),
      )
      // Playwright's WebKit has no AVIF decoder. Safari does.
      .toMatch(browserName === "webkit" ? /\.(avif|webp)$/ : /\.avif$/);
    // A preload that does not match the <picture> would download it twice.
    expect(new Set(requests).size).toBe(1);

    const rest = await page.locator("main img").evaluateAll((all) =>
      all.slice(1).map((img) => ({
        loading: img.getAttribute("loading"),
        priority: img.getAttribute("fetchpriority"),
        sized: img.hasAttribute("width") && img.hasAttribute("height"),
        alt: img.hasAttribute("alt"),
      })),
    );
    expect(rest).toHaveLength(10);
    for (const image of rest)
      expect(image).toEqual({
        loading: "lazy",
        priority: null,
        sized: true,
        alt: true,
      });
  });

  test("the preload asks for what the <picture> will choose", async ({
    page,
  }) => {
    await page.goto("/");
    const preload = page.locator('head > link[rel="preload"][as="image"]');
    await expect(preload).toHaveCount(1);
    await expect(preload).toHaveAttribute("fetchpriority", "high");
    const source = page.locator("main picture source").first();
    for (const [link, picture] of [
      ["imagesrcset", "srcset"],
      ["imagesizes", "sizes"],
      ["type", "type"],
    ] as const)
      expect(await preload.getAttribute(link)).toBe(
        await source.getAttribute(picture),
      );
  });
});

test("the hero weighs what the budget allows", () => {
  // docs/quality/budgets.md: AVIF, 60 KB up to what a phone asks for and 120 KB at most.
  const html = readFileSync("dist/index.html", "utf8");
  const srcset = /imagesrcset="([^"]+)"/.exec(html)?.[1] ?? "";
  const files = srcset.split(", ").map((candidate) => {
    const [url = "", width = ""] = candidate.split(" ");
    return { width: parseInt(width), bytes: statSync(join("dist", url)).size };
  });
  expect(files.length).toBeGreaterThan(3);
  for (const { width, bytes } of files)
    expect(bytes, `${String(width)}w`).toBeLessThanOrEqual(
      (width <= 828 ? 60 : 120) * 1024,
    );
});

test("with 200 % text, no button is cut off", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/");
  await page.evaluate(() => {
    document.documentElement.style.setProperty("font-size", "200%");
  });
  // The sections clip what does not fit, so the page itself would not scroll.
  const cut = await page
    .locator("main :is(a, h1, h2, h3, p, summary)")
    .evaluateAll((all) =>
      all
        .filter(
          (el) =>
            el.getBoundingClientRect().right >
            document.documentElement.clientWidth,
        )
        .map((el) => el.textContent?.trim()),
    );
  expect(cut).toEqual([]);
});

test("the questions open one at a time, also with the keyboard", async ({
  page,
}) => {
  await page.goto("/");
  const questions = page.locator("main details");
  await expect(questions).toHaveCount(6);
  await questions.nth(0).locator("summary").click();
  await expect(questions.nth(0).locator("p")).toBeVisible();

  await questions.nth(1).locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(questions.nth(1).locator("p")).toBeVisible();
  await expect(questions.nth(0).locator("p")).toBeHidden();
});

test("the last section has the three quickest channels", async ({ page }) => {
  await page.goto("/");
  const band = page.getByRole("region", { name: "Ready for a fresher home?" });
  const hrefs = await band
    .getByRole("link")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(hrefs).toEqual([
    telHref(business.phoneE164),
    smsHref(business.phoneE164, quoteMessage()),
    whatsappHref(business.whatsappE164, quoteMessage()),
  ]);
});
