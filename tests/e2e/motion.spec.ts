// F1-07: the intro of the hero (SwirlReveal.astro) and the scroll utilities of motion.css.
import { expect, test, type Page } from "@playwright/test";
import { settled } from "../support/settled";

/** Plan §4.4: the signature moment lasts 1.1 s at most. */
const MAX_INTRO_MS = 1100;

const intro = (page: Page) => page.locator(".hero .swirl");
const heroImage = (page: Page) => page.locator(".hero img");
const introIsOn = (page: Page) =>
  page.evaluate(() => "intro" in document.documentElement.dataset);

/**
 * The intro turns itself off after a second, and a busy machine can take longer than that to look:
 * this stops it where it starts.
 */
const holdIntro = (page: Page) =>
  page.addInitScript(() => {
    addEventListener("animationstart", ({ target }) => {
      if (target instanceof Element)
        for (const animation of target.getAnimations()) animation.pause();
    });
  });

/**
 * Whether the script runs before the first frame or after it is a race that the machine decides,
 * and the script tells by the timeline of Chromium (see BaseLayout.astro). This sets what it sees,
 * in any engine: no paint listed yet, a frame or none, and the hero image arrived or not.
 */
const scriptRuns = (
  page: Page,
  when:
    | "before the first frame"
    | "after a frame without the image"
    | "after a frame with the image",
) =>
  page.addInitScript((when) => {
    const entries = performance.getEntriesByType.bind(performance);
    performance.getEntriesByType = (type) =>
      type === "paint" ? [] : entries(type);
    Object.defineProperty(Navigator.prototype, "userAgentData", {
      configurable: true,
      get: () => ({}),
    });
    Object.defineProperty(DocumentTimeline.prototype, "currentTime", {
      configurable: true,
      get: () => (when === "before the first frame" ? 0 : 16),
    });
    if (when !== "before the first frame")
      Object.defineProperty(HTMLImageElement.prototype, "complete", {
        configurable: true,
        get: () => when === "after a frame with the image",
      });
  }, when);

/** Every animation inside the hero: what it moves and when it ends. */
const heroAnimations = (page: Page) =>
  page.locator(".hero").evaluate((hero) =>
    hero.getAnimations({ subtree: true }).map((animation) => ({
      state: animation.playState,
      endsAt: Number(animation.effect?.getComputedTiming().endTime),
      properties: [
        ...new Set(
          (animation.effect as KeyframeEffect)
            .getKeyframes()
            .flatMap((keyframe) => Object.keys(keyframe)),
        ),
      ].filter(
        (key) =>
          !["offset", "computedOffset", "easing", "composite"].includes(key),
      ),
    })),
  );

