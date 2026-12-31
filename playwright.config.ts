import { defineConfig, devices } from "@playwright/test";

const PORT = 4321;
const isCI = Boolean(process.env["CI"]);

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  reporter: isCI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium-desktop",
      use: {
        ...devices["Desktop Chrome"],
        // Headless hides the scrollbars, and with them the jump that a scroll lock can cause.
        launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] },
      },
    },
    { name: "webkit-iphone", use: { ...devices["iPhone 15"] } },
    // The contact links are what the site is for: also on an Android phone (F1-04).
    {
      name: "chromium-pixel",
      use: { ...devices["Pixel 7"] },
      testMatch: /contact\.spec\.ts$/,
    },
    // Spec 001 FR-8 b: the CSP specs also run on Gecko. Only those, to keep CI time down.
    {
      name: "firefox-security",
      use: { ...devices["Desktop Firefox"] },
      testMatch: /security\.spec\.ts$/,
    },
  ],
  // Tests run against the production build, not the dev server.
  webServer: {
    command: `pnpm build && pnpm preview --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !isCI,
    timeout: 120_000,
  },
});
