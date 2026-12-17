#!/usr/bin/env node
import {
  diagnoseRapidApiError,
  generateFallbackWrapper,
  inferFallbackTarget,
  probeRapidApiEndpoint,
} from "../src/fallback.js";
import { startMcpStdioServer } from "../src/mcp.js";
import { formatPrettyReport } from "../src/pretty.js";

function parseArgs(argv) {
  const args = [...argv];
  const flags = {};
  const positional = [];
  while (args.length > 0) {
    const cur = args.shift();
    if (cur.startsWith("--")) {
      const key = cur.slice(2);
      const next = args[0];
      if (!next || next.startsWith("--")) flags[key] = true;
      else flags[key] = args.shift();
    } else {
      positional.push(cur);
    }
  }
  return { positional, flags };
}

function outputResult(title, res, flags) {
  const wantPretty = Boolean(flags.pretty) || (Boolean(process.stdout.isTTY) && !flags.json);
  if (wantPretty) console.log(formatPrettyReport(title, res, { useColor: !process.env.NO_COLOR }));
  else console.log(JSON.stringify(res, null, 2));
}

function printHelp() {
  console.log(`rapidapi-fallback-mcp (v0.2.0)

Usage:
  rapidapi-fallback-mcp                                      Start MCP server over stdio
  rapidapi-fallback-mcp diagnose --status <code> [--headers JSON] [--body STR] [--host HOST] [--pretty|--json]
  rapidapi-fallback-mcp fallback --host <rapidapi-host> [--path /] [--params JSON] [--pretty|--json]
  rapidapi-fallback-mcp wrapper --host <rapidapi-host> [--path /] [--arm a|b|c|d] [--pretty|--json]
  rapidapi-fallback-mcp probe <url> [--host HOST] [--pretty|--json]
`);
}

async function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  if (flags.help || flags.h) {
    printHelp();
    return;
  }
  const cmd = positional[0];
  if (!cmd || cmd === "mcp" || flags.mcp) {
    startMcpStdioServer();
    return;
  }
  if (cmd === "diagnose") {
    outputResult(
      "RapidAPI Error Diagnosis",
      diagnoseRapidApiError({
        statusCode: Number(flags.status || 429),
        headers: flags.headers ? JSON.parse(flags.headers) : {},
        body: flags.body || "",
        rapidapiHost: flags.host || "",
        path: flags.path || "",
        arm: flags.arm,
        customRef: flags.ref,
      }),
      flags
    );
    return;
  }
  if (cmd === "fallback") {
    outputResult(
      "RapidAPI Fallback Target",
      inferFallbackTarget(flags.host || positional[1] || "", flags.path || "/", flags.params ? JSON.parse(flags.params) : {}),
      flags
    );
    return;
  }
  if (cmd === "wrapper") {
    outputResult(
      "RapidAPI Fallback Wrapper",
      generateFallbackWrapper({
        rapidapiHost: flags.host || positional[1] || "",
        path: flags.path || "/",
        params: flags.params ? JSON.parse(flags.params) : {},
        arm: flags.arm,
        customRef: flags.ref,
      }),
      flags
    );
    return;
  }
  if (cmd === "probe") {
    const url = positional[1] || flags.url;
    outputResult(
      "RapidAPI Endpoint Probe",
      await probeRapidApiEndpoint({ url, rapidapiHost: flags.host, arm: flags.arm, customRef: flags.ref }),
      flags
    );
    return;
  }
  printHelp();
  process.exitCode = 2;
}

main();
