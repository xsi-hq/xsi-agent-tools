"""CrewAI wrapper (optional, not a package dependency).

Install the framework yourself, e.g. ``pip install crewai``, then:

    from examples.crewai_tool import make_tools

    tools = make_tools(pay=my_x402_pay_callback)
    # Pass ``tools`` to a CrewAI Agent, or call one directly:
    tools[0].run(name="DANONE")

Without a ``pay`` callback each tool returns the free HTTP 402 quote
(exact amount, network, payTo) instead of charging anything. With one,
``xsi_ai_x402.call_tool`` enforces the listed price as a cap before it
ever calls ``pay``; this example never holds keys and never signs.
"""

from __future__ import annotations

import json
from typing import Any, Callable, Mapping, Optional, Type

from pydantic import BaseModel, Field, PrivateAttr

try:  # Current CrewAI releases.
    from crewai.tools import BaseTool
except ImportError:  # Older layouts exposed the same class via crewai_tools.
    try:
        from crewai_tools import BaseTool  # type: ignore[no-redef]
    except ImportError as exc:
        raise ImportError(
            "crewai_tool.py needs CrewAI: pip install crewai"
        ) from exc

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


class CompanyVerifyInput(BaseModel):
    name: str = Field(
        ...,
        min_length=1,
        description="Company name, e.g. DANONE. No SIREN needed.",
    )


class UrlSafetyBatchInput(BaseModel):
    urls: list[str] = Field(
        ...,
        min_length=1,
        max_length=25,
        description="1-25 public URLs to screen in one settlement.",
    )


class XsiCompanyVerifyTool(BaseTool):
    """Company verify by name (0.004 USDC/call) as a CrewAI tool."""

    name: str = "xsi_company_verify_fr_eu"
    description: str = (
        TOOLS["company_verify_fr_eu"].description
        + " Price 0.004 USDC per call via x402 on Base."
    )
    args_schema: Type[BaseModel] = CompanyVerifyInput

    # Kept out of the tool schema: the agent must never supply a signer.
    _pay: Optional[Callable] = PrivateAttr(default=None)

    def __init__(self, pay: Optional[Callable] = None, **kwargs: Any) -> None:
        super().__init__(**kwargs)
        self._pay = pay

    def _run(self, name: str) -> str:
        return _run("company_verify_fr_eu", {"name": name}, self._pay)


class XsiUrlSafetyBatchTool(BaseTool):
    """URL safety batch 25 (0.012 USDC/call) as a CrewAI tool."""

    name: str = "xsi_url_safety_batch_25"
    description: str = (
        TOOLS["url_safety_batch_25"].description
        + " Price 0.012 USDC per call via x402 on Base."
    )
    args_schema: Type[BaseModel] = UrlSafetyBatchInput

    _pay: Optional[Callable] = PrivateAttr(default=None)

    def __init__(self, pay: Optional[Callable] = None, **kwargs: Any) -> None:
        super().__init__(**kwargs)
        self._pay = pay

    def _run(self, urls: list[str]) -> str:
        return _run("url_safety_batch_25", {"urls": urls}, self._pay)


def make_company_verify_tool(pay: Optional[Callable] = None) -> XsiCompanyVerifyTool:
    return XsiCompanyVerifyTool(pay=pay)


def make_url_safety_batch_tool(
    pay: Optional[Callable] = None,
) -> XsiUrlSafetyBatchTool:
    return XsiUrlSafetyBatchTool(pay=pay)


def make_tools(pay: Optional[Callable] = None) -> list[BaseTool]:
    """Both XSI-AI tools, ready for a CrewAI Agent's ``tools=`` list."""
    return [make_company_verify_tool(pay), make_url_safety_batch_tool(pay)]
