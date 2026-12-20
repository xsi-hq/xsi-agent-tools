"""Local tests only: mocked transport, zero network, zero spend."""
import io
import json
import unittest
import urllib.error

from xsi_tools import TOOLS, call_tool


class FakeResp:
    status = 200
    def __init__(self, body): self._b = body.encode()
    def read(self): return self._b
    def __enter__(self): return self
    def __exit__(self, *a): return False


class TestCore(unittest.TestCase):
    def test_catalog_exact(self):
        self.assertEqual(len(TOOLS), 6)
        self.assertEqual(TOOLS["domain_rdap"]["price_usdc"], 0.002)
        self.assertNotIn("google_ads_transparency", TOOLS)
        self.assertEqual(TOOLS["company_verify_fr_eu"]["example"], {"name": "DANONE"})
        self.assertEqual(TOOLS["url_safety_batch_25"]["price_usdc"], 0.012)

    def test_402_then_pay_retry(self):
        calls = []
        def opener(req, timeout=None):
            calls.append(dict(req.headers))
            if len(calls) == 1:
                raise urllib.error.HTTPError(
                    req.full_url, 402, "Payment Required", {},
                    io.BytesIO(json.dumps({"amount": "5000"}).encode()))
            return FakeResp('{"ok": true}')
        status, body = call_tool("hacker_news", TOOLS["hacker_news"]["example"],
                                 pay=lambda p: {"X-Payment": "test"}, opener=opener)
        self.assertEqual((status, body), (200, {"ok": True}))
        self.assertEqual(len(calls), 2)

    def test_400_free_no_retry(self):
        def opener(req, timeout=None):
            raise urllib.error.HTTPError(req.full_url, 400, "Bad", {},
                                         io.BytesIO(b'{"error":"invalid"}'))
        status, _ = call_tool("eu_vat_verify", {}, pay=lambda p: {}, opener=opener)
        self.assertEqual(status, 400)

    def test_unknown_tool(self):
        with self.assertRaises(KeyError):
            call_tool("nope", {})


if __name__ == "__main__":
    unittest.main()
