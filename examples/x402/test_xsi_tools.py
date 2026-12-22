"""Local tests only: mocked transport, zero network, zero spend.

Run: python3 -m unittest test_xsi_tools -v  (from examples/x402/)
"""
import io
import json
import unittest
import urllib.error

from xsi_tools import (
    EXPECTED_ASSET, EXPECTED_PAY_TO, TOOLS, Budget, BudgetExceededError,
    PriceCapError, QuoteMismatchError, call_tool,
)

EXPECTED_ATOMIC = {
    "company_verify_fr_eu": 6000, "hacker_news": 6000,
    "url_safety_preflight": 4500, "url_safety_batch_25": 6000,
    "eu_vat_verify": 6000, "domain_rdap": 6000,
    "invoice_to_pay_dossier_eu": 90000, "supplier_payment_screen_eu": 9000, "supplier_payment_preflight": 6000, "product_feed_validator": 29000,
    "token_safety_base": 6000, "einvoice_diagnostic": 9000,
}


def quote_body(amount):
    return json.dumps({"accepts": [{
        "scheme": "exact", "network": "eip155:8453", "amount": str(amount),
        "asset": EXPECTED_ASSET, "payTo": EXPECTED_PAY_TO}]})


class FakeResp:
    status = 200

    def __init__(self, body):
        self._b = body.encode()

    def read(self):
        return self._b

    def __enter__(self):
        return self

    def __exit__(self, *a):
        return False


def http_error(url, code, body):
    return urllib.error.HTTPError(url, code, "err", {}, io.BytesIO(body.encode()))


class TestCatalog(unittest.TestCase):
    def test_twelve_tools_exact_prices(self):
        self.assertEqual(sorted(TOOLS), sorted(EXPECTED_ATOMIC))
        for name, atomic in EXPECTED_ATOMIC.items():
            self.assertEqual(round(TOOLS[name]["price_usdc"] * 1_000_000), atomic, name)

    def test_paused_routes_absent(self):
        self.assertFalse(any("google" in k or "ads" in k for k in TOOLS))

    def test_higher_ticket_limits_in_descriptions(self):
        self.assertIn("not KYB, not onboarding/AML compliance, not a payment authorization",
                      TOOLS["supplier_payment_screen_eu"]["description"])
        self.assertIn("UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity",
                      TOOLS["supplier_payment_screen_eu"]["description"])
        self.assertIn("no bank or account-holder verification",
                      TOOLS["supplier_payment_preflight"]["description"])
        self.assertIn("not a payment authorization",
                      TOOLS["supplier_payment_preflight"]["description"])
        self.assertIn("ready score is not channel approval",
                      TOOLS["product_feed_validator"]["description"])
        self.assertIn("5,000", TOOLS["product_feed_validator"]["description"])
        self.assertIn("2 MiB", TOOLS["product_feed_validator"]["description"])
        self.assertIn("not a trading signal",
                      TOOLS["token_safety_base"]["description"])
        self.assertIn("not official Peppol/KoSIT",
                      TOOLS["einvoice_diagnostic"]["description"])
        self.assertIn("malformed XML may be billable",
                      TOOLS["einvoice_diagnostic"]["description"])


class TestCallTool(unittest.TestCase):
    def test_402_asserted_then_pay_retry_same_idempotency_key(self):
        calls = []

        def opener(req, timeout=None):
            calls.append({k.lower(): v for k, v in req.headers.items()})
            if len(calls) == 1:
                raise http_error(req.full_url, 402, quote_body(6000))
            return FakeResp('{"ok": true}')

        result = call_tool(
            "supplier_payment_preflight",
            TOOLS["supplier_payment_preflight"]["example"],
            pay=lambda p: {"PAYMENT-SIGNATURE": "test"}, opener=opener)
        self.assertEqual((result.status, result.body), (200, {"ok": True}))
        self.assertEqual(len(calls), 2)
        self.assertTrue(result.idempotency_key)
        self.assertEqual(calls[0]["idempotency-key"], result.idempotency_key)
        self.assertEqual(calls[1]["idempotency-key"], result.idempotency_key)
        self.assertEqual(calls[1]["payment-signature"], "test")

    def test_quote_mismatch_refuses_pay(self):
        paid = []

        def opener(req, timeout=None):
            raise http_error(req.full_url, 402, quote_body(99999))

        with self.assertRaises(QuoteMismatchError):
            call_tool("product_feed_validator",
                      TOOLS["product_feed_validator"]["example"],
                      pay=lambda p: paid.append(p) or {},
                      max_price_usdc=1.0, opener=opener)
        self.assertEqual(paid, [])

    def test_cap_refuses_pay(self):
        paid = []

        def opener(req, timeout=None):
            raise http_error(req.full_url, 402, quote_body(90000))

        with self.assertRaises(PriceCapError):
            call_tool("product_feed_validator",
                      TOOLS["product_feed_validator"]["example"],
                      pay=lambda p: paid.append(p) or {},
                      max_price_usdc=0.05, opener=opener)
        self.assertEqual(paid, [])

    def test_shared_budget_reserved_before_pay(self):
        budget = Budget(0.035)  # supplier preflight 0.006 + feed 0.029 exactly

        def make_opener(amount):
            calls = []

            def opener(req, timeout=None):
                calls.append(1)
                if len(calls) == 1:
                    raise http_error(req.full_url, 402, quote_body(amount))
                return FakeResp('{"ok": true}')
            return opener

        call_tool("supplier_payment_preflight",
                  TOOLS["supplier_payment_preflight"]["example"],
                  pay=lambda p: {}, budget=budget, opener=make_opener(6000))
        call_tool("product_feed_validator",
                  TOOLS["product_feed_validator"]["example"],
                  pay=lambda p: {}, budget=budget, opener=make_opener(29000))
        self.assertEqual(budget.remaining_usdc, 0)
        with self.assertRaises(BudgetExceededError):
            call_tool("token_safety_base", TOOLS["token_safety_base"]["example"],
                      pay=lambda p: {}, budget=budget, opener=make_opener(6000))

    def test_unpaid_402_charges_no_budget(self):
        budget = Budget(1.0)

        def opener(req, timeout=None):
            raise http_error(req.full_url, 402, quote_body(9000))

        result = call_tool("einvoice_diagnostic",
                           TOOLS["einvoice_diagnostic"]["example"],
                           budget=budget, opener=opener)
        self.assertEqual(result.status, 402)
        self.assertEqual(budget.spent_usdc, 0)

    def test_400_free_no_retry(self):
        calls = []

        def opener(req, timeout=None):
            calls.append(1)
            raise http_error(req.full_url, 400, '{"error":"invalid"}')

        result = call_tool("eu_vat_verify", {}, pay=lambda p: {}, opener=opener)
        self.assertEqual(result.status, 400)
        self.assertEqual(len(calls), 1)

    def test_unknown_tool(self):
        with self.assertRaises(KeyError):
            call_tool("nope", {})


if __name__ == "__main__":
    unittest.main()
