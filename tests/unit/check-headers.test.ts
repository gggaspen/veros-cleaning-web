// Spec 001 FR-8 d/f and AC-14: the post-deploy header check, against a fake fetch.
import { describe, expect, it } from "vitest";
import { checkHeaders } from "../../scripts/check-headers.mjs";
import securityTxt from "../../public/.well-known/security.txt?raw";
import {
  ASSET_HEADERS,
  expectedHeaders,
} from "../../scripts/lib/security-policy.mjs";

const BASE = "https://pr-9-veros-cleaning-web-preview.example.workers.dev";
const CREDENTIALS = { id: "client-id-123.access", secret: "s3cr3t-value-xyz" };
const HOME = `<!doctype html><link rel="stylesheet" href="/_astro/index.abc.css"><a href="/services/">S</a>`;

type Tweak = (path: string, headers: Headers) => void;

function fakeSite(tweak: Tweak = () => {}) {
  const requests: { url: string; headers: Record<string, string> }[] = [];
  const fetchImpl = (async (input: URL | RequestInfo, init?: RequestInit) => {
    const url = new URL(String(input));
    const sent = (init?.headers ?? {}) as Record<string, string>;
    requests.push({ url: url.href, headers: sent });
    const headers = new Headers();
    for (const [name, value] of Object.entries(expectedHeaders("preview")))
      if (value !== null) headers.set(name, value);
    let status = 200;
    let body = "";
    if (url.pathname === "/") {
      headers.set("content-type", "text/html");
      body = HOME;
    } else if (url.pathname === "/services/") {
      headers.set("content-type", "text/html");
    } else if (url.pathname.startsWith("/_astro/")) {
      headers.set("cache-control", ASSET_HEADERS["Cache-Control"]);
    } else if (url.pathname === "/index.html") {
      status = 307;
      headers.set("location", "/");
    } else if (url.pathname === "/.well-known/security.txt") {
      headers.set("content-type", "text/plain; charset=utf-8");
      body = securityTxt;
    } else {
      status = 404;
    }
    tweak(url.pathname, headers);
    return new Response(status === 307 ? null : body, { status, headers });
  }) as typeof fetch;
  return { fetchImpl, requests };
}

async function run(tweak?: Tweak, env: "preview" | "production" = "preview") {
  const site = fakeSite(tweak);
  const lines: string[] = [];
  const failures = await checkHeaders({
    baseUrl: BASE,
    env,
    credentials: env === "production" ? undefined : CREDENTIALS,
    fetchImpl: site.fetchImpl,
    log: (line) => lines.push(line),
  });
  return { failures, lines, requests: site.requests };
}

