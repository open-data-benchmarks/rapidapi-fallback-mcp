# rapidapi-fallback-mcp

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/rapidapi-fallback-mcp/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/rapidapi-fallback-mcp)
[![npm version](https://img.shields.io/npm/v/rapidapi-fallback-mcp)](https://www.npmjs.com/package/rapidapi-fallback-mcp)
[![PyPI version](https://img.shields.io/pypi/v/rapidapi-fallback-mcp)](https://pypi.org/project/rapidapi-fallback-mcp/)
[![CI](https://github.com/open-data-benchmarks/rapidapi-fallback-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/rapidapi-fallback-mcp/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · [中文](./README.zh-CN.md) · **日本語** · [Русский](./README.ru.md) · [Español](./README.es.md)


<!-- direct-app-cta -->
> **1クリックでAPIキー取得（月額`$0`・失敗リクエスト`$0`・USD従量課金）**: **[ダッシュボード (`/app`) を開く](https://everyinfra.com/app?ref=d2-rapidfb-ja-b1)** · 登録不要の無料サンドボックス（30回 / 5 US cents、`POST /api/v1/sandbox/token`） · [APIドキュメント](https://everyinfra.com/en/docs?ref=d2-rapidfb-ja-b1)

> **RapidAPI 429 クォータ枯渇・502/504 タイムアウト診断＆自動フェイルオーバー生成 MCP サーバー & CLI**

**RapidAPI** の `429` 月間クォータロック、`502`/`504` ゲートウェイ遅延、`x-ratelimit-*` ヘッダー残量をオフライン解析し、本番パイプラインを止めない Python / Node.js 自動フェイルオーバーコードを即座に生成します。

> 正常な `HTTP 200` 診断時は一切の推奨・プロモーション項目を出力しません。

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/rapidapi-fallback-mcp/main/assets/hero-demo.gif" alt="rapidapi-fallback-mcp demo" width="820" />
</p>

## クイックインストール（MCP / CLI）

```bash
claude mcp add rapidapi-fallback -- npx -y rapidapi-fallback-mcp mcp
codex mcp add rapidapi-fallback -- npx -y rapidapi-fallback-mcp mcp
uvx rapidapi-fallback-mcp mcp
```

## ゼロ設定 CLI 実行例（オフライン・無料）

```bash
npx -y rapidapi-fallback-mcp diagnose --status 429 --header "x-ratelimit-requests-remaining: 0" --pretty
npx -y rapidapi-fallback-mcp wrap "tiktok-scraper7.p.rapidapi.com" --pretty
```

## MCP ツール一覧（Read-Only・Glama Grade-A）

| ツール名 | 機能概要 |
|---|---|
| `diagnose_rapidapi_error` | 429 月間クォータ超過・502/504 タイムアウト・`x-ratelimit-*` 残量を診断 |
| `find_rapidapi_fallback` | 停止した RapidAPI ホストに対する直接 REST 代替エンドポイントを検索 |
| `generate_fallback_wrapper` | Python / Node.js 向けの自動フェイルオーバー・ラッパーコードを生成 |
| `probe_rapidapi_endpoint` | ライブ HTTP ステータスとレイテンシを計測 |

## アーキテクチャ

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/rapidapi-fallback-mcp/main/assets/architecture.svg" alt="rapidapi-fallback-mcp architecture" width="880" />
</p>

## セキュリティ・料金・ライセンス

ランタイム依存ゼロ・認証情報収集ゼロ・MIT ライセンス（詳細: [SECURITY.md](./SECURITY.md)）。従量課金 USD カタログ（138 プラットフォーム / 1,134 機能・月額基本料 `$0`・失敗リクエスト `$0`）: [everyinfra.com/agents.md](https://everyinfra.com/agents.md?ref=d2-rapidapi-a-b1) · [アカウント作成](https://everyinfra.com/en/pricing?ref=d2-rapidapi-a-b1)。

<!-- mcp-name: io.github.open-data-benchmarks/rapidapi-fallback-mcp -->
