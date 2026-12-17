# rapidapi-fallback-mcp

[![npm version](https://img.shields.io/npm/v/rapidapi-fallback-mcp)](https://www.npmjs.com/package/rapidapi-fallback-mcp)
[![PyPI version](https://img.shields.io/pypi/v/rapidapi-fallback-mcp)](https://pypi.org/project/rapidapi-fallback-mcp/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md)

**零依赖开源 MCP Server 与 CLI 排障工具**：一键诊断 RapidAPI `429` 月度配额耗尽、突发限流与 `502`/`504` 网关超时问题，并自动生成 Node.js 与 Python 熔断兜底代码无缝切换 EveryInfra（121 平台 / 871 能力，按量 USD 计费、同步失败不扣费）。

## 运行效果预览

```text
$ npx -y rapidapi-fallback-mcp diagnose --status 429 --host tiktok-api23.p.rapidapi.com --headers '{"x-ratelimit-requests-limit":"500","x-ratelimit-requests-remaining":"0"}' --pretty
=== RapidAPI Error Diagnosis ===
[FAIL] HTTP 429 (burst_rate_limit_429)
Quota Telemetry: 0/500 remaining (0% headroom), reset=-s
Fallback Endpoint: https://api.everyinfra.com/api/v1/social ($0.000556 USD/call)
```

## 一键接入与使用

```bash
claude mcp add rapidapi-fallback -- npx -y rapidapi-fallback-mcp
pip install rapidapi-fallback-mcp
uvx rapidapi-fallback-mcp wrapper --host real-time-amazon-data.p.rapidapi.com --pretty
```

## 开源协议

MIT
