// F1-08: service pages, their structured data, the list of services in the navigation and the
// transition between a card and its page.
import { readdirSync, readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { distPagePaths } from "../../scripts/lib/dist-pages.mjs";
import { settled } from "../support/settled";

interface Service {
  id: string;
  order: number;
  title: string;
  summary: string;
  included: string[];
  notIncluded: string[];
  idealFor: string[];
  faqs: { question: string }[];
  seo: { title: string; description: string };
}

const SERVICES = readdirSync("src/content/services")
  .map(
    (file) =>
      ({
        ...JSON.parse(readFileSync(`src/content/services/${file}`, "utf8")),
        id: file.replace(".json", ""),
      }) as Service,
  )
  .sort((a, b) => a.order - b.order);
const TITLES = SERVICES.map(({ title }) => title);
const DEEP = "/services/deep-cleaning/";

const jsonLd = async (page: Page) =>
  JSON.parse(
    (await page.locator('script[type="application/ld+json"]').textContent()) ??
      "",
  ) as unknown;

test.describe("pages", () => {
  test("each service has one, with its own content", async ({ page }) => {
    expect(SERVICES).toHaveLength(6);
    for (const service of SERVICES) {
      await page.goto(`/services/${service.id}/`);
      await expect(page).toHaveTitle(`${service.seo.title} | Vero's Cleaning`);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        "content",
        service.seo.description,
      );
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expect(page.locator("h1")).toHaveText(service.title);
      await expect(page.locator("main")).toContainText(service.summary);

      const details = page.getByRole("region", { name: "What to expect" });
      await expect(details.getByRole("heading", { level: 3 })).toHaveText([
        "What's included",
        "Not included",
        "Ideal for",
      ]);
      await expect(details.getByRole("listitem")).toHaveText([
        ...service.included,
        ...service.notIncluded,
        ...service.idealFor,
      ]);
      await expect(page.locator("main summary")).toHaveText(
        service.faqs.map(({ question }) => question),
      );
    }
  });

  test("the sections follow the template, without skipped headings", async ({
    page,
  }) => {
    await page.goto(DEEP);
    const headings = await page
      .locator("main :is(h1, h2, h3, h4)")
      .evaluateAll((all) =>
        all.map((el) => ({
          level: Number(el.localName[1]),
          text: (el.textContent ?? "").replace(/\s+/g, " ").trim(),
        })),
      );
    expect(
      headings.filter(({ level }) => level < 3).map(({ text }) => text),
    ).toEqual([
      "Deep Cleaning",
      "What to expect",
      "How it works",
      "Good to know",
      "Ready for a fresher home?",
      "More services",
    ]);
    headings.reduce((previous, next) => {
      expect(next.level).toBeLessThanOrEqual(previous.level + 1);
      return next;
    });
  });

  test("the index links to the six of them", async ({ page }) => {
    await page.goto("/services/");
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    const cards = page.locator("main article").getByRole("link");
    await expect(cards).toHaveText(TITLES);
    expect(
      await cards.evaluateAll((all) => all.map((a) => a.getAttribute("href"))),
    ).toEqual(SERVICES.map(({ id }) => `/services/${id}/`));
  });

  test("each page offers three other services", async ({ page }) => {
    for (const { id, title } of SERVICES) {
      await page.goto(`/services/${id}/`);
      const related = await page
        .getByRole("region", { name: "More services" })
        .getByRole("link")
        .allTextContents();
      expect(new Set(related).size).toBe(3);
      expect(related).not.toContain(title);
    }
  });

  test("the breadcrumbs lead back", async ({ page }) => {
    await page.goto(DEEP);
    const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(crumbs.getByRole("listitem")).toHaveText([
      "Home",
      "Services",
      "Deep Cleaning",
    ]);
    await expect(crumbs.locator("[aria-current=page]")).toHaveText(
      "Deep Cleaning",
    );
    await crumbs.getByRole("link", { name: "Services" }).click();
    await expect(page).toHaveURL(/\/services\/$/);
  });

  test("the hero image is the first to load, and only once", async ({
    page,
  }) => {
    const requests = new Set<string>();
    page.on("request", (request) => {
      if (/\/service-deep-cleaning\.[^/]+$/.test(request.url()))
        requests.add(request.url());
    });
    await page.goto(DEEP, { waitUntil: "load" });
    const hero = page.locator("main img").first();
    await expect(hero).toHaveAttribute("fetchpriority", "high");
    await expect(hero).toHaveAttribute("loading", "eager");
    await expect(hero).toHaveCSS("opacity", "1");
    expect(requests.size).toBe(1);
  });

  test("with 200 % text, nothing is cut off", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    for (const path of ["/services/", "/services/post-construction/"]) {
      await page.goto(path);
      await page.evaluate(() => {
        document.documentElement.style.setProperty("font-size", "200%");
      });
      const cut = await page
        .locator("main :is(a, h1, h2, h3, p, li, summary)")
        .evaluateAll((all) =>
          all
            .filter(
              (el) =>
                el.getBoundingClientRect().right >
                document.documentElement.clientWidth,
            )
            .map((el) => el.textContent?.trim()),
        );
      expect(cut, path).toEqual([]);
    }
  });
});

