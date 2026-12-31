/// <reference types="vitest/config" />
import { getViteConfig } from "astro/config";

export default getViteConfig({
  test: {
    include: ["tests/unit/**/*.test.ts", "tests/hooks/**/*.test.mjs"],
    // Vitest empties imported .css files, even with ?raw. The contrast test reads the real tokens.
    css: { include: [/tokens\.css/] },
    // Hook tests spawn Prettier and ESLint in a child process.
    testTimeout: 30_000,
  },
});
