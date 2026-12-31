import { describe, expect, it } from "vitest";
import { serializeJsonLd, websiteJsonLd } from "../../src/lib/seo/json-ld";
import { pageTitle } from "../../src/lib/seo/meta";

describe("pageTitle", () => {
  it("adds the site name, once", () => {
    expect(pageTitle("Deep Cleaning")).toBe("Deep Cleaning | Vero's Cleaning");
    expect(pageTitle("Vero's Cleaning")).toBe("Vero's Cleaning");
    expect(pageTitle("  ")).toBe("Vero's Cleaning");
  });
});

describe("serializeJsonLd", () => {
  it("cannot break out of the script element, and keeps the data intact", () => {
    const data = {
      "@context": "https://schema.org",
      name: "</script><script>alert(1)</script><!--",
    } as const;
    const json = serializeJsonLd(data);
    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toEqual(data);
  });
});

describe("websiteJsonLd", () => {
  it("uses absolute URLs", () => {
    expect(websiteJsonLd(new URL("https://example.com/"))).toMatchObject({
      "@type": "WebSite",
      "@id": "https://example.com/#website",
      url: "https://example.com/",
    });
  });
});