test.describe("intro", () => {
  test("plays over the image with transform and opacity only, within 1.1 s", async ({
    page,
  }) => {
    await scriptRuns(page, "before the first frame");
    await holdIntro(page);
    await page.goto("/");
    expect(await introIsOn(page)).toBe(true);
    await expect(intro(page)).toBeVisible();
    await expect(intro(page)).toHaveAttribute("aria-hidden", "true");
    await expect(intro(page).locator("svg")).toHaveCount(8);

    // The LCP elements are never the ones that move or fade.
    await expect(heroImage(page)).toHaveCSS("opacity", "1");
    await expect(page.locator("h1")).toHaveCSS("opacity", "1");

    const animations = await heroAnimations(page);
    // The swirl turning, and each blade opening.
    expect(animations).toHaveLength(1 + 8);
    for (const { endsAt, properties } of animations) {
      expect(endsAt).toBeLessThanOrEqual(MAX_INTRO_MS);
      expect(["transform", "opacity"]).toEqual(
        expect.arrayContaining(properties),
      );
    }
  });

  test("ends with the layer gone and the image uncovered", async ({ page }) => {
    await scriptRuns(page, "before the first frame");
    await page.addInitScript(() => {
      addEventListener("animationstart", () => {
        Object.assign(window, { introStarted: true });
      });
    });
    await page.goto("/");
    await expect
      .poll(() => page.evaluate(() => "introStarted" in window))
      .toBe(true);
    await settled(page.locator(".hero"));
    // The script turns the intro off: no layers are kept, and nothing can start it again.
    await expect.poll(() => introIsOn(page)).toBe(false);
    await expect(intro(page)).toBeHidden();
    expect(await heroAnimations(page)).toEqual([]);
    const onTop = await heroImage(page).evaluate((img) => {
      const { left, top, width, height } = img.getBoundingClientRect();
      return (
        document.elementFromPoint(left + width / 2, top + height / 2) === img
      );
    });
    expect(onTop).toBe(true);
  });

  test("shows once per session", async ({ page }) => {
    await scriptRuns(page, "before the first frame");
    await holdIntro(page);
    await page.goto("/");
    expect(await introIsOn(page)).toBe(true);

    await page.reload();
    expect(await introIsOn(page)).toBe(false);
    await expect(intro(page)).toBeHidden();
    expect(await heroAnimations(page)).toEqual([]);

    await page.goto("/services/");
    await page.goto("/");
    expect(await introIsOn(page)).toBe(false);
  });

  test("does not show when the visit starts on another page", async ({
    page,
  }) => {
    await page.goto("/services/");
    expect(await introIsOn(page)).toBe(false);
    await page.goto("/");
    expect(await introIsOn(page)).toBe(false);
    await expect(intro(page)).toBeHidden();
  });

  test("does not show with Save-Data", async ({ page }) => {
    // Only Chromium has navigator.connection; defined here for every engine.
    await page.addInitScript(() => {
      Object.defineProperty(Navigator.prototype, "connection", {
        configurable: true,
        get: () => ({ saveData: true }),
      });
    });
    await page.goto("/");
    expect(await introIsOn(page)).toBe(false);
    await expect(intro(page)).toBeHidden();
    expect(await heroAnimations(page)).toEqual([]);
  });

  test("does not start late, over a page that is already on screen", async ({
    page,
  }) => {
    // A slow document: the first paint came before the script.
    await page.addInitScript(() => {
      const entries = performance.getEntriesByType.bind(performance);
      performance.getEntriesByType = (type) =>
        type === "paint" ? [new PerformanceMark("first-paint")] : entries(type);
    });
    await page.goto("/");
    expect(await introIsOn(page)).toBe(false);
    await expect(intro(page)).toBeHidden();
    // The visit still counts as started.
    await page.reload();
    expect(await introIsOn(page)).toBe(false);
  });

  test("does not start over an image that a first frame already showed", async ({
    page,
  }) => {
    await scriptRuns(page, "after a frame with the image");
    await page.goto("/");
    expect(await introIsOn(page)).toBe(false);
    await expect(intro(page)).toBeHidden();
  });

  test("starts after a first frame if the image had not arrived", async ({
    page,
  }) => {
    await scriptRuns(page, "after a frame without the image");
    await holdIntro(page);
    await page.goto("/");
    expect(await introIsOn(page)).toBe(true);
    await expect(intro(page)).toBeVisible();
  });

  test("is not printed", async ({ page }) => {
    await scriptRuns(page, "before the first frame");
    await holdIntro(page);
    await page.goto("/");
    expect(await introIsOn(page)).toBe(true);
    await page.emulateMedia({ media: "print" });
    await expect(intro(page)).toBeHidden();
  });

  test("does not show when session storage is blocked", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, "sessionStorage", {
        configurable: true,
        get: () => {
          throw new DOMException("blocked", "SecurityError");
        },
      });
    });
    await page.goto("/");
    expect(await introIsOn(page)).toBe(false);
    await expect(intro(page)).toBeHidden();
    await expect(heroImage(page)).toBeVisible();
  });

  test("the hero image is still the LCP element", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "only Chromium reports the element");
    await scriptRuns(page, "before the first frame");
    await holdIntro(page);
    await page.goto("/", { waitUntil: "load" });
    expect(await introIsOn(page)).toBe(true);
    const lcp = await page.evaluate(
      () =>
        new Promise<string>((resolve) => {
          new PerformanceObserver((list) => {
            const entry = list.getEntries().at(-1) as
              (PerformanceEntry & { element?: Element | null }) | undefined;
            const element = entry?.element;
            resolve(
              element
                ? `${element.localName} in .${element.closest("div")?.className.split(" ")[0] ?? ""}`
                : "none",
            );
          }).observe({ type: "largest-contentful-paint", buffered: true });
        }),
    );
    expect(lcp).toBe("img in .media");
  });
});

test.describe("intro, with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the hero is in its final state, with nothing moving", async ({
    page,
  }) => {
    await page.goto("/");
    expect(await introIsOn(page)).toBe(false);
    await expect(intro(page)).toBeHidden();
    expect(await heroAnimations(page)).toEqual([]);
    await expect(heroImage(page)).toBeVisible();
    await expect(heroImage(page)).toHaveCSS("opacity", "1");
    await expect(page.locator("h1")).toBeVisible();
  });

  test("the layer stays hidden even if the page is marked for the intro", async ({
    page,
  }) => {
    // Second barrier, in CSS: the preference can change after the script has run.
    await page.goto("/");
    await page.evaluate(() => {
      document.documentElement.dataset["intro"] = "";
    });
    await expect(intro(page)).toBeHidden();
    expect(await heroAnimations(page)).toEqual([]);
  });
});

