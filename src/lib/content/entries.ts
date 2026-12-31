// The content of the site, in page order. Pages read reviews and credentials only through here
// (tests/unit/content.test.ts), so the unverified ones cannot reach production.
import { getCollection } from "astro:content";
import { business } from "../../config/business";
import { isProduction } from "../../config/deploy-env";
import { publishable } from "../verified";

const byOrder = (
  a: { data: { order: number } },
  b: { data: { order: number } },
) => a.data.order - b.data.order;

export const getServices = async () =>
  (await getCollection("services")).sort(byOrder);

export const getAreas = async () =>
  (await getCollection("areas")).sort(byOrder);

export const getFaqs = async () => (await getCollection("faqs")).sort(byOrder);

export const getTestimonials = async () =>
  publishable(
    (await getCollection("testimonials")).sort(byOrder),
    ({ data }) => data.verified,
    isProduction,
  );

export const getCredentials = () =>
  publishable(business.credentials, ({ verified }) => verified, isProduction);
