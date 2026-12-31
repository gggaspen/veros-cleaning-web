import { describe, expect, it } from "vitest";
import { business } from "../../src/config/business";
import { quoteEmailSubject, quoteMessage } from "../../src/i18n/en";
import { hideEmail, showEmail } from "../../src/lib/contact/email";
import { mailtoHref, smsHref, whatsappHref } from "../../src/lib/contact/links";

const PHONE = "+16045550123";
const TRICKY = "Café & Co: 50% off? Yes + #1 “home” isn't 🏠\nThanks";

describe("messages", () => {
  it("name the service or the area of the page", () => {
    expect(quoteMessage()).toBe(
      "Hi Vero's Cleaning! I'd like a quote for house cleaning. My area is: ",
    );
    expect(quoteMessage({ service: "Deep Cleaning" })).toBe(
      "Hi Vero's Cleaning! I'd like a quote for Deep Cleaning. My area is: ",
    );
    expect(quoteMessage({ area: "Surrey" })).toBe(
      "Hi Vero's Cleaning! I'd like a quote for house cleaning in Surrey.",
    );
    expect(quoteEmailSubject()).toBe("Quote request: house cleaning");
    expect(
      quoteEmailSubject({ service: "Deep Cleaning", area: "Surrey" }),
    ).toBe("Quote request: Deep Cleaning in Surrey");
  });
});

describe("smsHref", () => {
  const href = smsHref(PHONE, TRICKY);

  it("is read by Android: number, then a query with the body (RFC 5724)", () => {
    const [recipient, query] = href.slice("sms:".length).split("?");
    expect(recipient).toBe(PHONE);
    expect(new URLSearchParams(query).get("body")).toBe(TRICKY);
  });

  it("is read by iOS: everything after &body=", () => {
    const [start, body = "", ...rest] = href.split("&body=");
    expect(start).toBe(`sms:${PHONE}?`);
    expect(rest).toEqual([]);
    expect(decodeURIComponent(body)).toBe(TRICKY);
  });

  it("writes spaces as %20, also the last one", () => {
    expect(smsHref(PHONE, "My area is: ")).toBe(
      "sms:+16045550123?&body=My%20area%20is%3A%20",
    );
  });

  it("rejects anything that is not E.164", () => {
    expect(() => smsHref("604-555-0123", "Hi")).toThrow();
  });
});

describe("whatsappHref", () => {
  it("has the number without the plus, and the text encoded", () => {
    const href = whatsappHref(PHONE, TRICKY);
    expect(href).toMatch(/^https:\/\/wa\.me\/16045550123\?text=[^+\s]+$/);
    expect(new URL(href).searchParams.get("text")).toBe(TRICKY);
    expect(() => whatsappHref("16045550123", "Hi")).toThrow();
  });
});

describe("email", () => {
  it("builds the mailto: with an encoded subject", () => {
    expect(mailtoHref("a@example.com", "Quote: tea & biscuits")).toBe(
      "mailto:a@example.com?subject=Quote%3A%20tea%20%26%20biscuits",
    );
  });

  it("hides the address, and gives it back", () => {
    const hidden = hideEmail(business.email);
    expect(showEmail(hidden)).toBe(business.email);
    const [user = "", domain = ""] = business.email.split("@");
    expect(JSON.stringify(hidden)).not.toContain(user);
    expect(JSON.stringify(hidden)).not.toContain(domain);
  });

  it("rejects what is not a plain address", () => {
    for (const bad of ["", "hello", "@x.ca", "a@b@c", "a b@c.ca", "a@c.ca?x"])
      expect(() => hideEmail(bad)).toThrow();
  });
});
