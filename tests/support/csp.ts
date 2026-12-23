// Shared CSP helpers for the local (tests/e2e) and remote (tests/remote) security suites.
import type { Page } from "@playwright/test";

export interface Violation {
  directive: string;
  blocked: string;
}

declare global {
  interface Window {
    __cspViolations: Violation[];
    __canary?: boolean;
  }
}

/** Records CSP violations from the first byte; returns the CSP console errors as they arrive. */
export async function watchCsp(page: Page): Promise<string[]> {
  await page.addInitScript(() => {
    window.__cspViolations = [];
    document.addEventListener("securitypolicyviolation", (event) => {
      window.__cspViolations.push({
        directive: event.effectiveDirective,
        blocked: event.blockedURI,
      });
    });
  });
  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (/content[- ]security[- ]policy/i.test(message.text()))
      consoleErrors.push(message.text());
  });
  return consoleErrors;
}

/** G3: inserts an inline script and resolves to whether it ran. */
export async function injectCanary(page: Page): Promise<boolean> {
  await page.evaluate(() => {
    const script = document.createElement("script");
    script.textContent = "window.__canary = true;";
    document.body.append(script);
  });
  return page.evaluate(() => window.__canary === true);
}
