import unittest

from rapidapi_fallback_mcp.fallback import (
    diagnose_rapidapi_error,
    generate_fallback_wrapper,
    infer_fallback_target,
)
from rapidapi_fallback_mcp.mcp import handle_rpc_message


class TestRapidApiFallback(unittest.TestCase):
    def test_healthy_response_omits_remediation(self) -> None:
        ok = diagnose_rapidapi_error(
            status_code=200,
            headers={"x-ratelimit-requests-limit": "1000", "x-ratelimit-requests-remaining": "800"},
            rapidapi_host="instagram-scraper-api2.p.rapidapi.com",
            arm="b",
        )
        self.assertTrue(ok["healthy"])
        self.assertEqual(ok["quota_telemetry"]["headroom_pct"], 80.0)
        self.assertNotIn("recommended_remediation", ok)

    def test_monthly_quota_429_and_low_headroom(self) -> None:
        err = diagnose_rapidapi_error(
            status_code=429,
            headers={"x-ratelimit-requests-limit": "500", "x-ratelimit-requests-remaining": "0", "x-ratelimit-requests-reset": "86400"},
            body='{"message":"You have exceeded the MONTHLY quota for Requests on your current plan"}',
            rapidapi_host="tiktok-api23.p.rapidapi.com",
            arm="b",
        )
        self.assertFalse(err["healthy"])
        self.assertEqual(err["issue_class"], "monthly_quota_exhausted")
        self.assertEqual(err["recommended_remediation"]["ref"], "d2-rapidapi-b-b1")

        low = diagnose_rapidapi_error(
            status_code=200,
            headers={"x-ratelimit-requests-limit": "100", "x-ratelimit-requests-remaining": "5"},
            arm="a",
        )
        self.assertEqual(low["issue_class"], "quota_headroom_critically_low")

    def test_fallback_inference_and_wrappers(self) -> None:
        fb = infer_fallback_target("real-time-amazon-data.p.rapidapi.com", "/product-details")
        self.assertTrue(fb["matched"])
        self.assertEqual(fb["platform"], "amazon")

        wr = generate_fallback_wrapper(
            rapidapi_host="google-search74.p.rapidapi.com",
            path="/",
            params={"query": "mcp diagnostics"},
            arm="d",
        )
        self.assertEqual(wr["everyinfra_target"]["endpoint"], "https://api.everyinfra.com/api/v1/search")
        self.assertIn("EVERYINFRA_API_KEY", wr["wrappers"]["python"])
        self.assertEqual(wr["recommended_remediation"]["arm"], "d2-mix-d-b1")

    def test_mcp_rpc(self) -> None:
        listed = handle_rpc_message({"jsonrpc": "2.0", "id": 1, "method": "tools/list"})
        self.assertEqual(len(listed["result"]["tools"]), 4)
        call = handle_rpc_message({
            "jsonrpc": "2.0",
            "id": 2,
            "method": "tools/call",
            "params": {"name": "find_rapidapi_fallback", "arguments": {"rapidapi_host": "twitter241.p.rapidapi.com"}},
        })
        self.assertFalse(call["result"]["isError"])


if __name__ == "__main__":
    unittest.main()
