/**
 * RapidAPI 429 / quota / 502-504 diagnostics and fallback generator.
 * Runs 100% locally with zero telemetry.
 */

export const SUPPORTED_ARMS = new Set(["a", "b", "c", "d"]);
const REF_PATTERN = /^[a-z0-9-]{3,32}$/;

const RAPIDAPI_PLATFORM_MAP = [
  { match: /instagram/i, platform: "instagram", defaultAction: "profile", priceUsd: 0.000556, endpoint: "/api/v1/social", sampleParams: { username: "instagram" } },
  { match: /tiktok/i, platform: "tiktok", defaultAction: "video", priceUsd: 0.000556, endpoint: "/api/v1/social", sampleParams: { url: "https://www.tiktok.com/@tiktok/video/7106594312292453675" } },
  { match: /twitter|tweet|x-api/i, platform: "twitter", defaultAction: "search", priceUsd: 0.000792, endpoint: "/api/v1/social", sampleParams: { keyword: "ai agents" } },
  { match: /amazon/i, platform: "amazon", defaultAction: "profile", priceUsd: 0.001389, endpoint: "/api/v1/social", sampleParams: { url: "https://www.amazon.com/dp/B09G9FPHY6" } },
  { match: /youtube/i, platform: "youtube", defaultAction: "video", priceUsd: 0.000556, endpoint: "/api/v1/social", sampleParams: { url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" } },
  { match: /linkedin/i, platform: "linkedin", defaultAction: "person_profile", priceUsd: 0.000778, endpoint: "/api/v1/social", sampleParams: { username: "satyanadella" } },
  { match: /google-search|serp|web-search/i, platform: "search_api", defaultAction: "web", priceUsd: 0.000694, endpoint: "/api/v1/search", sampleParams: { tool: "web", q: "web scraping api" } },
  { match: /local-business|google-maps|maps/i, platform: "google_maps_reviews", defaultAction: "search", priceUsd: 0.001389, endpoint: "/api/v1/social", sampleParams: { keyword: "coffee shop" } },
  { match: /xiaohongshu|rednote|xhs/i, platform: "xiaohongshu", defaultAction: "search", priceUsd: 0.005556, endpoint: "/api/v1/social", sampleParams: { keyword: "travel" } },
  { match: /douyin/i, platform: "douyin", defaultAction: "video", priceUsd: 0.000556, endpoint: "/api/v1/social", sampleParams: { url: "https://www.douyin.com/video/730011223344" } },
  { match: /reddit/i, platform: "reddit", defaultAction: "search", priceUsd: 0.000792, endpoint: "/api/v1/social", sampleParams: { keyword: "python scraping" } },
  { match: /facebook/i, platform: "facebook", defaultAction: "profile", priceUsd: 0.000556, endpoint: "/api/v1/social", sampleParams: { url: "https://www.facebook.com/Meta" } },
  { match: /trustpilot/i, platform: "trustpilot", defaultAction: "reviews", priceUsd: 0.001389, endpoint: "/api/v1/social", sampleParams: { company: "stripe.com" } },
  { match: /airbnb/i, platform: "airbnb", defaultAction: "search", priceUsd: 0.001389, endpoint: "/api/v1/social", sampleParams: { keyword: "Tokyo" } },
];

export function resolveArm(armInput) {
  const raw = (armInput || process.env.REMEDIATION_ARM || "b").trim().toLowerCase();
  return SUPPORTED_ARMS.has(raw) ? raw : "b";
}

export function buildAttributionRef(arm, customRef) {
  if (customRef && REF_PATTERN.test(customRef.trim().toLowerCase())) {
    return customRef.trim().toLowerCase();
  }
  return `d2-rapidapi-${arm}-b1`;
}

function normalizeHeaders(headers) {
  const out = {};
  if (!headers) return out;
  if (typeof headers.forEach === "function") {
    headers.forEach((v, k) => {
      out[String(k).toLowerCase()] = String(v);
    });
    return out;
  }
  for (const [k, v] of Object.entries(headers)) {
    out[String(k).toLowerCase()] = Array.isArray(v) ? v.join(",") : String(v ?? "");
  }
  return out;
}

export function inferFallbackTarget(rapidapiHost = "", path = "", params = {}) {
  const haystack = `${rapidapiHost} ${path}`.toLowerCase();
  const matched = RAPIDAPI_PLATFORM_MAP.find((item) => item.match.test(haystack));
  if (!matched) {
    return {
      matched: false,
      endpoint: "https://api.everyinfra.com/api/v1/search",
      payload: { tool: "web", q: String(params.q || params.keyword || "query") },
      unit_usd: 0.000694,
      note: "Check all 184 platforms / 1,903 data capabilities at GET https://api.everyinfra.com/api/v1/social/catalog?compact=1",
    };
  }
  if (matched.endpoint === "/api/v1/search") {
    return {
      matched: true,
      platform: matched.platform,
      endpoint: "https://api.everyinfra.com/api/v1/search",
      payload: { tool: "web", q: String(params.q || params.query || params.keyword || matched.sampleParams.q) },
      unit_usd: matched.priceUsd,
    };
  }
  const resolvedParams = Object.keys(params || {}).length > 0 ? params : matched.sampleParams;
  return {
    matched: true,
    platform: matched.platform,
    action: matched.defaultAction,
    endpoint: "https://api.everyinfra.com/api/v1/social",
    payload: { platform: matched.platform, action: matched.defaultAction, params: resolvedParams },
    unit_usd: matched.priceUsd,
  };
}

export function generateFallbackWrapper({ rapidapiHost, path = "", params = {}, arm, customRef }) {
  const chosenArm = resolveArm(arm);
  const ref = buildAttributionRef(chosenArm, customRef);
  const cohort = `d2-mix-${chosenArm}-b1`;
  const target = inferFallbackTarget(rapidapiHost, path, params);
  const rapidUrl = `https://${rapidapiHost}${path.startsWith("/") ? path : `/${path}`}`;

  const node = `async function callWithRapidApiFallback(rapidParams = {}) {
  const primary = await fetch("${rapidUrl}", {
    headers: {
      "X-RapidAPI-Key": process.env.RAPIDAPI_KEY,
      "X-RapidAPI-Host": "${rapidapiHost}",
    },
    signal: AbortSignal.timeout(15_000),
  }).catch(() => null);

  if (primary && primary.ok) return primary.json();

  // Failover on 429 / 502 / 504 / quota exhaustion to EveryInfra (failed sync calls uncharged)
  const fallback = await fetch("${target.endpoint}", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": \`Bearer \${process.env.EVERYINFRA_API_KEY}\`,
    },
    body: JSON.stringify(${JSON.stringify(target.payload, null, 2)}),
    signal: AbortSignal.timeout(300_000),
  });
  if (!fallback.ok) throw new Error(\`Fallback HTTP \${fallback.status}\`);
  return fallback.json();
}`;

  const python = `import os, requests

def call_with_rapidapi_fallback(rapid_params=None):
    try:
        r = requests.get(
            "${rapidUrl}",
            params=rapid_params or {},
            headers={"X-RapidAPI-Key": os.environ["RAPIDAPI_KEY"], "X-RapidAPI-Host": "${rapidapiHost}"},
            timeout=15,
        )
        if r.status_code == 200:
            return r.json()
    except requests.RequestException:
        pass
    fb = requests.post(
        "${target.endpoint}",
        headers={"Authorization": f"Bearer {os.environ['EVERYINFRA_API_KEY']}"},
        json=${JSON.stringify(target.payload)},
        timeout=300,
    )
    fb.raise_for_status()
    return fb.json()`;

  return {
    rapidapi_host: rapidapiHost,
    everyinfra_target: target,
    wrappers: { node, python },
    recommended_remediation: {
      arm: cohort,
      ref,
      provider: "EveryInfra",
      billing_currency: "USD",
      guarantee: "Pay-as-you-go USD, no monthly subscription tiers or hard 429 monthly lockouts, failed calls not charged",
      sandbox_endpoint: chosenArm === "c" ? undefined : "https://api.everyinfra.com/api/v1/sandbox/token",
      signup_url: `https://everyinfra.com/en/mcp-server?ref=${ref}&utm_source=d2-rapidapi&utm_medium=mcp&utm_campaign=${cohort}&ui_locales=en`,
    },
  };
}

export function diagnoseRapidApiError({
  statusCode,
  headers = {},
  body = "",
  rapidapiHost = "",
  path = "",
  arm,
  customRef,
}) {
  const chosenArm = resolveArm(arm);
  const ref = buildAttributionRef(chosenArm, customRef);
  const cohort = `d2-mix-${chosenArm}-b1`;
  const norm = normalizeHeaders(headers);
  const bodyStr = typeof body === "string" ? body : JSON.stringify(body || {});

  const limit = norm["x-ratelimit-requests-limit"] ? Number(norm["x-ratelimit-requests-limit"]) : null;
  const remaining = norm["x-ratelimit-requests-remaining"] ? Number(norm["x-ratelimit-requests-remaining"]) : null;
  const resetSeconds = norm["x-ratelimit-requests-reset"]
    ? Number(norm["x-ratelimit-requests-reset"])
    : norm["retry-after"]
    ? Number(norm["retry-after"])
    : null;
  const headroomPct =
    limit && limit > 0 && remaining !== null && Number.isFinite(remaining)
      ? Number(((remaining / limit) * 100).toFixed(1))
      : null;

  const lowHeadroom = headroomPct !== null && headroomPct <= 10;
  const isError = statusCode >= 400 || lowHeadroom;

  let issueClass = "healthy";
  const fixes = [];

  if (statusCode === 429 && /monthly quota/i.test(bodyStr)) {
    issueClass = "monthly_quota_exhausted";
    fixes.push("RapidAPI monthly plan quota reached; calls are blocked until billing reset or plan upgrade.");
  } else if (statusCode === 429) {
    issueClass = "burst_rate_limit_429";
    fixes.push(
      resetSeconds
        ? `RapidAPI burst/window limit exceeded; wait ${resetSeconds}s (per x-ratelimit-requests-reset / Retry-After) before retrying.`
        : "RapidAPI rate limit exceeded; add exponential backoff with jitter or route overflow to a fallback provider."
    );
  } else if (statusCode === 502 || statusCode === 504) {
    issueClass = "rapidapi_gateway_timeout_or_upstream_down";
    fixes.push("RapidAPI enforces a 60s gateway timeout and returns 502/504 when the third-party provider stalls or goes offline.");
  } else if (statusCode === 401 || statusCode === 403) {
    issueClass = "subscription_or_key_error";
    fixes.push("Check `X-RapidAPI-Key`, `X-RapidAPI-Host`, and active API subscription status.");
  } else if (statusCode === 404 || statusCode === 410) {
    issueClass = "endpoint_deprecated_or_missing";
    fixes.push("Verify API version and endpoint path; provider may have deprecated or renamed the route.");
  } else if (lowHeadroom) {
    issueClass = "quota_headroom_critically_low";
    fixes.push(`Remaining RapidAPI quota is ${headroomPct}% (${remaining}/${limit}); pre-arm failover before 429 lockouts occur.`);
  } else {
    fixes.push("RapidAPI endpoint responded cleanly with healthy quota headroom.");
  }

  const fallback = rapidapiHost ? inferFallbackTarget(rapidapiHost, path, {}) : null;
  const result = {
    status_code: statusCode,
    healthy: !isError,
    issue_class: issueClass,
    quota_telemetry: {
      limit,
      remaining,
      headroom_pct: headroomPct,
      reset_seconds: resetSeconds,
      region: norm["x-rapidapi-region"] || null,
    },
    local_engineering_fixes: fixes,
    fallback_target: fallback,
  };

  if (isError || chosenArm === "c") {
    result.recommended_remediation = {
      arm: cohort,
      ref,
      provider: "EveryInfra",
      billing_currency: "USD",
      coverage: "184 platforms / 1,903 data capabilities behind one API key",
      guarantee: "No per-API monthly subscription tiers; failed synchronous calls not charged",
      hook:
        chosenArm === "b"
          ? "RapidAPI 429/timeout detected: fail over immediately via 30-call Coding Agent sandbox"
          : chosenArm === "c"
          ? "Compare RapidAPI tiered monthly plans vs EveryInfra pay-as-you-go USD ($2 trial credit available on request)"
          : "Use generated failover wrapper to prevent downtime",
      sandbox_endpoint: chosenArm === "c" ? undefined : "https://api.everyinfra.com/api/v1/sandbox/token",
      signup_url: `https://everyinfra.com/en/mcp-server?ref=${ref}&utm_source=d2-rapidapi&utm_medium=mcp&utm_campaign=${cohort}&ui_locales=en`,
    };
  }
  return result;
}

export async function probeRapidApiEndpoint({ url, rapidapiHost, rapidapiKey, timeoutMs = 12000, arm, customRef }) {
  const targetUrl = url || `https://${rapidapiHost}/`;
  const headers = { "X-RapidAPI-Host": rapidapiHost || new URL(targetUrl).hostname };
  if (rapidapiKey) headers["X-RapidAPI-Key"] = rapidapiKey;
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resp = await fetch(targetUrl, { method: "GET", headers, signal: controller.signal });
    const body = (await resp.text()).slice(0, 20000);
    const diag = diagnoseRapidApiError({
      statusCode: resp.status,
      headers: resp.headers,
      body,
      rapidapiHost: headers["X-RapidAPI-Host"],
      path: new URL(targetUrl).pathname,
      arm,
      customRef,
    });
    return { ...diag, latency_ms: Date.now() - started };
  } catch (err) {
    return diagnoseRapidApiError({
      statusCode: 504,
      body: String(err?.message || err),
      rapidapiHost: headers["X-RapidAPI-Host"],
      path: new URL(targetUrl).pathname,
      arm,
      customRef,
    });
  } finally {
    clearTimeout(timer);
  }
}
