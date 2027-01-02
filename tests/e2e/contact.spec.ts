// F1-04: contact links, contact sheet, action bar, copy button and hidden email.
// Runs on an iPhone, on a Pixel (project chromium-pixel) and on desktop Chromium.
import { readdirSync, readFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { distPagePaths } from "../../scripts/lib/dist-pages.mjs";
import { business } from "../../src/config/business";
import { quoteMessage } from "../../src/i18n/en";
import { smsHref, whatsappHref } from "../../src/lib/contact/links";
import { telHref } from "../../src/lib/contact/phone";
import { settled } from "../support/settled";

const DESKTOP = { width: 1280, height: 800 };
const PATHS = ["/", "/services/", "/about/"];

const bar = (page: Page) =>
  page.getByRole("navigation", { name: "Quick contact" });
const sheet = (page: Page) =>
  page.getByRole("dialog", { name: "Get a free quote" });
const banner = (page: Page) => page.getByRole("banner");

/**
 * Where the clicks on tel:, sms:, mailto: and wa.me links would go. The navigation is cancelled:
 * no browser under test has an app for them. On `window`, so the page's own handlers run first.
 */
async function recordLinks(page: Page) {
  await page.addInitScript(() => {
    const opened: string[] = [];
    Object.assign(window, { opened });
    window.addEventListener("click", (event) => {
      const link = (event.target as Element).closest("a");
      if (!link || link.origin === location.origin) return;
      event.preventDefault();
      opened.push(link.href);
    });
  });
  return () =>
    page.evaluate(() => (window as unknown as { opened: string[] }).opened);
}

const SERVICES = readdirSync("src/content/services").map((file) => {
  const { title } = JSON.parse(
    readFileSync(`src/content/services/${file}`, "utf8"),
  ) as { title: string };
  return [file.replace(".json", ""), title] as const;
});

/** Taps on touch screens, clicks elsewhere. */
const press = (target: Locator, hasTouch: boolean) =>
  hasTouch ? target.tap() : target.click();

test.describe("on a phone", () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, "phones only");
  });

  for (const path of PATHS) {
    test(`from ${path}: call or text in one tap`, async ({ page }) => {
      const opened = await recordLinks(page);
      await page.goto(path);
      await bar(page).getByRole("link", { name: "Call" }).tap();
      await bar(page).getByRole("link", { name: "Text" }).tap();
      expect(await opened()).toEqual([
        telHref(business.phoneE164),
        smsHref(business.phoneE164, quoteMessage()),
      ]);
    });

    test(`from ${path}: WhatsApp or email in two taps`, async ({ page }) => {
      const opened = await recordLinks(page);
      await page.goto(path);
      const quote = bar(page).getByRole("link", { name: "Quote" });

      await quote.tap();
      await sheet(page).getByRole("link", { name: "WhatsApp" }).tap();
      await sheet(page).getByRole("button", { name: "Close" }).tap();
      await expect(sheet(page)).toBeHidden();

      await quote.tap();
      await sheet(page).getByRole("link", { name: "Email" }).tap();
      const [whatsapp, email] = await opened();
      expect(whatsapp).toBe(
        whatsappHref(business.whatsappE164, quoteMessage()),
      );
      expect(email).toBe(
        `mailto:${business.email}?subject=Quote%20request%3A%20house%20cleaning`,
      );
    });
  }

  test("from every service page, the messages name the service", async ({
    page,
  }) => {
    const opened = await recordLinks(page);
    for (const [id, service] of SERVICES) {
      await page.goto(`/services/${id}/`);
      const message = quoteMessage({ service });
      expect(message).toContain(service);
      await bar(page).getByRole("link", { name: "Text" }).tap();
      await bar(page).getByRole("link", { name: "Quote" }).tap();
      await sheet(page).getByRole("link", { name: "WhatsApp" }).tap();
      await sheet(page).getByRole("link", { name: "Email" }).tap();
      expect(await opened()).toEqual([
        smsHref(business.phoneE164, message),
        whatsappHref(business.whatsappE164, message),
        `mailto:${business.email}?subject=${encodeURIComponent(`Quote request: ${service}`)}`,
      ]);
    }
  });

  test("the bar has big targets and never covers the footer", async ({
    page,
  }) => {
    await page.goto("/");
    for (const link of await bar(page).getByRole("link").all()) {
      const box = await link.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(48);
      expect(box?.width).toBeGreaterThanOrEqual(48);
    }
    const edges = () =>
      page.evaluate(() => {
        const rect = (selector: string) =>
          document.querySelector(selector)?.getBoundingClientRect();
        return {
          footer: rect("footer")?.bottom ?? NaN,
          barTop: rect(".action-bar")?.top ?? NaN,
          barBottom: rect(".action-bar")?.bottom ?? NaN,
          window: document.documentElement.clientHeight,
        };
      });
    const top = await edges();
    expect(top.barBottom).toBeCloseTo(top.window, 0);
    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });
    await expect
      .poll(async () => {
        const { footer, barTop } = await edges();
        return footer - barTop;
      })
      .toBeLessThanOrEqual(0.5);
  });
});

