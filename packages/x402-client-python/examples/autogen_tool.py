"""AutoGen wrapper (optional, not a package dependency).

Install the framework yourself, e.g. ``pip install autogen-core``, then:

    from examples.autogen_tool import make_tools

    tools = make_tools(pay=my_x402_pay_callback)
    # Pass ``tools`` to an AutoGen agent / model client, or run one:
    #   await tools[0].run_json({"name": "DANONE"}, CancellationToken())

Without a ``pay`` callback each tool returns the free HTTP 402 quote
(exact amount, network, payTo) instead of charging anything. With one,
``xsi_ai_x402.call_tool`` enforces the listed price as a cap before it
ever calls ``pay``; this example never holds keys and never signs.

The tools are runtime objects closing over ``pay``: do not try to
serialize the callback into an AutoGen component config.
"""

from __future__ import annotations

import json
from typing import Annotated, Any, Callable, Mapping, Optional

from xsi_ai_x402 import TOOLS, call_tool


def _run(name: str, payload: Mapping[str, Any], pay: Optional[Callable]) -> str:
    result = call_tool(name, payload, pay=pay)
    return json.dumps(
        {
            "status": result.status,
            "quote_amount_atomic": result.quote.amount if result.quote else None,
            "quote_amount_usdc": result.quote.amount_usdc if result.quote else None,
            "body": result.body,
        }
    )


def make_company_verify_tool(pay: Optional[Callable] = None):
    """Company verify by name (0.004 USDC/call) as an AutoGen FunctionTool."""
    from autogen_core.tools import FunctionTool

    def company_verify_fr_eu(
        name: Annotated[str, "Company name, e.g. DANONE. No SIREN needed."],
    ) -> str:
        return _run("company_verify_fr_eu", {"name": name}, pay)

    return FunctionTool(
        company_verify_fr_eu,
        description=TOOLS["company_verify_fr_eu"].description
        + " Price 0.004 USDC per call via x402 on Base.",
        name="xsi_company_verify_fr_eu",
    )


def make_url_safety_batch_tool(pay: Optional[Callable] = None):
    """URL safety batch 25 (0.012 USDC/call) as an AutoGen FunctionTool."""
    from autogen_core.tools import FunctionTool

    def url_safety_batch_25(
        urls: Annotated[
            list[str], "1-25 public URLs to screen in one settlement."
        ],
    ) -> str:
        return _run("url_safety_batch_25", {"urls": urls}, pay)

    return FunctionTool(
        url_safety_batch_25,
        description=TOOLS["url_safety_batch_25"].description
        + " Price 0.012 USDC per call via x402 on Base.",
        name="xsi_url_safety_batch_25",
    )


def make_tools(pay: Optional[Callable] = None) -> list:
    """Both XSI-AI tools, ready for an AutoGen agent's tool list."""
    return [make_company_verify_tool(pay), make_url_safety_batch_tool(pay)]
