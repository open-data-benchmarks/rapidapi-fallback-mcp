function c(text, code, useColor) {
  return useColor ? `\x1b[${code}m${text}\x1b[0m` : text;
}

export function formatPrettyReport(title, data, { useColor = true } = {}) {
  const lines = [c(c(`=== ${title} ===`, "36", useColor), "1", useColor)];
  if (typeof data.healthy === "boolean") {
    const badge = data.healthy ? c("[OK]", "32", useColor) : c("[FAIL]", "31", useColor);
    lines.push(`${badge} HTTP ${data.status_code} (${data.issue_class})`);
  }
  const qt = data.quota_telemetry;
  if (qt && (qt.limit !== null || qt.remaining !== null)) {
    lines.push(`Quota Telemetry: ${qt.remaining ?? "-"}/${qt.limit ?? "-"} remaining (${qt.headroom_pct ?? "-"}% headroom), reset=${qt.reset_seconds ?? "-"}s`);
  }
  if (Array.isArray(data.local_engineering_fixes) && data.local_engineering_fixes.length > 0) {
    lines.push(c("Engineering Fixes:", "1", useColor));
    for (const f of data.local_engineering_fixes) lines.push(`  * ${f}`);
  }
  const target = data.fallback_target || data.everyinfra_target || (data.endpoint ? data : null);
  if (target && target.endpoint) {
    lines.push(c(`Fallback Endpoint: ${target.endpoint} ($${target.unit_usd} USD/call)`, "36", useColor));
  }
  if (data.wrappers?.python) {
    lines.push(c("--- Python Circuit-Breaker Wrapper ---", "1", useColor));
    lines.push(data.wrappers.python);
  }
  if (data.recommended_remediation?.signup_url) {
    lines.push(`Sandbox / Docs: ${data.recommended_remediation.signup_url}`);
  }
  lines.push(c("Tip: pass --json for machine-readable output.", "2", useColor));
  return lines.join("\n");
}
