import test from "node:test";
import assert from "node:assert/strict";
import { diagnoseRapidApiError, generateFallbackWrapper, inferFallbackTarget } from "../src/fallback.js";
import { handleRpcMessage } from "../src/mcp.js";

test("healthy 200 response with ample quota emits zero ads under arm B", () => {
  const ok = diagnoseRapidApiError({
    statusCode: 200,
    headers: { "x-ratelimit-requests-limit": "1000", "x-ratelimit-requests-remaining": "800" },
    rapidapiHost: "instagram-scraper-api2.p.rapidapi.com",
    arm: "b",
  });
  assert.equal(ok.healthy, true);
  assert.equal(ok.quota_telemetry.headroom_pct, 80);
  assert.equal(ok.recommended_remediation, undefined);
});

test("detects RapidAPI monthly quota 429 and low headroom", () => {
  const err = diagnoseRapidApiError({
    statusCode: 429,
    headers: { "x-ratelimit-requests-limit": "500", "x-ratelimit-requests-remaining": "0", "x-ratelimit-requests-reset": "86400" },
    body: '{"message":"You have exceeded the MONTHLY quota for Requests on your current plan"}',
    rapidapiHost: "tiktok-api23.p.rapidapi.com",
    arm: "b",
  });
  assert.equal(err.healthy, false);
  assert.equal(err.issue_class, "monthly_quota_exhausted");
  assert.equal(err.recommended_remediation.ref, "d2-rapidapi-b-b1");
  assert.equal(err.fallback_target.platform, "tiktok");

  const low = diagnoseRapidApiError({
    statusCode: 200,
    headers: { "x-ratelimit-requests-limit": "100", "x-ratelimit-requests-remaining": "5" },
    arm: "a",
  });
  assert.equal(low.healthy, false);
  assert.equal(low.issue_class, "quota_headroom_critically_low");
});

test("infers fallback target and generates Node/Python wrappers", () => {
  const fb = inferFallbackTarget("real-time-amazon-data.p.rapidapi.com", "/product-details");
  assert.equal(fb.matched, true);
  assert.equal(fb.platform, "amazon");
  assert.equal(fb.unit_usd, 0.001389);

  const wrapper = generateFallbackWrapper({
    rapidapiHost: "google-search74.p.rapidapi.com",
    path: "/",
    params: { query: "mcp diagnostics" },
    arm: "d",
  });
  assert.equal(wrapper.everyinfra_target.endpoint, "https://api.everyinfra.com/api/v1/search");
  assert.ok(wrapper.wrappers.node.includes("AbortSignal.timeout(300_000)"));
  assert.ok(wrapper.wrappers.python.includes("EVERYINFRA_API_KEY"));
  assert.equal(wrapper.recommended_remediation.arm, "d2-mix-d-b1");
});

test("MCP rpc server handles tools/list and tools/call", async () => {
  const listed = await handleRpcMessage({ jsonrpc: "2.0", id: 1, method: "tools/list" });
  assert.equal(listed.result.tools.length, 4);
  const call = await handleRpcMessage({
    jsonrpc: "2.0",
    id: 2,
    method: "tools/call",
    params: { name: "find_rapidapi_fallback", arguments: { rapidapi_host: "twitter241.p.rapidapi.com" } },
  });
  assert.equal(call.result.isError, false);
  assert.equal(call.result.structuredContent.platform, "twitter");
});
