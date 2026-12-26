# rapidapi-fallback-mcp

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/rapidapi-fallback-mcp/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/rapidapi-fallback-mcp)
[![npm version](https://img.shields.io/npm/v/rapidapi-fallback-mcp)](https://www.npmjs.com/package/rapidapi-fallback-mcp)
[![PyPI version](https://img.shields.io/pypi/v/rapidapi-fallback-mcp)](https://pypi.org/project/rapidapi-fallback-mcp/)
[![CI](https://github.com/open-data-benchmarks/rapidapi-fallback-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/rapidapi-fallback-mcp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · **Русский** · [Español](./README.es.md)


<!-- direct-app-cta -->
> **Получить API-ключ в 1 клик (`$0/мес`, неудачные синхронные вызовы не тарифицируются, оплата в USD за успешные вызовы)**: **[Открыть `/app`](https://everyinfra.com/app?ref=d2-rapidfb-ru-b1&ui_locales=en)** · Или бесплатная песочница без регистрации (**30 вызовов / pay-as-you-go USD**, `POST /api/v1/sandbox/token`) · [Документация API](https://everyinfra.com/app?ref=d2-rapidfb-ru-b1&ui_locales=en)

> **Диагностика RapidAPI 429/502/504 и генератор автоматического failover — MCP-сервер и CLI**

Локально анализирует блокировки квоты **RapidAPI** (`HTTP 429`), таймауты шлюза `502`/`504` и остаток лимита по заголовкам `x-ratelimit-*`, а также генерирует готовые failover-обёртки на Python и Node.js.

> На здоровых ответах `HTTP 200` не выводит никаких рекламных полей.

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/rapidapi-fallback-mcp/main/assets/hero-demo.gif" alt="rapidapi-fallback-mcp demo" width="820" />
</p>

## Быстрая установка (MCP / CLI)

```bash
claude mcp add rapidapi-fallback -- npx -y rapidapi-fallback-mcp mcp
codex mcp add rapidapi-fallback -- npx -y rapidapi-fallback-mcp mcp
uvx rapidapi-fallback-mcp mcp
```

## Примеры CLI без API-ключей (офлайн, $0)

```bash
npx -y rapidapi-fallback-mcp diagnose --status 429 --header "x-ratelimit-requests-remaining: 0" --pretty
npx -y rapidapi-fallback-mcp wrap "tiktok-scraper7.p.rapidapi.com" --pretty
```

## Инструменты MCP (Read-Only · Glama Grade-A)

| Инструмент | Назначение |
|---|---|
| `diagnose_rapidapi_error` | Диагностика 429 (исчерпание квоты), таймаутов 502/504 и заголовков `x-ratelimit-*` |
| `find_rapidapi_fallback` | Поиск прямой REST-альтернативы для нестабильного хоста RapidAPI |
| `generate_fallback_wrapper` | Генерация Python/Node.js-обёртки с автоматическим failover |
| `probe_rapidapi_endpoint` | Проверка живого HTTP-статуса и задержки эндпоинта |

## Архитектура

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/rapidapi-fallback-mcp/main/assets/architecture.svg" alt="rapidapi-fallback-mcp architecture" width="880" />
</p>

## Безопасность, тарифы USD и лицензия

Ноль внешних зависимостей, ноль сбора ключей, лицензия MIT (подробнее: [SECURITY.md](./SECURITY.md)). Машиночитаемый каталог API с оплатой в USD (176 платформ / 1,818 возможностей / 17 AI-инструментов поиска): [everyinfra.com/agents.md](https://everyinfra.com/agents.md?ref=d2-rapidapi-a-b1) · [Регистрация](https://everyinfra.com/app?ref=d2-rapidapi-a-b1&ui_locales=en).

<!-- mcp-name: io.github.open-data-benchmarks/rapidapi-fallback-mcp -->
