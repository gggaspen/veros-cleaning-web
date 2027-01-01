import { describe, expect, it } from "vitest";
import { business } from "../../src/config/business";
import { ariaCurrent, LEGAL_NAV, MAIN_NAV } from "../../src/config/navigation";
import { P, placeholders } from "../../src/config/placeholders";
import { formatPhone, telHref } from "../../src/lib/contact/phone";
import {
  formatDays,
  formatHours,
  formatTime,
} from "../../src/lib/opening-hours";

describe("P", () => {
  it("returns the sample itself and records it", () => {
    const sample = ["a"];
    expect(P("TEST_KEY", sample)).toBe(sample);
    expect(placeholders()).toContainEqual({ key: "TEST_KEY", sample });
  });
});

describe("business", () => {
  it("marks every unconfirmed value as a placeholder", () => {
    expect(placeholders().map(({ key }) => key)).toEqual(
      expect.arrayContaining([
        "LEGAL_NAME",
        "PHONE",
        "WHATSAPP",
        "EMAIL",
        "RESPONSE_TIME",
        "HOURS",
        "SOCIALS",
        "VALUE_PLAN",
        "VALUE_CARE",
        "VALUE_QUOTE",
        "VALUE_CONTACT",
      ]),
    );
  });

  it("has a tagline that is final, and no credentials without proof", () => {
    expect(business.tagline).toBe("Advanced Cleaning and Sanitization");
    expect(placeholders().map(({ sample }) => sample)).not.toContain(
      business.tagline,
    );
    expect(business.credentials.filter(({ verified }) => !verified)).toEqual(
      [],
    );
  });
});

describe("phone", () => {
  it("shows North American numbers the local way", () => {
    expect(formatPhone("+16045550123")).toBe("(604) 555-0123");
    expect(formatPhone("+541155501234")).toBe("+541155501234");
  });

  it("builds the tel: link, and rejects anything that is not E.164", () => {
    expect(telHref("+16045550123")).toBe("tel:+16045550123");
    expect(() => telHref("604-555-0123")).toThrow();
    expect(() => formatPhone("(604) 555-0123")).toThrow();
  });
});

describe("opening hours", () => {
  it("joins runs of three or more days, and lists the rest", () => {
    expect(formatDays(["Mo", "Tu", "We", "Th", "Fr"])).toBe("Monday to Friday");
    expect(formatDays(["Sa"])).toBe("Saturday");
    expect(formatDays(["Su", "Sa"])).toBe("Saturday and Sunday");
    expect(formatDays(["Mo", "We", "Fr"])).toBe("Monday, Wednesday and Friday");
  });

  it("uses a 12-hour clock", () => {
    expect(formatTime("00:00")).toBe("12 a.m.");
    expect(formatTime("12:00")).toBe("12 p.m.");
    expect(formatTime("17:30")).toBe("5:30 p.m.");
    expect(() => formatTime("8:00")).toThrow();
    expect(() => formatTime("24:00")).toThrow();
  });

  it("formats a whole week", () => {
    expect(
      formatHours([{ days: ["Sa"], opens: "09:00", closes: "15:00" }]),
    ).toEqual([{ days: "Saturday", time: "9 a.m. to 3 p.m." }]);
  });
});

describe("navigation", () => {
  it("uses root-relative links with a trailing slash", () => {
    for (const { href } of [...MAIN_NAV, ...LEGAL_NAV])
      expect(href).toMatch(/^\/([a-z-]+\/)+$/);
  });

  it("marks the current page and its section", () => {
    expect(ariaCurrent("/services/", "/services/")).toBe("page");
    expect(ariaCurrent("/services/", "/services/deep-cleaning/")).toBe("true");
    expect(ariaCurrent("/services/", "/service-areas/")).toBeUndefined();
    expect(ariaCurrent("/", "/about/")).toBeUndefined();
  });
});
