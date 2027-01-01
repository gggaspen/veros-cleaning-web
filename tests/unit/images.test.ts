// F1-06: every image of the site says where it comes from (CLAUDE.md non-negotiable 7).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const { images } = JSON.parse(readFileSync("images.manifest.json", "utf8")) as {
  images: { file: string; source: string }[];
};

describe("images.manifest.json", () => {
  it("lists every file in src/assets/images/, and no other", () => {
    const files = readdirSync("src/assets/images", {
      recursive: true,
      encoding: "utf8",
    })
      .filter((file) => /\.\w+$/.test(file))
      .map((file) => `src/assets/images/${file.replaceAll("\\", "/")}`);
    expect(files.length).toBeGreaterThan(0);
    expect(images.map(({ file }) => file).sort()).toEqual(files.sort());
  });

  it("gives the origin of each one", () => {
    for (const { file, source } of images) {
      expect(existsSync(file), file).toBe(true);
      expect(["placeholder", "ai", "real", "stock"], file).toContain(source);
    }
  });
});
