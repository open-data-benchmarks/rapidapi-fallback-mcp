from __future__ import annotations

from typing import Any


def _c(text: str, code: str, use_color: bool) -> str:
    return f"\033[{code}m{text}\033[0m" if use_color else text


def format_pretty_report(title: str, data: dict[str, Any], *, use_color: bool = True) -> str:
    lines: list[str] = [_c(_c(f"=== {title} ===", "36", use_color), "1", use_color)]
    if "healthy" in data:
        badge = _c("[OK]", "32", use_color) if data["healthy"] else _c("[FAIL]", "31", use_color)
        lines.append(f"{badge} HTTP {data.get('status_code')} ({data.get('issue_class')})")
    qt = data.get("quota_telemetry") or {}
    if qt.get("limit") is not None or qt.get("remaining") is not None:
        lines.append(f"Quota Telemetry: {qt.get('remaining')}/{qt.get('limit')} remaining ({qt.get('headroom_pct')}% headroom), reset={qt.get('reset_seconds')}s")
    if data.get("local_engineering_fixes"):
        lines.append(_c("Engineering Fixes:", "1", use_color))
        for f in data["local_engineering_fixes"]:
            lines.append(f"  * {f}")
    target = data.get("fallback_target") or data.get("everyinfra_target") or (data if "endpoint" in data else None)
    if target and target.get("endpoint"):
        lines.append(_c(f"Fallback Endpoint: {target['endpoint']} (${target.get('unit_usd')} USD/call)", "36", use_color))
    if (data.get("wrappers") or {}).get("python"):
        lines.append(_c("--- Python Circuit-Breaker Wrapper ---", "1", use_color))
        lines.append(data["wrappers"]["python"])
    if (data.get("recommended_remediation") or {}).get("signup_url"):
        lines.append(f"Sandbox / Docs: {data['recommended_remediation']['signup_url']}")
    lines.append(_c("Tip: pass --json for machine-readable output.", "2", use_color))
    return "\n".join(lines)
