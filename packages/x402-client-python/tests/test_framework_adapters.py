"""Hermetic CrewAI/AutoGen adapter tests: framework modules are stubbed,
call_tool is stubbed, no network and no payment. They prove wiring only:
eight tools each, pay/budget/idempotency outside the agent schema, per-call
cap = listed price (<= 0.10), shared budget object, returned key."""
import importlib.util
import json
import sys
import types
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))


def _stub_pydantic():
    mod = types.ModuleType("pydantic")

    class BaseModel:
        pass

    def Field(default=None, **kw):
        return default

    def PrivateAttr(default=None):
        return default

    mod.BaseModel, mod.Field, mod.PrivateAttr = BaseModel, Field, PrivateAttr
    return mod


def _stub_crewai():
    pkg = types.ModuleType("crewai")
    tools = types.ModuleType("crewai.tools")

    class BaseTool:
        name = ""
        description = ""
        args_schema = None

        def __init__(self, **kw):
            pass

    tools.BaseTool = BaseTool
    pkg.tools = tools
    return pkg, tools


def _stub_autogen():
    pkg = types.ModuleType("autogen_core")
    tools = types.ModuleType("autogen_core.tools")

    class FunctionTool:
        def __init__(self, func, description="", name=""):
            self.func, self.description, self.name = func, description, name

    tools.FunctionTool = FunctionTool
    pkg.tools = tools
    return pkg, tools


def _load(name, stubs):
    # Stubs stay installed: framework imports happen inside make_*().
    sys.modules.update(stubs)
    spec = importlib.util.spec_from_file_location(
        name, ROOT / "examples" / (name + ".py")
    )
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


class _Result:
    status = 402
    idempotency_key = "stub-key"
    body = {"error": "payment_required"}

    class quote:
        amount = "50000"
        amount_usdc = 0.009
        network = "eip155:8453"
        asset = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"
        pay_to = "0xe6b3a8a917223549a4AD858a63318779ED41DfC8"


