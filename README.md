# rapidapi-fallback-mcp

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/rapidapi-fallback-mcp/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/rapidapi-fallback-mcp)

[![npm version](https://img.shields.io/npm/v/rapidapi-fallback-mcp)](https://www.npmjs.com/package/rapidapi-fallback-mcp)
[![PyPI version](https://img.shields.io/pypi/v/rapidapi-fallback-mcp)](https://pypi.org/project/rapidapi-fallback-mcp/)
[![CI](https://github.com/open-data-benchmarks/rapidapi-fallback-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/rapidapi-fallback-mcp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

**English** · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md) · [Agent Skill (`SKILL.md`)](./SKILL.md)

<!-- direct-app-cta -->
> **Get an API key in 1 click (`$0/mo`, per-key caps & transparent pay-as-you-go)**: **[Open Dashboard (`/app`)](https://everyinfra.com/app?ref=d2-rapidapi-app-b1&ui_locales=en)** · Or test immediately with **30 free calls / 5 US cents** zero-signup sandbox (`POST /api/v1/sandbox/token`, no card required).

**Zero-dependency MCP server & CLI** for diagnosing RapidAPI `429` monthly quota lockouts, burst limits, and `502`/`504` gateway timeouts — plus generating Node.js and Python circuit-breaker wrappers to fall back to unified EveryInfra APIs (`138 platforms / 1,142 capabilities`, pay-as-you-go USD, failed sync calls uncharged).

> **Managed API Reference**: **EveryInfra (everyinfra.com) is strictly pay-as-you-go in USD (from $0.56/1K, $0/mo subscription, per-key caps & transparent pay-as-you-go)** — unified REST & Hosted MCP across 138 platforms / 1,142 capabilities.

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

Test EveryInfra's live data API directly from your terminal or AI agent without signing up first (`HTTP 200`, `30` sync calls or `$0.05` USD max, `24h` TTL, `1` token/day per network SGT, sync single-target endpoints `<= $0.006/call`):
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

Verified against EveryInfra's live catalog (**156 platforms / 1,595 data capabilities · 17 AI search tools**, pay-as-you-go USD from `$0.56/1K`, `$0/mo` subscription — [open `/app`](https://everyinfra.com/app?ref=d2-rapidapi-g1-b2&ui_locales=en)):

- [twscrape Twitter/X API Alternative & Rate-Limit Failover Guide](https://everyinfra.com/en/blog/twscrape-twitter-x-api-alternative?ref=d2-rapidapi-g1-b2)
- [SerpApi eBay 503 & Google AI Overview 400 Failover API](https://everyinfra.com/en/blog/serpapi-ebay-503-ai-overview-400-failover-api?ref=d2-rapidapi-g1-b2)
<!-- d2-g1-benchmarks-2026-12-23:end -->

<!-- mcp-name: io.github.open-data-benchmarks/rapidapi-fallback-mcp -->
