# Operations log

Rollbacks, incidents and drills, newest first. One entry each: when (UTC), what, from and to, why, how long, follow-up.
HSTS stage changes (spec 001 FR-5) are logged here too.

## 2026-12-31 13:50 UTC · MDN HTTP Observatory (staging) · F0-04b

- **What:** first Observatory scan (spec 001 FR-10, AC-16), against staging through Cloudflare Access.
- **Result:** grade **A+**, score **145**, 12 of 12 tests passed (algorithm version 6).
- **How:** `@mdn/mdn-http-observatory@1.7.2`, installed with npm in an isolated folder outside the repo and run from the developer's machine, with the `veros-ci` service token passed as request headers. Not `pnpm dlx`: the scanner needs `conf/hsts-preload.json`, which its `postinstall` script downloads, and pnpm does not run it by default.
- **Version scanned:** `main @ dafd2f7`, deployed by run 52888390227.
- **Score:** 100 + CSP 10 + COOP 10 + CORP 10 + `Referrer-Policy` 5 + `frame-ancestors` 5 + HSTS 5. The spec estimated 125. The other 20 points are not all ours:
  - **HSTS, +5 instead of −10:** the `.dev` TLD is in the browsers' preload list. That credit belongs to `workers.dev`, not to our header (`max-age=300`).
  - **CSP, +10 instead of +5:** the scanner takes as `'none'` every directive that is missing from the first policy it reads, which is our header. Our fetch directives are only in the meta, so it reports `default-src 'none'`. The deployed meta says `default-src 'self'` plus hashes.
- **Limit of this scan:** for the same reason, Observatory would not notice an `'unsafe-inline'` in our meta policy. The evidence for that half of the CSP is our own tests (AC-1 to AC-4, AC-9), not this grade.
- **Effect of Access:** none on the grade. No test failed and no cookie was seen. The plain HTTP request of the redirection test carries no token and ends at the Access login; the test passes because the first hop goes to HTTPS on the same host.
- **Expected in production:** 130 at HSTS stages 0 to 2 and 140 at stage 3, on a domain that is not preloaded. This is a calculation, not a measurement. A lower score than staging is not a regression.
- **Follow-up:** public scan of production in F1-16, then quarterly.

<details>
<summary>Scan JSON (<code>cf-ray</code>, <code>report-to</code>, the Access team name and the login query are redacted)</summary>

