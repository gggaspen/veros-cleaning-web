// Spec 001 FR-6 and FR-8 f (file part), AC-11.
import { describe, expect, it } from "vitest";
import text from "../../public/.well-known/security.txt?raw";
import {
  parseSecurityTxt,
  securityTxtProblems,
} from "../../scripts/lib/security-txt.mjs";

describe("public/.well-known/security.txt", () => {
  it("is valid today: Contact, one Expires 30 days to one year ahead, no email", () => {
    expect(securityTxtProblems(text)).toEqual([]);
  });

  it("points Contact at the repository's private vulnerability reporting", () => {
    expect(parseSecurityTxt(text).get("contact")).toEqual([
      "https://github.com/gggaspen/veros-cleaning-web/security/advisories/new",
    ]);
    expect(parseSecurityTxt(text).get("preferred-languages")).toEqual([
      "en, es",
    ]);
  });
});

describe("securityTxtProblems", () => {
  const now = new Date("2026-12-23T00:00:00Z");
  const valid =
    "Contact: https://example.org/report\nExpires: 2027-06-01T00:00:00Z\n";

  it("accepts a valid file", () => {
    expect(securityTxtProblems(valid, now)).toEqual([]);
  });

  it("flags expiry too close, too far, missing or repeated", () => {
    expect(
      securityTxtProblems(valid, new Date("2027-05-15T00:00:00Z")),
    ).toHaveLength(1);
    expect(
      securityTxtProblems(valid.replace("2027-06-01", "2028-06-01"), now),
    ).toHaveLength(1);
    expect(
      securityTxtProblems("Contact: https://example.org/r\n", now),
    ).toHaveLength(1);
    expect(
      securityTxtProblems(`${valid}Expires: 2027-06-02T00:00:00Z\n`, now),
    ).toHaveLength(1);
  });

  it("flags email contacts and a missing Contact", () => {
    expect(
      securityTxtProblems(
        valid.replace("https://example.org/report", "mailto:a@b.ca"),
        now,
      ),
    ).not.toEqual([]);
    expect(securityTxtProblems("Expires: 2027-06-01T00:00:00Z\n", now)).toEqual(
      ["missing Contact"],
    );
  });
});
