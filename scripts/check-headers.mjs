#!/usr/bin/env node
// @ts-check
// Post-deploy security headers check (spec 001 FR-8 d and f; AC-6, AC-10, AC-11, AC-17).
//
//   node scripts/check-headers.mjs <base-url> <preview|staging|production>
//
// Requests /, a nested page (when the home page links one), a missing path, a redirect,
// a /_astro/* asset and /.well-known/security.txt, and compares every response with
// expectedHeaders(env) from scripts/lib/security-policy.mjs: exact value, sent once.
//
// Preview and staging sit behind Cloudflare Access: set CF_ACCESS_CLIENT_ID and
// CF_ACCESS_CLIENT_SECRET (spec FR-9). They are sent only to <base-url>'s origin, redirects are
// never followed, and request headers are never printed. Production gets no credentials.
// Exits 1 with one FAIL line per failed check.

import { pathToFileURL } from "node:url";
import { credentialProblems, redactor } from "./lib/access-credentials.mjs";
import { ASSET_HEADERS, expectedHeaders } from "./lib/security-policy.mjs";
import { securityTxtProblems } from "./lib/security-txt.mjs";

/** @typedef {import("./lib/security-policy.mjs").DeployEnv} DeployEnv */
/** @typedef {import("./lib/access-credentials.mjs").AccessCredentials} AccessCredentials */
/**
 * @typedef {object} CheckOptions
 * @property {string} baseUrl
 * @property {DeployEnv} env
 * @property {AccessCredentials | undefined} credentials
 * @property {typeof fetch} [fetchImpl]
 * @property {(line: string) => void} [log]
 */

const ENVS = ["preview", "staging", "production"];

/**
 * @param {CheckOptions} options
 * @returns {Promise<string[]>} failures (empty when everything passed)
 */
