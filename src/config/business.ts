// Single source of truth for the business data. Never invent a fact here: anything Vero has not
// confirmed goes through P(). To confirm one, replace the P() call with the real value.
// The extension lets Node run this file as it is (scripts/check-placeholders.mjs).
import { P } from "./placeholders.ts";

export type Weekday = "Mo" | "Tu" | "We" | "Th" | "Fr" | "Sa" | "Su";

export interface OpeningHours {
  /** Consecutive days read as a range on the page. */
  days: Weekday[];
  /** 24-hour "HH:MM", local time. */
  opens: string;
  closes: string;
}

export interface Socials {
  /** Profile URL, or "" when there is none. */
  instagram: string;
  facebook: string;
}

export interface Credential {
  name: string;
  /** Renders in production only when true, with proof on file: getCredentials(). */
  verified: boolean;
}

/** A reason to choose the business: a promise, so each one has to be confirmed. */
export interface ValueProp {
  title: string;
  text: string;
}

export const business = {
  name: "Vero's Cleaning",
  legalName: P("LEGAL_NAME", "Vero's Cleaning"),
  // Cut off in the only logo file there is. Vero left the wording to us (2026-12-31).
  tagline: "Advanced Cleaning and Sanitization",
  // 555-01XX is reserved for fiction: these numbers belong to nobody.
  phoneE164: P("PHONE", "+16045550123"),
  whatsappE164: P("WHATSAPP", "+16045550123"),
  // Never print it in the HTML (scrapers): tests/e2e/layout.spec.ts checks dist/.
  email: P("EMAIL", "hello@veroscleaning.ca"),
  responseTime: P("RESPONSE_TIME", "We usually reply within 2 hours"),
  hours: P<OpeningHours[]>("HOURS", [
    { days: ["Mo", "Tu", "We", "Th", "Fr"], opens: "08:00", closes: "18:00" },
    { days: ["Sa"], opens: "09:00", closes: "15:00" },
  ]),
  // Service-area business: no street address anywhere on the site.
  address: { locality: "Langley", region: "BC", country: "CA" },
  // The areas we serve are a collection: src/content/areas/.
  // The sample is Instagram's home page: a made-up handle could be somebody's account.
  socials: P<Socials>("SOCIALS", {
    instagram: "https://www.instagram.com/",
    facebook: "",
  }),
  credentials: [] as Credential[],
  // "Why Vero's" on the home. Eco products, pet-friendly, a guarantee and the same team every time
  // are stronger, but only Vero can say if they are true: docs/content/copy-review.md.
  valueProps: [
    P<ValueProp>("VALUE_PLAN", {
      title: "Your home, your plan",
      text: "Tell us which rooms matter most, and we will shape the visit around them.",
    }),
    P<ValueProp>("VALUE_CARE", {
      title: "Kids, pets and allergies in mind",
      text: "Let us know before the first visit, and we will choose the products together.",
    }),
    P<ValueProp>("VALUE_QUOTE", {
      title: "A clear quote first",
      text: "You will know what is included before we start, and the quote is free.",
    }),
    P<ValueProp>("VALUE_CONTACT", {
      title: "Easy to reach",
      text: "Call, text or message us, whichever is easiest for you.",
    }),
  ],
};
