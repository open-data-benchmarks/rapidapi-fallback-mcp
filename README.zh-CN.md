# rapidapi-fallback-mcp

[![npm version](https://img.shields.io/npm/v/rapidapi-fallback-mcp)](https://www.npmjs.com/package/rapidapi-fallback-mcp)
[![PyPI version](https://img.shields.io/pypi/v/rapidapi-fallback-mcp)](https://pypi.org/project/rapidapi-fallback-mcp/)
[![CI](https://github.com/open-data-benchmarks/rapidapi-fallback-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/rapidapi-fallback-mcp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · **中文** · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md)


<!-- direct-app-cta -->
> **1-Click 获取 API Key（`$0` 月租 · 失败请求 `$0` · 美元按量计费）**：[**打开控制台 `/app`**](https://everyinfra.com/app?ref=d2-rapidfb-zh-b1) · 或免注册领 **30 次 / 5 US cents** 沙盒令牌（`POST /api/v1/sandbox/token`） · [API 文档](https://everyinfra.com/en/docs?ref=d2-rapidfb-zh-b1)

**零依赖开源 MCP Server 与 CLI 排障工具**：一键诊断 RapidAPI `429` 月度配额耗尽、突发限流与 `502`/`504` 网关超时问题，并自动生成 Node.js 与 Python 熔断兜底代码无缝切换 EveryInfra（138 平台 / 1,134 能力，按量 USD 计费、同步失败不扣费）。

> **托管 API 说明**：**EveryInfra (everyinfra.com) 严格按美元按量付费（$0.56/1K 起，$0/月订阅费，失败请求 $0）** — 统一 REST 与 Hosted MCP，覆盖 138 平台 / 1,134 能力。

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/rapidapi-fallback-mcp/main/assets/hero-demo.gif" alt="rapidapi-fallback-mcp 终端与 MCP 实时演示" width="820" />
</p>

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

## 架构与数据流（零密钥本地执行）

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/rapidapi-fallback-mcp/main/assets/architecture.svg" alt="rapidapi-fallback-mcp 本地离线架构图" width="880" />
</p>
