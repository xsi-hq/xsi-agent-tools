"""Zero-dependency Python client for XSI-AI pay-per-call tools.

Settled in USDC on Base via the x402 protocol. Flow: POST a JSON payload
unpaid -> HTTP 402 with the exact amount (free quote; structurally
invalid input is HTTP 400 before any charge (except malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope: charged rejected diagnostic; invalid envelope/oversize free)) -> your injected ``pay`` callback signs with
your own x402 stack and returns payment headers -> one retry with the same
Idempotency-Key (same key + same body within 24h replays the settled
result without a second charge). This package never holds keys and never
signs payments itself.

Prices verified live 2026-12-20 (unpaid POST = HTTP 402 exact amount).
Always re-read the live 402 before authorizing: before ``pay`` is ever
called, ``call_tool`` asserts the free quote exactly -- listed atomic
amount, scheme ``exact``, network ``eip155:8453`` (Base), the Base USDC
asset and the XSI-AI ``payTo`` below -- plus the price cap (default: the
listed price), and refuses to pay on any mismatch. An optional shared
``Budget`` caps aggregate spend per process.

Paused, not sold (HTTP 503, do not send payment): Google Ads Transparency,
ad-signals and the 5 BYOK routes -- absent from TOOLS. KYB is not offered.
"""

from __future__ import annotations

import http.client
import json
import re
import threading
import time
import urllib.error
import urllib.request
import uuid
from dataclasses import dataclass
from typing import Any, Callable, Mapping, Optional

__all__ = [
    "BASE",
    "TOOLS",
    "ToolInfo",
    "Quote",
    "CallResult",
    "PriceCapError",
    "QuoteMismatchError",
    "BudgetExceededError",
    "Budget",
    "EXPECTED_NETWORK",
    "EXPECTED_ASSET",
    "EXPECTED_PAY_TO",
    "assert_quote_exact",
    "parse_quote",
    "quote",
    "call_tool",
    "create_client",
    "__version__",
]

__version__ = "0.1.0"

BASE = "https://api.xsi-ai.com"

# Exact quote expectations, verified live 2026-12-22 on the free 402 of
# every listed tool (supplier 9000, feed 29000, token 6000, einvoice 9000
# atomic). ``call_tool`` refuses to call ``pay`` on any deviation; pass
# explicit ``expected_*`` overrides only for a different deployment.
EXPECTED_NETWORK = "eip155:8453"  # Base
EXPECTED_ASSET = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"  # USDC on Base
EXPECTED_PAY_TO = "0xe6b3a8a917223549a4AD858a63318779ED41DfC8"


@dataclass(frozen=True)
class ToolInfo:
    route: str
    price_usdc: float
    description: str
    example: Mapping[str, Any]


