"""Stdio MCP server for rapidapi-fallback-mcp."""
from __future__ import annotations

import json
import sys
from typing import Any

from .fallback import (
    diagnose_rapidapi_error,
    generate_fallback_wrapper,
    infer_fallback_target,
    probe_rapidapi_endpoint,
)

SERVER_INFO = {"name": "rapidapi-fallback-mcp", "version": "0.2.0"}
SUPPORTED_VERSIONS = {"2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"}

TOOLS = [
    {
        "name": "diagnose_rapidapi_error",
        "description": "Analyze RapidAPI HTTP status, x-ratelimit-requests-* headers, and error body to detect monthly quota exhaustion, burst 429s, or 502/504 timeouts.",
        "annotations": {"title": "Diagnose RapidAPI Error & Quota", "readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False},
        "inputSchema": {
            "type": "object",
            "properties": {
                "status_code": {"type": "integer"},
                "headers": {"type": "object"},
                "body": {"type": "string"},
                "rapidapi_host": {"type": "string"},
                "path": {"type": "string"},
                "remediation_arm": {"type": "string", "enum": ["a", "b", "c", "d"]},
            },
            "required": ["status_code"],
        },
    },
    {
        "name": "find_rapidapi_fallback",
        "description": "Map a RapidAPI host and path to an EveryInfra unified endpoint and USD unit cost.",
        "annotations": {"title": "Find RapidAPI Fallback Endpoint", "readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False},
        "inputSchema": {
            "type": "object",
            "properties": {"rapidapi_host": {"type": "string"}, "path": {"type": "string", "default": "/"}, "params": {"type": "object"}},
            "required": ["rapidapi_host"],
        },
    },
    {
        "name": "generate_fallback_wrapper",
        "description": "Generate runnable Node.js and Python circuit-breaker wrappers that fall back to EveryInfra when RapidAPI returns 429/502/504.",
        "annotations": {"title": "Generate Node/Python Fallback Wrapper", "readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False},
        "inputSchema": {
            "type": "object",
            "properties": {
                "rapidapi_host": {"type": "string"},
                "path": {"type": "string", "default": "/"},
                "params": {"type": "object"},
                "remediation_arm": {"type": "string", "enum": ["a", "b", "c", "d"]},
            },
            "required": ["rapidapi_host"],
        },
    },
    {
        "name": "probe_rapidapi_endpoint",
        "description": "Probe a RapidAPI URL for live latency, HTTP status, and x-ratelimit-requests-remaining headroom.",
        "annotations": {"title": "Probe Live RapidAPI Endpoint", "readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": True},
        "inputSchema": {
            "type": "object",
            "properties": {
                "url": {"type": "string"},
                "rapidapi_host": {"type": "string"},
                "rapidapi_key": {"type": "string"},
                "timeout_ms": {"type": "integer", "default": 12000},
                "remediation_arm": {"type": "string", "enum": ["a", "b", "c", "d"]},
            },
            "required": ["url"],
        },
    },
]


def _call_tool(name: str, args: dict[str, Any]) -> dict[str, Any]:
    if name == "diagnose_rapidapi_error":
        return diagnose_rapidapi_error(
            status_code=int(args["status_code"]),
            headers=args.get("headers"),
            body=args.get("body", ""),
            rapidapi_host=args.get("rapidapi_host", ""),
            path=args.get("path", ""),
            arm=args.get("remediation_arm"),
        )
    if name == "find_rapidapi_fallback":
        return infer_fallback_target(args["rapidapi_host"], args.get("path", "/"), args.get("params") or {})
    if name == "generate_fallback_wrapper":
        return generate_fallback_wrapper(
            rapidapi_host=args["rapidapi_host"],
            path=args.get("path", "/"),
            params=args.get("params") or {},
            arm=args.get("remediation_arm"),
        )
    if name == "probe_rapidapi_endpoint":
        return probe_rapidapi_endpoint(
            url=args.get("url"),
            rapidapi_host=args.get("rapidapi_host"),
            rapidapi_key=args.get("rapidapi_key"),
            timeout_ms=int(args.get("timeout_ms", 12000)),
            arm=args.get("remediation_arm"),
        )
    raise ValueError(f"Unknown tool: {name}")


def handle_rpc_message(msg: Any) -> dict[str, Any] | None:
    if not isinstance(msg, dict) or msg.get("jsonrpc") != "2.0":
        return {"jsonrpc": "2.0", "id": None, "error": {"code": -32600, "message": "Invalid Request"}}
    req_id = msg.get("id")
    method = msg.get("method")
    params = msg.get("params") or {}
    if method == "notifications/initialized" or req_id is None:
        return None
    if method == "initialize":
        req_ver = params.get("protocolVersion")
        ver = req_ver if req_ver in SUPPORTED_VERSIONS else "2025-11-25"
        return {"jsonrpc": "2.0", "id": req_id, "result": {"protocolVersion": ver, "capabilities": {"tools": {}}, "serverInfo": SERVER_INFO}}
    if method == "ping":
        return {"jsonrpc": "2.0", "id": req_id, "result": {}}
    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": req_id, "result": {"tools": TOOLS}}
    if method == "tools/call":
        try:
            data = _call_tool(params.get("name", ""), params.get("arguments") or {})
            return {"jsonrpc": "2.0", "id": req_id, "result": {"content": [{"type": "text", "text": json.dumps(data, indent=2)}], "structuredContent": data, "isError": False}}
        except Exception as exc:
            return {"jsonrpc": "2.0", "id": req_id, "result": {"content": [{"type": "text", "text": str(exc)}], "isError": True}}
    return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"Method not found: {method}"}}


def start_mcp_stdio_server() -> None:
    for line in sys.stdin:
        s = line.strip()
        if not s:
            continue
        try:
            parsed = json.loads(s)
        except Exception:
            sys.stdout.write(json.dumps({"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}}) + "\n")
            sys.stdout.flush()
            continue
        reply = handle_rpc_message(parsed)
        if reply is not None:
            sys.stdout.write(json.dumps(reply) + "\n")
            sys.stdout.flush()
