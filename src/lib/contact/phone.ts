// Phone numbers: stored as E.164 in business.ts, shown the Canadian way.

const E164 = /^\+[1-9]\d{6,14}$/;

export function assertE164(phone: string): void {
  // Fails the build: a bad number in the header would lose calls without anybody noticing.
  if (!E164.test(phone))
    throw new Error(`Not an E.164 phone number: "${phone}"`);
}

/** "+16045550123" -> "(604) 555-0123". Numbers from outside North America stay as they are. */
export function formatPhone(phone: string): string {
  assertE164(phone);
  return phone.replace(/^\+1(\d{3})(\d{3})(\d{4})$/, "($1) $2-$3");
}

export function telHref(phone: string): string {
  assertE164(phone);
  return `tel:${phone}`;
}
