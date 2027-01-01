// Content collections (ADR-0005). The schemas live in src/lib/content/schemas.ts.
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import {
  areaSchema,
  faqSchema,
  serviceSchema,
  testimonialSchema,
} from "./lib/content/schemas";

const entries = (name: string) =>
  glob({ pattern: "*.json", base: `./src/content/${name}` });

export const collections = {
  services: defineCollection({
    loader: entries("services"),
    schema: serviceSchema,
  }),
  areas: defineCollection({ loader: entries("areas"), schema: areaSchema }),
  faqs: defineCollection({ loader: entries("faqs"), schema: faqSchema }),
  // Read it through getTestimonials() (src/lib/content/entries.ts), never directly.
  testimonials: defineCollection({
    loader: entries("testimonials"),
    schema: testimonialSchema,
  }),
};
