"""CrewAI wrapper (optional, not a package dependency).

Install the framework yourself, e.g. ``pip install crewai``, then:

    from examples.crewai_tool import make_tools

    tools = make_tools(pay=my_x402_pay_callback)
    # Pass ``tools`` to a CrewAI Agent, or call one directly:
    tools[0].run(name="DANONE")

Eight tools: company verify FR/EU by name (0.004 USDC, no SIREN needed;
EU FSF + OFAC + UK Sanctions List entity names, UN unknown/not checked), URL safety batch 25 (0.012),
invoice-to-pay dossier EU (0.09; advisory allow/review/block; not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator; UN sanctions unknown, malformed XML rejected free (400)), supplier payment screen EU (0.059; advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity), supplier payment preflight lite (0.009), product feed validator (0.03),
token safety Base (0.005) and e-invoice diagnostic beta (0.02). Limits
are in each tool description (from ``xsi_ai_x402.TOOLS``): supplier
checks are format only, with no bank or account-holder verification,
and the decision is not a payment authorization; a feed ready score
is not channel approval; token facts are not a trading signal;
e-invoice beta is not official Peppol/KoSIT validation and malformed
XML may be billable per ``GET /v1/refunds``.

Without a ``pay`` callback each tool returns the free HTTP 402 quote
(exact amount, network, payTo) instead of charging anything. With one,
``xsi_ai_x402.call_tool`` asserts the free 402 exactly (listed atomic
amount, scheme, Base network, USDC asset, payTo), enforces the listed
price as a per-call cap (max 0.09 USDC) and an optional shared aggregate
``Budget`` (``make_tools(pay=..., budget_usdc=...)``; per-process, resets
on restart, charged before payment and not refunded on failure/replay)
before it ever calls ``pay``. Every result returns its
``idempotency_key``; this example never holds keys and never signs.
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

from xsi_ai_x402 import TOOLS, Budget, call_tool


def _run(
    name: str,
    payload: Mapping[str, Any],
    pay: Optional[Callable],
    budget: Optional[Budget] = None,
    idempotency_key: Optional[str] = None,
) -> str:
    # Per-call cap is the listed price (max 0.09 USDC here, under 0.10);
    # call_tool additionally asserts the free 402 exactly (atomic amount,
    # scheme, Base network, USDC asset, payTo) before ``pay`` can run.
    result = call_tool(
        name,
        payload,
        pay=pay,
        max_price_usdc=min(TOOLS[name].price_usdc, 0.10),
        budget=budget,
        idempotency_key=idempotency_key,
    )
    return json.dumps(
        {
            "status": result.status,
            "idempotency_key": result.idempotency_key,
            "quote_amount_atomic": result.quote.amount if result.quote else None,
            "quote_amount_usdc": result.quote.amount_usdc if result.quote else None,
            "quote_network": result.quote.network if result.quote else None,
            "quote_asset": result.quote.asset if result.quote else None,
            "quote_pay_to": result.quote.pay_to if result.quote else None,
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


class InvoiceToPayDossierEuInput(BaseModel):
    xml: str = Field(
        ..., min_length=1, max_length=524288,
        description="Required buyer-supplied UBL/CII e-invoice XML (max 512 KiB).",
    )
    expectedIban: Optional[str] = Field(
        default=None, description="Optional trusted expected supplier IBAN, required for allow (absent = review); mismatch = block."
    )
    expectedAmount: Optional[float] = Field(
        default=None, description="Optional expected payable amount; mismatch = block."
    )
    expectedCurrency: Optional[str] = Field(
        default=None, description="Optional expected currency (ISO 3-letter); mismatch = block."
    )
    supplierCountry: Optional[str] = Field(
        default=None, description="Optional supplier country (ISO 2-letter)."
    )
    domains: Optional[list[str]] = Field(
        default=None, description="Optional 1-5 domains (RDAP)."
    )
    urls: Optional[list[str]] = Field(
        default=None, description="Optional 1-5 public URLs (URL safety)."
    )


class SupplierPaymentScreenEuInput(BaseModel):
    payment: dict[str, Any] = Field(
        ..., description="Required {supplier_id, invoice_number, amount_cents, currency, iban}."
    )
    company: dict[str, Any] = Field(
        ..., description="Required {name} (no SIREN needed) or {siren} or {lei}."
    )
    expectedIban: Optional[str] = Field(
        default=None, description="Optional trusted expected supplier IBAN; allow only on match or with history, neither = review; mismatch = block."
    )
    vat: Optional[dict[str, Any]] = Field(
        default=None, description="Optional {countryCode, vatNumber} (VIES)."
    )
    domains: Optional[list[str]] = Field(
        default=None, description="Optional 1-5 domains (RDAP)."
    )
    urls: Optional[list[str]] = Field(
        default=None, description="Optional 1-5 public URLs (URL safety)."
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
    # Kept out of the tool schema: the agent must never supply a signer,
    # a budget, or an idempotency key.
    _pay: Optional[Callable] = PrivateAttr(default=None)
    _budget: Optional[Budget] = PrivateAttr(default=None)
    _idempotency_key: Optional[str] = PrivateAttr(default=None)

    def __init__(
        self,
        pay: Optional[Callable] = None,
        budget: Optional[Budget] = None,
        idempotency_key: Optional[str] = None,
        **kwargs: Any,
    ) -> None:
        super().__init__(**kwargs)
        self._pay = pay
        self._budget = budget
        # Reuse a supplied key only to replay the exact same body.
        self._idempotency_key = idempotency_key

    def _call(self, name: str, payload: Mapping[str, Any]) -> str:
        return _run(name, payload, self._pay, self._budget, self._idempotency_key)


class XsiCompanyVerifyTool(_XsiTool):
    """Company verify by name (0.004 USDC/call) as a CrewAI tool."""

    name: str = "xsi_company_verify_fr_eu"
    description: str = (
        TOOLS["company_verify_fr_eu"].description
        + " Price 0.004 USDC per call via x402 on Base."
    )
    args_schema: Type[BaseModel] = CompanyVerifyInput

    def _run(self, name: str) -> str:
        return self._call("company_verify_fr_eu", {"name": name})


class XsiUrlSafetyBatchTool(_XsiTool):
    """URL safety batch 25 (0.012 USDC/call) as a CrewAI tool."""

    name: str = "xsi_url_safety_batch_25"
    description: str = (
        TOOLS["url_safety_batch_25"].description
        + " Price 0.012 USDC per call via x402 on Base."
    )
    args_schema: Type[BaseModel] = UrlSafetyBatchInput

    def _run(self, urls: list[str]) -> str:
        return self._call("url_safety_batch_25", {"urls": urls})


class XsiInvoiceToPayDossierEuTool(_XsiTool):
    """Invoice-to-pay dossier EU (0.09 USDC/call) as a CrewAI tool.

    advisory allow/review/block; not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator; UN sanctions unknown, malformed XML rejected free (400)
    """

    name: str = "xsi_invoice_to_pay_dossier_eu"
    description: str = (
        TOOLS["invoice_to_pay_dossier_eu"].description
        + " Price 0.09 USDC per call via x402 on Base."
    )
    args_schema: Type[BaseModel] = InvoiceToPayDossierEuInput

    def _run(
        self,
        xml: str,
        expectedIban: Optional[str] = None,
        expectedAmount: Optional[float] = None,
        expectedCurrency: Optional[str] = None,
        supplierCountry: Optional[str] = None,
        domains: Optional[list[str]] = None,
        urls: Optional[list[str]] = None,
    ) -> str:
        body: dict[str, Any] = {"xml": xml}
        if expectedIban is not None:
            body["expectedIban"] = expectedIban
        if expectedAmount is not None:
            body["expectedAmount"] = expectedAmount
        if expectedCurrency is not None:
            body["expectedCurrency"] = expectedCurrency
        if supplierCountry is not None:
            body["supplierCountry"] = supplierCountry
        if domains is not None:
            body["domains"] = domains
        if urls is not None:
            body["urls"] = urls
        return self._call("invoice_to_pay_dossier_eu", body)


class XsiSupplierPaymentScreenEuTool(_XsiTool):
    """Supplier payment screen EU (0.059 USDC/call) as a CrewAI tool.

    advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity
    """

    name: str = "xsi_supplier_payment_screen_eu"
    description: str = (
        TOOLS["supplier_payment_screen_eu"].description
        + " Price 0.0099 USDC per call via x402 on Base."
    )
    args_schema: Type[BaseModel] = SupplierPaymentScreenEuInput

    def _run(
        self,
        payment: dict[str, Any],
        company: dict[str, Any],
        expectedIban: Optional[str] = None,
        vat: Optional[dict[str, Any]] = None,
        domains: Optional[list[str]] = None,
        urls: Optional[list[str]] = None,
    ) -> str:
        body: dict[str, Any] = {"payment": payment, "company": company}
        if expectedIban is not None:
            body["expectedIban"] = expectedIban
        if vat is not None:
            body["vat"] = vat
        if domains is not None:
            body["domains"] = domains
        if urls is not None:
            body["urls"] = urls
        return self._call("supplier_payment_screen_eu", body)


class XsiSupplierPaymentPreflightTool(_XsiTool):
    """Supplier payment preflight lite (0.009 USDC/call) as a CrewAI tool.

    Format checks only: no bank or account-holder verification, and the
    allow/review/block decision is not a payment authorization.
    """

    name: str = "xsi_supplier_payment_preflight"
    description: str = (
        TOOLS["supplier_payment_preflight"].description
        + " Price 0.009 USDC per call via x402 on Base."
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
        return self._call(
            "supplier_payment_preflight",
            {
                "supplier_id": supplier_id,
                "invoice_number": invoice_number,
                "amount_cents": amount_cents,
                "currency": currency,
                "iban": iban,
            },
        )


class XsiProductFeedValidatorTool(_XsiTool):
    """Product feed validator (0.03 USDC/call) as a CrewAI tool.

    Landing-page price/stock and channel approval are not checked; a
    ready score is not channel approval, fixes are proposals and prices
    are never auto-changed.
    """

    name: str = "xsi_product_feed_validator"
    description: str = (
        TOOLS["product_feed_validator"].description
        + " Price 0.03 USDC per call via x402 on Base."
    )
    args_schema: Type[BaseModel] = ProductFeedValidatorInput

    def _run(self, items: list[dict[str, Any]]) -> str:
        if not 1 <= len(items) <= 5000:
            raise ValueError("items must contain 1-5000 entries")
        return self._call("product_feed_validator", {"items": items})


class XsiTokenSafetyBaseTool(_XsiTool):
    """Token safety Base (0.005 USDC/call) as a CrewAI tool.

    Contract facts only, not a trading signal or safety guarantee; honeypot/liquidity/holders/source not measured; public RPC, no SLA; EOA = unknown.
    """

    name: str = "xsi_token_safety_base"
    description: str = (
        TOOLS["token_safety_base"].description
        + " Price 0.005 USDC per call via x402 on Base."
    )
    args_schema: Type[BaseModel] = TokenSafetyBaseInput

    def _run(self, address: str) -> str:
        return self._call("token_safety_base", {"address": address})


class XsiEinvoiceDiagnosticTool(_XsiTool):
    """E-invoice diagnostic beta (0.02 USDC/call) as a CrewAI tool.

    Beta 64-rule (incl. BT-151) subset, not official Peppol/KoSIT validation; malformed
    XML may be billable per GET /v1/refunds.
    """

    name: str = "xsi_einvoice_diagnostic"
    description: str = (
        TOOLS["einvoice_diagnostic"].description
        + " Price 0.005 USDC per call via x402 on Base."
    )
    args_schema: Type[BaseModel] = EinvoiceDiagnosticInput

    def _run(self, xml: str, profile: str = "auto") -> str:
        return self._call(
            "einvoice_diagnostic", {"xml": xml, "profile": profile}
        )


def make_company_verify_tool(
    pay: Optional[Callable] = None,
    budget: Optional[Budget] = None,
    idempotency_key: Optional[str] = None,
) -> XsiCompanyVerifyTool:
    return XsiCompanyVerifyTool(pay=pay, budget=budget, idempotency_key=idempotency_key)


def make_url_safety_batch_tool(
    pay: Optional[Callable] = None,
    budget: Optional[Budget] = None,
    idempotency_key: Optional[str] = None,
) -> XsiUrlSafetyBatchTool:
    return XsiUrlSafetyBatchTool(pay=pay, budget=budget, idempotency_key=idempotency_key)


def make_invoice_to_pay_dossier_eu_tool(
    pay: Optional[Callable] = None,
    budget: Optional[Budget] = None,
    idempotency_key: Optional[str] = None,
) -> XsiInvoiceToPayDossierEuTool:
    return XsiInvoiceToPayDossierEuTool(pay=pay, budget=budget, idempotency_key=idempotency_key)


def make_supplier_payment_screen_eu_tool(
    pay: Optional[Callable] = None,
    budget: Optional[Budget] = None,
    idempotency_key: Optional[str] = None,
) -> XsiSupplierPaymentScreenEuTool:
    return XsiSupplierPaymentScreenEuTool(pay=pay, budget=budget, idempotency_key=idempotency_key)


def make_supplier_payment_preflight_tool(
    pay: Optional[Callable] = None,
    budget: Optional[Budget] = None,
    idempotency_key: Optional[str] = None,
) -> XsiSupplierPaymentPreflightTool:
    return XsiSupplierPaymentPreflightTool(pay=pay, budget=budget, idempotency_key=idempotency_key)


def make_product_feed_validator_tool(
    pay: Optional[Callable] = None,
    budget: Optional[Budget] = None,
    idempotency_key: Optional[str] = None,
) -> XsiProductFeedValidatorTool:
    return XsiProductFeedValidatorTool(pay=pay, budget=budget, idempotency_key=idempotency_key)


def make_token_safety_base_tool(
    pay: Optional[Callable] = None,
    budget: Optional[Budget] = None,
    idempotency_key: Optional[str] = None,
) -> XsiTokenSafetyBaseTool:
    return XsiTokenSafetyBaseTool(pay=pay, budget=budget, idempotency_key=idempotency_key)


def make_einvoice_diagnostic_tool(
    pay: Optional[Callable] = None,
    budget: Optional[Budget] = None,
    idempotency_key: Optional[str] = None,
) -> XsiEinvoiceDiagnosticTool:
    return XsiEinvoiceDiagnosticTool(pay=pay, budget=budget, idempotency_key=idempotency_key)


def make_tools(
    pay: Optional[Callable] = None, budget_usdc: Optional[float] = None
) -> list[BaseTool]:
    """All eight XSI-AI tools, ready for a CrewAI Agent's ``tools=`` list.

    ``budget_usdc`` creates one aggregate Budget shared by all eight tools
    for this process (see ``xsi_ai_x402.Budget`` limits).
    """
    budget = Budget(budget_usdc) if budget_usdc is not None else None
    return [
        make_company_verify_tool(pay, budget),
        make_url_safety_batch_tool(pay, budget),
        make_invoice_to_pay_dossier_eu_tool(pay, budget),
        make_supplier_payment_screen_eu_tool(pay, budget),
        make_supplier_payment_preflight_tool(pay, budget),
        make_product_feed_validator_tool(pay, budget),
        make_token_safety_base_tool(pay, budget),
        make_einvoice_diagnostic_tool(pay, budget),
    ]
