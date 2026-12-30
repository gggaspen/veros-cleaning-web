// FR-8 a: public/_headers contract (spec 001, AC-5 and AC-17).
import { describe, expect, it } from "vitest";
import text from "../../public/_headers?raw";
import { parseHeadersFile } from "../../scripts/lib/headers-file.mjs";
import {
  FETCH_DIRECTIVES,
  GLOBAL_HEADERS,
  HEADER_ONLY_DIRECTIVES,
  HEADER_RULES,
  HSTS_STAGE,
  HSTS_STAGES,
  META_CSP_DIRECTIVES,
  cspProblems,
  parseCsp,
} from "../../scripts/lib/security-policy.mjs";

const { rules, errors, longestLine } = parseHeadersFile(text);

describe("public/_headers", () => {
  it("exists and parses", () => {
    expect(text).not.toBe("");
    expect(errors).toEqual([]);
  });

  it("has exactly the rules and values of FR-3, in order", () => {
    const actual = rules.map((rule) => ({
      pattern: rule.pattern,
      headers: Object.fromEntries(rule.headers.map((h) => [h.name, h.value])),
    }));
    expect(actual).toEqual(HEADER_RULES);
    expect(rules.every((rule) => rule.removals.length === 0)).toBe(true);
  });

  it("sets each header name in one rule only (fact 13)", () => {
    // Every rule here can match the same URL (/* matches all), so a name repeated anywhere
    // would be sent twice.
    const seen = new Map<string, string>();
    for (const rule of rules) {
      for (const { name } of rule.headers) {
        const key = name.toLowerCase();
        expect(
          seen.get(key),
          `${name} set again in ${rule.pattern}`,
        ).toBeUndefined();
        seen.set(key, rule.pattern);
      }
    }
  });

  it("stays within the Cloudflare limits", () => {
    expect(rules.length).toBeLessThanOrEqual(100);
    expect(longestLine).toBeLessThanOrEqual(2000);
  });

  it("keeps the workers.dev noindex rule of F0-03", () => {
    const rule = rules.find(
      (r) => r.pattern === "https://:worker.:subdomain.workers.dev/*",
    );
    expect(rule?.headers).toEqual([
      expect.objectContaining({
        name: "X-Robots-Tag",
        value: "noindex, nofollow",
      }),
    ]);
  });

  it("sends the HSTS value of the stage in force (FR-5, AC-17)", () => {
    expect(GLOBAL_HEADERS["Strict-Transport-Security"]).toBe(
      HSTS_STAGES[HSTS_STAGE],
    );
    expect(GLOBAL_HEADERS["Strict-Transport-Security"]).not.toMatch(/preload/i);
  });
});

describe("CSP split (G2)", () => {
  const header = GLOBAL_HEADERS["Content-Security-Policy"];
  const headerDirectives = [...parseCsp(header).keys()];
  const metaDirectives = Object.keys(META_CSP_DIRECTIVES);

  it("the header carries only header-only directives, all of them", () => {
    expect(headerDirectives.toSorted()).toEqual(
      HEADER_ONLY_DIRECTIVES.toSorted(),
    );
    expect(cspProblems(header, { side: "header" })).toEqual([]);
  });

  it("the meta carries only fetch directives and none of the header's", () => {
    for (const name of metaDirectives) expect(FETCH_DIRECTIVES).toContain(name);
    expect(metaDirectives.filter((d) => headerDirectives.includes(d))).toEqual(
      [],
    );
  });

  it("cspProblems flags what FR-1 forbids", () => {
    expect(
      cspProblems("script-src 'self' 'unsafe-inline'", { side: "meta" }),
    ).toHaveLength(1);
    expect(cspProblems("img-src *", { side: "meta" })).toHaveLength(1);
    expect(cspProblems("img-src http:", { side: "meta" })).toHaveLength(1);
    expect(
      cspProblems("connect-src https://evil.example", { side: "meta" }),
    ).toHaveLength(1);
    // Origins without https:// authorise a host too (FR-7 allow-list).
    for (const source of [
      "cdn.evil.example",
      "evil.example:443",
      "ws://evil.example",
      "blob:",
    ])
      expect(
        cspProblems(`connect-src 'self' ${source}`, { side: "meta" }),
        source,
      ).toHaveLength(1);
    expect(
      cspProblems("frame-ancestors 'none'", { side: "meta" }),
    ).toHaveLength(2);
    expect(cspProblems("default-src 'self'", { side: "header" })).toHaveLength(
      1,
    );
    expect(
      cspProblems("default-src 'self'; script-src 'self' 'sha256-abc='", {
        side: "meta",
      }),
    ).toEqual([]);
  });
});