export async function checkHeaders({
  baseUrl,
  env,
  credentials,
  fetchImpl = fetch,
  log = console.log,
}) {
  const base = new URL(baseUrl);
  /** Defence in depth: never let a credential reach the log, even if a server reflects it. */
  const redact = redactor(
    credentials ? [credentials.secret, credentials.id] : [],
  );
  const say = (/** @type {string} */ line) => log(redact(line));
  /** @type {string[]} */
  const failures = [];
  const fail = (/** @type {string} */ message) => {
    const safe = redact(message);
    failures.push(safe);
    log(`  FAIL ${safe}`);
  };
  const expected = expectedHeaders(env);

  if (credentials) {
    const problems = credentialProblems(credentials);
    for (const problem of problems) fail(problem);
    if (problems.length > 0) return failures;
  }

  try {
    await runChecks();
  } catch (error) {
    // fetch() errors can quote request headers; fail() redacts them.
    fail(
      `request failed: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  return failures;

  async function runChecks() {
    /** @param {string} path */
    const get = async (path) => {
      const url = new URL(path, base);
      /** @type {Record<string, string>} */
      const headers = { "user-agent": "veros-cleaning-web-check-headers" };
      if (credentials && url.origin === base.origin) {
        headers["cf-access-client-id"] = credentials.id;
        headers["cf-access-client-secret"] = credentials.secret;
      }
      const res = await fetchImpl(url, { redirect: "manual", headers });
      const location = res.headers.get("location") ?? "";
      say(
        `GET ${url.pathname} -> ${res.status}${location ? ` ${location}` : ""}`,
      );
      if (/\.cloudflareaccess\.com$/.test(hostOf(location, url)))
        fail(
          `${url.pathname}: redirected to Cloudflare Access (service token missing or rejected)`,
        );
      return res;
    };

    /**
     * @param {string} path
     * @param {Response} res
     * @param {Record<string, string | null>} wanted
     */
    const compare = (path, res, wanted) => {
      for (const [name, value] of Object.entries(wanted)) {
        const actual = res.headers.get(name);
        if (actual === value) {
          say(`  ok   ${name}${value === null ? " (absent)" : `: ${value}`}`);
        } else if (
          name === "X-Robots-Tag" &&
          value !== null &&
          actual !== null &&
          hasNoindex(actual)
        ) {
          // Cloudflare sets its own `X-Robots-Tag: noindex` on workers.dev preview URLs and it
          // replaces ours. H7 only needs noindex; the file's value is checked by the contract.
          say(`  ok   ${name}: ${actual} (platform value, noindex present)`);
        } else {
          fail(
            `${path}: ${name} expected ${value === null ? "absent" : `"${value}"`}, got ${
              actual === null ? "absent" : `"${actual}"`
            }${actual !== null && value !== null && actual.includes(`${value}, `) ? " (sent more than once)" : ""}`,
          );
        }
      }
    };

    /**
     * @param {string} path
     * @param {(res: Response) => string | undefined} statusProblem
     * @param {Record<string, string | null>} [extra]
     */
    const check = async (path, statusProblem, extra = {}) => {
      const res = await get(path);
      const problem = statusProblem(res);
      if (problem) fail(`${path}: ${problem}`);
      compare(path, res, { ...expected, ...extra });
      return res;
    };

    const ok = (/** @type {Response} */ res) =>
      res.status === 200 ? undefined : `expected 200, got ${res.status}`;

    // Home page, and the links it gives us.
    const home = await check("/", ok);
    const html = home.status === 200 ? await home.text() : "";
    if (!(home.headers.get("content-type") ?? "").includes("text/html"))
      fail(`/: expected text/html, got "${home.headers.get("content-type")}"`);

    const nested = [...html.matchAll(/href="(\/[^"#?]+\/)"/g)]
      .map((m) => m[1] ?? "")
      .find((href) => href !== "/" && !href.startsWith("/_astro/"));
    if (nested) await check(nested, ok);
    else say("skip nested page: the home page links none yet");

    const asset = /(?:href|src)="(\/_astro\/[^"]+)"/.exec(html)?.[1];
    if (asset) await check(asset, ok, ASSET_HEADERS);
    else fail("/: no /_astro/* asset linked from the home page");

    const missing = `/__check-headers-missing-${Date.now()}/`;
    await check(missing, (res) =>
      res.status === 404 ? undefined : `expected 404, got ${res.status}`,
    );

    // html_handling "auto-trailing-slash" redirects /index.html to / (spec assumption A-2).
    await check("/index.html", (res) =>
      res.status >= 300 && res.status < 400
        ? undefined
        : `expected a redirect, got ${res.status}`,
    );

    const txt = await check("/.well-known/security.txt", ok);
    const type = (txt.headers.get("content-type") ?? "").toLowerCase();
    if (!/^text\/plain\b/.test(type) || !/charset=utf-8/.test(type))
      fail(
        `/.well-known/security.txt: expected text/plain; charset=utf-8, got "${type}"`,
      );
    if (txt.status === 200) {
      for (const problem of securityTxtProblems(await txt.text()))
        fail(`/.well-known/security.txt: ${problem}`);
    }
  }
}

/** @param {string} value an X-Robots-Tag value */
function hasNoindex(value) {
  return value
    .split(",")
    .some((directive) => directive.trim().toLowerCase() === "noindex");
}

/**
 * @param {string} location
 * @param {URL} from
 */
function hostOf(location, from) {
  try {
    return location ? new URL(location, from).hostname : "";
  } catch {
    return "";
  }
}

async function main() {
  const [baseUrl, env] = process.argv.slice(2);
  if (!baseUrl || !env || !ENVS.includes(env)) {
    console.error(
      "Usage: node scripts/check-headers.mjs <base-url> <preview|staging|production>",
    );
    process.exit(2);
  }
  const id = process.env["CF_ACCESS_CLIENT_ID"] ?? "";
  const secret = process.env["CF_ACCESS_CLIENT_SECRET"] ?? "";
  const behindAccess = env !== "production";
  if (behindAccess && (!id || !secret)) {
    console.error(
      `FAIL: ${env} is behind Cloudflare Access: set CF_ACCESS_CLIENT_ID and CF_ACCESS_CLIENT_SECRET`,
    );
    process.exit(1);
  }
  const failures = await checkHeaders({
    baseUrl,
    env: /** @type {DeployEnv} */ (env),
    credentials: behindAccess ? { id, secret } : undefined,
  });
  if (failures.length > 0) {
    console.error(`check-headers: ${failures.length} failure(s)`);
    process.exit(1);
  }
  console.log("check-headers: OK");
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  await main();
}
