/**
 * Builds the document title used across the site.
 * Example module for the F0-02 scaffold; replaced by src/lib/seo in F1-03.
 */
export const SITE_NAME = "Vero's Cleaning";

export function pageTitle(page?: string): string {
  const trimmed = page?.trim();
  return trimmed ? `${trimmed} | ${SITE_NAME}` : SITE_NAME;
}
