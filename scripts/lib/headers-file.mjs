// @ts-check
// Parser for Cloudflare Workers static assets `_headers` files.
// https://developers.cloudflare.com/workers/static-assets/headers/
// A rule is a URL pattern at column 0 followed by indented `Name: value` lines.
// `! Name` removes a header set by another rule. `#` starts a comment line.

/**
 * @typedef {{ name: string, value: string, line: number }} HeaderLine
 * @typedef {{ pattern: string, line: number, headers: HeaderLine[], removals: string[] }} HeaderRule
 */

/**
 * @param {string} text
 * @returns {{ rules: HeaderRule[], errors: string[], longestLine: number }}
 */
export function parseHeadersFile(text) {
  /** @type {HeaderRule[]} */
  const rules = [];
  /** @type {string[]} */
  const errors = [];
  let longestLine = 0;
  /** @type {HeaderRule | undefined} */
  let current;

  text.split(/\r?\n/).forEach((raw, index) => {
    const line = index + 1;
    longestLine = Math.max(longestLine, raw.length);
    const trimmed = raw.trim();
    if (trimmed === "" || trimmed.startsWith("#")) return;

    if (!/^\s/.test(raw)) {
      current = { pattern: trimmed, line, headers: [], removals: [] };
      rules.push(current);
      return;
    }
    if (!current) {
      errors.push(`line ${line}: header outside a rule`);
      return;
    }
    if (trimmed.startsWith("!")) {
      current.removals.push(trimmed.slice(1).trim());
      return;
    }
    const colon = trimmed.indexOf(":");
    if (colon <= 0) {
      errors.push(`line ${line}: expected "Name: value"`);
      return;
    }
    current.headers.push({
      name: trimmed.slice(0, colon).trim(),
      value: trimmed.slice(colon + 1).trim(),
      line,
    });
  });

  return { rules, errors, longestLine };
}
