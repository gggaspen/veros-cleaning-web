// F1-03: metadata, navigation, keyboard path, mobile menu and compact header.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { distPagePaths } from "../../scripts/lib/dist-pages.mjs";
import { business } from "../../src/config/business";

const PHONE = { width: 390, height: 600 };
/** Short enough for every page to scroll. */
const DESKTOP = { width: 1280, height: 400 };

const opener = (page: Page) => page.getByRole("button", { name: "Open menu" });
const menu = (page: Page) => page.getByRole("dialog", { name: "Menu" });

/** Safari's Tab skips links by default, and Playwright's WebKit has no way to change that. */
const NO_LINK_TABBING = "WebKit does not Tab to links";

/** Accessible name (roughly) of the focused element. */
const focusedName = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement;
    return (el?.getAttribute("aria-label") ?? el?.textContent ?? "")
      .replace(/\s+/g, " ")
      .trim();
  });

test.describe("content", () => {
  test("SeoHead writes the page's own metadata, with absolute URLs", async ({
    page,
  }) => {
    const descriptions = new Set<string | null>();
    for (const path of ["/", "/services/"]) {
      await page.goto(path);
      const content = (selector: string) =>
        page.locator(`head > ${selector}`).getAttribute("content");
      await expect(page).toHaveTitle(/^.{1,40} \| Vero's Cleaning$/);
      const canonical = await page
        .locator('head > link[rel="canonical"]')
        .getAttribute("href");
      expect(canonical).toMatch(/^https:\/\//);
      expect(new URL(canonical ?? "").pathname).toBe(path);
      expect(await content('meta[property="og:url"]')).toBe(canonical);
      expect(await content('meta[property="og:image"]')).toMatch(
        /^https:\/\/.+\/og\/default\.png$/,
      );
      descriptions.add(await content('meta[name="description"]'));
    }
    expect(descriptions.size).toBe(2);
  });

  test("the home has valid JSON-LD", async ({ page }) => {
    await page.goto("/");
    const json = await page
      .locator('script[type="application/ld+json"]')
      .textContent();
    expect(JSON.parse(json ?? "")).toMatchObject({
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Vero's Cleaning",
    });
  });

  test("every internal link leads to a page", async ({ page, request }) => {
    const hrefs = new Set<string>();
    for (const path of distPagePaths()) {
      await page.goto(path);
      for (const href of await page
        .locator('a[href^="/"]')
        .evaluateAll((links) => links.map((a) => a.getAttribute("href") ?? "")))
        hrefs.add(href);
    }
    expect(hrefs.size).toBeGreaterThan(5);
    for (const href of hrefs)
      expect((await request.get(href)).status(), href).toBe(200);
  });

  test("the email address is nowhere in dist/", () => {
    const files = readdirSync("dist", { recursive: true, encoding: "utf8" });
    const leaks = files
      .filter((file) => /\.(html|js|css|json|xml|txt|webmanifest)$/.test(file))
      .filter((file) =>
        readFileSync(join("dist", file), "utf8").includes(business.email),
      );
    expect(leaks).toEqual([]);
  });
});

test.describe("keyboard", () => {
  test("the skip link comes first and jumps over the header", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === "webkit", NO_LINK_TABBING);
    await page.goto("/");
    const skip = page.getByRole("link", { name: "Skip to main content" });
    await expect(skip).not.toBeInViewport();
    await page.keyboard.press("Tab");
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Enter");
    await expect(page.locator("main")).toBeFocused();
    await page.keyboard.press("Tab");
    expect(
      await page.evaluate(
        () => document.activeElement?.closest("header") === null,
      ),
    ).toBe(true);
  });

  for (const path of ["/", "/services/"]) {
    test(`Tab goes through the whole desktop page in order, always in view (${path})`, async ({
      page,
      browserName,
    }) => {
      test.skip(browserName === "webkit", NO_LINK_TABBING);
      await page.setViewportSize(DESKTOP);
      await page.goto(path);
      const names: string[] = [];
      const last = page.getByRole("contentinfo").getByRole("link").last();
      const step = async (key: string) => {
        await page.keyboard.press(key);
        names.push(await focusedName(page));
        // WCAG 2.4.11: not under the sticky header, and with a visible ring.
        const { hidden, outline } = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement;
          const { left, top, width, height } = el.getBoundingClientRect();
          const hit = document.elementFromPoint(
            left + width / 2,
            top + height / 2,
          );
          return {
            hidden: !hit || !(el.contains(hit) || hit.contains(el)),
            outline: getComputedStyle(el).outlineStyle,
          };
        });
        expect(hidden, `${names.at(-1) ?? ""} is covered`).toBe(false);
        expect(outline, `${names.at(-1) ?? ""} has no ring`).toBe("solid");
      };
      for (let i = 0; i < 60; i++) {
        await step("Tab");
        if (await last.evaluate((el) => el === document.activeElement)) break;
      }
      expect(names.slice(0, 10)).toEqual([
        "Skip to main content",
        "Vero's Cleaning, home",
        "Services",
        "Show services",
        "Areas",
        "About",
        "Contact",
        "Call (604) 555-0123",
        "Copy phone number",
        "Get a free quote",
      ]);
      expect(names.at(-1)).toBe("Privacy");

      // And back up: here a link could stop under the header.
      const forward = [...names];
      names.length = 0;
      for (let i = 1; i < forward.length; i++) await step("Shift+Tab");
      expect(names).toEqual(forward.slice(0, -1).reverse());
    });
  }

  test("the current page is marked in the navigation", async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto("/services/");
    const current = page
      .getByRole("navigation", { name: "Main" })
      .locator("[aria-current]");
    await expect(current).toHaveText("Services");
    await expect(current).toHaveAttribute("aria-current", "page");

    // Not only by its colour, also in the menu and the footer.
    for (const place of ["#menu", "footer"])
      await expect(page.locator(`${place} [aria-current="page"]`)).toHaveCSS(
        "text-decoration-line",
        "underline",
      );
  });
});

