"""XSI x402 tools - framework-agnostic copy-paste core (verified 2026-12-21).

Twelve pay-per-call tools settled in USDC on Base via x402: featured 5,
URL safety batch 25, and the higher-ticket supplier payment screen EU (0.059 USDC; advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity), supplier payment preflight lite
(0.009 USDC), product feed validator (0.03), token safety Base (0.005)
and e-invoice diagnostic beta (0.02). Unpaid valid POST = HTTP 402 with
the exact amount (free quote); invalid input = HTTP 400 free, before
any payment, except a malformed e-invoice XML diagnostic, which may
be billable per GET /v1/refunds (empty/invalid envelope is free).
Paused, not sold (HTTP 503, do not send payment): Google
Ads Transparency, ad-signals and the 5 BYOK routes - absent from TOOLS.

This module does NOT sign payments and never holds keys: inject a
``pay`` callable from your own x402 client stack (it receives the 402
payload and returns headers for one retry), or handle the 402 yourself.
Before ``pay`` is ever called, the free quote is asserted exactly
(listed atomic amount, scheme ``exact``, network ``eip155:8453``, Base
USDC asset, XSI-AI ``payTo``), the per-call cap is enforced (default:
the listed price) and an optional shared ``Budget`` is reserved.
``pay`` must still carry its own spend cap: it re-quotes internally
when signing, so its cap is the last line of defence (quote-to-payment
TOCTOU). Every call sends an ``Idempotency-Key`` (auto-generated UUID
or your own) on both the quote and the paid retry and returns it;
same key + same body within 24h replays the settled result without a
second charge. Verify the signed Ed25519 proof free:
POST https://api.xsi-ai.com/v1/verify-proof (JWKS
https://api.xsi-ai.com/.well-known/jwks.json).
"""
import http.client
import json
import re
import threading
import time
import urllib.error
import urllib.request
import uuid
from collections import namedtuple

BASE = "https://api.xsi-ai.com"

# Exact quote expectations, verified live 2026-12-21 on the free 402 of
# the five higher-ticket tools (59000/50000/30000/20000/20000 atomic USDC).
EXPECTED_NETWORK = "eip155:8453"  # Base
EXPECTED_ASSET = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"  # USDC on Base
EXPECTED_PAY_TO = "0xe6b3a8a917223549a4AD858a63318779ED41DfC8"

_EINVOICE_EXAMPLE_XML = (
    '<?xml version="1.0" encoding="UTF-8"?>'
    '<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" '
    'xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" '
    'xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">'
    "<cbc:ID>INV-2026-001</cbc:ID><cbc:IssueDate>2026-12-01</cbc:IssueDate>"
    "<cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>"
    "<cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode>"
    "<cac:AccountingSupplierParty><cac:Party><cac:PartyName>"
    "<cbc:Name>Supplier SAS</cbc:Name></cac:PartyName></cac:Party>"
    "</cac:AccountingSupplierParty>"
    "<cac:AccountingCustomerParty><cac:Party><cac:PartyName>"
    "<cbc:Name>Customer BV</cbc:Name></cac:PartyName></cac:Party>"
    "</cac:AccountingCustomerParty>"
    '<cac:TaxTotal><cbc:TaxAmount currencyID="EUR">21.00</cbc:TaxAmount></cac:TaxTotal>'
    "<cac:LegalMonetaryTotal>"
    '<cbc:LineExtensionAmount currencyID="EUR">100.00</cbc:LineExtensionAmount>'
    '<cbc:TaxExclusiveAmount currencyID="EUR">100.00</cbc:TaxExclusiveAmount>'
    '<cbc:TaxInclusiveAmount currencyID="EUR">121.00</cbc:TaxInclusiveAmount>'
    '<cbc:PayableAmount currencyID="EUR">121.00</cbc:PayableAmount>'
    "</cac:LegalMonetaryTotal>"
    "<cac:InvoiceLine><cbc:ID>1</cbc:ID>"
    '<cbc:InvoicedQuantity unitCode="C62">1</cbc:InvoicedQuantity>'
    '<cbc:LineExtensionAmount currencyID="EUR">100.00</cbc:LineExtensionAmount>'
    "<cac:Item><cbc:Name>Service</cbc:Name></cac:Item>"
    '<cac:Price><cbc:PriceAmount currencyID="EUR">100.00</cbc:PriceAmount></cac:Price>'
    "</cac:InvoiceLine></Invoice>"
)