describe("checkHeaders", () => {
  it("passes when every response carries the FR-4 headers", async () => {
    const { failures, requests } = await run();
    expect(failures).toEqual([]);
    expect(requests.map((r) => new URL(r.url).pathname)).toEqual(
      expect.arrayContaining([
        "/",
        "/services/",
        "/_astro/index.abc.css",
        "/index.html",
        "/.well-known/security.txt",
      ]),
    );
  });

  it("fails on a missing header, a wrong value and a duplicate", async () => {
    const { failures } = await run((path, headers) => {
      if (path === "/") headers.delete("x-frame-options");
      if (path === "/_astro/index.abc.css")
        headers.set("cache-control", "max-age=0");
      if (path.startsWith("/__check"))
        headers.append("content-security-policy", "frame-ancestors 'none'");
    });
    expect(failures).toHaveLength(3);
    expect(failures.join("\n")).toMatch(/sent more than once/);
  });

  it("fails when security.txt is not text/plain utf-8", async () => {
    const { failures } = await run((path, headers) => {
      if (path === "/.well-known/security.txt")
        headers.set("content-type", "text/plain");
    });
    expect(failures).toEqual([expect.stringMatching(/charset=utf-8/)]);
  });

  it("requires noindex on preview and its absence on production", async () => {
    const production = await run(
      (_path, headers) => headers.delete("x-robots-tag"),
      "production",
    );
    expect(production.failures).toEqual([]);
    const leaked = await run(undefined, "production");
    expect(leaked.failures.length).toBeGreaterThan(0);
  });

  it("accepts the platform noindex on workers.dev, but not its absence", async () => {
    const platform = await run((_path, headers) =>
      headers.set("x-robots-tag", "noindex"),
    );
    expect(platform.failures).toEqual([]);
    const indexable = await run((_path, headers) =>
      headers.set("x-robots-tag", "nofollow"),
    );
    expect(indexable.failures.length).toBeGreaterThan(0);
  });

  it("reports a bounce to Cloudflare Access", async () => {
    const { failures } = await run((path, headers) => {
      if (path === "/")
        headers.set("location", "https://team.cloudflareaccess.com/login");
    });
    expect(failures.join("\n")).toMatch(/Cloudflare Access/);
  });

  it("sends the token only to the base origin and never prints it (AC-14)", async () => {
    // A hostile or buggy server reflects the secret in a response header.
    const { lines, requests } = await run((_path, headers) => {
      headers.set("x-frame-options", CREDENTIALS.secret);
    });
    const output = lines.join("\n");
    expect(output).not.toContain(CREDENTIALS.secret);
    expect(output).not.toContain(CREDENTIALS.id);
    expect(output).toContain("[redacted]");
    for (const request of requests) {
      expect(new URL(request.url).origin).toBe(new URL(BASE).origin);
      expect(request.headers["cf-access-client-secret"]).toBe(
        CREDENTIALS.secret,
      );
    }
  });

  it("rejects a malformed token before any request, without printing it (AC-14)", async () => {
    const site = fakeSite();
    const lines: string[] = [];
    const secret = "line-one-abc\nline-two-def";
    const failures = await checkHeaders({
      baseUrl: BASE,
      env: "preview",
      credentials: { id: "CF-Access-Client-Id: abc.access", secret },
      fetchImpl: site.fetchImpl,
      log: (line) => lines.push(line),
    });
    expect(site.requests).toHaveLength(0);
    expect(failures).toEqual([
      expect.stringMatching(/^CF_ACCESS_CLIENT_ID contains spaces/),
      expect.stringMatching(/^CF_ACCESS_CLIENT_SECRET contains spaces/),
    ]);
    const output = [...lines, ...failures].join("\n");
    for (const piece of ["abc.access", "line-one-abc", "line-two-def"])
      expect(output).not.toContain(piece);
  });

  it("flags a client ID that is not a service token ID", async () => {
    const site = fakeSite();
    const failures = await checkHeaders({
      baseUrl: BASE,
      env: "preview",
      credentials: { id: CREDENTIALS.secret, secret: CREDENTIALS.secret },
      fetchImpl: site.fetchImpl,
      log: () => {},
    });
    expect(site.requests).toHaveLength(0);
    expect(failures).toEqual([expect.stringMatching(/does not end in/)]);
  });

  it("redacts the token from a request error (AC-14)", async () => {
    const lines: string[] = [];
    const failures = await checkHeaders({
      baseUrl: BASE,
      env: "preview",
      credentials: CREDENTIALS,
      fetchImpl: (async () => {
        throw new TypeError(
          `Headers.append: "${CREDENTIALS.secret}" is an invalid header value.`,
        );
      }) as typeof fetch,
      log: (line) => lines.push(line),
    });
    expect(failures).toEqual([expect.stringMatching(/^request failed: /)]);
    const output = [...lines, ...failures].join("\n");
    expect(output).not.toContain(CREDENTIALS.secret);
    expect(output).toContain("[redacted]");
  });

  it("sends no credentials to production", async () => {
    const { requests } = await run(
      (_p, h) => h.delete("x-robots-tag"),
      "production",
    );
    for (const request of requests)
      expect(request.headers).not.toHaveProperty("cf-access-client-id");
  });
});