test.describe("structured data", () => {
  test("describes the service and its place in the site", async ({ page }) => {
    for (const { id, title } of SERVICES) {
      await page.goto(`/services/${id}/`);
      const canonical =
        (await page.locator('link[rel="canonical"]').getAttribute("href")) ??
        "";
      const home = new URL("/", canonical).href;
      expect(await jsonLd(page)).toEqual([
        expect.objectContaining({
          "@context": "https://schema.org",
          "@type": "Service",
          name: title,
          serviceType: title,
          url: canonical,
          provider: expect.objectContaining({
            "@id": `${home}#business`,
          }) as unknown,
        }),
        {
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            ["Home", home],
            ["Services", `${home}services/`],
            [title, canonical],
          ].map(([name, item], index) => ({
            "@type": "ListItem",
            position: index + 1,
            name,
            item,
          })),
        },
      ]);
    }
  });
});

test.describe("list of services in the header", () => {
  test.use({ viewport: { width: 1024, height: 600 } });
  const nav = (page: Page) => page.getByRole("navigation", { name: "Main" });
  const toggle = (page: Page) => nav(page).locator("summary");
  const list = (page: Page) => nav(page).locator("details ul");

  test("opens and closes with the keyboard", async ({ page, browserName }) => {
    await page.goto("/");
    await expect(list(page)).toBeHidden();
    await expect(toggle(page)).toHaveText("Show services");
    await toggle(page).focus();
    await page.keyboard.press("Enter");
    await expect(list(page)).toBeVisible();
    await expect(list(page).getByRole("link")).toHaveText(TITLES);

    await page.keyboard.press("Escape");
    await expect(list(page)).toBeHidden();
    await expect(toggle(page)).toBeFocused();

    test.skip(browserName === "webkit", "WebKit does not Tab to links");
    await page.keyboard.press("Space");
    for (const title of TITLES) {
      await page.keyboard.press("Tab");
      await expect(list(page).getByRole("link", { name: title })).toBeFocused();
    }
    // Leaving it closes it, so it never covers what has the focus.
    await page.keyboard.press("Tab");
    await expect(nav(page).getByRole("link", { name: "Areas" })).toBeFocused();
    await expect(list(page)).toBeHidden();
  });

  test("a click outside closes it, and a link in it navigates", async ({
    page,
  }) => {
    await page.goto("/");
    await toggle(page).click();
    await expect(list(page)).toBeVisible();
    await page.mouse.click(10, 500);
    await expect(list(page)).toBeHidden();

    await toggle(page).click();
    await list(page).getByRole("link", { name: "Office Cleaning" }).click();
    await expect(page).toHaveURL(/\/services\/office-cleaning\/$/);
    await expect(list(page)).toBeHidden();
    await expect(
      nav(page).locator('summary ~ ul [aria-current="page"]'),
    ).toHaveText("Office Cleaning");
  });

  test("Escape closes it also when the focus is elsewhere (Safari)", async ({
    page,
  }) => {
    await page.goto("/");
    await toggle(page).click();
    await page.evaluate(() => {
      (document.activeElement as HTMLElement | null)?.blur();
    });
    await expect(list(page)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(list(page)).toBeHidden();
    await expect(toggle(page)).toBeFocused();
  });

  test("a link opened in another tab leaves it open", async ({ page }) => {
    await page.goto("/");
    await toggle(page).click();
    const link = list(page).getByRole("link", { name: "Deep Cleaning" });
    await link.evaluate((a) => {
      a.addEventListener("click", (event) => {
        event.preventDefault(); // the new tab itself is the browser's job
      });
    });
    await link.click({ modifiers: ["ControlOrMeta"] });
    await expect(list(page)).toBeVisible();
  });

  test("works without JavaScript", async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 1280, height: 800 },
    });
    const page = await context.newPage();
    await page.goto("/");
    await toggle(page).click();
    await expect(list(page)).toBeVisible();
    await context.close();
  });

  test("appears at once with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await toggle(page).click();
    const moving = await list(page).evaluate((el) =>
      el
        .getAnimations()
        .map((animation) => (animation as CSSTransition).transitionProperty)
        .filter((property) => property !== "opacity"),
    );
    expect(moving).toEqual([]);
  });
});

test.describe("list of services in the mobile menu", () => {
  test.use({ viewport: { width: 390, height: 700 } });

  test("unfolds under its link, and is open on the service pages", async ({
    page,
  }) => {
    const menu = page.getByRole("dialog", { name: "Menu" });
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await settled(menu);
    const links = menu.locator("details").getByRole("link");
    await expect(links.first()).toBeHidden();
    await menu.locator("summary").press("Enter");
    await expect(links).toHaveText(TITLES);
    await links.filter({ hasText: "Deep Cleaning" }).click();
    await expect(page).toHaveURL(new RegExp(`${DEEP}$`));

    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(links.first()).toBeVisible();
    await expect(menu.locator('details [aria-current="page"]')).toHaveText(
      "Deep Cleaning",
    );
  });
});

