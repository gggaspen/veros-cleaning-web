// F1-08: the names of the view transitions are written by hand (ServiceImage.astro says why).
import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("every service has its own view-transition-name, and nothing else has one", () => {
  const source = readFileSync(
    "src/components/sections/ServiceImage.astro",
    "utf8",
  );
  const rules = [
    ...source.matchAll(
      /\[data-morph="([^"]+)"\] \{\s*view-transition-name: ([^;]+);/g,
    ),
  ];
  for (const [, id, name] of rules) expect(name).toBe(id);
  expect(rules.map(([, id]) => id).sort()).toEqual(
    readdirSync("src/content/services")
      .map((file) => file.replace(".json", ""))
      .sort(),
  );
});
