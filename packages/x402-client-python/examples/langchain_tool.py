"""LangChain / CrewAI-style wrapper (optional, not a package dependency).

Install the framework yourself, e.g. ``pip install langchain-core``, then:

    from examples.langchain_tool import make_company_verify_tool
    tool = make_company_verify_tool(pay=my_x402_pay_callback)
    tool.invoke({"name": "DANONE"})

Without a ``pay`` callback the tool returns the free HTTP 402 quote
(exact amount, network, payTo) instead of charging anything.
"""

from __future__ import annotations

import json
from typing import Any, Callable, Mapping, Optional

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
    """Company verify by name (0.004 USDC/call) as a LangChain tool."""
    from langchain_core.tools import StructuredTool
    from pydantic import BaseModel, Field

    class CompanyVerifyInput(BaseModel):
        name: str = Field(description="Company name, e.g. DANONE. No SIREN needed.")

    return StructuredTool.from_function(
        func=lambda name: _run("company_verify_fr_eu", {"name": name}, pay),
        name="xsi_company_verify_fr_eu",
        description=TOOLS["company_verify_fr_eu"].description
        + " Price 0.004 USDC per call via x402 on Base.",
        args_schema=CompanyVerifyInput,
    )


def make_url_safety_batch_tool(pay: Optional[Callable] = None):
    """URL safety batch 25 (0.012 USDC/call) as a LangChain tool."""
    from langchain_core.tools import StructuredTool
    from pydantic import BaseModel, Field

    class UrlSafetyInput(BaseModel):
        urls: list[str] = Field(description="1-25 public URLs to screen.")

    return StructuredTool.from_function(
        func=lambda urls: _run("url_safety_batch_25", {"urls": urls}, pay),
        name="xsi_url_safety_batch_25",
        description=TOOLS["url_safety_batch_25"].description
        + " Price 0.012 USDC per call via x402 on Base.",
        args_schema=UrlSafetyInput,
    )
