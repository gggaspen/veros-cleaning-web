// Everything Vero has not confirmed, for DevPlaceholderBadge. The gate of the production deploy is
// not this list but scripts/check-placeholders.mjs; an e2e test checks that they agree.
import "../../config/business"; // fills the registry
import { placeholders } from "../../config/placeholders";
import { getAreas, getFaqs, getServices, getTestimonials } from "./entries";
import { printable } from "./printable";

export interface PlaceholderGroup {
  name: string;
  items: { label: string; value?: string }[];
}

export async function listPlaceholders(): Promise<PlaceholderGroup[]> {
  const pending = <T extends { data: { placeholder: boolean } }>(
    entries: T[],
    label: (data: T["data"]) => string,
  ) =>
    entries
      .filter(({ data }) => data.placeholder)
      .map(({ data }) => ({ label: label(data) }));

  const groups: PlaceholderGroup[] = [
    {
      name: "Business",
      items: placeholders().map(({ key, sample }) => ({
        label: key,
        value: printable(sample),
      })),
    },
    {
      name: "Services",
      items: pending(await getServices(), ({ title }) => title),
    },
    { name: "Areas", items: pending(await getAreas(), ({ name }) => name) },
    {
      name: "FAQs",
      items: pending(await getFaqs(), ({ question }) => question),
    },
    {
      name: "Reviews",
      items: pending(await getTestimonials(), ({ author }) => author),
    },
  ];
  return groups.filter(({ items }) => items.length > 0);
}
