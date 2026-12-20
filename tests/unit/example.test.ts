import { describe, expect, it } from "vitest";
import { pageTitle, SITE_NAME } from "../../src/lib/example";

describe("pageTitle", () => {
  it("returns the site name when no page is given", () => {
    expect(pageTitle()).toBe(SITE_NAME);
  });

  it("prefixes the page name", () => {
    expect(pageTitle("Deep Cleaning")).toBe("Deep Cleaning | Vero's Cleaning");
  });

  it("ignores blank page names", () => {
    expect(pageTitle("   ")).toBe(SITE_NAME);
  });
});
