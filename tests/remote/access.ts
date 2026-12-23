// Cloudflare Access service token for the remote suite (spec 001 FR-9).
// The two headers are added only to requests for the deployed origin, never to the whole
// context, so no third-party request (F1-14 analytics) can receive them.
import type { BrowserContext } from "@playwright/test";
import { credentialProblems } from "../../scripts/lib/access-credentials.mjs";

export async function authorizeAccess(
  context: BrowserContext,
  baseURL: string,
) {
  const id = process.env["CF_ACCESS_CLIENT_ID"];
  const secret = process.env["CF_ACCESS_CLIENT_SECRET"];
  if (!id || !secret) return false;
  // A malformed value would make the request throw with the value in its message.
  const problems = credentialProblems({ id, secret });
  if (problems.length > 0) throw new Error(problems.join("; "));
  const origin = new URL(baseURL).origin;
  await context.route(
    (url) => url.origin === origin,
    async (route) => {
      // route.continue({ headers }) would re-apply the token to every redirect it follows,
      // whatever its host. Fetch without following redirects instead: the browser then follows
      // any 3xx itself, and the new request passes this origin filter again.
      const response = await route.fetch({
        headers: {
          ...route.request().headers(),
          "cf-access-client-id": id,
          "cf-access-client-secret": secret,
        },
        maxRedirects: 0,
      });
      await route.fulfill({ response });
    },
  );
  return true;
}
