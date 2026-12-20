"""CrewAI wrapper (optional, not a package dependency).

Install the framework yourself, e.g. ``pip install crewai``, then:

    from examples.crewai_tool import make_tools

    tools = make_tools(pay=my_x402_pay_callback)
    # Pass ``tools`` to a CrewAI Agent, or call one directly:
    tools[0].run(name="DANONE")

Six tools: company verify FR/EU by name (0.004 USDC, no SIREN needed;
EU FSF + OFAC, UN unknown/not checked), URL safety batch 25 (0.012),
supplier payment preflight (0.05), product feed validator (0.09),
token safety Base (0.02) and e-invoice diagnostic beta (0.02). Limits
are in each tool description (from ``xsi_ai_x402.TOOLS``): supplier
checks are format only, with no bank or account-holder verification,
and the decision is not a payment authorization; a feed ready score
is not channel approval; token facts are not a trading signal;
e-invoice beta is not official Peppol/KoSIT validation and malformed
XML may be billable per ``GET /v1/refunds``.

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


class SupplierPaymentPreflightInput(BaseModel):
    supplier_id: str = Field(..., min_length=1, description="Your supplier id.")
    invoice_number: str = Field(..., min_length=1, description="Invoice number.")
    amount_cents: int = Field(..., gt=0, description="Invoice amount in cents.")
    currency: str = Field(
        ..., min_length=3, max_length=3, description="ISO currency, e.g. EUR."
    )
    iban: str = Field(
        ...,
        min_length=1,
        description="Supplier IBAN (format/mod-97 checked only; no bank or "
        "account-holder verification).",
    )


class ProductFeedValidatorInput(BaseModel):
    items: list[dict[str, Any]] = Field(
        ...,
        min_length=1,
        max_length=5000,
        description="1-5,000 buyer-supplied feed items (2 MiB input, detail "
        "capped). A ready score is not channel approval.",
    )


class TokenSafetyBaseInput(BaseModel):
    address: str = Field(
        ...,
        pattern=r"^0x[0-9a-fA-F]{40}$",
        description="Base token contract address. Facts only, not a trading signal.",
    )


class EinvoiceDiagnosticInput(BaseModel):
    xml: str = Field(
        ...,
        min_length=1,
        description="One UBL XML document. Beta diagnostic, not official "
        "Peppol/KoSIT validation; malformed XML may be billable.",
    )
    profile: str = Field(default="auto", description="Profile, default auto.")


class _XsiTool(BaseTool):
    # Kept out of the tool schema: the agent must never supply a signer.
    _pay: Optional[Callable] = PrivateAttr(default=None)

    def __init__(self, pay: Optional[Callable] = None, **kwargs: Any) -> None:
        super().__init__(**kwargs)
        self._pay = pay


class XsiCompanyVerifyTool(_XsiTool):
    """Company verify by name (0.004 USDC/call) as a CrewAI tool."""

    name: str = "xsi_company_verify_fr_eu"
    description: str = (
        TOOLS["company_verify_fr_eu"].description
        + " Price 0.004 USDC per call via x402 on Base."
    )
    args_schema: Type[BaseModel] = CompanyVerifyInput

    def _run(self, name: str) -> str:
        return _run("company_verify_fr_eu", {"name": name}, self._pay)


class XsiUrlSafetyBatchTool(_XsiTool):
    """URL safety batch 25 (0.012 USDC/call) as a CrewAI tool."""

    name: str = "xsi_url_safety_batch_25"
    description: str = (
        TOOLS["url_safety_batch_25"].description
        + " Price 0.012 USDC per call via x402 on Base."
    )
    args_schema: Type[BaseModel] = UrlSafetyBatchInput

    def _run(self, urls: list[str]) -> str:
        return _run("url_safety_batch_25", {"urls": urls}, self._pay)


class XsiSupplierPaymentPreflightTool(_XsiTool):
    """Supplier payment preflight (0.05 USDC/call) as a CrewAI tool.

    Format checks only: no bank or account-holder verification, and the
    allow/review/block decision is not a payment authorization.
    """

    name: str = "xsi_supplier_payment_preflight"
    description: str = (
        TOOLS["supplier_payment_preflight"].description
        + " Price 0.05 USDC per call via x402 on Base."
    )
    args_schema: Type[BaseModel] = SupplierPaymentPreflightInput

    def _run(
        self,
        supplier_id: str,
        invoice_number: str,
        amount_cents: int,
        currency: str,
        iban: str,
    ) -> str:
        return _run(
            "supplier_payment_preflight",
            {
                "supplier_id": supplier_id,
                "invoice_number": invoice_number,
                "amount_cents": amount_cents,
                "currency": currency,
                "iban": iban,
            },
            self._pay,
        )


class XsiProductFeedValidatorTool(_XsiTool):
    """Product feed validator (0.09 USDC/call) as a CrewAI tool.

    Landing-page price/stock and channel approval are not checked; a
    ready score is not channel approval, fixes are proposals and prices
    are never auto-changed.
    """

    name: str = "xsi_product_feed_validator"
    description: str = (
        TOOLS["product_feed_validator"].description
        + " Price 0.09 USDC per call via x402 on Base."
    )
    args_schema: Type[BaseModel] = ProductFeedValidatorInput

    def _run(self, items: list[dict[str, Any]]) -> str:
        if not 1 <= len(items) <= 5000:
            raise ValueError("items must contain 1-5000 entries")
        return _run("product_feed_validator", {"items": items}, self._pay)


class XsiTokenSafetyBaseTool(_XsiTool):
    """Token safety Base (0.02 USDC/call) as a CrewAI tool.

    Contract facts only: not a trading signal, no safety guarantee.
    """

    name: str = "xsi_token_safety_base"
    description: str = (
        TOOLS["token_safety_base"].description
        + " Price 0.02 USDC per call via x402 on Base."
    )
    args_schema: Type[BaseModel] = TokenSafetyBaseInput

    def _run(self, address: str) -> str:
        return _run("token_safety_base", {"address": address}, self._pay)


class XsiEinvoiceDiagnosticTool(_XsiTool):
    """E-invoice diagnostic beta (0.02 USDC/call) as a CrewAI tool.

    Beta 59-rule subset, not official Peppol/KoSIT validation; malformed
    XML may be billable per GET /v1/refunds.
    """

    name: str = "xsi_einvoice_diagnostic"
    description: str = (
        TOOLS["einvoice_diagnostic"].description
        + " Price 0.02 USDC per call via x402 on Base."
    )
    args_schema: Type[BaseModel] = EinvoiceDiagnosticInput

    def _run(self, xml: str, profile: str = "auto") -> str:
        return _run(
            "einvoice_diagnostic", {"xml": xml, "profile": profile}, self._pay
        )


def make_company_verify_tool(pay: Optional[Callable] = None) -> XsiCompanyVerifyTool:
    return XsiCompanyVerifyTool(pay=pay)


def make_url_safety_batch_tool(
    pay: Optional[Callable] = None,
) -> XsiUrlSafetyBatchTool:
    return XsiUrlSafetyBatchTool(pay=pay)


def make_supplier_payment_preflight_tool(
    pay: Optional[Callable] = None,
) -> XsiSupplierPaymentPreflightTool:
    return XsiSupplierPaymentPreflightTool(pay=pay)


def make_product_feed_validator_tool(
    pay: Optional[Callable] = None,
) -> XsiProductFeedValidatorTool:
    return XsiProductFeedValidatorTool(pay=pay)


def make_token_safety_base_tool(
    pay: Optional[Callable] = None,
) -> XsiTokenSafetyBaseTool:
    return XsiTokenSafetyBaseTool(pay=pay)


def make_einvoice_diagnostic_tool(
    pay: Optional[Callable] = None,
) -> XsiEinvoiceDiagnosticTool:
    return XsiEinvoiceDiagnosticTool(pay=pay)


def make_tools(pay: Optional[Callable] = None) -> list[BaseTool]:
    """All six XSI-AI tools, ready for a CrewAI Agent's ``tools=`` list."""
    return [
        make_company_verify_tool(pay),
        make_url_safety_batch_tool(pay),
        make_supplier_payment_preflight_tool(pay),
        make_product_feed_validator_tool(pay),
        make_token_safety_base_tool(pay),
        make_einvoice_diagnostic_tool(pay),
    ]
