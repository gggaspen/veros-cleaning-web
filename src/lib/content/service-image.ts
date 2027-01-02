// The image of a service, for its card and its page.
import type { ImageMetadata } from "astro";
import type { CollectionEntry } from "astro:content";

// Until F1-12 gives each entry its own image.
const placeholders = import.meta.glob<ImageMetadata>(
  "../../assets/images/service-*.jpg",
  { import: "default", eager: true },
);

export interface ServiceImage {
  src: ImageMetadata;
  alt: string;
}

export function serviceImage({
  id,
  data,
}: CollectionEntry<"services">): ServiceImage {
  const src = placeholders[`../../assets/images/service-${id}.jpg`];
  const image = data.image ?? (src && { src, alt: "" });
  if (!image) throw new Error(`The service "${id}" has no image`);
  return image;
}