test.describe("mobile menu", () => {
  test.use({ viewport: PHONE });

  test("opens from the keyboard, holds the focus, and Escape gives it back", async ({
    page,
    browserName,
  }) => {
    await page.goto("/");
    await expect(menu(page)).toBeHidden();
    await opener(page).focus();
    await page.keyboard.press("Enter");
    await expect(menu(page)).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Close menu" }),
    ).toBeFocused();

    const visited = new Set<string>();
    for (const key of ["Tab", "Shift+Tab"]) {
      for (let i = 0; i < 12; i++) {
        await page.keyboard.press(key);
        const place = await page.evaluate(() => {
          const el = document.activeElement;
          if (el?.closest("dialog")) return "menu";
          // Between the last control and the first, the focus passes through the browser itself.
          return el === document.body || el === document.documentElement
            ? "browser"
            : `page: ${el?.outerHTML.slice(0, 80) ?? ""}`;
        });
        expect(["menu", "browser"]).toContain(place);
        if (place === "menu") visited.add(await focusedName(page));
      }
    }
    const links = [
      "Home",
      "Services",
      "Show services",
      "Areas",
      "About",
      "Contact",
      "Get a free quote",
      "Call (604) 555-0123",
    ];
    expect([...visited]).toEqual(
      expect.arrayContaining([
        "Close menu",
        ...(browserName === "webkit" ? [] : links),
      ]),
    );

    await page.keyboard.press("Escape");
    await expect(menu(page)).toBeHidden();
    await expect(opener(page)).toBeFocused();
  });

  test("closes with its button, the backdrop and a wider window", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 768, height: 800 });
    await page.goto("/");

    await opener(page).click();
    await page.getByRole("button", { name: "Close menu" }).click();
    await expect(menu(page)).toBeHidden();
    await expect(opener(page)).toBeFocused();

    await opener(page).click();
    await expect(menu(page)).toBeVisible();
    await page.mouse.click(40, 400);
    await expect(menu(page)).toBeHidden();

    await opener(page).click();
    await expect(menu(page)).toBeVisible();
    await page.setViewportSize({ width: 1100, height: 800 });
    await expect(menu(page)).toBeHidden();
  });

  test("a link in the menu navigates", async ({ page }) => {
    await page.goto("/");
    await opener(page).click();
    await menu(page).getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL(/\/about\/$/);
    await expect(menu(page)).toBeHidden();
  });

  test("locks the scroll without moving the page", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => {
      window.scrollTo(0, 150);
    });
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(150);
    const measure = () =>
      page.locator("h1").evaluate((el) => {
        const { x, y, width } = el.getBoundingClientRect();
        return { x, y, width, scroll: window.scrollY };
      });
    const before = await measure();
    await opener(page).click();
    await expect(menu(page)).toBeVisible();
    await expect(page.locator("html")).toHaveCSS("overflow-y", "hidden");
    expect(await measure()).toEqual(before);
    await page.keyboard.press("Escape");
    await expect(menu(page)).toBeHidden();
    expect(await measure()).toEqual(before);
  });

  test("with reduced motion the panel appears at once", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await opener(page).click();
    const running = await menu(page).evaluate(
      (el) => el.getAnimations({ subtree: true }).length,
    );
    expect(running).toBe(0);
  });
});

