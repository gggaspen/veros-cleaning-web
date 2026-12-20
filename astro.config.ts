import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";

// Static site generation (ADR-001). Deployed as Cloudflare Workers static assets (ADR-002).
// `site` is set in F0-03, once the workers.dev URL exists.
export default defineConfig({
  output: "static",
  trailingSlash: "always",
  vite: {
    plugins: [tailwindcss()],
  },
});