test.describe("intro, without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the hero is in its final state", async ({ page }) => {
    await page.goto("/");
    await expect(intro(page)).toBeHidden();
    await expect(heroImage(page)).toBeVisible();
    await expect(page.locator("h1")).toBeVisible();
  });
});

test.describe("scroll utilities", () => {
  const UTILITIES = ["reveal-up", "wipe-in"] as const;

  /** Adds one block per utility at the end of the page, far below the fold. */
  const addSamples = (page: Page) =>
    page.evaluate((names) => {
      for (const name of names) {
        const sample = document.createElement("div");
        sample.id = `sample-${name}`;
        sample.className = name;
        sample.style.height = "16rem";
        document.querySelector("main")?.append(sample);
      }
    }, UTILITIES);

  const styles = (page: Page) =>
    page.evaluate(
      (names) =>
        names.map((name) => {
          const style = getComputedStyle(
            document.getElementById(`sample-${name}`) as HTMLElement,
          );
          return {
            animation: style.animationName,
            timeline: style.animationTimeline,
            opacity: style.opacity,
            clip: style.clipPath,
          };
        }),
      UTILITIES,
    );

  const supportsTimelines = (page: Page) =>
    page.evaluate(() => CSS.supports("animation-timeline: view()"));

  test("animate with the scroll in the built CSS, where the browser can", async ({
    page,
    browserName,
  }) => {
    await page.goto("/");
    const supported = await supportsTimelines(page);
    if (browserName === "chromium") expect(supported).toBe(true);
    await addSamples(page);

    if (!supported) {
      // Static and complete.
      for (const style of await styles(page))
        expect(style).toMatchObject({ animation: "none", opacity: "1" });
      return;
    }
    // The minifier must not have folded the timeline into the shorthand (see Header.astro).
    // A scroll timeline has no progress until the next frame: hence the poll.
    await expect
      .poll(async () => (await styles(page))[0])
      .toMatchObject({
        animation: "reveal-up",
        timeline: "view()",
        opacity: "0",
      });
    const [, wipeIn] = await styles(page);
    expect(wipeIn).toMatchObject({ animation: "wipe-in", timeline: "view()" });
    expect(wipeIn?.clip).toMatch(/^polygon\(/);

    await page.locator("#sample-reveal-up").evaluate((sample) => {
      sample.scrollIntoView({ block: "start" });
    });
    await expect.poll(async () => (await styles(page))[0]?.opacity).toBe("1");

    // Once in, nothing is left applied: a clip-path would cut the focus ring of the block.
    await page.locator("#sample-wipe-in").evaluate((sample) => {
      sample.scrollIntoView({ block: "start" });
    });
    await expect.poll(async () => (await styles(page))[1]?.clip).toBe("none");
  });

  test("show at once a block that takes the keyboard focus", async ({
    page,
  }) => {
    await page.goto("/");
    test.skip(!(await supportsTimelines(page)), "no scroll timelines");
    await addSamples(page);
    await expect.poll(async () => (await styles(page))[0]?.opacity).toBe("0");
    for (const name of UTILITIES) {
      await page.locator(`#sample-${name}`).evaluate((sample) => {
        const link = document.createElement("a");
        link.href = "#main";
        link.textContent = "Link";
        sample.append(link);
        // Without scrolling: the block is still where the effect hides it.
        link.focus({ preventScroll: true });
      });
      const style = (await styles(page))[UTILITIES.indexOf(name)];
      expect(style).toMatchObject({
        animation: "none",
        opacity: "1",
        clip: "none",
      });
    }
  });

  test("finish on a short block at the very end of the page", async ({
    page,
  }) => {
    await page.goto("/");
    test.skip(!(await supportsTimelines(page)), "no scroll timelines");
    // It can only travel its own height: less than the 12rem of the effect.
    await page.evaluate(() => {
      const sample = document.createElement("div");
      sample.id = "sample-short";
      sample.className = "reveal-up";
      sample.style.height = "2rem";
      document.body.append(sample);
    });
    const opacity = () =>
      page
        .locator("#sample-short")
        .evaluate((sample) => getComputedStyle(sample).opacity);
    await expect.poll(opacity).toBe("0");
    await page.evaluate(() => {
      scrollTo(0, document.documentElement.scrollHeight);
    });
    await expect.poll(opacity).toBe("1");
  });

  test("do nothing with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await addSamples(page);
    for (const style of await styles(page))
      expect(style).toMatchObject({
        animation: "none",
        opacity: "1",
        clip: "none",
      });
  });
});