test.describe("sticky header", () => {
  /** What the layout says, and where the painted bar is. */
  const headerState = (page: Page) =>
    page.getByRole("banner").evaluate((header: HTMLElement) => ({
      layoutHeight: header.offsetHeight,
      mainTop: document.querySelector("main")?.offsetTop,
      rise: new DOMMatrix(getComputedStyle(header, "::before").transform).m42,
      edge: getComputedStyle(header, "::after").opacity,
    }));
  const scrollTo = (page: Page, y: number) =>
    page.evaluate(async (top) => {
      window.scrollTo(0, top);
      await new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(done)),
      );
    }, y);

  for (const viewport of [DESKTOP, PHONE]) {
    test(`gets compact without any layout shift (${String(viewport.width)} px)`, async ({
      page,
      browserName,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto("/");
      const supported = await page.evaluate(() =>
        CSS.supports("animation-timeline: view()"),
      );
      test.skip(!supported, "no scroll timelines: the header stays tall");
      const top = await headerState(page);
      expect(top).toMatchObject({ rise: 0, edge: "0" });

      await page.evaluate(async () => {
        // From here on: the font swap can move the nav a little while the page loads.
        await document.fonts.ready;
        const shifts: number[] = [];
        Object.assign(window, { shifts });
        // Every shift counts, also the ones right after an input.
        if (PerformanceObserver.supportedEntryTypes.includes("layout-shift"))
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries())
              shifts.push(
                (entry as PerformanceEntry & { value: number }).value,
              );
          }).observe({ type: "layout-shift" });
      });
      for (const y of [20, 50, 80, 120, 60, 0, 120]) await scrollTo(page, y);
      const compact = await headerState(page);
      expect(compact.rise).toBeLessThanOrEqual(-12);
      expect(compact.edge).toBe("1");
      expect(compact.layoutHeight).toBe(top.layoutHeight);
      expect(compact.mainTop).toBe(top.mainTop);
      if (browserName === "chromium")
        expect(
          await page.evaluate(
            () => (window as unknown as { shifts: number[] }).shifts,
          ),
        ).toEqual([]);
    });
  }

  test("stays still with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(DESKTOP);
    await page.goto("/");
    await scrollTo(page, 120);
    expect(await headerState(page)).toMatchObject({ rise: 0, edge: "1" });
  });

  test("is glass, or solid when the visitor asks for less transparency", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "needs CDP to emulate the setting");
    await page.goto("/");
    const surface = () =>
      page.getByRole("banner").evaluate((header) => {
        const style = getComputedStyle(header, "::before");
        return [style.backdropFilter, style.backgroundColor];
      });
    expect(await surface()).toEqual([
      "blur(16px) saturate(1.6)",
      expect.stringMatching(/0\.88\)$/),
    ]);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-transparency", value: "reduce" }],
    });
    expect(await surface()).toEqual(["none", "rgb(255, 255, 255)"]);
  });

  test("fits every width from 320 px, without horizontal scroll or wrapped controls", async ({
    page,
  }) => {
    await page.goto("/");
    for (const width of [320, 390, 640, 768, 1024, 1152, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow, `${String(width)} px`).toBeLessThanOrEqual(0);
      const heights = await page
        .getByRole("banner")
        .locator("a, button")
        .evaluateAll((items) =>
          items.map((item) => (item as HTMLElement).offsetHeight),
        );
      expect(Math.max(...heights), `${String(width)} px`).toBeLessThanOrEqual(
        48,
      );
      // Too much in the bar pushes the logo out on the left, where nothing scrolls.
      const { logo, heading } = await page.evaluate(() => {
        const left = (selector: string) =>
          document.querySelector(selector)?.getBoundingClientRect().left ?? -1;
        return { logo: left("header a[href='/']"), heading: left("h1") };
      });
      expect(logo, `${String(width)} px`).toBeCloseTo(heading, 0);
    }
  });
});
