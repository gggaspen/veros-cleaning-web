// Site navigation, shared by the header, the mobile menu and the footer.

export interface NavItem {
  label: string;
  /** Root-relative, with the trailing slash (trailingSlash: "always"). */
  href: string;
}

export const HOME: NavItem = { label: "Home", href: "/" };

/** The header and the mobile menu add a list of the services under this link. */
export const SERVICES: NavItem = { label: "Services", href: "/services/" };

/** Page of a service. Its slug is the id of the entry. */
export const serviceHref = (id: string) => `${SERVICES.href}${id}/`;

export const MAIN_NAV: readonly NavItem[] = [
  SERVICES,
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
