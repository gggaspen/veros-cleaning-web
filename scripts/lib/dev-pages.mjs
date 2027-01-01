// @ts-check
// Internal pages under /dev/ (styleguide). They live in src/dev/, outside src/pages/, and get a
// route only in `astro dev` or when the build runs with DEV_PAGES=true. Only the preview job of
// deploy.yml sets it: the dist/ that ci.yml tests and ships to staging and production never has
// them (ADR-0011). If the variable is forgotten, the pages are missing, not public.

/** To add a page: create src/dev/<name>.astro and list it here. */
export const DEV_PAGES = [
  { pattern: "/dev/content", entrypoint: "./src/dev/content.astro" },
  { pattern: "/dev/layout", entrypoint: "./src/dev/layout.astro" },
  { pattern: "/dev/logo", entrypoint: "./src/dev/logo.astro" },
  { pattern: "/dev/styleguide", entrypoint: "./src/dev/styleguide.astro" },
];

/**
 * @param {string} command Astro's command: dev, build, preview or sync
 * @param {string | undefined} flag value of the DEV_PAGES variable
 */
export function devPagesEnabled(command, flag) {
  return command === "dev" || flag === "true";
}

/**
 * @param {string | undefined} flag
 * @returns {import("astro").AstroIntegration}
 */
export function devPages(flag) {
  return {
    name: "dev-pages",
    hooks: {
      "astro:config:setup": ({ command, injectRoute }) => {
        if (!devPagesEnabled(command, flag)) return;
        for (const page of DEV_PAGES) injectRoute(page);
      },
    },
  };
}
