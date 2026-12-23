// @ts-check
// RFC 9116 checks for /.well-known/security.txt (spec 001 FR-6, FR-8 f).

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * @param {string} text
 * @returns {Map<string, string[]>} lower-case field name -> values, in order
 */
export function parseSecurityTxt(text) {
  /** @type {Map<string, string[]>} */
  const fields = new Map();
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (line === "" || line.startsWith("#")) continue;
    const colon = line.indexOf(":");
    if (colon <= 0) continue;
    const name = line.slice(0, colon).trim().toLowerCase();
    fields.set(name, [
      ...(fields.get(name) ?? []),
      line.slice(colon + 1).trim(),
    ]);
  }
  return fields;
}

/**
 * Problems with a security.txt body (empty list when valid).
 * @param {string} text
 * @param {Date} [now]
 * @returns {string[]}
 */
export function securityTxtProblems(text, now = new Date()) {
  /** @type {string[]} */
  const problems = [];
  const fields = parseSecurityTxt(text);
  const contacts = fields.get("contact") ?? [];
  const expires = fields.get("expires") ?? [];

  if (contacts.length === 0) problems.push("missing Contact");
  for (const contact of contacts) {
    if (!contact.startsWith("https://"))
      problems.push(
        `Contact must be an https:// URL (T7, no email): ${contact}`,
      );
  }
  if (/mailto:|[^\s@/]+@[^\s@/]+\.[a-z]{2,}/i.test(text))
    problems.push("contains an email address (T7)");

  if (expires.length !== 1) {
    problems.push(`expected exactly one Expires, found ${expires.length}`);
  } else {
    const value = expires[0] ?? "";
    const date = new Date(value);
    const ahead = date.getTime() - now.getTime();
    if (!/^\d{4}-\d{2}-\d{2}T/.test(value) || Number.isNaN(date.getTime()))
      problems.push(`Expires is not an RFC 3339 date: ${value}`);
    else if (ahead < 30 * DAY_MS)
      problems.push(
        `Expires ${value} is less than 30 days ahead: renew it (plan §13.4)`,
      );
    else if (ahead > 365 * DAY_MS)
      problems.push(`Expires ${value} is more than one year ahead (RFC 9116)`);
  }
  return problems;
}
