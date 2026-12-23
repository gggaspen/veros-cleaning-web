#!/usr/bin/env node
// Post-deploy smoke test (plan §11.7). Used by deploy.yml and scheduled.yml.
//
//   node scripts/smoke.mjs <url> access   URL must be behind Cloudflare Access:
//                                         an anonymous request is redirected to *.cloudflareaccess.com.
//   node scripts/smoke.mjs <url> public   URL must serve the site: 200, text/html, indexable
//                                         (no X-Robots-Tag noindex).
//                                         Security headers: scripts/check-headers.mjs (spec 001).
//
// Exits 1 with one line per failed check.

const [url, mode] = process.argv.slice(2);
if (!url || !["access", "public"].includes(mode ?? "")) {
  console.error("Usage: node scripts/smoke.mjs <url> <access|public>");
  process.exit(2);
}

const res = await fetch(url, {
  redirect: "manual",
  headers: { "user-agent": "veros-cleaning-web-smoke" },
});
const location = res.headers.get("location") ?? "";
const robots = res.headers.get("x-robots-tag") ?? "";
const type = res.headers.get("content-type") ?? "";

/** @type {string[]} */
const failures = [];
if (mode === "access") {
  const isRedirect = res.status >= 300 && res.status < 400;
  let host = "";
  try {
    host = new URL(location, url).hostname;
  } catch {
    // Leave host empty: reported below.
  }
  if (!isRedirect || !host.endsWith(".cloudflareaccess.com")) {
    failures.push(
      `expected a redirect to *.cloudflareaccess.com, got ${res.status} ${location || "(no Location)"}`,
    );
  }
} else {
  if (res.status !== 200) failures.push(`expected 200, got ${res.status}`);
  if (!type.includes("text/html"))
    failures.push(`expected text/html, got "${type}"`);
  if (/noindex/i.test(robots))
    failures.push(`production must be indexable, got X-Robots-Tag "${robots}"`);
}

console.log(`smoke ${mode} ${url} -> ${res.status} ${location}`.trim());
if (failures.length > 0) {
  for (const failure of failures) console.error(`FAIL: ${failure}`);
  process.exit(1);
}
console.log("smoke: OK");
