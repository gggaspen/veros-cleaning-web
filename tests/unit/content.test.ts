// F1-05: content collections, and the rule that keeps unverified reviews out of production.
import { describe, expect, it } from "vitest";
import { z } from "astro/zod";
import { quoteMessage } from "../../src/i18n/en";
import { printable } from "../../src/lib/content/printable";
import {
  areaSchema,
  faqSchema,
  serviceSchema,
  testimonialSchema,
} from "../../src/lib/content/schemas";
import { publishable } from "../../src/lib/verified";

const files = import.meta.glob<Record<string, unknown>>(
  "/src/content/*/*.json",
  { import: "default", eager: true },
);
const sources = import.meta.glob<string>("/src/**/*.{astro,ts}", {
  query: "?raw",
  import: "default",
  eager: true,
});

const entriesOf = (collection: string) =>
  Object.entries(files)
    .filter(([path]) => path.startsWith(`/src/content/${collection}/`))
    .map(([path, data]) => ({
      id: path.replace(/^.*\/|\.json$/g, ""),
      data,
    }));

// The real one needs Vite to resolve the file.
const image = (() => z.string()) as unknown as Parameters<
  typeof serviceSchema
>[0]["image"];
const services = entriesOf("services").map(({ id, data }) => ({
  id,
  data: serviceSchema({ image }).parse(data),
}));
const areas = entriesOf("areas").map(({ data }) => areaSchema.parse(data));
const faqs = entriesOf("faqs").map(({ data }) => faqSchema.parse(data));
const testimonials = entriesOf("testimonials").map(({ data }) =>
  testimonialSchema.parse(data),
);

const review = {
  placeholder: false,
  order: 1,
  quote: "Quote",
  author: "Author",
  area: "Area",
  source: { name: "Google", url: "https://example.com/" },
  verified: true,
};

describe("content", () => {
  it("has the services of the sitemap (plan §5.1), 7 areas and 6 FAQs", () => {
    expect(services.map(({ id }) => id).sort()).toEqual([
      "airbnb-turnover",
      "deep-cleaning",
      "move-in-move-out",
      "office-cleaning",
      "post-construction",
      "regular-home-cleaning",
    ]);
    expect(areas).toHaveLength(7);
    expect(faqs).toHaveLength(6);
  });

  it("orders each collection from 1, without gaps or ties", () => {
    for (const list of [
      services.map(({ data }) => data),
      areas,
      faqs,
      testimonials,
    ])
      expect(list.map(({ order }) => order).sort((a, b) => a - b)).toEqual(
        list.map((_, index) => index + 1),
      );
  });

  it("reads well in the prefilled messages", () => {
    const messages = services.flatMap(({ data }) =>
      areas.map(({ name }) =>
        quoteMessage({ service: data.title, area: name }),
      ),
    );
    expect(messages).toContain(
      "Hi Vero's Cleaning! I'd like a quote for Deep Cleaning in Surrey.",
    );
    // "in Township of Langley" would need an article.
    for (const { name } of areas) expect(name).not.toMatch(/\bof\b|[.,]$/);
    for (const { data } of services)
      expect(data.title).toMatch(/^[A-Z].*Cleaning$/);
  });

  it("has sample reviews that nobody could take for real ones", () => {
    for (const { placeholder, author, quote, source } of testimonials.filter(
      ({ verified }) => !verified,
    )) {
      expect(placeholder).toBe(true);
      expect(quote).toMatch(/^Sample review/);
      expect(author).toMatch(/^Sample client/);
      expect(source.url).toBeUndefined();
    }
  });
});

describe("schemas", () => {
  it("accept a verified review, but not a verified placeholder", () => {
    expect(testimonialSchema.safeParse(review).success).toBe(true);
    expect(
      testimonialSchema.safeParse({ ...review, placeholder: true }).success,
    ).toBe(false);
  });

  it.each(["placeholder", "verified", "source"])(
    "reject a review without `%s`",
    (field) => {
      const rest = Object.fromEntries(
        Object.entries(review).filter(([key]) => key !== field),
      );
      expect(testimonialSchema.safeParse(rest).success).toBe(false);
    },
  );

  it("reject mistyped fields and links that are not https", () => {
    expect(
      testimonialSchema.safeParse({ ...review, verifed: true }).success,
    ).toBe(false);
    expect(
      testimonialSchema.safeParse({
        ...review,
        source: { name: "Google", url: "javascript:alert(1)" },
      }).success,
    ).toBe(false);
  });
});

describe("publishable", () => {
  const items = [{ verified: true }, { verified: false }];
  const isVerified = ({ verified }: { verified: boolean }) => verified;

  it("keeps only what is verified in production, and everything elsewhere", () => {
    expect(publishable(items, isVerified, true)).toEqual([{ verified: true }]);
    expect(publishable(items, isVerified, false)).toEqual(items);
  });

  it("is the only way for a page to get reviews and credentials", () => {
    const direct = Object.entries(sources)
      .filter(([, text]) =>
        /getCollection\(\s*["'`]testimonials|getEntry\(\s*["'`]testimonials|business\.credentials/.test(
          text,
        ),
      )
      .map(([path]) => path);
    expect(direct).toEqual(["/src/lib/content/entries.ts"]);
  });
});

describe("printable", () => {
  it("never shows an email address, alone or inside an object", () => {
    expect(printable("hello@example.com")).not.toContain("example.com");
    expect(printable({ to: ["hello@example.com"] })).not.toContain(
      "example.com",
    );
    expect(printable("+16045550123")).toBe("+16045550123");
    expect(printable([{ days: ["Mo", "Tu"], opens: "08:00", note: "" }])).toBe(
      "days: Mo, Tu, opens: 08:00",
    );
  });
});
