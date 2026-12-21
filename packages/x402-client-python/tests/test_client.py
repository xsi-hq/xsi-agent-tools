import http.client
import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from xsi_ai_x402 import (  # noqa: E402
    TOOLS,
    PriceCapError,
    call_tool,
    create_client,
    parse_quote,
    quote,
)

BODY_402 = {
    "error": "payment_required",
    "x402Version": 2,
    "accepts": [
        {
            "scheme": "exact",
            "network": "eip155:8453",
            "amount": "4000",
            "asset": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
            "payTo": "0xe6b3a8a917223549a4AD858a63318779ED41DfC8",
        }
    ],
}


def fake_transport(responses):
    calls = []

    def transport(url, headers, body):
        calls.append((url, dict(headers), json.loads(body)))
        status, payload = responses[min(len(calls) - 1, len(responses) - 1)]
        return status, json.dumps(payload).encode()

    transport.calls = calls
    return transport


class ParseQuoteTest(unittest.TestCase):
    def test_parses_exact_amount(self):
        q = parse_quote(BODY_402)
        self.assertEqual(q.amount, "4000")
        self.assertEqual(q.amount_usdc, 0.004)
        self.assertEqual(q.network, "eip155:8453")

    def test_rejects_unusable_bodies(self):
        self.assertIsNone(parse_quote(None))
        self.assertIsNone(parse_quote({}))
        self.assertIsNone(parse_quote({"accepts": []}))
        self.assertIsNone(parse_quote({"accepts": [{"amount": "0.004"}]}))


class QuoteTest(unittest.TestCase):
    def test_free_quote_never_pays(self):
        transport = fake_transport([(402, BODY_402)])
        result = quote("company_verify_fr_eu", {"name": "DANONE"}, transport=transport)
        self.assertEqual(result.status, 402)
        self.assertEqual(result.quote.amount, "4000")
        self.assertEqual(len(transport.calls), 1)
        self.assertIn("Idempotency-Key", transport.calls[0][1])

    def test_invalid_input_400_quote_none(self):
        transport = fake_transport([(400, {"error": "invalid_input"})])
        result = quote("company_verify_fr_eu", {}, transport=transport)
        self.assertEqual(result.status, 400)
        self.assertIsNone(result.quote)

    def test_quote_retries_disconnect_and_empty_402(self):
        calls = []

        def flaky(url, headers, body):
            calls.append(dict(headers))
            if len(calls) == 1:
                raise http.client.RemoteDisconnected("closed")
            if len(calls) == 2:
                return 402, b""
            return 402, json.dumps(BODY_402).encode()

        result = quote("hacker_news", {"input": {}}, transport=flaky)
        self.assertEqual(result.status, 402)
        self.assertEqual(result.quote.amount, "4000")
        keys = [call["Idempotency-Key"] for call in calls]
        self.assertEqual(len(set(keys)), 1)

    def test_unknown_tool(self):
        with self.assertRaises(ValueError):
            quote("nope", {}, transport=fake_transport([(402, BODY_402)]))


class CallToolTest(unittest.TestCase):
    def test_without_pay_returns_402(self):
        transport = fake_transport([(402, BODY_402)])
        result = call_tool("company_verify_fr_eu", {"name": "DANONE"}, transport=transport)
        self.assertEqual(result.status, 402)
        self.assertEqual(len(transport.calls), 1)

    def test_paid_retry_same_idempotency_key(self):
        transport = fake_transport([(402, BODY_402), (200, {"ok": True})])
        seen = {}

        def pay(q, raw):
            seen["amount"] = q.amount
            return {"PAYMENT-SIGNATURE": "test"}

        result = call_tool(
            "company_verify_fr_eu", {"name": "DANONE"}, pay=pay, transport=transport
        )
        self.assertEqual(result.status, 200)
        self.assertEqual(seen["amount"], "4000")
        keys = [call[1]["Idempotency-Key"] for call in transport.calls]
        self.assertEqual(keys[0], keys[1])
        self.assertEqual(transport.calls[1][1]["PAYMENT-SIGNATURE"], "test")

    def test_price_cap_blocks_pay(self):
        transport = fake_transport([(402, BODY_402)])
        called = []
        with self.assertRaises(PriceCapError):
            call_tool(
                "company_verify_fr_eu",
                {"name": "DANONE"},
                pay=lambda q, raw: called.append(q) or {},
                max_price_usdc=0.001,
                transport=transport,
            )
        self.assertEqual(called, [])
        self.assertEqual(len(transport.calls), 1)


