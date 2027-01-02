// Structured data (plan §9.2), typed with schema-dts: a wrong property does not compile.
// The full description of the business arrives with F1-13; until then the other types point to it
// by its @id. Nothing here may present sample data as real: no phone, hours, prices or reviews.
import type {
  BreadcrumbList,
  HomeAndConstructionBusiness,
  Service,
  Thing,
  WebSite,
  WithContext,
} from "schema-dts";
import { business } from "../../config/business";
import type { NavItem } from "../../config/navigation";

export type JsonLd = WithContext<Thing>;

/** Escapes "<", so no value can close the <script> element or open a comment (spec 001 FR-2). */
export function serializeJsonLd(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

export function websiteJsonLd(home: URL): WithContext<WebSite> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": new URL("#website", home).href,
    url: home.href,
    name: business.name,
    inLanguage: "en-CA",
  };
}

const businessReference = (home: URL): HomeAndConstructionBusiness => ({
  "@type": "HomeAndConstructionBusiness",
  "@id": new URL("#business", home).href,
  name: business.name,
  url: home.href,
});

interface ServiceData {
  title: string;
  summary: string;
  /** Root-relative. */
  href: string;
  /** The ones Vero has not confirmed are left out. */
  areas: readonly { name: string; placeholder: boolean }[];
}

export function serviceJsonLd(
  { title, summary, href, areas }: ServiceData,
  home: URL,
): WithContext<Service> {
  const url = new URL(href, home).href;
  const confirmed = areas
    .filter(({ placeholder }) => !placeholder)
    .map(({ name }) => name);
  // Place, not City: Cloverdale is a neighbourhood. The business's own town is a known fact.
  const places = confirmed.length ? confirmed : [business.address.locality];
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    url,
    name: title,
    serviceType: title,
    description: summary,
    provider: businessReference(home),
    areaServed: places.map((name) => ({
      "@type": "Place",
      name: `${name}, ${business.address.region}`,
    })),
  };
}

/** From the home to the page itself, as in Breadcrumbs.astro. */
export function breadcrumbJsonLd(
  crumbs: readonly NavItem[],
  home: URL,
): WithContext<BreadcrumbList> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(({ label, href }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: label,
      item: new URL(href, home).href,
    })),
  };
}
