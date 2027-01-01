// Shape of the entries in src/content/ (ADR-0005). An entry's id, and its URL, is the file name.
// strictObject: a mistyped field fails the build instead of being ignored.
import type { SchemaContext } from "astro:content";
import { z } from "astro/zod";

const text = z.string().trim().min(1);

const base = {
  /** true until Vero confirms the whole entry. No default: whoever writes one has to decide. */
  placeholder: z.boolean(),
  /** Position on the page, from 1. */
  order: z.int().positive(),
};

const questionAndAnswer = { question: text, answer: text };

export const serviceSchema = ({ image }: Pick<SchemaContext, "image">) =>
  z.strictObject({
    ...base,
    /** Also in the prefilled messages: "I'd like a quote for Deep Cleaning in Surrey." */
    title: text,
    summary: text.max(120),
    included: z.array(text).min(3),
    notIncluded: z.array(text).min(1),
    idealFor: z.array(text).min(1),
    faqs: z.array(z.strictObject(questionAndAnswer)),
    /** Missing until F1-12. */
    image: z.strictObject({ src: image(), alt: text }).optional(),
    /** For SeoHead, which adds the business name to the title. */
    seo: z.strictObject({ title: text.max(40), description: text.max(160) }),
  });

export const areaSchema = z.strictObject({
  ...base,
  /** Has to read well after "in": it goes in the prefilled messages. */
  name: text,
  summary: text.max(120),
});

export const faqSchema = z.strictObject({ ...base, ...questionAndAnswer });

export const testimonialSchema = z
  .strictObject({
    ...base,
    quote: text,
    author: text,
    area: text,
    /** Where the review can be checked, e.g. Google. */
    source: z.strictObject({
      name: text,
      url: z.url({ protocol: /^https$/ }).optional(),
    }),
    /** Someone checked that it is real, and the client agreed to it. Production shows no other. */
    verified: z.boolean(),
  })
  .refine(({ placeholder, verified }) => !(placeholder && verified), {
    message: "A placeholder cannot be verified",
    path: ["verified"],
  });
