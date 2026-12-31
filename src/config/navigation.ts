// Site navigation, shared by the header, the mobile menu and the footer.

export interface NavItem {
  label: string;
  /** Root-relative, with the trailing slash (trailingSlash: "always"). */
  href: string;
}

export const MAIN_NAV: readonly NavItem[] = [
  { label: "Services", href: "/services/" },
  { label: "Areas", href: "/service-areas/" },
  { label: "About", href: "/about/" },
  { label: "Contact", href: "/contact/" },
];

export const LEGAL_NAV: readonly NavItem[] = [
  { label: "Privacy", href: "/privacy/" },
];

/** Where "Get a free quote" goes without JavaScript. */
export const QUOTE_HREF = "/contact/";

/** Spread it on every quote link or button: it opens the ContactSheet (ContactSheet.astro). */
export const QUOTE_LINK = {
  href: QUOTE_HREF,
  "aria-haspopup": "dialog",
  "data-open-contact": "",
  "data-event": "contact_sheet_open",
} as const;

/** Value of aria-current: "page" on the page itself, "true" on the pages below it. */
export function ariaCurrent(
  href: string,
  pathname: string,
): "page" | "true" | undefined {
  if (pathname === href) return "page";
  return href !== "/" && pathname.startsWith(href) ? "true" : undefined;
}
