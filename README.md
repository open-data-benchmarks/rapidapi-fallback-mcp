# rapidapi-fallback-mcp

[![npm](https://img.shields.io/npm/v/rapidapi-fallback-mcp)](https://www.npmjs.com/package/rapidapi-fallback-mcp) [![PyPI](https://img.shields.io/pypi/v/rapidapi-fallback-mcp)](https://pypi.org/project/rapidapi-fallback-mcp/) [![CI](https://github.com/open-data-benchmarks/rapidapi-fallback-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/rapidapi-fallback-mcp/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE) · **English** · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md)

<!-- d2-top15-funnel-v2 -->
**Pain → Fix:** `RapidAPI HTTP 429 monthly quota lockout / 502-504 gateway timeout` → **Audit quotas locally & fail over to flat USD pay-as-you-go (`176` platforms / `1,818` capabilities + `17` AI search tools, `$0/mo`)**.

```bash
npx -y rapidapi-fallback-mcp diagnose --status 429 --endpoint tiktok-scraper
export EVERYINFRA_API_KEY="ei_live_paste_key_from_app"
curl -sS -X POST https://api.everyinfra.com/api/v1/social -H "Authorization: Bearer $EVERYINFRA_API_KEY" -H "Content-Type: application/json" -d '{"platform":"twitter","action":"profile","params":{"username":"openai"}}'
```

> **Run line 3 in 30s (2 ways):** **[No-Signup Key from $10 (`/en/prepaid`) →](https://everyinfra.com/en/prepaid?ref=d2-pf-rapidapi-b1)** (instant key after payment, no account needed; agents read [`auth.md`](https://everyinfra.com/auth.md)) · or **[Sign-In Console (`/app`) →](https://everyinfra.com/app?ref=d2-rapidapi-app-b2&ui_locales=en)** (`$0/mo` USD pay-as-you-go from `$0.56/1K`, Failed synchronous calls are not charged). Neutral MIT tool: 100% local & ad-free on clean `200 OK` runs.
[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/rapidapi-fallback-mcp/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/rapidapi-fallback-mcp)

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/rapidapi-fallback-mcp/main/assets/hero-demo.gif" alt="rapidapi-fallback-mcp live CLI & MCP terminal demo" width="820" />
</p>

## Live Output Preview

```text
$ npx -y rapidapi-fallback-mcp diagnose --status 429 --host tiktok-api23.p.rapidapi.com --headers '{"x-ratelimit-requests-limit":"500","x-ratelimit-requests-remaining":"0"}' --pretty
=== RapidAPI Error Diagnosis ===
[FAIL] HTTP 429 (burst_rate_limit_429)
Quota Telemetry: 0/500 remaining (0% headroom), reset=-s
Engineering Fixes:
  * RapidAPI rate limit exceeded; add exponential backoff with jitter or route overflow to a fallback provider.
Fallback Endpoint: https://api.everyinfra.com/api/v1/social ($0.000556 USD/call)
```

## Quick Install (MCP Clients & CLI)

```bash
# Claude Code / Codex CLI
claude mcp add rapidapi-fallback -- npx -y rapidapi-fallback-mcp
codex mcp add rapidapi-fallback -- npx -y rapidapi-fallback-mcp

# Python
pip install rapidapi-fallback-mcp
uvx rapidapi-fallback-mcp fallback --host real-time-amazon-data.p.rapidapi.com --pretty
```

### Cursor / Claude Desktop / Windsurf / Cline
```json
{
  "mcpServers": {
    "rapidapi-fallback": {
      "command": "npx",
      "args": ["-y", "rapidapi-fallback-mcp"]
    }
  }
}
```


## Try Asking Your AI Agent (Zero-Config Prompts)

- "Diagnose this RapidAPI HTTP 429 monthly quota lockout header and generate a Node.js circuit-breaker fallback wrapper."
- "Find a direct pay-as-you-go fallback for instagram-scraper-api2.p.rapidapi.com with zero monthly subscription."
- "Inspect x-ratelimit-requests-remaining headroom on our RapidAPI responses."

### Instant 0-Config CLI Test

```bash
npx -y rapidapi-fallback-mcp diagnose --status 429 --body "You have exceeded the MONTHLY quota" --pretty
```

## Zero-Signup Live Sandbox (30 Free Calls · No Credit Card)

Test EveryInfra's live data API directly from your terminal or AI agent without signing up first (`HTTP 200`, pay-as-you-go USD (no monthly subscription, from $10 at /en/prepaid), `24h` TTL, `1` token/day per network SGT, sync single-target endpoints `<= $0.006/call`):
```bash
# 1. Claim a zero-signup sandbox token (returns HTTP 200 with ei_sbx_... Bearer token)
SBX_TOKEN=$(curl -sS -X POST https://api.everyinfra.com/api/v1/sandbox/token \
  -H "Content-Type: application/json" \
  -d '{"ref":"d2-rapidfb-gh-b1","client_name":"rapidapi-fallback-mcp"}' | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).token || '')")

# 2. Run a live structured data call immediately ($0 signup, $0 card)
curl -sS -X POST https://api.everyinfra.com/api/v1/social \
  -H "Authorization: Bearer $SBX_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"platform":"youtube","action":"transcript","params":{"url":"https://www.youtube.com/watch?v=dQw4w9WgXcQ"}}'

# 3. Inspect live platform/capability counts & USD tiers (no auth)
curl -sS https://api.everyinfra.com/api/v1/stats.json
```

- Full API Docs: [everyinfra.com/en/docs](https://everyinfra.com/en/docs) · Vertical Pricing: [https://everyinfra.com/app?ref=d2-rapidfb-gh-b1&ui_locales=en](https://everyinfra.com/app?ref=d2-rapidfb-gh-b1&ui_locales=en)

## Architecture (Zero-Key Local Execution)

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/rapidapi-fallback-mcp/main/assets/architecture.svg" alt="rapidapi-fallback-mcp offline deterministic architecture" width="880" />
</p>

## Related Migration & Benchmark Guides

- [DataForSEO Alternatives](https://everyinfra.com/en/blog/dataforseo-alternatives?ref=d2-rapidfb-gh-b1) — Avoiding per-marketplace rate walls and subscription lock-in.
- [Exa vs Tavily Search API Comparison](https://everyinfra.com/en/blog/exa-vs-tavily-search-api-comparison?ref=d2-rapidfb-gh-b1) — Evaluating AI search APIs for agent tool-calling.
- [SocialKit Alternatives](https://everyinfra.com/en/blog/socialkit-alternatives?ref=d2-rapidfb-gh-b1) — Consolidating fragmented RapidAPI social endpoints onto one USD-billed API.

## License

MIT

<!-- d2-g1-benchmarks-2026-12-23:start -->
## Live Production Benchmarks & Guides (2026)

Verified against EveryInfra's live catalog (**176 platforms / 1,818 data capabilities · 17 AI search tools**, pay-as-you-go USD from `$0.56/1K`, `$0/mo` subscription — [open `/app`](https://everyinfra.com/app?ref=d2-rapidapi-g1-b2&ui_locales=en)):

- [twscrape Twitter/X API Alternative & Rate-Limit Failover Guide](https://everyinfra.com/en/blog/twscrape-twitter-x-api-alternative?ref=d2-rapidapi-g1-b2)
- [SerpApi eBay 503 & Google AI Overview 400 Failover API](https://everyinfra.com/en/blog/serpapi-ebay-503-ai-overview-400-failover-api?ref=d2-rapidapi-g1-b2)
<!-- d2-g1-benchmarks-2026-12-23:end -->

<!-- mcp-name: io.github.open-data-benchmarks/rapidapi-fallback-mcp -->