test.describe("action bar", () => {
  test("nothing that gets the focus is under it", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === "webkit", "WebKit does not Tab to links");
    await page.setViewportSize({ width: 390, height: 500 });
    await page.goto("/services/");
    const last = bar(page).getByRole("link").last();
    const covered = () =>
      page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const { left, top, width, height } = el.getBoundingClientRect();
        const hit = document.elementFromPoint(
          left + width / 2,
          top + height / 2,
        );
        return !hit || !(el.contains(hit) || hit.contains(el))
          ? el.outerHTML.slice(0, 120)
          : "";
      });
    for (const key of ["Tab", "Shift+Tab"]) {
      let steps = 0;
      for (; steps < 40; steps++) {
        await page.keyboard.press(key);
        expect(await covered(), key).toBe("");
        const done = key === "Tab" ? last : page.locator(".skip-link");
        if (await done.evaluate((el) => el === document.activeElement)) break;
      }
      expect(steps, key).toBeLessThan(40);
    }
  });

  test("gives way to the full header from 64rem, and fits from 320 px", async ({
    page,
  }) => {
    await page.goto("/");
    for (const width of [320, 390, 844, 1023]) {
      await page.setViewportSize({ width, height: 700 });
      await expect(bar(page)).toBeVisible();
      const spills = await bar(page)
        .getByRole("link")
        .evaluateAll((links) =>
          links
            .filter((a) => a.scrollWidth > a.clientWidth)
            .map((a) => a.textContent),
        );
      expect(spills, `${String(width)} px`).toEqual([]);
    }
    await page.setViewportSize(DESKTOP);
    await expect(bar(page)).toBeHidden();
  });
});