TOOLS = {
    "company_verify_fr_eu": {
        "route": "/v1/company-verify-fr-eu", "price_usdc": 0.004,
        "description": "Verify a French/EU company by name - no SIREN needed (SIRENE/GLEIF + EU FSF and OFAC screening; UN unknown, not checked).",
        "example": {"name": "DANONE"}},
    "hacker_news": {
        "route": "/v1/actors/hacker-news-for-agents", "price_usdc": 0.005,
        "description": "Hacker News search/top stories with threaded comments as Markdown.",
        "example": {"input": {"source": "search", "query": "x402", "maxItems": 5}}},
    "url_safety_preflight": {
        "route": "/v1/url-safety-preflight", "price_usdc": 0.004,
        "description": "Phishing/safety preflight for 1-5 public URLs before opening them.",
        "example": {"urls": ["http://github.com"]}},
    "url_safety_batch_25": {
        "route": "/v1/url-safety-batch-25", "price_usdc": 0.012,
        "description": "Screen 1-25 URLs in one settlement: block/warn/clear per URL.",
        "example": {"urls": ["http://github.com"]}},
    "eu_vat_verify": {
        "route": "/v1/eu-vat-verify", "price_usdc": 0.002,
        "description": "EU VAT VIES check, 1-5 VAT numbers per call.",
        "example": {"countryCode": "FR", "vatNumber": "27552032534"}},
    "domain_rdap": {
        "route": "/v1/domain-rdap", "price_usdc": 0.002,
        "description": "RDAP lookup for 1-5 domains: registrar, expiry, age, DNSSEC.",
        "example": {"domains": ["example.com"]}},
    "invoice_to_pay_dossier_eu": {
        "route": "/v1/invoice-to-pay-dossier-eu", "price_usdc": 0.09,
        "description": "Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 64-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free.",
        "example": {"xml": "<?xml version=\"1.0\" encoding=\"UTF-8\"?><Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\" xmlns:cac=\"urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2\" xmlns:cbc=\"urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2\"><cbc:CustomizationID>urn:cen.eu:en16931:2017</cbc:CustomizationID><cbc:ID>INV-2026-1250</cbc:ID><cbc:IssueDate>2026-12-15</cbc:IssueDate><cbc:DueDate>2027-01-15</cbc:DueDate><cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode><cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode><cac:AccountingSupplierParty><cac:Party><cac:PartyIdentification><cbc:ID schemeID=\"0002\">552032534</cbc:ID></cac:PartyIdentification><cac:PartyName><cbc:Name>DANONE</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Paris</cbc:CityName><cbc:PostalZone>75009</cbc:PostalZone><cac:Country><cbc:IdentificationCode>FR</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyTaxScheme><cbc:CompanyID>FR27552032534</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme><cac:PartyLegalEntity><cbc:RegistrationName>DANONE</cbc:RegistrationName><cbc:CompanyID schemeID=\"0002\">552032534</cbc:CompanyID></cac:PartyLegalEntity></cac:Party></cac:AccountingSupplierParty><cac:AccountingCustomerParty><cac:Party><cac:PartyName><cbc:Name>Customer BV</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Brussels</cbc:CityName><cbc:PostalZone>1000</cbc:PostalZone><cac:Country><cbc:IdentificationCode>BE</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyLegalEntity><cbc:RegistrationName>Customer BV</cbc:RegistrationName></cac:PartyLegalEntity></cac:Party></cac:AccountingCustomerParty><cac:PaymentMeans><cbc:PaymentMeansCode>58</cbc:PaymentMeansCode><cac:PayeeFinancialAccount><cbc:ID>FR1420041010050500013M02606</cbc:ID></cac:PayeeFinancialAccount></cac:PaymentMeans><cac:TaxTotal><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxSubtotal><cbc:TaxableAmount currencyID=\"EUR\">1041.67</cbc:TaxableAmount><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory></cac:TaxSubtotal></cac:TaxTotal><cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID=\"EUR\">1041.67</cbc:TaxExclusiveAmount><cbc:TaxInclusiveAmount currencyID=\"EUR\">1250.00</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID=\"EUR\">1250.00</cbc:PayableAmount></cac:LegalMonetaryTotal><cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:InvoicedQuantity unitCode=\"C62\">1</cbc:InvoicedQuantity><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cac:Item><cbc:Name>Services</cbc:Name><cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory></cac:Item><cac:Price><cbc:PriceAmount currencyID=\"EUR\">1041.67</cbc:PriceAmount></cac:Price></cac:InvoiceLine></Invoice>", "expectedIban": "FR1420041010050500013M02606"} },
    "supplier_payment_screen_eu": {
        "route": "/v1/supplier-payment-screen-eu", "price_usdc": 0.059,
        "description": (
            "One-call pre-payment supplier screen (EU), one settlement: required payment (IBAN format/length/mod-97 masked, duplicate/anomaly vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC + UK Sanctions List sanctions); optional vat (VIES), domains (RDAP 1-5), urls (URL safety 1-5); advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity."),
        "example": {"payment": {"supplier_id": "acme-sas",
                    "invoice_number": "INV-2026-001", "amount_cents": 125000,
                    "currency": "EUR", "iban": "FR1420041010050500013M02606"},
                    "company": {"name": "DANONE"},
                    "vat": {"countryCode": "FR", "vatNumber": "27552032534"},
                    "domains": ["danone.com"],
                    "urls": ["https://www.danone.com/"]}},
    "supplier_payment_preflight": {
        "route": "/v1/supplier-payment-preflight", "price_usdc": 0.009,
        "description": (
            "Supplier payment preflight lite: IBAN format/BBAN/mod-97, optional RF checksum, duplicate fingerprint vs buyer-supplied history (max 500, not stored), amount anomaly, due-date age; decision allow/review/block. Format/duplicate/anomaly only: no bank or account-holder verification, no company or sanctions check; not a payment authorization; allow only with expected_iban match or clean supplied history (neither = review); IBAN masked, never re-emitted in full. Premium supplier-payment-screen-eu $0.059 adds company/sanctions."
            "optional RF checksum, duplicate fingerprint vs buyer-supplied history "
            "(max 500, not stored), amount anomaly, due-date age; decision "
            "allow/review/block. Format checks only: no bank or account-holder "
            "verification; the decision is not a payment authorization."),
        "example": {"supplier_id": "acme-sas", "invoice_number": "INV-2026-001",
                    "amount_cents": 125000, "currency": "EUR",
                    "iban": "FR1420041010050500013M02606"}},
    "product_feed_validator": {
        "route": "/v1/product-feed-validator", "price_usdc": 0.03,
        "description": (
            "Validate 1-5,000 buyer-supplied product-feed items in one call "
            "(2 MiB input, detail capped): duplicate/missing ids, price, currency, "
            "availability/condition, HTTPS links, GTIN checksum. Landing-page "
            "price/stock and channel approval are not checked; a ready score is "
            "not channel approval; fixes are proposals and prices are never "
            "auto-changed."),
        "example": {"items": [{
            "id": "sku-001", "title": "Example product", "description": "Durable example product with a clear plain-text description for merchant feed submission.", "price": 49.99,
            "currency": "EUR", "availability": "in_stock", "condition": "new",
            "link": "https://example.com/products/sku-001",
            "image_link": "https://example.com/images/sku-001.jpg",
            "gtin": "4006381333931", "brand": "ExampleBrand",
            "shipping": "5.99 EUR", "returns": "30 days"}]}},
    "token_safety_base": {
        "route": "/v1/token-safety-base", "price_usdc": 0.005,
        "description": "Base token contract facts for one address (rugpull/honeypot pre-check facts, honeypot not simulated): pinned-block bytecode + implementation hashes, ERC-20 metadata + interface, proxy facts (EIP-1967/ZeppelinOS/EIP-1167/beacon, admin/pendingOwner/paused, owner balance/share, supply, contract ETH balance), PUSH4 selector presence (mint/pause/unpause/blacklist/upgrade), verdict NO_FLAG/CAUTION/HIGH_RISK_FLAGS/INSUFFICIENT_DATA with completeness. Facts only, not a trading signal or safety guarantee; honeypot/taxes/liquidity/holders/verified source not measured; public RPC, no SLA; empty bytecode/EOA = unknown (INSUFFICIENT_DATA); failed RPC execution not settled.",
        "example": {"address": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"}},
    "einvoice_diagnostic": {
        "route": "/v1/einvoice-diagnostic", "price_usdc": 0.02,
        "description": (
            "Beta e-invoice diagnostic (64-rule (incl. BT-151) subset) for one UBL XML document: "
            "not official Peppol/KoSIT validation; malformed XML may be billable "
            "per GET /v1/refunds."),
        "example": {"xml": _EINVOICE_EXAMPLE_XML, "profile": "auto"}},
}

CallResult = namedtuple("CallResult", ["status", "body", "idempotency_key"])


class QuoteMismatchError(Exception):
    """Free 402 does not exactly match amount/scheme/network/asset/payTo.

    ``pay`` is not called.
    """


class PriceCapError(Exception):
    """Quoted amount exceeds the per-call cap. ``pay`` is not called."""


class BudgetExceededError(Exception):
    """Shared aggregate budget would be exceeded. ``pay`` is not called."""


class Budget:
    """Aggregate per-process spend cap, shared across tools/calls.

    Tracked in atomic USDC (6 decimals). The exact quoted amount is
    reserved before ``pay`` runs and is not refunded if the paid retry
    then fails or replays: conservative by design. In-memory only -
    resets on restart, not shared across processes; it bounds one
    agent process, not a wallet.
    """

    def __init__(self, total_usdc):
        if total_usdc < 0:
            raise ValueError("budget total_usdc must be >= 0")
        self.total_atomic = round(total_usdc * 1_000_000)
        self.spent_atomic = 0
        self._lock = threading.Lock()

    @property
    def spent_usdc(self):
        return self.spent_atomic / 1_000_000

    @property
    def remaining_usdc(self):
        return (self.total_atomic - self.spent_atomic) / 1_000_000

    def reserve(self, amount_atomic):
        with self._lock:
            if self.spent_atomic + amount_atomic > self.total_atomic:
                raise BudgetExceededError(
                    f"aggregate budget exceeded: spent {self.spent_usdc} + "
                    f"{amount_atomic / 1_000_000} USDC > budget "
                    f"{self.total_atomic / 1_000_000} USDC; payment not attempted")
            self.spent_atomic += amount_atomic


def parse_quote(body):
    """Parse the first ``accepts`` entry of a 402 body, or None.

    Accepts a parsed dict or raw text: large 402 discovery bodies can
    arrive truncated through some proxies, but the accepts entry sits
    at the head of the JSON, so its fields are extracted directly.
    """
    if isinstance(body, dict):
        accepts = body.get("accepts")
        if isinstance(accepts, list) and accepts and isinstance(accepts[0], dict):
            first = accepts[0]
            amount = first.get("amount", first.get("maxAmountRequired"))
            if amount is not None and re.fullmatch(r"\d+", str(amount)):
                return {"amount": str(amount), "scheme": first.get("scheme"),
                        "network": first.get("network"), "asset": first.get("asset"),
                        "payTo": first.get("payTo")}
        return None
    if isinstance(body, str):
        at = body.find('"accepts"')
        if at < 0:
            return None
        segment = body[at:at + 1200]

        def field(name):
            match = re.search(rf'"{name}"\s*:\s*"([^"]+)"', segment)
            return match.group(1) if match else None

        amount = field("amount") or field("maxAmountRequired")
        if amount is None or not re.fullmatch(r"\d+", amount):
            return None
        return {"amount": amount, "scheme": field("scheme"),
                "network": field("network"), "asset": field("asset"),
                "payTo": field("payTo")}
    return None


def assert_quote_exact(name, quote):
    """Assert a free 402 quote exactly before any payment is authorized."""
    expected_amount = str(round(TOOLS[name]["price_usdc"] * 1_000_000))
    for field, expected in (("amount", expected_amount), ("scheme", "exact"),
                            ("network", EXPECTED_NETWORK)):
        if quote.get(field) != expected:
            raise QuoteMismatchError(
                f"quote mismatch for {name}: {field} expected {expected!r}, "
                f"got {quote.get(field)!r}; payment not attempted")
    for field, expected in (("asset", EXPECTED_ASSET), ("payTo", EXPECTED_PAY_TO)):
        got = quote.get(field)
        if not isinstance(got, str) or got.lower() != expected.lower():
            raise QuoteMismatchError(
                f"quote mismatch for {name}: {field} expected {expected!r}, "
                f"got {got!r}; payment not attempted")


def call_tool(name, payload, pay=None, max_price_usdc=None, budget=None,
              idempotency_key=None, opener=None, timeout=60):
    """Quote free, assert it exactly, then optionally pay and retry once.

    Returns ``CallResult(status, body, idempotency_key)``. Without
    ``pay`` the unpaid 402 (or free 400) is returned and no budget is
    charged. ``pay`` is closed over by the caller, never part of any
    agent tool schema. ``opener`` is injectable for offline tests.
    """
    if name not in TOOLS:
        raise KeyError(f"unknown tool {name!r}; known: {sorted(TOOLS)}")
    tool = TOOLS[name]
    key = idempotency_key or str(uuid.uuid4())
    opener = opener or urllib.request.urlopen
    url = BASE + tool["route"]

    def _post(headers):
        req = urllib.request.Request(
            url, data=json.dumps(payload).encode(),
            headers={"Content-Type": "application/json",
                     "Accept": "application/json",
                     # Explicit UA: the default Python-urllib UA is
                     # rejected by the api.xsi-ai.com WAF.
                     "User-Agent": "xsi-x402-example/1.0 (+https://xsi-ai.com)",
                     "Idempotency-Key": key, **headers},
            method="POST")
        try:
            with opener(req, timeout=timeout) as resp:
                return resp.status, _read(resp)
        except urllib.error.HTTPError as error:
            return error.code, _read(error)

    # Bounded retry of the unpaid quote only (never a paid call): some
    # proxies intermittently drop the connection or truncate the large
    # 402 body before the accepts entry. Same Idempotency-Key throughout.
    status = body = None
    for attempt in range(4):
        try:
            status, body = _post({})
        except (http.client.RemoteDisconnected, ConnectionResetError,
                TimeoutError):
            if attempt == 3:
                raise
            time.sleep(0.25 * (attempt + 1))
            continue
        if status == 402 and parse_quote(body) is None and attempt < 3:
            time.sleep(0.25 * (attempt + 1))
            continue
        break

    if status != 402 or pay is None:
        return CallResult(status, body, key)
    quote = parse_quote(body)
    if quote is None:
        raise QuoteMismatchError(
            f"402 without a parseable accepts entry for {name}; "
            "payment not attempted")
    cap = tool["price_usdc"] if max_price_usdc is None else max_price_usdc
    if int(quote["amount"]) > round(cap * 1_000_000):
        raise PriceCapError(
            f"price cap exceeded for {name}: quoted "
            f"{int(quote['amount']) / 1_000_000} USDC > cap {cap} USDC; "
            "payment not attempted")
    assert_quote_exact(name, quote)
    if budget is not None:
        budget.reserve(int(quote["amount"]))
    status, body = _post(pay(body))
    return CallResult(status, body, key)


def _read(resp):
    try:
        text = resp.read().decode(errors="replace")
    except http.client.IncompleteRead as partial:
        text = partial.partial.decode(errors="replace")
    try:
        return json.loads(text)
    except ValueError:
        return text