test.describe("transition between pages", () => {
  /** What the browser animated on arrival: null for a plain navigation. */
  const arrival = (page: Page) =>
    page.evaluate(
      () =>
        (window as unknown as { arrival: Promise<string[] | null> }).arrival,
    );
  const watchArrivals = (page: Page) =>
    page.addInitScript(() => {
      const arrival = new Promise((resolve) => {
        addEventListener("pagereveal", async ({ viewTransition }) => {
          if (!viewTransition) {
            resolve(null);
            return;
          }
          await viewTransition.ready;
          const parts = document
            .getAnimations()
            .map(({ effect }) =>
              effect instanceof KeyframeEffect ? effect.pseudoElement : null,
            )
            .filter((name) => name?.startsWith("::view-transition"));
          resolve([...new Set(parts)]);
        });
      });
      Object.assign(window, { arrival });
    });
  const openDeepCleaning = (page: Page) =>
    page.locator("main article").getByRole("link", { name: "Deep" }).click();

  test.beforeEach(async ({ page }) => {
    await watchArrivals(page);
  });

  for (const from of ["/", "/services/"])
    test(`the card turns into the hero, and back (from ${from})`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(from);
      await openDeepCleaning(page);
      await expect(page).toHaveURL(new RegExp(`${DEEP}$`));
      const pair = [
        "::view-transition-old(deep-cleaning)",
        "::view-transition-new(deep-cleaning)",
      ];
      expect(await arrival(page)).toEqual(
        expect.arrayContaining([
          ...pair,
          // Named only meanwhile, to stay above the images.
          "::view-transition-new(site-header)",
        ]),
      );

      const crumb = from === "/" ? "Home" : "Services";
      await page
        .getByRole("navigation", { name: "Breadcrumb" })
        .getByRole("link", { name: crumb })
        .click();
      await expect(page).toHaveURL((url) => url.pathname === from);
      expect(await arrival(page)).toEqual(expect.arrayContaining(pair));
      expect(errors).toEqual([]);
    });

  test("it also plays when the stylesheets are slow", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "only Chromium drops it");
    await page.route("**/*.css", async (route) => {
      await new Promise((done) => setTimeout(done, 300));
      await route.continue();
    });
    await page.goto(DEEP);
    await page
      .getByRole("navigation", { name: "Breadcrumb" })
      .getByRole("link", { name: "Home" })
      .click();
    await expect(page).toHaveURL((url) => url.pathname === "/");
    expect(await arrival(page)).not.toBeNull();
  });

  test("its rule is inside the <head> of every page, after the policy", () => {
    // Why: src/styles/view-transition.css.
    for (const path of distPagePaths()) {
      if (/^\/dev\/(logo|styleguide)/.test(path)) continue; // not the layout
      const html = readFileSync(`dist${path}index.html`, "utf8");
      const policy = html.indexOf("content-security-policy");
      const rule = html.indexOf("@view-transition");
      expect(policy, path).toBeGreaterThan(0);
      expect(rule, path).toBeGreaterThan(policy);
      expect(rule, path).toBeLessThan(html.indexOf("<body"));
    }
  });

  test("the header keeps its glass: it has no name at rest", async ({
    page,
  }) => {
    await page.goto("/");
    expect(
      await page
        .getByRole("banner")
        .evaluate((el) =>
          getComputedStyle(el).getPropertyValue("view-transition-name"),
        ),
    ).toBe("none");
  });

  test("with reduced motion the navigation is plain", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/services/");
    await openDeepCleaning(page);
    await expect(page.locator("h1")).toHaveText("Deep Cleaning");
    expect(await arrival(page)).toBeNull();
  });

  test("without support the navigation is plain, without errors", async ({
    page,
  }) => {
    // Every browser under test has it: this page is what an older one would understand. Without the
    // policy, because the style block no longer matches its hash.
    let removed = 0;
    await page.route("**/services/**", async (route) => {
      const response = await route.fetch();
      const html = (await response.text())
        .replace(/<meta http-equiv="content-security-policy"[^>]*>/i, "")
        .replace(/@view-transition\s*\{[^}]*\}/, () => {
          removed++;
          return "";
        });
      await route.fulfill({ response, body: html });
    });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.goto("/services/");
    await openDeepCleaning(page);
    await expect(page.locator("h1")).toHaveText("Deep Cleaning");
    expect(await arrival(page)).toBeNull();
    expect(removed).toBe(2);
    expect(errors).toEqual([]);
  });

  test("the intro of the home does not play on the way back", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      addEventListener("animationstart", ({ target }) => {
        if (target instanceof Element && target.matches(".swirl"))
          document.documentElement.classList.add("intro-played");
      });
    });
    await page.goto(DEEP);
    await page
      .getByRole("navigation", { name: "Breadcrumb" })
      .getByRole("link", { name: "Home" })
      .click();
    await expect(page).toHaveURL((url) => url.pathname === "/");
    expect(await arrival(page)).not.toBeNull();
    await page.waitForLoadState("load");
    await expect(page.locator("html")).not.toHaveAttribute("data-intro");
    await expect(page.locator("html")).not.toHaveClass(/intro-played/);
    await expect(page.locator(".hero .swirl")).toBeHidden();
  });
});
