// @ts-check
// Single source of the security baseline (specs/001-security-baseline).
// Used by astro.config.ts (meta CSP), the unit contracts (tests/unit) and the post-deploy
// header check (scripts/check-headers.mjs). Change a value here and in public/_headers together:
// the contract test fails until both match.

/** @typedef {"preview" | "staging" | "production"} DeployEnv */
/** @typedef {{ origin: string, directives: string[], adr: string }} AllowedOrigin */

/**
 * FR-1: directives of the meta CSP. Astro appends `script-src` and `style-src` with 'self' and
 * the hashes of every bundled script and style. Never add frame-ancestors, report-uri, report-to
 * or sandbox here: browsers ignore them in a meta (spec fact 6).
 * @type {Record<string, string[]>}
 */
export const META_CSP_DIRECTIVES = {
  "default-src": ["'self'"],
  "img-src": ["'self'", "data:"],
  "font-src": ["'self'"],
  "connect-src": ["'self'"],
  "frame-src": ["'none'"],
};

/**
 * META_CSP_DIRECTIVES in the form `security.csp.directives` takes ("default-src 'self'").
 * @returns {string[]}
 */
export function metaCspDirectiveList() {
  return Object.entries(META_CSP_DIRECTIVES).map(
    ([name, sources]) => `${name} ${sources.join(" ")}`,
  );
}

/**
 * FR-7: third-party origins the CSP may name, each with the ADR that allows it.
 * Empty in the baseline. F1-14 adds the analytics origins here and in ADR-0006.
 * @type {AllowedOrigin[]}
 */
export const ALLOWED_ORIGINS = [];

/** G2: fetch directives live only in the meta CSP. */
export const FETCH_DIRECTIVES = [
  "default-src",
  "script-src",
  "script-src-elem",
  "script-src-attr",
  "style-src",
  "style-src-elem",
  "style-src-attr",
  "img-src",
  "font-src",
  "connect-src",
  "media-src",
  "frame-src",
  "child-src",
  "worker-src",
  "manifest-src",
];

/** G2: these live only in the CSP header. */
export const HEADER_ONLY_DIRECTIVES = [
  "frame-ancestors",
  "base-uri",
  "object-src",
  "form-action",
  "upgrade-insecure-requests",
];

/** Directives a meta CSP must never carry (spec fact 6, FR-1). */
export const FORBIDDEN_META_DIRECTIVES = [
  "frame-ancestors",
  "report-uri",
  "report-to",
  "sandbox",
];

/**
 * FR-5: HSTS ramp. Each step is a one-line PR (here and in public/_headers) plus an entry in
 * docs/runbook/log.md. No `preload` without its own ADR.
 */
export const HSTS_STAGES = /** @type {const} */ ({
  0: "max-age=300; includeSubDomains",
  1: "max-age=300; includeSubDomains",
  2: "max-age=604800; includeSubDomains",
  3: "max-age=31536000; includeSubDomains",
});

/** Stage in force (F0-04b: stage 0, demo on workers.dev). */
export const HSTS_STAGE = 0;

/** FR-3: rule `/*`. One build, one file, every environment. */
export const GLOBAL_HEADERS = {
  "Content-Security-Policy":
    "frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'; upgrade-insecure-requests",
  "Strict-Transport-Security": HSTS_STAGES[HSTS_STAGE],
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy":
    "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=(), browsing-topics=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
};

/** FR-3: rule `/_astro/*` (hashed file names). */
export const ASSET_HEADERS = {
  "Cache-Control": "public, max-age=31536000, immutable",
};

/**
 * FR-6: RFC 9116 requires `text/plain; charset=utf-8`. Workers static assets serve `.txt` as
 * bare `text/plain` on the edge (wrangler dev adds the charset, so only a deploy shows it).
 */
export const SECURITY_TXT_HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
};

/** FR-3: rule for every workers.dev hostname (F0-03). */
export const WORKERS_DEV_HEADERS = {
  "X-Robots-Tag": "noindex, nofollow",
};

/** The `_headers` rules of FR-3, in file order. */
export const HEADER_RULES = [
  { pattern: "/*", headers: GLOBAL_HEADERS },
  { pattern: "/_astro/*", headers: ASSET_HEADERS },
  { pattern: "/.well-known/security.txt", headers: SECURITY_TXT_HEADERS },
  {
    pattern: "https://:worker.:subdomain.workers.dev/*",
    headers: WORKERS_DEV_HEADERS,
  },
];

/**
 * FR-4: headers every response of an environment must carry, with exact values.
 * `null` means the header must be absent.
 * @param {DeployEnv} env
 * @returns {Record<string, string | null>}
 */
export function expectedHeaders(env) {
  return {
    ...GLOBAL_HEADERS,
    "X-Robots-Tag":
      env === "production" ? null : WORKERS_DEV_HEADERS["X-Robots-Tag"],
  };
}

/**
 * Parses a CSP string into directive -> sources.
 * @param {string} policy
 * @returns {Map<string, string[]>}
 */
export function parseCsp(policy) {
  /** @type {Map<string, string[]>} */
  const out = new Map();
  for (const part of policy.split(";")) {
    const [name, ...sources] = part.trim().split(/\s+/);
    if (name) out.set(name.toLowerCase(), sources);
  }
  return out;
}

/**
 * Sources that name no origin: CSP keywords, hashes, nonces and `data:` (FR-1).
 * @param {string} source lower-cased
 */
function isKnownSource(source) {
  return (
    [
      "'self'",
      "'none'",
      "'strict-dynamic'",
      "'report-sample'",
      "data:",
    ].includes(source) ||
    /^'(sha256|sha384|sha512|nonce)-[a-z0-9+/_=-]+'$/.test(source)
  );
}

/**
 * FR-1 / FR-7 checks on one policy. Returns a list of problems (empty when it is valid).
 * @param {string} policy
 * @param {{ side: "meta" | "header" }} options
 * @returns {string[]}
 */
export function cspProblems(policy, { side }) {
  /** @type {string[]} */
  const problems = [];
  const directives = parseCsp(policy);
  const allowed = new Set(ALLOWED_ORIGINS.map((entry) => entry.origin));
  for (const [name, sources] of directives) {
    if (side === "meta" && FORBIDDEN_META_DIRECTIVES.includes(name))
      problems.push(`${name} must not be in the meta CSP`);
    if (side === "meta" && HEADER_ONLY_DIRECTIVES.includes(name))
      problems.push(`${name} belongs to the CSP header (G2)`);
    if (side === "header" && FETCH_DIRECTIVES.includes(name))
      problems.push(`${name} belongs to the meta CSP (G2)`);
    for (const source of sources) {
      const s = source.toLowerCase();
      if (
        s === "'unsafe-inline'" ||
        s === "'unsafe-eval'" ||
        s === "'unsafe-hashes'"
      )
        problems.push(`${name} has unsafe source ${source}`);
      else if (s.includes("*")) problems.push(`${name} has wildcard ${source}`);
      else if (s === "http:" || s.startsWith("http://"))
        problems.push(`${name} has insecure source ${source}`);
      else if (s === "https:" || s === "ws:" || s === "wss:")
        problems.push(`${name} has scheme-wide source ${source}`);
      else if (!isKnownSource(s) && !allowed.has(source))
        // Allow-list, not deny-list: a bare host (`cdn.example`), a host:port or `ws://`
        // authorises an origin just like `https://` does.
        problems.push(
          `${name} names ${source}, which is not in ALLOWED_ORIGINS (FR-7)`,
        );
    }
  }
  return problems;
}
