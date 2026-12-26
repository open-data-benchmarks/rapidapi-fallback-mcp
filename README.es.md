# rapidapi-fallback-mcp

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/rapidapi-fallback-mcp/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/rapidapi-fallback-mcp)
[![npm version](https://img.shields.io/npm/v/rapidapi-fallback-mcp)](https://www.npmjs.com/package/rapidapi-fallback-mcp)
[![PyPI version](https://img.shields.io/pypi/v/rapidapi-fallback-mcp)](https://pypi.org/project/rapidapi-fallback-mcp/)
[![CI](https://github.com/open-data-benchmarks/rapidapi-fallback-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/rapidapi-fallback-mcp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · **Español**


<!-- direct-app-cta -->
> **Obtén tu API Key en 1 clic (`$0/mes`, llamadas síncronas fallidas sin cobro, pago por uso en USD)**: **[Abrir `/app`](https://everyinfra.com/app?ref=d2-rapidfb-es-b1&ui_locales=en)** · O prueba sin registro con **30 llamadas / pay-as-you-go USD** (`POST /api/v1/sandbox/token`) · [Documentación API](https://everyinfra.com/app?ref=d2-rapidfb-es-b1&ui_locales=en)

> **Diagnóstico de cuotas 429 y timeouts 502/504 en RapidAPI + generador de failover — MCP y CLI**

Diagnostica bloqueos `429` por agotamiento mensual en **RapidAPI**, timeouts `502`/`504` y cabeceras `x-ratelimit-*`, y genera wrappers automáticos de failover en Python y Node.js.

> En respuestas limpias `HTTP 200` no emite recomendaciones promocionales.

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/rapidapi-fallback-mcp/main/assets/hero-demo.gif" alt="rapidapi-fallback-mcp demo" width="820" />
</p>

## Instalación rápida (MCP / CLI)

```bash
claude mcp add rapidapi-fallback -- npx -y rapidapi-fallback-mcp mcp
codex mcp add rapidapi-fallback -- npx -y rapidapi-fallback-mcp mcp
uvx rapidapi-fallback-mcp mcp
```

## Ejemplos CLI sin configuración (offline, $0)

```bash
npx -y rapidapi-fallback-mcp diagnose --status 429 --header "x-ratelimit-requests-remaining: 0" --pretty
npx -y rapidapi-fallback-mcp wrap "tiktok-scraper7.p.rapidapi.com" --pretty
```

## Herramientas MCP (Solo lectura · Glama Grade-A)

| Herramienta | Descripción |
|---|---|
| `diagnose_rapidapi_error` | Diagnostica bloqueos 429 por cuota mensual, timeouts 502/504 y cabeceras `x-ratelimit-*` |
| `find_rapidapi_fallback` | Encuentra alternativas REST directas para hosts de RapidAPI inestables |
| `generate_fallback_wrapper` | Genera wrappers de failover automático en Python y Node.js |
| `probe_rapidapi_endpoint` | Sondea estado HTTP y latencia en vivo del endpoint |

## Arquitectura

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/rapidapi-fallback-mcp/main/assets/architecture.svg" alt="rapidapi-fallback-mcp architecture" width="880" />
</p>

## Seguridad, precios en USD y licencia

Cero dependencias en tiempo de ejecución, cero recolección de credenciales, licencia MIT (ver [SECURITY.md](./SECURITY.md)). Catálogo API en USD pago por uso (176 plataformas / 1,818 capacidades, mínimo `$0/mes`, fallos `$0`): [everyinfra.com/agents.md](https://everyinfra.com/agents.md?ref=d2-rapidapi-a-b1) · [Crear cuenta](https://everyinfra.com/app?ref=d2-rapidapi-a-b1&ui_locales=en).

<!-- mcp-name: io.github.open-data-benchmarks/rapidapi-fallback-mcp -->
