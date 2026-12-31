// Structured data (plan §9.2). The builders for the business, services and breadcrumbs arrive
// with F1-08 and F1-13.
import { business } from "../../config/business";

export type JsonLd = { "@context": "https://schema.org" } & Record<
  string,
  unknown
>;

/** Escapes "<", so no value can close the <script> element or open a comment (spec 001 FR-2). */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

export function websiteJsonLd(home: URL): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": new URL("#website", home).href,
    url: home.href,
    name: business.name,
    inLanguage: "en-CA",
  };
}
