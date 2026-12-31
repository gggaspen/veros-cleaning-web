import type { Locator } from "@playwright/test";

/**
 * Waits until nothing moves inside an element. WebKit sometimes cancels an animation and starts it
 * again, and then `finished` rejects: look again instead of failing.
 */
export const settled = (element: Locator) =>
  element.evaluate(async (el) => {
    const running = () =>
      el
        .getAnimations({ subtree: true })
        .filter(({ playState }) => playState === "running");
    while (running().length > 0)
      await Promise.allSettled(running().map(({ finished }) => finished));
  });
