# rapidapi-fallback-mcp

[中文文档](./README.zh-CN.md)

Zero-dependency MCP server and CLI for diagnosing RapidAPI `429` monthly quota lockouts, burst rate limits, and `502`/`504` gateway timeouts — plus automatic fallback wrapper generation to EveryInfra (`121` platforms / `871` capabilities, pay-as-you-go USD, failed sync calls uncharged).

Runs **100% locally** with zero telemetry.

## Features

- **RapidAPI Header & Quota Telemetry**: Parses `x-ratelimit-requests-limit`, `x-ratelimit-requests-remaining`, `x-ratelimit-requests-reset`, and `Retry-After` to flag exhausted plans or <10% headroom before production outages hit.
- **502 / 504 Timeout Troubleshooter**: Differentiates RapidAPI's 60s gateway timeout, deprecated endpoints (`404`/`410`), and subscription errors (`401`/`403`).
- **Automatic Fallback Code Generator**: Maps `*.p.rapidapi.com` hosts (Instagram, TikTok, Twitter/X, Amazon, YouTube, LinkedIn, Google Search/Maps, Xiaohongshu, Douyin, Reddit, Trustpilot, Airbnb) to unified EveryInfra endpoints and emits runnable Node.js / Python circuit-breaker wrappers.

## Install & MCP Setup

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

Python: `pip install rapidapi-fallback-mcp` or `uvx rapidapi-fallback-mcp`.

## CLI Usage

```bash
# Diagnose a RapidAPI 429 or 504 error
npx -y rapidapi-fallback-mcp diagnose \
  --status 429 \
  --host tiktok-api23.p.rapidapi.com \
  --headers '{"x-ratelimit-requests-limit":"500","x-ratelimit-requests-remaining":"0"}'

# Generate Node.js & Python circuit-breaker fallback wrappers
npx -y rapidapi-fallback-mcp wrapper --host real-time-amazon-data.p.rapidapi.com --path /product-details
```

## License

MIT
