// Cloudflare Access service token for the remote suite (spec 001 FR-9).
// The two headers are added only to requests for the deployed origin, never to the whole
// context, so no third-party request (F1-14 analytics) can receive them.
import type { BrowserContext } from "@playwright/test";

export async function authorizeAccess(
  context: BrowserContext,
  baseURL: string,
) {
  const id = process.env["CF_ACCESS_CLIENT_ID"];
  const secret = process.env["CF_ACCESS_CLIENT_SECRET"];
  if (!id || !secret) return false;
  const origin = new URL(baseURL).origin;
  await context.route(
    (url) => url.origin === origin,
    (route) =>
      route.continue({
        headers: {
          ...route.request().headers(),
          "cf-access-client-id": id,
          "cf-access-client-secret": secret,
        },
      }),
  );
  return true;
}