```json
{
  "scan": {
    "algorithmVersion": 6,
    "grade": "A+",
    "error": null,
    "score": 145,
    "statusCode": 200,
    "testsFailed": 0,
    "testsPassed": 12,
    "testsQuantity": 12,
    "responseHeaders": {
      "date": "Thu, 31 Dec 2026 13:50:21 GMT",
      "content-type": "text/html",
      "transfer-encoding": "chunked",
      "connection": "close",
      "cf-cache-status": "HIT",
      "cache-control": "public, max-age=0, must-revalidate",
      "nel": "{\"report_to\":\"cf-nel\",\"success_fraction\":0.0,\"max_age\":604800}",
      "strict-transport-security": "max-age=300; includeSubDomains",
      "content-security-policy": "frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'self'; upgrade-insecure-requests",
      "cross-origin-opener-policy": "same-origin",
      "cross-origin-resource-policy": "same-origin",
      "permissions-policy": "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=(), browsing-topics=()",
      "referrer-policy": "strict-origin-when-cross-origin",
      "x-content-type-options": "nosniff",
      "x-frame-options": "DENY",
      "x-robots-tag": "noindex, nofollow",
      "report-to": "[redacted]",
      "server": "cloudflare",
      "cf-ray": "[redacted]",
      "alt-svc": "h3=\":443\"; ma=86400"
    }
  },
  "tests": {
    "content-security-policy": {
      "expectation": "csp-implemented-with-no-unsafe",
      "pass": true,
      "result": "csp-implemented-with-no-unsafe-default-src-none",
      "scoreModifier": 10,
      "data": {
        "frame-ancestors": ["'none'"],
        "base-uri": ["'none'"],
        "object-src": ["'none'"],
        "form-action": ["'self'"],
        "upgrade-insecure-requests": ["'none'"],
        "default-src": ["'none'"],
        "img-src": ["'none'"],
        "font-src": ["'none'"],
        "connect-src": ["'none'"],
        "frame-src": ["'none'"],
        "script-src": ["'none'"],
        "style-src": ["'none'"]
      },
      "http": true,
      "meta": true,
      "policy": {
        "antiClickjacking": true,
        "defaultNone": true,
        "insecureBaseUri": false,
        "insecureFormAction": false,
        "insecureSchemeActive": false,
        "insecureSchemePassive": false,
        "strictDynamic": false,
        "unsafeEval": false,
        "unsafeInline": false,
        "unsafeInlineStyle": false,
        "unsafeObjects": false
      },
      "numPolicies": 2
    },
    "cookies": {
      "expectation": "cookies-secure-with-httponly-sessions",
      "pass": true,
      "result": "cookies-not-found",
      "scoreModifier": 0,
      "data": null,
      "sameSite": false
    },
    "cross-origin-embedder-policy": {
      "expectation": "coep-not-implemented",
      "pass": true,
      "result": "coep-not-implemented",
      "scoreModifier": 0,
      "data": null,
      "http": false
    },
    "cross-origin-opener-policy": {
      "expectation": "coop-not-implemented",
      "pass": true,
      "result": "coop-implemented-with-same-origin",
      "scoreModifier": 10,
      "data": "same-origin",
      "http": true
    },
    "cross-origin-resource-sharing": {
      "expectation": "cross-origin-resource-sharing-not-implemented",
      "pass": true,
      "result": "cross-origin-resource-sharing-not-implemented",
      "scoreModifier": 0,
      "data": null
    },
    "redirection": {
      "expectation": "redirection-to-https",
      "pass": true,
      "result": "redirection-to-https",
      "scoreModifier": 0,
      "destination": "https://[team].cloudflareaccess.com/cdn-cgi/access/login/veros-cleaning-web-staging.gggaspen.workers.dev?[redacted]",
      "redirects": true,
      "route": [
        "http://veros-cleaning-web-staging.gggaspen.workers.dev/",
        "https://veros-cleaning-web-staging.gggaspen.workers.dev/",
        "https://[team].cloudflareaccess.com/cdn-cgi/access/login/veros-cleaning-web-staging.gggaspen.workers.dev?[redacted]"
      ],
      "statusCode": 200
    },
    "referrer-policy": {
      "expectation": "referrer-policy-private",
      "pass": true,
      "result": "referrer-policy-private",
      "scoreModifier": 5,
      "data": "strict-origin-when-cross-origin",
      "http": true,
      "meta": false
    },
    "strict-transport-security": {
      "expectation": "hsts-implemented-max-age-at-least-six-months",
      "pass": true,
      "result": "hsts-preloaded",
      "scoreModifier": 5,
      "data": "max-age=300; includeSubDomains",
      "includeSubDomains": true,
      "maxAge": 300,
      "preload": false,
      "preloaded": true
    },
    "subresource-integrity": {
      "expectation": "sri-implemented-and-external-scripts-loaded-securely",
      "pass": true,
      "result": "sri-not-implemented-but-no-scripts-loaded",
      "scoreModifier": 0,
      "data": {}
    },
    "x-content-type-options": {
      "expectation": "x-content-type-options-nosniff",
      "pass": true,
      "result": "x-content-type-options-nosniff",
      "scoreModifier": 0,
      "data": "nosniff"
    },
    "x-frame-options": {
      "expectation": "x-frame-options-sameorigin-or-deny",
      "pass": true,
      "result": "x-frame-options-implemented-via-csp",
      "scoreModifier": 5,
      "data": "DENY"
    },
    "cross-origin-resource-policy": {
      "expectation": "corp-implemented-with-same-site",
      "pass": true,
      "result": "corp-implemented-with-same-origin",
      "scoreModifier": 10,
      "data": "same-origin",
      "http": true,
      "meta": false
    }
  }
}
```

</details>

## 2026-12-23 · HSTS stage 0 · F0-04b

- **What:** first `Strict-Transport-Security` header, in the `/*` rule of `public/_headers` (spec 001 FR-5, stage 0).
- **From:** no HSTS header.
- **To:** `max-age=300; includeSubDomains` on preview and staging (`*.workers.dev`, HTTPS-only). Production has no URL yet.
- **Why:** security baseline. Five minutes keeps a mistake cheap while the site lives on `workers.dev`.
- **Next stage:** stage 1 (same value) in F1-16, when production goes live on the custom domain; stage 2 one week later (FR-5).
- **Rollback:** publish a lower `max-age` (`max-age=0` clears it).

## 2026-12-23 00:19 UTC · Rollback drill (staging) · F0-03

- **What:** timed rollback with `incident.md` §1, Option B (Wrangler CLI from the developer's machine).
- **From:** `0f6807a0-5a1e-4d77-8070-6a455305373b` (`main @ e61829b`, "Our new website is coming soon.").
- **To:** `3e7c6f8f-512e-4053-a696-0552946648d6` (`main @ 4253f3c`, "Website under construction.").
- **Steps:** `wrangler deployments list --env staging` → `wrangler rollback <id> --env staging --message "F0-03 rollback drill" --yes` → `wrangler deployments status --env staging` (100% on `3e7c6f8f`) → `pnpm smoke <staging-url> access` (302 to Access, OK).
- **Time:** 9 seconds (00:19:20 → 00:19:29). Target: under 2 minutes.
- **Follow-up:** none. The next merge to `main` (the F0-03 closing PR) deploys a new version again.
