import { describe, expect, it } from "vitest";
import {
  breadcrumbJsonLd,
  serializeJsonLd,
  serviceJsonLd,
  websiteJsonLd,
} from "../../src/lib/seo/json-ld";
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
      "@type": "Thing",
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

describe("serviceJsonLd", () => {
  const home = new URL("https://example.com/");
  const service = {
    title: "Deep Cleaning",
    summary: "Top to bottom.",
    href: "/services/deep-cleaning/",
  };

  it("describes the service and points to the business by its @id", () => {
    expect(serviceJsonLd({ ...service, areas: [] }, home)).toMatchObject({
      "@type": "Service",
      "@id": "https://example.com/services/deep-cleaning/#service",
      url: "https://example.com/services/deep-cleaning/",
      serviceType: "Deep Cleaning",
      provider: {
        "@type": "HomeAndConstructionBusiness",
        "@id": "https://example.com/#business",
      },
    });
  });

  it("lists only the areas that Vero confirmed, or Langley until then", () => {
    const places = (areas: { name: string; placeholder: boolean }[]) =>
      serviceJsonLd({ ...service, areas }, home).areaServed;
    const sample = { name: "Surrey", placeholder: true };
    expect(places([sample])).toEqual([
      { "@type": "Place", name: "Langley, BC" },
    ]);
    expect(
      places([sample, { name: "White Rock", placeholder: false }]),
    ).toEqual([{ "@type": "Place", name: "White Rock, BC" }]);
  });

  it("carries nothing that is still sample data", () => {
    const json = JSON.stringify(serviceJsonLd({ ...service, areas: [] }, home));
    expect(json).not.toMatch(
      /telephone|openingHours|price|rating|review|offers/i,
    );
  });
});

describe("breadcrumbJsonLd", () => {
  it("numbers the pages from 1, with absolute URLs", () => {
    expect(
      breadcrumbJsonLd(
        [
          { label: "Home", href: "/" },
          { label: "Services", href: "/services/" },
        ],
        new URL("https://example.com/"),
      ).itemListElement,
    ).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://example.com/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Services",
        item: "https://example.com/services/",
      },
    ]);
  });
});