class CatalogTest(unittest.TestCase):
    def test_tools_prices_and_no_paused(self):
        self.assertEqual(len(TOOLS), 14)
        self.assertEqual(TOOLS["company_verify_fr_eu"].price_usdc, 0.004)
        self.assertEqual(TOOLS["export_qa_batch"].price_usdc, 0.015)
        self.assertEqual(TOOLS["supplier_payment_screen_eu"].price_usdc, 0.059)
        self.assertEqual(TOOLS["supplier_payment_preflight"].price_usdc, 0.05)
        self.assertEqual(TOOLS["product_feed_validator"].price_usdc, 0.09)
        self.assertEqual(TOOLS["token_safety_base"].price_usdc, 0.02)
        self.assertEqual(TOOLS["einvoice_diagnostic"].price_usdc, 0.02)
        for name, tool in TOOLS.items():
            self.assertNotIn("google-ads", tool.route, name)
            self.assertNotIn("kyb", name)

    def test_create_client_defaults(self):
        transport = fake_transport([(402, BODY_402)])
        client = create_client(transport=transport)
        result = client.quote("domain_rdap", {"domains": ["example.com"]})
        self.assertEqual(result.status, 402)


if __name__ == "__main__":
    unittest.main()


# --- Exact-quote / budget hardening (offline stubs, no payment signed) ---
import copy as _copy

from xsi_ai_x402 import Budget, BudgetExceededError, QuoteMismatchError  # noqa: E402


def _body402(amount, **over):
    body = _copy.deepcopy(BODY_402)
    body["accepts"][0]["amount"] = str(amount)
    body["accepts"][0].update(over)
    return body


HIGHER = [
    ("supplier_payment_preflight", 50000),
    ("product_feed_validator", 90000),
    ("token_safety_base", 20000),
    ("einvoice_diagnostic", 20000),
]


class ExactQuoteTest(unittest.TestCase):
    def test_higher_ticket_exact_quotes_pay_once(self):
        for name, amount in HIGHER:
            transport = fake_transport([(402, _body402(amount)), (200, {"ok": True})])
            seen = []
            result = call_tool(
                name,
                dict(TOOLS[name].example),
                pay=lambda q, raw: seen.append(q.amount) or {"PAYMENT-SIGNATURE": "t"},
                transport=transport,
                idempotency_key="key-" + name,
            )
            self.assertEqual(result.status, 200, name)
            self.assertEqual(seen, [str(amount)], name)
            self.assertEqual(result.idempotency_key, "key-" + name)
            keys = [c[1]["Idempotency-Key"] for c in transport.calls]
            self.assertEqual(keys, ["key-" + name] * 2)

    def test_mismatches_refuse_before_pay(self):
        cases = [
            ("amount", _body402(49999)),
            ("amount", _body402(50001)),
            ("asset", _body402(50000, asset="0x0000000000000000000000000000000000000000")),
            ("payTo", _body402(50000, payTo="0x0000000000000000000000000000000000000000")),
            ("network", _body402(50000, network="eip155:1")),
            ("scheme", _body402(50000, scheme="upto")),
        ]
        for field, body in cases:
            transport = fake_transport([(402, body)])
            called = []
            with self.assertRaises((QuoteMismatchError, PriceCapError)) as ctx:
                call_tool(
                    "supplier_payment_preflight",
                    dict(TOOLS["supplier_payment_preflight"].example),
                    pay=lambda q, raw: called.append(q) or {},
                    transport=transport,
                )
            self.assertEqual(called, [], field)
            self.assertEqual(len(transport.calls), 1, field)

    def test_budget_aggregate_blocks_second_call(self):
        budget = Budget(0.09)
        t1 = fake_transport([(402, _body402(90000)), (200, {"ok": True})])
        r1 = call_tool(
            "product_feed_validator",
            dict(TOOLS["product_feed_validator"].example),
            pay=lambda q, raw: {"PAYMENT-SIGNATURE": "t"},
            budget=budget,
            transport=t1,
        )
        self.assertEqual(r1.status, 200)
        self.assertEqual(budget.spent_usdc, 0.09)
        t2 = fake_transport([(402, _body402(20000))])
        called = []
        with self.assertRaises(BudgetExceededError):
            call_tool(
                "token_safety_base",
                dict(TOOLS["token_safety_base"].example),
                pay=lambda q, raw: called.append(q) or {},
                budget=budget,
                transport=t2,
            )
        self.assertEqual(called, [])

    def test_unpaid_quote_charges_no_budget(self):
        budget = Budget(0.01)
        transport = fake_transport([(402, _body402(50000))])
        result = call_tool(
            "supplier_payment_preflight",
            dict(TOOLS["supplier_payment_preflight"].example),
            budget=budget,
            transport=transport,
        )
        self.assertEqual(result.status, 402)
        self.assertEqual(budget.spent_atomic, 0)
        self.assertTrue(result.idempotency_key)
