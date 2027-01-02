import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import type { AstroUserConfig } from "astro";
import { deployEnv } from "./scripts/lib/deploy-env.mjs";
import { devPages } from "./scripts/lib/dev-pages.mjs";
import { metaCspDirectiveList } from "./scripts/lib/security-policy.mjs";

type CspConfig = Exclude<
  NonNullable<AstroUserConfig["security"]>["csp"],
  boolean | undefined
>;

// Static site generation (ADR-001). Deployed as Cloudflare Workers static assets (ADR-002).
// `site` is the staging/demo URL until F0-01b replaces it with the real domain.
export default defineConfig({
  site: "https://veros-cleaning-web-staging.gggaspen.workers.dev",
  output: "static",
  trailingSlash: "always",
  integrations: [deployEnv(), devPages(process.env["DEV_PAGES"])],
  security: {
    // Meta CSP with hashes of every bundled script and style (spec 001 FR-1). The other half of
    // the policy (frame-ancestors, base-uri, ...) is a header in public/_headers (FR-3).
    // Not active in `astro dev`: test with `pnpm build && pnpm preview` or `pnpm test:e2e`.
    // `is:inline` scripts are NOT hashed: see CLAUDE.md non-negotiable 2.
    csp: {
      algorithm: "SHA-256",
      directives: metaCspDirectiveList() as NonNullable<
        CspConfig["directives"]
      >,
    },
  },
  vite: {
    plugins: [tailwindcss()],
    environments: {
      prerender: {
        build: {
          rolldownOptions: {
            output: {
              // A stylesheet of its own is small enough for Astro to write it in <head>, hashed.
              // It has to be there: see the file.
              codeSplitting: {
                groups: [
                  { name: "view-transition", test: /view-transition\.css$/ },
                ],
              },
            },
          },
        },
      },
    },
  },
});