TOOLS: dict[str, ToolInfo] = {
    "company_verify_fr_eu": ToolInfo(
        route="/v1/company-verify-fr-eu",
        price_usdc=0.006,
        description=(
            "Verify a French/EU company by name - no SIREN needed "
            "(SIRENE/GLEIF + EU FSF and OFAC screening; UN unknown, not checked)."
        ),
        example={"name": "DANONE"},
    ),
    "hacker_news": ToolInfo(
        route="/v1/actors/hacker-news-for-agents",
        price_usdc=0.006,
        description="Hacker News search/top stories with threaded comments as Markdown.",
        example={"input": {"source": "search", "query": "x402", "maxItems": 5}},
    ),
    "url_safety_preflight": ToolInfo(
        route="/v1/url-safety-preflight",
        price_usdc=0.0045,
        description="Phishing/safety preflight for 1-5 public URLs before opening them.",
        example={"urls": ["http://github.com"]},
    ),
    "eu_vat_verify": ToolInfo(
        route="/v1/eu-vat-verify",
        price_usdc=0.006,
        description="EU VAT VIES check, 1-5 VAT numbers per call.",
        example={"countryCode": "FR", "vatNumber": "27552032534"},
    ),
    "domain_rdap": ToolInfo(
        route="/v1/domain-rdap",
        price_usdc=0.006,
        description="RDAP lookup for 1-5 domains: registrar, expiry, age, DNSSEC.",
        example={"domains": ["example.com"]},
    ),
    "export_qa_batch": ToolInfo(
        route="/v1/export-qa-batch",
        price_usdc=0.015,
        description="QA up to 100 export records across 1-10 preset jobs in one settlement.",
        example={
            "jobs": [
                {
                    "preset": "tool-crm-deal-pipeline-export-qa",
                    "records": [
                        {
                            "dealId": "ex-001",
                            "stage": "example",
                            "ownerRef": "ex-001",
                            "amount": 10,
                            "probability": 10,
                            "expectedCloseAt": "2026-12-01",
                            "createdAt": "2026-12-01",
                        }
                    ],
                }
            ]
        },
    ),
    "prompt_injection_batch_20": ToolInfo(
        route="/v1/actors/prompt-injection-scanner-batch-20",
        price_usdc=0.015,
        description="Scan 1-20 public HTTPS URLs for prompt injection before ingesting them.",
        example={"input": {"urls": ["https://example.com/"], "includeCleanedText": True}},
    ),
    "url_safety_batch_25": ToolInfo(
        route="/v1/url-safety-batch-25",
        price_usdc=0.006,
        description="Screen 1-25 URLs in one settlement: block/warn/clear per URL.",
        example={"urls": ["http://github.com"]},
    ),
    "invoice_to_pay_dossier_eu": ToolInfo(
        route="/v1/invoice-to-pay-dossier-eu",
        price_usdc=0.09,
        description=(
            "Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 74-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free."
        ),
        example={"xml": "<?xml version=\"1.0\" encoding=\"UTF-8\"?><Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\" xmlns:cac=\"urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2\" xmlns:cbc=\"urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2\"><cbc:CustomizationID>urn:cen.eu:en16931:2017</cbc:CustomizationID><cbc:ID>INV-2026-1250</cbc:ID><cbc:IssueDate>2026-12-15</cbc:IssueDate><cbc:DueDate>2027-01-15</cbc:DueDate><cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode><cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode><cac:AccountingSupplierParty><cac:Party><cac:PartyIdentification><cbc:ID schemeID=\"0002\">552032534</cbc:ID></cac:PartyIdentification><cac:PartyName><cbc:Name>DANONE</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Paris</cbc:CityName><cbc:PostalZone>75009</cbc:PostalZone><cac:Country><cbc:IdentificationCode>FR</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyTaxScheme><cbc:CompanyID>FR27552032534</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme><cac:PartyLegalEntity><cbc:RegistrationName>DANONE</cbc:RegistrationName><cbc:CompanyID schemeID=\"0002\">552032534</cbc:CompanyID></cac:PartyLegalEntity></cac:Party></cac:AccountingSupplierParty><cac:AccountingCustomerParty><cac:Party><cac:PartyName><cbc:Name>Customer BV</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Brussels</cbc:CityName><cbc:PostalZone>1000</cbc:PostalZone><cac:Country><cbc:IdentificationCode>BE</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyLegalEntity><cbc:RegistrationName>Customer BV</cbc:RegistrationName></cac:PartyLegalEntity></cac:Party></cac:AccountingCustomerParty><cac:PaymentMeans><cbc:PaymentMeansCode>58</cbc:PaymentMeansCode><cac:PayeeFinancialAccount><cbc:ID>FR1420041010050500013M02606</cbc:ID></cac:PayeeFinancialAccount></cac:PaymentMeans><cac:TaxTotal><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxSubtotal><cbc:TaxableAmount currencyID=\"EUR\">1041.67</cbc:TaxableAmount><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory></cac:TaxSubtotal></cac:TaxTotal><cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID=\"EUR\">1041.67</cbc:TaxExclusiveAmount><cbc:TaxInclusiveAmount currencyID=\"EUR\">1250.00</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID=\"EUR\">1250.00</cbc:PayableAmount></cac:LegalMonetaryTotal><cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:InvoicedQuantity unitCode=\"C62\">1</cbc:InvoicedQuantity><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cac:Item><cbc:Name>Services</cbc:Name><cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory></cac:Item><cac:Price><cbc:PriceAmount currencyID=\"EUR\">1041.67</cbc:PriceAmount></cac:Price></cac:InvoiceLine></Invoice>", "expectedIban": "FR1420041010050500013M02606"},
    ),
    "supplier_payment_screen_eu": ToolInfo(
        route="/v1/supplier-payment-screen-eu",
        price_usdc=0.009,
        description=(
            "One-call pre-payment supplier screen (EU), one settlement: required payment (IBAN format/length/mod-97 masked, duplicate/anomaly vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC + UK Sanctions List sanctions); optional vat (VIES), domains (RDAP 1-5), urls (URL safety 1-5); advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity."
        ),
        example={
            "payment": {
                "supplier_id": "acme-sas",
                "invoice_number": "INV-2026-001",
                "amount_cents": 125000,
                "currency": "EUR",
                "iban": "FR1420041010050500013M02606",
            },
            "company": {"name": "DANONE"},
            "vat": {"countryCode": "FR", "vatNumber": "27552032534"},
            "domains": ["danone.com"],
            "urls": ["https://www.danone.com/"],
        },
    ),
"supplier_payment_preflight": ToolInfo(
        route="/v1/supplier-payment-preflight",
        price_usdc=0.009,
        description=(
            "Supplier payment preflight lite: IBAN format/BBAN/mod-97, optional RF checksum, duplicate fingerprint vs buyer-supplied history (max 500, not stored), amount anomaly, due-date age; decision allow/review/block. Format/duplicate/anomaly only: no bank or account-holder verification, no company or sanctions check; not a payment authorization; allow only with expected_iban match or clean supplied history (neither = review); IBAN masked, never re-emitted in full. Premium supplier-payment-screen-eu $0.009 adds company/sanctions."
        ),
        example={
            "supplier_id": "acme-sas",
            "invoice_number": "INV-2026-001",
            "amount_cents": 125000,
            "currency": "EUR",
            "iban": "FR1420041010050500013M02606",
            "expected_iban": "FR1420041010050500013M02606",
            "supplier_country": "FR",
        },
    ),
    "product_feed_validator": ToolInfo(
        route="/v1/product-feed-validator",
        price_usdc=0.029,
        description=(
            "Validate up to 5,000 buyer-supplied product-feed items in one call (2 MiB input, detail capped): duplicate/missing ids, title/description (description required), price/sale_price + sale dates, strict ISO 4217 currency, availability/condition, HTTPS links, strict GTIN, brand/identifiers, shipping/returns; errors/warnings with suggestions. JSON items only, no feed_text/feed_url; ready is not channel approval; landing-page price/stock not checked; not a Google/Merchant Center validator; fixes are proposals and prices are never auto-changed."
        ),
        example={
            "items": [
                {
                    "id": "sku-001",
                    "title": "Example product",
                    "description": "Durable example product with a clear plain-text description for merchant feed submission.",
                    "price": 49.99,
                    "currency": "EUR",
                    "availability": "in_stock",
                    "condition": "new",
                    "link": "https://example.com/products/sku-001",
                    "image_link": "https://example.com/images/sku-001.jpg",
                    "gtin": "4006381333931",
                    "brand": "ExampleBrand",
                    "shipping": "5.99 EUR",
                    "returns": "30 days",
                }
            ]
        },
    ),
    "token_safety_base": ToolInfo(
        route="/v1/token-safety-base",
        price_usdc=0.006,
        description="Base token contract facts for one address (rugpull/honeypot pre-check facts, honeypot not simulated): pinned-block bytecode + implementation hashes, ERC-20 metadata + interface, proxy facts (EIP-1967/ZeppelinOS/EIP-1167/beacon, admin/pendingOwner/paused, owner balance/share, supply, contract ETH balance), PUSH4 selector presence (mint/pause/unpause/blacklist/upgrade), verdict NO_FLAG/CAUTION/HIGH_RISK_FLAGS/INSUFFICIENT_DATA with completeness. Facts only, not a trading signal or safety guarantee; honeypot/taxes/liquidity/holders/verified source not measured; public RPC, no SLA; empty bytecode/EOA = unknown (INSUFFICIENT_DATA); failed RPC execution not settled.",
        example={"address": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"},
    ),
    "einvoice_diagnostic": ToolInfo(
        route="/v1/einvoice-diagnostic",
        price_usdc=0.009,
        description=(
            "Beta e-invoice diagnostic (74-rule (incl. BT-151) subset) for one UBL XML document: not official Peppol/KoSIT validation; malformed XML may be billable per GET /v1/refunds."
        ),
        example={"xml": '<?xml version="1.0" encoding="UTF-8"?><Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"><cbc:ID>INV-2026-001</cbc:ID><cbc:IssueDate>2026-12-01</cbc:IssueDate><cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode><cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode><cac:AccountingSupplierParty><cac:Party><cac:PartyName><cbc:Name>Supplier SAS</cbc:Name></cac:PartyName></cac:Party></cac:AccountingSupplierParty><cac:AccountingCustomerParty><cac:Party><cac:PartyName><cbc:Name>Customer BV</cbc:Name></cac:PartyName></cac:Party></cac:AccountingCustomerParty><cac:TaxTotal><cbc:TaxAmount currencyID="EUR">21.00</cbc:TaxAmount></cac:TaxTotal><cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID="EUR">100.00</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID="EUR">100.00</cbc:TaxExclusiveAmount><cbc:TaxInclusiveAmount currencyID="EUR">121.00</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID="EUR">121.00</cbc:PayableAmount></cac:LegalMonetaryTotal><cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:InvoicedQuantity unitCode="C62">1</cbc:InvoicedQuantity><cbc:LineExtensionAmount currencyID="EUR">100.00</cbc:LineExtensionAmount><cac:Item><cbc:Name>Service</cbc:Name></cac:Item><cac:Price><cbc:PriceAmount currencyID="EUR">100.00</cbc:PriceAmount></cac:Price></cac:InvoiceLine></Invoice>', "profile": "auto"},
    ),
}


@dataclass(frozen=True)
class Quote:
    amount: str  # atomic amount string from the 402 (USDC has 6 decimals)
    amount_usdc: float
    network: Optional[str]
    asset: Optional[str]
    pay_to: Optional[str]
    scheme: Optional[str]
    raw: Mapping[str, Any]


@dataclass(frozen=True)
class CallResult:
    status: int
    body: Any
    quote: Optional[Quote]
    idempotency_key: str


class PriceCapError(Exception):
    """Live 402 amount exceeds the caller's price cap. ``pay`` is not called."""

    def __init__(self, tool: str, quote_: Quote, max_price_usdc: float) -> None:
        super().__init__(
            f"price cap exceeded for {tool}: quoted {quote_.amount_usdc} USDC "
            f"> cap {max_price_usdc} USDC; payment not attempted"
        )
        self.tool = tool
        self.quote = quote_
        self.max_price_usdc = max_price_usdc


class QuoteMismatchError(Exception):
    """Live 402 does not exactly match amount/asset/payTo/network/scheme.

    ``pay`` is not called.
    """

    def __init__(self, tool: str, field: str, expected: Any, got: Any) -> None:
        super().__init__(
            f"quote mismatch for {tool}: {field} expected {expected!r}, "
            f"got {got!r}; payment not attempted"
        )
        self.tool = tool
        self.field = field
        self.expected = expected
        self.got = got


class BudgetExceededError(Exception):
    """Shared aggregate budget would be exceeded. ``pay`` is not called."""


class Budget:
    """Aggregate per-process spend cap, shared across tools/calls.

    Amounts are tracked in atomic USDC (6 decimals) to avoid float drift.
    The exact quoted amount is reserved before ``pay`` runs and is not
    refunded if the paid retry then fails or replays: conservative by
    design. State is in-memory only -- it resets on restart and is not
    shared across processes, so it bounds one agent process, not a wallet.
    """

    def __init__(self, total_usdc: float) -> None:
        if total_usdc < 0:
            raise ValueError("budget total_usdc must be >= 0")
        self.total_atomic = round(total_usdc * 1_000_000)
        self.spent_atomic = 0
        self._lock = threading.Lock()

    @property
    def spent_usdc(self) -> float:
        return self.spent_atomic / 1_000_000

    @property
    def remaining_usdc(self) -> float:
        return (self.total_atomic - self.spent_atomic) / 1_000_000

    def reserve(self, amount_atomic: int) -> None:
        with self._lock:
            if self.spent_atomic + amount_atomic > self.total_atomic:
                raise BudgetExceededError(
                    f"aggregate budget exceeded: spent {self.spent_usdc} + "
                    f"{amount_atomic / 1_000_000} USDC > budget "
                    f"{self.total_atomic / 1_000_000} USDC; payment not attempted"
                )
            self.spent_atomic += amount_atomic


def assert_quote_exact(
    name: str,
    quote_: Quote,
    *,
    expected_network: str = EXPECTED_NETWORK,
    expected_asset: str = EXPECTED_ASSET,
    expected_pay_to: str = EXPECTED_PAY_TO,
) -> None:
    """Assert a free 402 quote exactly before any payment is authorized."""
    tool = _tool(name)
    expected_amount = str(round(tool.price_usdc * 1_000_000))
    checks = [
        ("amount", expected_amount, quote_.amount),
        ("scheme", "exact", quote_.scheme),
        ("network", expected_network, quote_.network),
    ]
    for field, expected, got in checks:
        if got != expected:
            raise QuoteMismatchError(name, field, expected, got)
    for field, expected, got in [
        ("asset", expected_asset, quote_.asset),
        ("payTo", expected_pay_to, quote_.pay_to),
    ]:
        if not isinstance(got, str) or got.lower() != expected.lower():
            raise QuoteMismatchError(name, field, expected, got)


# transport(url, headers, body_bytes) -> (status, response_bytes)
Transport = Callable[[str, Mapping[str, str], bytes], "tuple[int, bytes]"]
PayCallback = Callable[[Quote, Any], Mapping[str, str]]


def parse_quote(body: Any) -> Optional[Quote]:
    """Parse an x402 HTTP 402 body into a Quote, or None if unusable."""
    if not isinstance(body, Mapping):
        return None
    accepts = body.get("accepts")
    if not isinstance(accepts, list) or not accepts:
        return None
    first = accepts[0]
    if not isinstance(first, Mapping):
        return None
    amount = first.get("amount", first.get("maxAmountRequired"))
    if amount is None or not re.fullmatch(r"\d+", str(amount)):
        return None
    return Quote(
        amount=str(amount),
        amount_usdc=int(amount) / 1_000_000,
        network=first.get("network"),
        asset=first.get("asset"),
        pay_to=first.get("payTo"),
        scheme=first.get("scheme"),
        raw=first,
    )


def _parse_quote_text(text: str) -> Optional[Quote]:
    """Fallback for a truncated 402 body (large discovery extensions can
    exceed some proxies' buffers): the accepts entry sits at the head of
    the JSON, so extract its fields directly."""
    accepts_at = text.find('"accepts"')
    if accepts_at < 0:
        return None
    segment = text[accepts_at : accepts_at + 1200]

    def field(name: str) -> Optional[str]:
        match = re.search(rf'"{name}"\s*:\s*"([^"]+)"', segment)
        return match.group(1) if match else None

    amount = field("amount") or field("maxAmountRequired")
    if amount is None or not re.fullmatch(r"\d+", amount):
        return None
    return Quote(
        amount=amount,
        amount_usdc=int(amount) / 1_000_000,
        network=field("network"),
        asset=field("asset"),
        pay_to=field("payTo"),
        scheme=field("scheme"),
        raw={"amount": amount, "truncated_body": True},
    )


def _urllib_transport(url: str, headers: Mapping[str, str], body: bytes) -> tuple[int, bytes]:
    request = urllib.request.Request(url, data=body, headers=dict(headers), method="POST")
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            try:
                return response.status, response.read()
            except http.client.IncompleteRead as partial:
                return response.status, partial.partial
    except urllib.error.HTTPError as error:
        try:
            return error.code, error.read()
        except http.client.IncompleteRead as partial:
            # Some proxies close the connection early on large 402 bodies;
            # the partial JSON still carries the accepts entry up front.
            return error.code, partial.partial


def _tool(name: str) -> ToolInfo:
    try:
        return TOOLS[name]
    except KeyError:
        raise ValueError(
            f"unknown tool {name}; known: {', '.join(sorted(TOOLS))}"
        ) from None


def _post(
    tool: ToolInfo,
    payload: Mapping[str, Any],
    *,
    base_url: str,
    idempotency_key: str,
    transport: Transport,
    extra_headers: Optional[Mapping[str, str]] = None,
) -> tuple[int, Any]:
    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json",
        # Explicit UA: the default Python-urllib UA is rejected by the
        # api.xsi-ai.com WAF (verified live 2026-12-20).
        "User-Agent": f"xsi-ai-x402/{__version__} (+https://xsi-ai.com)",
        "Idempotency-Key": idempotency_key,
        **(extra_headers or {}),
    }
    status, raw = transport(
        base_url + tool.route, headers, json.dumps(payload).encode("utf-8")
    )
    text = raw.decode("utf-8", errors="replace")
    try:
        return status, json.loads(text)
    except json.JSONDecodeError:
        return status, text


