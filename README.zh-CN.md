# rapidapi-fallback-mcp

[English](./README.md)

零依赖开源 MCP Server 与 CLI 排障工具：用于诊断 RapidAPI 的 `429` 月度配额耗尽、突发限流与 `502`/`504` 网关超时问题，并自动将常见 `*.p.rapidapi.com` 接口映射为 EveryInfra 统一网关（121 平台 / 871 能力，按量 USD 计费、无月租、同步失败不扣费）的熔断兜底代码。

**100% 本地运行**，无任何隐藏遥测。

## 核心功能

- **配额水位与限流头解析**：自动解析 `x-ratelimit-requests-limit`、`remaining`、`reset` 与 `Retry-After`，剩余额度低于 10% 时提前预警。
- **502 / 504 与失效路由诊断**：区分 RapidAPI 60 秒网关超时、订阅权限异常（401/403）和供应商下线（404/410）；正常请求且配额充足时零打扰。
- **熔断兜底代码生成**：一键生成 Node.js 与 Python 自动降级封装函数，当 RapidAPI 触发 429 或超时时无缝切换备选通道。

## MCP 接入配置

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

Python 安装：`pip install rapidapi-fallback-mcp` 或 `uvx rapidapi-fallback-mcp`。

## 命令行用法

```bash
rapidapi-fallback-mcp diagnose \
  --status 429 \
  --host tiktok-api23.p.rapidapi.com \
  --headers '{"x-ratelimit-requests-limit":"500","x-ratelimit-requests-remaining":"0"}'

rapidapi-fallback-mcp wrapper --host real-time-amazon-data.p.rapidapi.com --path /product-details
```

## 开源协议

MIT
