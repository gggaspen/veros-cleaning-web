import { defineConfig, devices } from "@playwright/test";

// Spec 001 FR-8 e: browser checks against a deployed environment (both CSP halves active, over
// HTTPS). REMOTE_URL is the deployment's base URL. Behind Cloudflare Access, also set
// CF_ACCESS_CLIENT_ID and CF_ACCESS_CLIENT_SECRET: tests/remote/access.ts sends them to that
// origin only. Run with `pnpm test:remote`.
const baseURL = process.env["REMOTE_URL"];
if (!baseURL) throw new Error("Set REMOTE_URL to the deployed base URL");
const isCI = Boolean(process.env["CI"]);

export default defineConfig({
  testDir: "tests/remote",
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: "list",
  use: { baseURL, trace: "off" },
  projects: [
    { name: "chromium-desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "webkit-iphone", use: { ...devices["iPhone 15"] } },
  ],
});