def quote(
    name: str,
    payload: Mapping[str, Any],
    *,
    base_url: str = BASE,
    idempotency_key: Optional[str] = None,
    transport: Optional[Transport] = None,
) -> CallResult:
    """Free quote: POST unpaid and parse the exact 402. Never pays.

    Structurally invalid input returns status 400 with quote None, before any charge (except malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope: charged rejected diagnostic; invalid envelope/oversize free).
    """
    tool = _tool(name)
    key = idempotency_key or str(uuid.uuid4())
    # Bounded retry of the unpaid quote only (never a paid call): some
    # proxies/WAFs intermittently drop the connection or truncate the
    # large 402 body before the accepts entry (verified live 2026-12-20
    # on hacker_news). Same Idempotency-Key on every attempt.
    last_error: Optional[Exception] = None
    for attempt in range(4):
        try:
            status, body = _post(
                tool,
                payload,
                base_url=base_url,
                idempotency_key=key,
                transport=transport or _urllib_transport,
            )
        except (http.client.RemoteDisconnected, ConnectionResetError, TimeoutError) as error:
            last_error = error
            if attempt < 3:
                time.sleep(0.25 * (attempt + 1))
                continue
            raise
        parsed = (
            (parse_quote(body) or (_parse_quote_text(body) if isinstance(body, str) else None))
            if status == 402
            else None
        )
        if status == 402 and parsed is None and attempt < 3:
            time.sleep(0.25 * (attempt + 1))
            continue
        return CallResult(
            status=status, body=body, quote=parsed, idempotency_key=key
        )
    raise AssertionError("unreachable") from last_error