class AdapterWiringTest(unittest.TestCase):
    def _check_run(self, mod):
        seen = {}

        def fake_call_tool(name, payload, **kw):
            seen.update(name=name, payload=payload, **kw)
            return _Result()

        mod.call_tool = fake_call_tool
        out = json.loads(
            mod._run("supplier_payment_preflight", {"supplier_id": "x"}, pay="PAY")
        )
        self.assertEqual(seen["max_price_usdc"], 0.009)
        self.assertLessEqual(seen["max_price_usdc"], 0.10)
        self.assertEqual(out["idempotency_key"], "stub-key")
        self.assertEqual(out["quote_amount_atomic"], "9000")
        self.assertEqual(out["quote_pay_to"], _Result.quote.pay_to)

    def test_crewai_eight_tools_shared_budget(self):
        crewai, crewai_tools = _stub_crewai()
        mod = _load(
            "crewai_tool",
            {"pydantic": _stub_pydantic(), "crewai": crewai, "crewai.tools": crewai_tools},
        )
        tools = mod.make_tools(pay=lambda q, r: {}, budget_usdc=0.20)
        self.assertEqual(
            [t.name for t in tools],
            [
                "xsi_company_verify_fr_eu",
                "xsi_url_safety_batch_25",
                "xsi_invoice_to_pay_dossier_eu",
                "xsi_supplier_payment_screen_eu",
                "xsi_supplier_payment_preflight",
                "xsi_product_feed_validator",
                "xsi_token_safety_base",
                "xsi_einvoice_diagnostic",
            ],
        )
        budgets = {id(t._budget) for t in tools}
        self.assertEqual(len(budgets), 1)
        self.assertEqual(tools[0]._budget.total_atomic, 200000)
        for t in tools:
            fields = getattr(t.args_schema, "__annotations__", {})
            self.assertNotIn("pay", fields)
            self.assertNotIn("budget", fields)
        self._check_run(mod)

    def test_autogen_eight_tools_shared_budget(self):
        pkg, tools_mod = _stub_autogen()
        mod = _load(
            "autogen_tool", {"autogen_core": pkg, "autogen_core.tools": tools_mod}
        )
        tools = mod.make_tools(pay=lambda q, r: {}, budget_usdc=0.20)
        self.assertEqual(len(tools), 8)
        self.assertEqual(tools[2].name, "xsi_invoice_to_pay_dossier_eu")
        self.assertIn("Not KYB", tools[2].description)
        self.assertIn("not KYB", tools[3].description)
        self.assertIn("not a payment authorization", tools[4].description)
        self.assertIn("not channel approval", tools[5].description)
        self.assertIn("not a trading signal", tools[6].description)
        self.assertIn("not official Peppol/KoSIT", tools[7].description)
        self._check_run(mod)



    # Regression (independent audit 20/12/2026): every one of the eight
    # tools in each adapter must forward the SAME shared Budget object
    # (and a supplied idempotency key) to call_tool -- invoking only
    # _run("supplier...") missed AutoGen einvoice dropping both.
    _ARGS = [
        ("DANONE",),
        (["http://github.com"],),
        ("<Invoice/>",),
        ({"supplier_id": "acme-sas", "invoice_number": "INV-2026-001",
          "amount_cents": 125000, "currency": "EUR",
          "iban": "FR1420041010050500013M02606"}, {"name": "DANONE"}),
        ("acme-sas", "INV-2026-001", 125000, "EUR",
         "FR1420041010050500013M02606"),
        ([{"id": "sku-001"}],),
        ("0x" + "0" * 39 + "1",),
        ("<Invoice/>",),
    ]
    _NAMES = [
        "company_verify_fr_eu",
        "url_safety_batch_25",
        "invoice_to_pay_dossier_eu",
        "supplier_payment_screen_eu",
        "supplier_payment_preflight",
        "product_feed_validator",
        "token_safety_base",
        "einvoice_diagnostic",
    ]
    _CAPS = [0.004, 0.012, 0.09, 0.059, 0.009, 0.03, 0.005, 0.02]

    def _capture(self, mod):
        seen = []

        def fake_call_tool(name, payload, **kw):
            seen.append((name, kw))
            return _Result()

        mod.call_tool = fake_call_tool
        return seen

    def _assert_all_forward(self, seen):
        self.assertEqual([name for name, _ in seen], self._NAMES)
        budgets = {id(kw["budget"]) for _, kw in seen}
        self.assertEqual(len(budgets), 1)
        self.assertIsNotNone(seen[0][1]["budget"])
        self.assertEqual(
            [kw["max_price_usdc"] for _, kw in seen], self._CAPS
        )
        for _, kw in seen:
            self.assertLessEqual(kw["max_price_usdc"], 0.10)

    def test_autogen_all_eight_forward_shared_budget(self):
        pkg, tools_mod = _stub_autogen()
        mod = _load(
            "autogen_tool", {"autogen_core": pkg, "autogen_core.tools": tools_mod}
        )
        tools = mod.make_tools(pay=lambda q, r: {}, budget_usdc=0.20)
        seen = self._capture(mod)
        for tool, args in zip(tools, self._ARGS):
            tool.func(*args)
        self._assert_all_forward(seen)
        # Supplied key + budget on the single-tool factory (einvoice).
        from xsi_ai_x402 import Budget

        budget = Budget(0.20)
        tool = mod.make_einvoice_diagnostic_tool(
            pay=lambda q, r: {}, budget=budget, idempotency_key="k-einv"
        )
        seen.clear()
        tool.func("<Invoice/>")
        self.assertIs(seen[0][1]["budget"], budget)
        self.assertEqual(seen[0][1]["idempotency_key"], "k-einv")

    def test_crewai_all_eight_forward_shared_budget(self):
        crewai, crewai_tools = _stub_crewai()
        mod = _load(
            "crewai_tool",
            {"pydantic": _stub_pydantic(), "crewai": crewai, "crewai.tools": crewai_tools},
        )
        tools = mod.make_tools(pay=lambda q, r: {}, budget_usdc=0.20)
        seen = self._capture(mod)
        for tool, args in zip(tools, self._ARGS):
            tool._run(*args)
        self._assert_all_forward(seen)

    def test_langchain_all_eight_forward_shared_budget(self):
        pkg = types.ModuleType("langchain_core")
        tools_mod = types.ModuleType("langchain_core.tools")

        class StructuredTool:
            def __init__(self, func, name):
                self.func, self.name = func, name

            @classmethod
            def from_function(cls, func, name, description, args_schema):
                return cls(func, name)

        tools_mod.StructuredTool = StructuredTool
        pkg.tools = tools_mod
        mod = _load(
            "langchain_tool",
            {
                "langchain_core": pkg,
                "langchain_core.tools": tools_mod,
                "pydantic": _stub_pydantic(),
            },
        )
        tools = mod.make_tools(pay=lambda q, r: {}, budget_usdc=0.20)
        self.assertEqual(len(tools), 8)
        seen = self._capture(mod)
        for tool, args in zip(tools, self._ARGS):
            tool.func(*args)
        self._assert_all_forward(seen)

if __name__ == "__main__":
    unittest.main()
