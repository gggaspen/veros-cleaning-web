// Links that open another app with a message ready to send. `tel:` is in phone.ts.
// Text goes through encodeURIComponent, never URLSearchParams: that one writes spaces as "+", and
// the SMS and email apps show the plus signs.
import { assertE164 } from "./phone";

/** Apostrophes too: some browsers encode them in the link and others do not. */
const encode = (text: string) =>
  encodeURIComponent(text).replaceAll("'", "%27");

/**
 * `sms:+16045550123?&body=...`. The "?&" is on purpose, one link for both systems:
 * - Android follows RFC 5724 and reads `body` from the query, after the "?". The empty parameter
 *   before the "&" is ignored.
 * - iOS looks for "&body=" and does not need the "?". Apple documents no body at all.
 * The alternative is to detect the system in JavaScript, and then the link fails without it.
 * Always with a number: without one, some apps drop the body.
 */
export function smsHref(phone: string, body: string): string {
  assertE164(phone);
  return `sms:${phone}?&body=${encode(body)}`;
}

/** wa.me wants the international number without the "+". */
export function whatsappHref(phone: string, text: string): string {
  assertE164(phone);
  return `https://wa.me/${phone.slice(1)}?text=${encode(text)}`;
}

export function mailtoHref(address: string, subject: string): string {
  return `mailto:${address}?subject=${encode(subject)}`;
}