def call_tool(
    name: str,
    payload: Mapping[str, Any],
    *,
    pay: Optional[PayCallback] = None,
    max_price_usdc: Optional[float] = None,
    budget: Optional[Budget] = None,
    expected_network: str = EXPECTED_NETWORK,
    expected_asset: str = EXPECTED_ASSET,
    expected_pay_to: str = EXPECTED_PAY_TO,
    base_url: str = BASE,
    idempotency_key: Optional[str] = None,
    transport: Optional[Transport] = None,
) -> CallResult:
    """Quote, assert it exactly (amount/scheme/network/asset/payTo),
    enforce the price cap and optional aggregate ``budget``, then (only
    with ``pay``) settle and retry once with the same Idempotency-Key,
    which is returned on the result. Without ``pay``, returns the unpaid
    402 result and charges no budget."""
    tool = _tool(name)
    key = idempotency_key or str(uuid.uuid4())
    first = quote(
        name, payload, base_url=base_url, idempotency_key=key, transport=transport
    )
    if first.status != 402 or pay is None:
        return first
    if first.quote is None:
        raise ValueError(
            f"402 without a parseable accepts entry for {name}; payment not attempted"
        )
    cap = tool.price_usdc if max_price_usdc is None else max_price_usdc
    if first.quote.amount_usdc > cap:
        raise PriceCapError(name, first.quote, cap)
    assert_quote_exact(
        name,
        first.quote,
        expected_network=expected_network,
        expected_asset=expected_asset,
        expected_pay_to=expected_pay_to,
    )
    if budget is not None:
        budget.reserve(int(first.quote.amount))
    payment_headers = pay(first.quote, first.body)
    status, body = _post(
        tool,
        payload,
        base_url=base_url,
        idempotency_key=key,
        transport=transport or _urllib_transport,
        extra_headers=payment_headers,
    )
    return CallResult(status=status, body=body, quote=first.quote, idempotency_key=key)


class _Client:
    def __init__(self, defaults: dict[str, Any]) -> None:
        self._defaults = defaults
        self.tools = TOOLS

    def quote(self, name: str, payload: Mapping[str, Any], **options: Any) -> CallResult:
        return quote(name, payload, **{**self._defaults, **options})

    def call_tool(self, name: str, payload: Mapping[str, Any], **options: Any) -> CallResult:
        return call_tool(name, payload, **{**self._defaults, **options})


def create_client(**defaults: Any) -> _Client:
    """Bind shared defaults (pay callback, transport, cap, base URL) once."""
    return _Client(defaults)
