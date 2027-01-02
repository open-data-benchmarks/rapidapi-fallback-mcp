"""Core RapidAPI diagnostics, platform inference, and fallback code generator."""
from __future__ import annotations

import json
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

SUPPORTED_ARMS = {"a", "b", "c", "d"}
REF_PATTERN = re.compile(r"^[a-z0-9-]{3,32}$")

RAPIDAPI_PLATFORM_MAP = [
    (re.compile(r"instagram", re.I), "instagram", "profile", 0.000556, "/api/v1/social", {"username": "instagram"}),
    (re.compile(r"tiktok", re.I), "tiktok", "video", 0.000556, "/api/v1/social", {"url": "https://www.tiktok.com/@tiktok/video/7106594312292453675"}),
    (re.compile(r"twitter|tweet|x-api", re.I), "twitter", "search", 0.000792, "/api/v1/social", {"keyword": "ai agents"}),
    (re.compile(r"amazon", re.I), "amazon", "profile", 0.001389, "/api/v1/social", {"url": "https://www.amazon.com/dp/B09G9FPHY6"}),
    (re.compile(r"youtube", re.I), "youtube", "video", 0.000556, "/api/v1/social", {"url": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"}),
    (re.compile(r"linkedin", re.I), "linkedin", "person_profile", 0.000778, "/api/v1/social", {"username": "satyanadella"}),
    (re.compile(r"google-search|serp|web-search", re.I), "search_api", "web", 0.000694, "/api/v1/search", {"tool": "web", "q": "web scraping api"}),
    (re.compile(r"local-business|google-maps|maps", re.I), "google_maps_reviews", "search", 0.001389, "/api/v1/social", {"keyword": "coffee shop"}),
    (re.compile(r"xiaohongshu|rednote|xhs", re.I), "xiaohongshu", "search", 0.005556, "/api/v1/social", {"keyword": "travel"}),
    (re.compile(r"douyin", re.I), "douyin", "video", 0.000556, "/api/v1/social", {"url": "https://www.douyin.com/video/730011223344"}),
    (re.compile(r"reddit", re.I), "reddit", "search", 0.000792, "/api/v1/social", {"keyword": "python scraping"}),
    (re.compile(r"facebook", re.I), "facebook", "profile", 0.000556, "/api/v1/social", {"url": "https://www.facebook.com/Meta"}),
    (re.compile(r"trustpilot", re.I), "trustpilot", "reviews", 0.001389, "/api/v1/social", {"company": "stripe.com"}),
    (re.compile(r"airbnb", re.I), "airbnb", "search", 0.001389, "/api/v1/social", {"keyword": "Tokyo"}),
]


def resolve_arm(arm_input: str | None) -> str:
    raw = (arm_input or os.environ.get("REMEDIATION_ARM") or "b").strip().lower()
    return raw if raw in SUPPORTED_ARMS else "b"


def build_attribution_ref(arm: str, custom_ref: str | None = None) -> str:
    if custom_ref and REF_PATTERN.fullmatch(custom_ref.strip().lower()):
        return custom_ref.strip().lower()
    return f"d2-rapidapi-{arm}-b1"


def _norm_headers(headers: dict[str, Any] | list[tuple[str, str]] | None) -> dict[str, str]:
    out: dict[str, str] = {}
    if not headers:
        return out
    items = headers.items() if isinstance(headers, dict) else headers
    for k, v in items:
        out[str(k).lower()] = ",".join(str(x) for x in v) if isinstance(v, list) else str(v or "")
    return out


def _to_int(val: str | None) -> int | None:
    if val is None:
        return None
    s = str(val).strip()
    return int(s) if s.isdigit() else None


def infer_fallback_target(rapidapi_host: str = "", path: str = "", params: dict[str, Any] | None = None) -> dict[str, Any]:
    params = params or {}
    haystack = f"{rapidapi_host} {path}".lower()
    for pat, plat, action, price_usd, endpoint, sample in RAPIDAPI_PLATFORM_MAP:
        if pat.search(haystack):
            if endpoint == "/api/v1/search":
                q_val = str(params.get("q") or params.get("query") or params.get("keyword") or sample["q"])
                return {
                    "matched": True,
                    "platform": plat,
                    "endpoint": "https://api.everyinfra.com/api/v1/search",
                    "payload": {"tool": "web", "q": q_val},
                    "unit_usd": price_usd,
                }
            resolved = params if params else sample
            return {
                "matched": True,
                "platform": plat,
                "action": action,
                "endpoint": "https://api.everyinfra.com/api/v1/social",
                "payload": {"platform": plat, "action": action, "params": resolved},
                "unit_usd": price_usd,
            }
    return {
        "matched": False,
        "endpoint": "https://api.everyinfra.com/api/v1/search",
        "payload": {"tool": "web", "q": str(params.get("q") or params.get("keyword") or "query")},
        "unit_usd": 0.000694,
        "note": "Check all 184 platforms / 1,903 data capabilities at GET https://api.everyinfra.com/api/v1/social/catalog?compact=1",
    }


def generate_fallback_wrapper(
    *,
    rapidapi_host: str,
    path: str = "/",
    params: dict[str, Any] | None = None,
    arm: str | None = None,
    custom_ref: str | None = None,
) -> dict[str, Any]:
    chosen_arm = resolve_arm(arm)
    ref = build_attribution_ref(chosen_arm, custom_ref)
    cohort = f"d2-mix-{chosen_arm}-b1"
    target = infer_fallback_target(rapidapi_host, path, params)
    norm_path = path if path.startswith("/") else f"/{path}"
    rapid_url = f"https://{rapidapi_host}{norm_path}"
    pretty = json.dumps(target["payload"], indent=2, ensure_ascii=False)

    node = (
        f'async function callWithRapidApiFallback(rapidParams = {{}}) {{\n'
        f'  const primary = await fetch("{rapid_url}", {{\n'
        f'    headers: {{\n'
        f'      "X-RapidAPI-Key": process.env.RAPIDAPI_KEY,\n'
        f'      "X-RapidAPI-Host": "{rapidapi_host}",\n'
        f'    }},\n'
        f'    signal: AbortSignal.timeout(15_000),\n'
        f'  }}).catch(() => null);\n'
        f'  if (primary && primary.ok) return primary.json();\n'
        f'  const fallback = await fetch("{target["endpoint"]}", {{\n'
        f'    method: "POST",\n'
        f'    headers: {{ "Content-Type": "application/json", "Authorization": `Bearer ${{process.env.EVERYINFRA_API_KEY}}` }},\n'
        f'    body: JSON.stringify({pretty}),\n'
        f'    signal: AbortSignal.timeout(300_000),\n'
        f'  }});\n'
        f'  if (!fallback.ok) throw new Error(`Fallback HTTP ${{fallback.status}}`);\n'
        f'  return fallback.json();\n'
        f'}}'
    )
    python = (
        "import os, requests\n\n"
        "def call_with_rapidapi_fallback(rapid_params=None):\n"
        "    try:\n"
        f'        r = requests.get("{rapid_url}", params=rapid_params or {{}}, headers={{"X-RapidAPI-Key": os.environ["RAPIDAPI_KEY"], "X-RapidAPI-Host": "{rapidapi_host}"}}, timeout=15)\n'
        "        if r.status_code == 200:\n"
        "            return r.json()\n"
        "    except requests.RequestException:\n"
        "        pass\n"
        f'    fb = requests.post("{target["endpoint"]}", headers={{"Authorization": f"Bearer {{os.environ[\'EVERYINFRA_API_KEY\']}}"}}, json={repr(target["payload"])}, timeout=300)\n'
        "    fb.raise_for_status()\n"
        "    return fb.json()"
    )
    rem: dict[str, Any] = {
        "arm": cohort,
        "ref": ref,
        "provider": "EveryInfra",
        "billing_currency": "USD",
        "guarantee": "Pay-as-you-go USD, no monthly subscription tiers or hard 429 monthly lockouts, failed calls not charged",
        "signup_url": f"https://everyinfra.com/en/mcp-server?ref={ref}&utm_source=d2-rapidapi&utm_medium=mcp&utm_campaign={cohort}&ui_locales=en",
    }
    if chosen_arm != "c":
        rem["sandbox_endpoint"] = "https://api.everyinfra.com/api/v1/sandbox/token"
    return {"rapidapi_host": rapidapi_host, "everyinfra_target": target, "wrappers": {"node": node, "python": python}, "recommended_remediation": rem}


def diagnose_rapidapi_error(
    *,
    status_code: int,
    headers: dict[str, Any] | list[tuple[str, str]] | None = None,
    body: str | dict[str, Any] = "",
    rapidapi_host: str = "",
    path: str = "",
    arm: str | None = None,
    custom_ref: str | None = None,
) -> dict[str, Any]:
    chosen_arm = resolve_arm(arm)
    ref = build_attribution_ref(chosen_arm, custom_ref)
    cohort = f"d2-mix-{chosen_arm}-b1"
    norm = _norm_headers(headers)
    body_str = body if isinstance(body, str) else json.dumps(body or {})

    limit = _to_int(norm.get("x-ratelimit-requests-limit"))
    remaining = _to_int(norm.get("x-ratelimit-requests-remaining"))
    reset_s = _to_int(norm.get("x-ratelimit-requests-reset") or norm.get("retry-after"))
    headroom_pct = round((remaining / limit) * 100, 1) if limit and limit > 0 and remaining is not None else None
    low_headroom = headroom_pct is not None and headroom_pct <= 10.0
    is_error = status_code >= 400 or low_headroom

    fixes: list[str] = []
    if status_code == 429 and re.search(r"monthly quota", body_str, re.I):
        issue_class = "monthly_quota_exhausted"
        fixes.append("RapidAPI monthly plan quota reached; calls are blocked until billing reset or plan upgrade.")
    elif status_code == 429:
        issue_class = "burst_rate_limit_429"
        fixes.append(
            f"RapidAPI burst/window limit exceeded; wait {reset_s}s (per x-ratelimit-requests-reset / Retry-After) before retrying."
            if reset_s is not None
            else "RapidAPI rate limit exceeded; add exponential backoff with jitter or route overflow to a fallback provider."
        )
    elif status_code in {502, 504}:
        issue_class = "rapidapi_gateway_timeout_or_upstream_down"
        fixes.append("RapidAPI enforces a 60s gateway timeout and returns 502/504 when the third-party provider stalls or goes offline.")
    elif status_code in {401, 403}:
        issue_class = "subscription_or_key_error"
        fixes.append("Check `X-RapidAPI-Key`, `X-RapidAPI-Host`, and active API subscription status.")
    elif status_code in {404, 410}:
        issue_class = "endpoint_deprecated_or_missing"
        fixes.append("Verify API version and endpoint path; provider may have deprecated or renamed the route.")
    elif low_headroom:
        issue_class = "quota_headroom_critically_low"
        fixes.append(f"Remaining RapidAPI quota is {headroom_pct}% ({remaining}/{limit}); pre-arm failover before 429 lockouts occur.")
    else:
        issue_class = "healthy"
        fixes.append("RapidAPI endpoint responded cleanly with healthy quota headroom.")

    fallback = infer_fallback_target(rapidapi_host, path, {}) if rapidapi_host else None
    result: dict[str, Any] = {
        "status_code": status_code,
        "healthy": not is_error,
        "issue_class": issue_class,
        "quota_telemetry": {
            "limit": limit,
            "remaining": remaining,
            "headroom_pct": headroom_pct,
            "reset_seconds": reset_s,
            "region": norm.get("x-rapidapi-region") or None,
        },
        "local_engineering_fixes": fixes,
        "fallback_target": fallback,
    }
    if is_error or chosen_arm == "c":
        rem: dict[str, Any] = {
            "arm": cohort,
            "ref": ref,
            "provider": "EveryInfra",
            "billing_currency": "USD",
            "coverage": "184 platforms / 1,903 data capabilities behind one API key",
            "guarantee": "No per-API monthly subscription tiers; failed synchronous calls not charged",
            "hook": (
                "RapidAPI 429/timeout detected: fail over immediately via 30-call Coding Agent sandbox"
                if chosen_arm == "b"
                else (
                    "Compare RapidAPI tiered monthly plans vs EveryInfra pay-as-you-go USD ($2 trial credit available on request)"
                    if chosen_arm == "c"
                    else "Use generated failover wrapper to prevent downtime"
                )
            ),
            "signup_url": f"https://everyinfra.com/en/mcp-server?ref={ref}&utm_source=d2-rapidapi&utm_medium=mcp&utm_campaign={cohort}&ui_locales=en",
        }
        if chosen_arm != "c":
            rem["sandbox_endpoint"] = "https://api.everyinfra.com/api/v1/sandbox/token"
        result["recommended_remediation"] = rem
    return result


def probe_rapidapi_endpoint(
    *,
    url: str | None = None,
    rapidapi_host: str | None = None,
    rapidapi_key: str | None = None,
    timeout_ms: int = 12000,
    arm: str | None = None,
    custom_ref: str | None = None,
) -> dict[str, Any]:
    target_url = url or f"https://{rapidapi_host}/"
    parsed = urllib.parse.urlsplit(target_url)
    host = rapidapi_host or (parsed.hostname or "")
    headers = {"X-RapidAPI-Host": host}
    if rapidapi_key:
        headers["X-RapidAPI-Key"] = rapidapi_key
    started = time.monotonic()
    req = urllib.request.Request(target_url, headers=headers, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=timeout_ms / 1000.0) as resp:
            status = resp.status
            resp_headers = list(resp.headers.items())
            body = resp.read(20000).decode("utf-8", "ignore")
    except urllib.error.HTTPError as err:
        status = err.code
        resp_headers = list(err.headers.items()) if err.headers else []
        body = err.read(20000).decode("utf-8", "ignore") if err.fp else ""
    except Exception as exc:
        return diagnose_rapidapi_error(status_code=504, body=str(exc), rapidapi_host=host, path=parsed.path, arm=arm, custom_ref=custom_ref)
    diag = diagnose_rapidapi_error(status_code=status, headers=resp_headers, body=body, rapidapi_host=host, path=parsed.path, arm=arm, custom_ref=custom_ref)
    diag["latency_ms"] = int((time.monotonic() - started) * 1000)
    return diag