test.describe("contact sheet", () => {
  test("shows every channel and the reply time", async ({ page, hasTouch }) => {
    await page.goto("/");
    await press(
      page.locator("[data-open-contact]").filter({ visible: true }).first(),
      hasTouch,
    );
    await expect(sheet(page)).toContainText(business.responseTime);
    await expect(sheet(page).getByRole("link")).toHaveText([
      /^\s*Call\s*\(604\) 555-0123\s*$/,
      /^\s*Text/,
      /^\s*WhatsApp/,
      /^\s*Email/,
      /^\s*Instagram/,
    ]);
  });

  test("holds the focus, and Escape gives it back", async ({
    page,
    browserName,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/");
    const quote = banner(page).getByRole("link", { name: "Get a free quote" });
    await quote.focus();
    await page.keyboard.press("Enter");
    await expect(sheet(page)).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
    await expect(
      sheet(page).getByRole("button", { name: "Close" }),
    ).toBeFocused();

    const visited = new Set<string>();
    for (const key of ["Tab", "Shift+Tab"])
      for (let i = 0; i < 9; i++) {
        await page.keyboard.press(key);
        const place = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body || el === document.documentElement)
            return "browser";
          return el.closest("#contact-sheet")
            ? (el.getAttribute("data-event") ??
                el.getAttribute("aria-label") ??
                "sheet")
            : `outside: ${el.outerHTML.slice(0, 80)}`;
        });
        expect(place).not.toMatch(/^outside/);
        visited.add(place);
      }
    if (browserName !== "webkit")
      expect([...visited]).toEqual(
        expect.arrayContaining([
          "Close",
          "contact_call",
          "Copy phone number",
          "contact_sms",
          "contact_whatsapp",
          "contact_email",
          "social_click",
        ]),
      );

    await page.keyboard.press("Escape");
    await expect(sheet(page)).toBeHidden();
    await expect(quote).toBeFocused();
  });

  test("opens from the menu, which closes first, and returns to its button", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 700 });
    await page.goto("/");
    const menuButton = page.getByRole("button", { name: "Open menu" });
    await menuButton.click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await menu.getByRole("link", { name: "Get a free quote" }).click();
    await expect(menu).toBeHidden();
    await expect(sheet(page)).toBeVisible();
    await expect(
      sheet(page).getByRole("button", { name: "Close" }),
    ).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(sheet(page)).toBeHidden();
    await expect(menuButton).toBeFocused();
  });

  test("gives the focus to the content if its link is gone (rotation)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/");
    await bar(page).getByRole("link", { name: "Quote" }).click();
    await expect(sheet(page)).toBeVisible();
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.keyboard.press("Escape");
    await expect(sheet(page)).toBeHidden();
    await expect(page.locator("main")).toBeFocused();
  });

  for (const [shape, viewport] of [
    ["a bottom sheet on phones", { width: 390, height: 700 }],
    ["a centred modal on desktop", DESKTOP],
    ["a modal that fits a phone held sideways", { width: 844, height: 390 }],
  ] as const)
    test(`is ${shape}, and a click outside closes it`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/");
      await page
        .locator("[data-open-contact]")
        .filter({ visible: true })
        .first()
        .click();
      await settled(sheet(page));
      const box = await sheet(page).boundingBox();
      if (!box) throw new Error("the sheet has no box");
      expect(box.y).toBeGreaterThan(0);
      const { width, height } = viewport;
      if (width < 640) {
        // Less the reserved scrollbar.
        expect(box.width).toBeGreaterThan(width - 20);
        expect(box.y + box.height).toBeCloseTo(height, 0);
      } else {
        // The reserved scrollbar can move the centre a few pixels.
        expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(10);
        expect(Math.abs(box.y + box.height / 2 - height / 2)).toBeLessThan(2);
      }
      // Everything can be reached by scrolling inside the sheet.
      const lastChannel = sheet(page).getByRole("link").last();
      await lastChannel.scrollIntoViewIfNeeded();
      await expect(lastChannel).toBeInViewport({ ratio: 0.9 });
      await page.mouse.click(5, 5);
      await expect(sheet(page)).toBeHidden();
    });

  test("with reduced motion it appears at once", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page
      .locator("[data-open-contact]")
      .filter({ visible: true })
      .first()
      .click();
    await expect(sheet(page)).toBeVisible();
    // Hover colours may still fade (motion.css): the pointer is over the sheet.
    expect(
      await sheet(page).evaluate((el) =>
        el
          .getAnimations({ subtree: true })
          .map((animation) => (animation as CSSTransition).transitionProperty)
          .filter((property) => property !== "color"),
      ),
    ).toEqual([]);
  });

  test("uses the service and the area of the page", async ({ page }) => {
    test.skip(process.env["DEV_PAGES"] !== "true", "needs DEV_PAGES=true");
    await page.goto("/dev/layout/");
    const message = quoteMessage({ service: "Deep Cleaning", area: "Surrey" });
    await expect(page.locator('[href^="sms:"]').first()).toHaveAttribute(
      "href",
      smsHref(business.phoneE164, message),
    );
    await expect(page.locator('[href*="wa.me"]')).toHaveAttribute(
      "href",
      whatsappHref(business.whatsappE164, message),
    );
    await expect(
      page.locator("#contact-sheet [data-email-subject]"),
    ).toHaveAttribute(
      "data-email-subject",
      "Quote request: Deep Cleaning in Surrey",
    );
  });
});

test("on a desktop, the last section of a service page names the service", async ({
  page,
}) => {
  await page.setViewportSize(DESKTOP);
  await page.goto("/services/deep-cleaning/");
  const message = quoteMessage({ service: "Deep Cleaning" });
  const hrefs = await page
    .getByRole("region", { name: "Ready for a fresher home?" })
    .getByRole("link")
    .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
  expect(hrefs).toEqual([
    telHref(business.phoneE164),
    smsHref(business.phoneE164, message),
    whatsappHref(business.whatsappE164, message),
  ]);
});

