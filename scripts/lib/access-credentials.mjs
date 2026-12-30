// @ts-check
// Cloudflare Access service token credentials (spec 001 FR-9, AC-14): shape check and log
// redaction, shared by scripts/check-headers.mjs and tests/remote/access.ts.
// Neither function ever returns a credential value.

/** @typedef {{ id: string, secret: string }} AccessCredentials */

/**
 * Problems with the shape of the credentials. Each message names the variable, never its
 * value. A value with a line break or a space would make fetch() throw with the value in the
 * error message, so it is rejected before any request is made.
 * @param {AccessCredentials} credentials
 * @returns {string[]}
 */
export function credentialProblems({ id, secret }) {
  /** @type {string[]} */
  const problems = [];
  for (const [name, value] of [
    ["CF_ACCESS_CLIENT_ID", id],
    ["CF_ACCESS_CLIENT_SECRET", secret],
  ]) {
    if (!value) problems.push(`${name} is empty`);
    else if (/\s/.test(value))
      problems.push(
        `${name} contains spaces or line breaks: set it again with the bare value`,
      );
    else if (!/^[\x21-\x7e]+$/.test(value))
      problems.push(`${name} contains characters that are not printable ASCII`);
  }
  if (id && !/\s/.test(id) && !id.endsWith(".access"))
    problems.push(
      'CF_ACCESS_CLIENT_ID does not end in ".access": it may be the client secret',
    );
  return problems;
}

/**
 * A function that replaces every credential in a text with "[redacted]": each whole value and
 * each line of it, so a value split across lines is hidden too.
 * @param {string[]} values
 * @returns {(text: string) => string}
 */
export function redactor(values) {
  const pieces = [
    ...new Set(values.flatMap((value) => [value, ...value.split(/\s+/)])),
  ]
    .filter((piece) => piece.length >= 4)
    .sort((a, b) => b.length - a.length);
  return (text) =>
    pieces.reduce((out, piece) => out.replaceAll(piece, "[redacted]"), text);
}
