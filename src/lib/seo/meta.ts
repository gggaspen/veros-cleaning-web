// Page metadata: the props of SeoHead and BaseLayout, and the title pattern (plan §9.1).
import { business } from "../../config/business";
import type { JsonLd } from "./json-ld";

export interface OpenGraph {
  /** Defaults to the page title, without the site name. */
  title?: string;
  description?: string;
  type?: "website" | "article";
  /** Root-relative or absolute, 1200x630. */
  image?: string;
  imageAlt?: string;
}

export interface SeoProps {
  /** Page name, at most about 40 characters. The site name is added after it. */
  title: string;
  /** At most 155 characters, unique per page. */
  description: string;
  /** Defaults to the page's own URL. */
  canonical?: string | undefined;
  og?: OpenGraph | undefined;
  jsonLd?: JsonLd | JsonLd[] | undefined;
  noindex?: boolean | undefined;
}

export const DEFAULT_OG_IMAGE = {
  src: "/og/default.png",
  alt: `${business.name} logo`,
};

/** "Deep Cleaning in Langley, BC" -> "Deep Cleaning in Langley, BC | Vero's Cleaning" */
export function pageTitle(page: string): string {
  const trimmed = page.trim();
  return trimmed && trimmed !== business.name
    ? `${trimmed} | ${business.name}`
    : business.name;
}
