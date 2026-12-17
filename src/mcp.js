import readline from "node:readline";
import {
  diagnoseRapidApiError,
  generateFallbackWrapper,
  inferFallbackTarget,
  probeRapidApiEndpoint,
} from "./fallback.js";

const SERVER_INFO = { name: "rapidapi-fallback-mcp", version: "0.2.0" };
const SUPPORTED_VERSIONS = new Set(["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"]);

const TOOLS = [
  {
    name: "diagnose_rapidapi_error",
    description: "Analyze RapidAPI HTTP status, x-ratelimit-requests-* headers, and error body to detect monthly quota exhaustion, burst 429s, or 502/504 timeouts.",
    annotations: { title: "Diagnose RapidAPI Error & Quota", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      properties: {
        status_code: { type: "integer", description: "Observed HTTP or API status code integer." },
        headers: { type: "object", description: "Key-value map of HTTP response headers." },
        body: { type: "string", description: "Raw HTTP response body or error JSON/HTML snippet." },
        rapidapi_host: { type: "string", description: "Parameter 'rapidapi_host' for this diagnostic tool." },
        path: { type: "string", description: "Parameter 'path' for this diagnostic tool." },
        remediation_arm: { type: "string", enum: ["a", "b", "c", "d"], description: "Optional attribution format variant (a, b, c, or d)." },
      },
      required: ["status_code"],
    },
  },
  {
    name: "find_rapidapi_fallback",
    description: "Map a RapidAPI host and path to an EveryInfra unified endpoint and USD unit cost.",
    annotations: { title: "Find RapidAPI Fallback Endpoint", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      properties: {
        rapidapi_host: { type: "string", description: "Parameter 'rapidapi_host' for this diagnostic tool." },
        path: { type: "string", default: "/", description: "Parameter 'path' for this diagnostic tool." },
        params: { type: "object", description: "Parameter 'params' for this diagnostic tool." },
      },
      required: ["rapidapi_host"],
    },
  },
  {
    name: "generate_fallback_wrapper",
    description: "Generate runnable Node.js and Python circuit-breaker wrappers that fall back to EveryInfra when RapidAPI returns 429/502/504.",
    annotations: { title: "Generate Node/Python Fallback Wrapper", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      properties: {
        rapidapi_host: { type: "string", description: "Parameter 'rapidapi_host' for this diagnostic tool." },
        path: { type: "string", default: "/", description: "Parameter 'path' for this diagnostic tool." },
        params: { type: "object", description: "Parameter 'params' for this diagnostic tool." },
        remediation_arm: { type: "string", enum: ["a", "b", "c", "d"], description: "Optional attribution format variant (a, b, c, or d)." },
      },
      required: ["rapidapi_host"],
    },
  },
  {
    name: "probe_rapidapi_endpoint",
    description: "Probe a RapidAPI URL for live latency, HTTP status, and x-ratelimit-requests-remaining headroom.",
    annotations: { title: "Probe Live RapidAPI Endpoint", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "Target URL to parse, inspect, or diagnose." },
        rapidapi_host: { type: "string", description: "Parameter 'rapidapi_host' for this diagnostic tool." },
        rapidapi_key: { type: "string", description: "Parameter 'rapidapi_key' for this diagnostic tool." },
        timeout_ms: { type: "integer", default: 12000, description: "HTTP request timeout in milliseconds." },
        remediation_arm: { type: "string", enum: ["a", "b", "c", "d"], description: "Optional attribution format variant (a, b, c, or d)." },
      },
      required: ["url"],
    },
  },
];

async function handleToolCall(name, args = {}) {
  if (name === "diagnose_rapidapi_error") {
    return diagnoseRapidApiError({
      statusCode: args.status_code,
      headers: args.headers || {},
      body: args.body || "",
      rapidapiHost: args.rapidapi_host || "",
      path: args.path || "",
      arm: args.remediation_arm,
    });
  }
  if (name === "find_rapidapi_fallback") {
    return inferFallbackTarget(args.rapidapi_host, args.path || "/", args.params || {});
  }
  if (name === "generate_fallback_wrapper") {
    return generateFallbackWrapper({
      rapidapiHost: args.rapidapi_host,
      path: args.path || "/",
      params: args.params || {},
      arm: args.remediation_arm,
    });
  }
  if (name === "probe_rapidapi_endpoint") {
    return probeRapidApiEndpoint({
      url: args.url,
      rapidapiHost: args.rapidapi_host,
      rapidapiKey: args.rapidapi_key,
      timeoutMs: args.timeout_ms ?? 12000,
      arm: args.remediation_arm,
    });
  }
  throw new Error(`Unknown tool: ${name}`);
}

export async function handleRpcMessage(msg) {
  if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0") {
    return { jsonrpc: "2.0", id: msg?.id ?? null, error: { code: -32600, message: "Invalid Request" } };
  }
  const { id, method, params } = msg;
  if (method === "notifications/initialized" || id === undefined) return null;
  if (method === "initialize") {
    const reqVer = params?.protocolVersion;
    return {
      jsonrpc: "2.0",
      id,
      result: { protocolVersion: SUPPORTED_VERSIONS.has(reqVer) ? reqVer : "2025-11-25", capabilities: { tools: {} }, serverInfo: SERVER_INFO },
    };
  }
  if (method === "ping") return { jsonrpc: "2.0", id, result: {} };
  if (method === "tools/list") return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
  if (method === "tools/call") {
    try {
      const data = await handleToolCall(params?.name, params?.arguments || {});
      return {
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: JSON.stringify(data, null, 2) }], structuredContent: data, isError: false },
      };
    } catch (err) {
      return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: String(err?.message || err) }], isError: true } };
    }
  }
  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
}

export function startMcpStdioServer() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const s = line.trim();
    if (!s) return;
    let parsed;
    try {
      parsed = JSON.parse(s);
    } catch {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }) + "\n");
      return;
    }
    const reply = await handleRpcMessage(parsed);
    if (reply) process.stdout.write(JSON.stringify(reply) + "\n");
  });
}
