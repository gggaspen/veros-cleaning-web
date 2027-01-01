// F1-05: what the placeholder guard finds. tests/build/ runs the script itself.
import { describe, expect, it } from "vitest";
import {
  codePlaceholders,
  contentPlaceholders,
  formatFindings,
} from "../../scripts/lib/find-placeholders.mjs";

const code = (text: string, path = "src/config/business.ts") => [
  { path, text },
];
const entry = (data: unknown) => [
  { path: "src/content/faqs/a.json", text: JSON.stringify(data) },
];

describe("codePlaceholders", () => {
  it("gives file, line, key and value", () => {
    expect(
      codePlaceholders(code('const a = 1;\nconst b = P("PHONE", "+1604");'), [
        { key: "PHONE", sample: "+1604" },
      ]),
    ).toEqual([
      { file: "src/config/business.ts:2", field: "PHONE", value: "+1604" },
    ]);
  });

  it("sees type arguments, line breaks and .astro files", () => {
    const text = 'P<Hours[]>("HOURS", []);\nP(\n  "AREAS",\n  [],\n);';
    expect(
      codePlaceholders(code(text, "src/pages/index.astro"), []).map(
        ({ field }) => field,
      ),
    ).toEqual(["HOURS", "AREAS"]);
  });

  it("reports what it cannot read, instead of skipping it", () => {
    expect(codePlaceholders(code("P(key, 1)"), [])).toHaveLength(1);
    expect(codePlaceholders(code('// P("OLD", 1)'), [])).toHaveLength(1);
    expect(
      codePlaceholders(code(""), [{ key: "HIDDEN", sample: 1 }]),
    ).toMatchObject([{ field: "HIDDEN", value: 1 }]);
  });

  it("ignores the declaration, other functions and prose", () => {
    expect(
      codePlaceholders(code('MAP("a"); http.P("b"); // goes through P().'), []),
    ).toEqual([]);
    expect(
      codePlaceholders(
        code("export function P<T>(key: string)", "src/config/placeholders.ts"),
        [],
      ),
    ).toEqual([]);
  });
});

describe("contentPlaceholders", () => {
  it("lists every entry that is not explicitly confirmed", () => {
    expect(contentPlaceholders(entry({ placeholder: true, name: "Surrey" }))) //
      .toEqual([
        {
          file: "src/content/faqs/a.json",
          field: "name (whole entry)",
          value: "Surrey",
        },
      ]);
    expect(contentPlaceholders(entry({ name: "Surrey" }))).toHaveLength(1);
    expect(contentPlaceholders(entry({ placeholder: "no" }))).toHaveLength(1);
    expect(contentPlaceholders(entry({ placeholder: false }))).toEqual([]);
  });

  it("does not take an unreadable file for a clean one", () => {
    expect(() =>
      contentPlaceholders([{ path: "src/content/faqs/a.json", text: "{" }]),
    ).toThrow();
  });
});

describe("formatFindings", () => {
  it("writes file, field and value on one line", () => {
    expect(formatFindings([{ file: "a.ts:1", field: "KEY", value: "x" }])).toBe(
      '  a.ts:1  KEY  "x"',
    );
  });
});
