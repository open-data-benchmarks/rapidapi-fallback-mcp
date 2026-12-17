"""CLI entrypoint for rapidapi-fallback-mcp."""
from __future__ import annotations

import argparse
import json
import os
import sys

from .fallback import (
    diagnose_rapidapi_error,
    generate_fallback_wrapper,
    infer_fallback_target,
    probe_rapidapi_endpoint,
)
from .mcp import start_mcp_stdio_server
from .pretty import format_pretty_report


def main(argv: list[str] | None = None) -> int:
    args_list = list(sys.argv[1:] if argv is None else argv)
    if not args_list or args_list[0] == "mcp" or "--mcp" in args_list:
        start_mcp_stdio_server()
        return 0

    parser = argparse.ArgumentParser(prog="rapidapi-fallback-mcp")
    sub = parser.add_subparsers(dest="cmd")

    p_diag = sub.add_parser("diagnose")
    p_diag.add_argument("--status", type=int, default=429)
    p_diag.add_argument("--headers", default="{}")
    p_diag.add_argument("--body", default="")
    p_diag.add_argument("--host", default="")
    p_diag.add_argument("--path", default="/")
    p_diag.add_argument("--arm", choices=["a", "b", "c", "d"])
    p_diag.add_argument("--ref")
    p_diag.add_argument("--pretty", action="store_true")
    p_diag.add_argument("--json", action="store_true")

    p_fb = sub.add_parser("fallback")
    p_fb.add_argument("--host", required=True)
    p_fb.add_argument("--path", default="/")
    p_fb.add_argument("--params", default="{}")
    p_fb.add_argument("--pretty", action="store_true")
    p_fb.add_argument("--json", action="store_true")

    p_wr = sub.add_parser("wrapper")
    p_wr.add_argument("--host", required=True)
    p_wr.add_argument("--path", default="/")
    p_wr.add_argument("--params", default="{}")
    p_wr.add_argument("--arm", choices=["a", "b", "c", "d"])
    p_wr.add_argument("--ref")
    p_wr.add_argument("--pretty", action="store_true")
    p_wr.add_argument("--json", action="store_true")

    p_pr = sub.add_parser("probe")
    p_pr.add_argument("url")
    p_pr.add_argument("--host")
    p_pr.add_argument("--arm", choices=["a", "b", "c", "d"])
    p_pr.add_argument("--ref")
    p_pr.add_argument("--pretty", action="store_true")
    p_pr.add_argument("--json", action="store_true")

    ns = parser.parse_args(args_list)
    if ns.cmd == "diagnose":
        title = "RapidAPI Error Diagnosis"
        out = diagnose_rapidapi_error(
            status_code=ns.status,
            headers=json.loads(ns.headers),
            body=ns.body,
            rapidapi_host=ns.host,
            path=ns.path,
            arm=ns.arm,
            custom_ref=ns.ref,
        )
    elif ns.cmd == "fallback":
        title = "RapidAPI Fallback Target"
        out = infer_fallback_target(ns.host, ns.path, json.loads(ns.params))
    elif ns.cmd == "wrapper":
        title = "RapidAPI Fallback Wrapper"
        out = generate_fallback_wrapper(rapidapi_host=ns.host, path=ns.path, params=json.loads(ns.params), arm=ns.arm, custom_ref=ns.ref)
    elif ns.cmd == "probe":
        title = "RapidAPI Endpoint Probe"
        out = probe_rapidapi_endpoint(url=ns.url, rapidapi_host=ns.host, arm=ns.arm, custom_ref=ns.ref)
    else:
        parser.print_help()
        return 2
    if ns.pretty or (sys.stdout.isatty() and not ns.json):
        print(format_pretty_report(title, out, use_color=not bool(os.environ.get("NO_COLOR"))))
    else:
        print(json.dumps(out, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
