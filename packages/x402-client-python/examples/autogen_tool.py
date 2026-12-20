"""AutoGen wrapper (optional, not a package dependency).

Install the framework yourself, e.g. ``pip install autogen-core``, then:

    from examples.autogen_tool import make_tools

    tools = make_tools(pay=my_x402_pay_callback)
    # Pass ``tools`` to an AutoGen agent / model client, or run one:
    #   await tools[0].run_json({"name": "DANONE"}, CancellationToken())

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

The tools are runtime objects closing over ``pay``: do not try to
serialize the callback into an AutoGen component config.
"""

from __future__ import annotations

import json
import re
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
        if not 1 <= len(urls) <= 25:
            raise ValueError("urls must contain 1-25 entries")
        return _run("url_safety_batch_25", {"urls": urls}, pay)

    return FunctionTool(
        url_safety_batch_25,
        description=TOOLS["url_safety_batch_25"].description
        + " Price 0.012 USDC per call via x402 on Base.",
        name="xsi_url_safety_batch_25",
    )


def make_supplier_payment_preflight_tool(pay: Optional[Callable] = None):
    """Supplier payment preflight (0.05 USDC/call) as an AutoGen FunctionTool.

    Format checks only: no bank or account-holder verification, and the
    allow/review/block decision is not a payment authorization.
    """
    from autogen_core.tools import FunctionTool

    def supplier_payment_preflight(
        supplier_id: Annotated[str, "Your supplier id."],
        invoice_number: Annotated[str, "Invoice number."],
        amount_cents: Annotated[int, "Invoice amount in cents, > 0."],
        currency: Annotated[str, "ISO currency, e.g. EUR."],
        iban: Annotated[
            str,
            "Supplier IBAN (format/mod-97 checked only; no bank or "
            "account-holder verification).",
        ],
    ) -> str:
        if amount_cents <= 0:
            raise ValueError("amount_cents must be > 0")
        return _run(
            "supplier_payment_preflight",
            {
                "supplier_id": supplier_id,
                "invoice_number": invoice_number,
                "amount_cents": amount_cents,
                "currency": currency,
                "iban": iban,
            },
            pay,
        )

    return FunctionTool(
        supplier_payment_preflight,
        description=TOOLS["supplier_payment_preflight"].description
        + " Price 0.05 USDC per call via x402 on Base.",
        name="xsi_supplier_payment_preflight",
    )


def make_product_feed_validator_tool(pay: Optional[Callable] = None):
    """Product feed validator (0.09 USDC/call) as an AutoGen FunctionTool.

    Landing-page price/stock and channel approval are not checked; a
    ready score is not channel approval, fixes are proposals and prices
    are never auto-changed.
    """
    from autogen_core.tools import FunctionTool

    def product_feed_validator(
        items: Annotated[
            list[dict[str, Any]],
            "1-5,000 buyer-supplied feed items (2 MiB input, detail capped). "
            "A ready score is not channel approval.",
        ],
    ) -> str:
        if not 1 <= len(items) <= 5000:
            raise ValueError("items must contain 1-5000 entries")
        return _run("product_feed_validator", {"items": items}, pay)

    return FunctionTool(
        product_feed_validator,
        description=TOOLS["product_feed_validator"].description
        + " Price 0.09 USDC per call via x402 on Base.",
        name="xsi_product_feed_validator",
    )


def make_token_safety_base_tool(pay: Optional[Callable] = None):
    """Token safety Base (0.02 USDC/call) as an AutoGen FunctionTool.

    Contract facts only: not a trading signal, no safety guarantee.
    """
    from autogen_core.tools import FunctionTool

    def token_safety_base(
        address: Annotated[
            str,
            "Base token contract address (0x + 40 hex). Facts only, "
            "not a trading signal.",
        ],
    ) -> str:
        if not re.fullmatch(r"0x[0-9a-fA-F]{40}", address):
            raise ValueError("address must be 0x followed by 40 hex chars")
        return _run("token_safety_base", {"address": address}, pay)

    return FunctionTool(
        token_safety_base,
        description=TOOLS["token_safety_base"].description
        + " Price 0.02 USDC per call via x402 on Base.",
        name="xsi_token_safety_base",
    )


def make_einvoice_diagnostic_tool(pay: Optional[Callable] = None):
    """E-invoice diagnostic beta (0.02 USDC/call) as an AutoGen FunctionTool.

    Beta 59-rule subset, not official Peppol/KoSIT validation; malformed
    XML may be billable per GET /v1/refunds.
    """
    from autogen_core.tools import FunctionTool

    def einvoice_diagnostic(
        xml: Annotated[
            str,
            "One UBL XML document. Beta diagnostic, not official "
            "Peppol/KoSIT validation; malformed XML may be billable.",
        ],
        profile: Annotated[str, "Profile, default auto."] = "auto",
    ) -> str:
        return _run(
            "einvoice_diagnostic", {"xml": xml, "profile": profile}, pay
        )

    return FunctionTool(
        einvoice_diagnostic,
        description=TOOLS["einvoice_diagnostic"].description
        + " Price 0.02 USDC per call via x402 on Base.",
        name="xsi_einvoice_diagnostic",
    )


def make_tools(pay: Optional[Callable] = None) -> list:
    """All six XSI-AI tools, ready for an AutoGen agent's tool list."""
    return [
        make_company_verify_tool(pay),
        make_url_safety_batch_tool(pay),
        make_supplier_payment_preflight_tool(pay),
        make_product_feed_validator_tool(pay),
        make_token_safety_base_tool(pay),
        make_einvoice_diagnostic_tool(pay),
    ]
