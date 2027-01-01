// @ts-check
// Finds the data that Vero has not confirmed: P() calls in src/ and entries of src/content/ with
// `placeholder: true`. In doubt, it reports: this is what keeps sample data out of production.

/**
 * @typedef {{ file: string, field: string, value: unknown }} Finding
 * @typedef {{ path: string, text: string }} SourceFile
 */

/** Where P() is declared. */
const DECLARATION = "src/config/placeholders.ts";
/**
 * `P("KEY", …)`, also with a type argument or a line break. The key can only be read if literal.
 * Comments count too: a P() call that was commented out is not a confirmed value. A bare "P()" is
 * prose.
 */
const CALL =
  /(?<![\w$.])P\s*(?:<[^()]*?>\s*)?\(\s*(?!\))(?:(["'`])([^"'`]*)\1)?/g;

/**
 * @param {SourceFile[]} files
 * @param {{ key: string, sample: unknown }[]} registry placeholders(), after loading business.ts
 * @returns {Finding[]}
 */
export function codePlaceholders(files, registry) {
  const samples = new Map(registry.map(({ key, sample }) => [key, sample]));
  /** @type {Finding[]} */
  const findings = [];
  for (const { path, text } of files) {
    if (path === DECLARATION || !/\.(?:astro|[cm]?[jt]s)$/.test(path)) continue;
    for (const match of text.matchAll(CALL)) {
      const key = match[2] ?? "(computed key)";
      const line = text.slice(0, match.index).split("\n").length;
      findings.push({
        file: `${path}:${line}`,
        field: key,
        value: samples.has(key) ? samples.get(key) : "(see the file)",
      });
    }
  }
  const found = new Set(findings.map(({ field }) => field));
  for (const [key, sample] of samples)
    if (!found.has(key))
      findings.push({
        file: "src/ (call not found)",
        field: key,
        value: sample,
      });
  return findings;
}

/**
 * An entry is confirmed or not as a whole. Only `placeholder: false` counts as confirmed.
 * @param {SourceFile[]} files
 * @returns {Finding[]}
 */
export function contentPlaceholders(files) {
  return files
    .filter(({ path }) => /^src\/content\/.+\.json$/.test(path))
    .flatMap(({ path, text }) => {
      /** @type {Record<string, unknown>} */
      const entry = JSON.parse(text);
      if (entry["placeholder"] === false) return [];
      const field = ["title", "name", "question", "author"].find(
        (name) => name in entry,
      );
      return [
        {
          file: path,
          field: `${field ?? "entry"} (whole entry)`,
          value: field ? entry[field] : "(see the file)",
        },
      ];
    });
}

/**
 * @param {Finding[]} findings
 * @returns {string}
 */
export function formatFindings(findings) {
  return findings
    .map(
      ({ file, field, value }) =>
        `  ${file}  ${field}  ${JSON.stringify(value)}`,
    )
    .join("\n");
}
