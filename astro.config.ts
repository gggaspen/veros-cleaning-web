import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// Static site generation (ADR-001). Deployed as Cloudflare Workers static assets (ADR-002).
// `site` is the staging/demo URL until F0-01b replaces it with the real domain.
export default defineConfig({
  site: "https://veros-cleaning-web-staging.gggaspen.workers.dev",
  output: "static",
  trailingSlash: "always",
  vite: {
    plugins: [tailwindcss()],
  },
});
