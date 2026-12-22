"""LangChain adapter for XSI x402 tools (copy-paste example).

Install the pinned framework yourself (not a dependency of this
example): ``pip install langchain-core==1.9.5``. Twelve tools are exposed,
including invoice-to-pay dossier EU (0.09 USDC; advisory, not KYB/not onboarding/not a payment authorization, not an official EN 16931/Peppol validator, UN unknown), supplier payment screen EU (0.009 USDC; advisory, not KYB/not onboarding/not a payment authorization), supplier payment preflight (0.009 USDC), product feed
validator (0.029), token safety Base (0.006) and e-invoice diagnostic
beta (0.009); each description carries its honest limits (format checks
only / ready score is not channel approval / not a trading signal /
not official Peppol/KoSIT validation).

Inject ``pay`` from your x402 client stack to settle and retry
automatically; without it, the free HTTP 402 quote is returned to your
agent as-is and nothing is charged. ``pay``, the shared ``Budget``
(``budget_usdc``) and the per-call cap are closed over by the factory
and are never part of any tool schema - the agent only supplies
``payload_json``. Before ``pay`` runs, the free quote is asserted
exactly and the cap (default: the listed price) and budget are
enforced; results return the ``idempotency_key`` used.
"""
import json

from xsi_tools import TOOLS, Budget, call_tool


def _run(name, payload_json, pay=None, budget=None, max_price_usdc=None):
    result = call_tool(name, json.loads(payload_json), pay=pay,
                       budget=budget, max_price_usdc=max_price_usdc)
    return json.dumps({"status": result.status, "body": result.body,
                       "idempotency_key": result.idempotency_key})


def langchain_tools(pay=None, budget_usdc=None, max_price_usdc=None):
    """Requires: langchain-core==1.9.5. Returns list[StructuredTool].

    ``budget_usdc`` creates one aggregate Budget shared by all twelve
    tools for this process (per-process, resets on restart, charged
    before payment without refund on failure/replay).
    """
    from langchain_core.tools import StructuredTool

    budget = Budget(budget_usdc) if budget_usdc is not None else None
    return [
        StructuredTool.from_function(
            func=lambda payload_json, _n=name: _run(
                _n, payload_json, pay, budget, max_price_usdc),
            name=f"xsi_{name}",
            description=f"{spec['description']} Price {spec['price_usdc']} USDC/call via x402. "
                        f"Argument: JSON string, e.g. {json.dumps(spec['example'])}")
        for name, spec in TOOLS.items()
    ]