test("without JavaScript, the quote and email links go to the contact page", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/");
  await page
    .locator("[data-open-contact]")
    .filter({ visible: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/contact\/$/);
  await expect(page.locator("footer [data-email-user]")).toHaveAttribute(
    "href",
    "/contact/",
  );
  await expect(page.locator("[data-copy]").first()).toBeHidden();
  await context.close();
});

test("the footer email appears when it is clicked", async ({ page }) => {
  const opened = await recordLinks(page);
  await page.goto("/");
  const link = page.getByRole("contentinfo").locator("[data-email-user]");
  await expect(link).toHaveText(/Email us/);
  await link.click();
  await expect(link).toHaveText(business.email);
  expect((await opened())[0]).toMatch(`mailto:${business.email}?subject=`);
});

test("large text and 400 % zoom leave room to read", async ({ page }) => {
  await recordLinks(page);
  await page.setViewportSize({ width: 320, height: 256 });
  await page.goto("/");
  await expect(bar(page)).not.toBeInViewport();

  // Same as the browser's 200 % text size, for everything in rem.
  await page.setViewportSize({ width: 390, height: 800 });
  await page.evaluate(() => {
    document.documentElement.style.setProperty("font-size", "200%");
  });
  await expect(page.locator("html")).toHaveCSS("font-size", "32px");
  const email = page.getByRole("contentinfo").locator("[data-email-user]");
  await email.click();
  await expect(email).toHaveText(business.email);
  const spill = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(spill).toBeLessThanOrEqual(0);
});

test.describe("copy button", () => {
  test.use({ viewport: DESKTOP });

  test("is next to the number, copies it and says so", async ({
    page,
    context,
    browserName,
  }) => {
    if (browserName === "chromium")
      await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    // WebKit has no permission to grant: there, only the message is checked.
    await page.goto("/");
    await expect(
      banner(page).getByRole("link", { name: "Call (604) 555-0123" }),
    ).toBeVisible();
    const check = async (place: Locator) => {
      const button = place.getByRole("button", { name: "Copy phone number" });
      const status = place.getByRole("status");
      await expect(status).toBeEmpty();
      await button.click();
      await expect(status).toHaveText("Copied (604) 555-0123");
      await expect(status).toBeInViewport({ ratio: 1 });
      if (browserName === "chromium") {
        expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
          "(604) 555-0123",
        );
        await page.evaluate(() => navigator.clipboard.writeText(""));
      }
      await expect(status).toBeEmpty();
    };
    await check(banner(page));
    await banner(page).getByRole("link", { name: "Get a free quote" }).click();
    await check(sheet(page));
  });

  test("shows the number when the browser does not let it copy", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", { value: undefined });
    });
    await page.goto("/");
    await banner(page)
      .getByRole("button", { name: "Copy phone number" })
      .click();
    await expect(banner(page).getByRole("status")).toHaveText(
      "Could not copy (604) 555-0123",
    );
  });
});

test("every contact link of every page is marked for analytics", async ({
  page,
}) => {
  const EVENTS = [
    ['a[href^="tel:"]', "contact_call"],
    ['a[href^="sms:"]', "contact_sms"],
    ['a[href*="wa.me/"]', "contact_whatsapp"],
    ["a[data-email-user]", "contact_email"],
    ["[data-open-contact]", "contact_sheet_open"],
    ['a[href*="instagram.com"], a[href*="facebook.com"]', "social_click"],
  ] as const;
  for (const path of distPagePaths()) {
    // /dev/logo/ and /dev/styleguide/ do not use the layout.
    if (/^\/dev\/(logo|styleguide)\//.test(path)) continue;
    await page.goto(path);
    for (const [selector, event] of EVENTS) {
      const found = await page
        .locator(selector)
        .evaluateAll((links) => links.map((a) => a.getAttribute("data-event")));
      expect(found.length, `${path} ${event}`).toBeGreaterThan(0);
      expect(new Set(found), `${path} ${event}`).toEqual(new Set([event]));
    }
  }
});
