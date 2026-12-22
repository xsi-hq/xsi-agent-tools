# xsi-ai-x402 (Python)

Zero-dependency Python client for XSI-AI pay-per-call data tools for AI agents, settled in USDC on Base via the [x402](https://www.x402.org) protocol. No account or API key: POST a JSON payload, an unpaid call returns HTTP 402 with the exact amount (free quote; structurally invalid input is HTTP 400 before any charge, except malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope, which returns a charged rejected diagnostic (invalid envelope/oversize is free)), then retry with payment headers from your own x402 stack. This package never holds keys and never signs payments — you inject a `pay` callback.

## First paid call in under 2 minutes (pre-equipped)

Pre-equipped means: Python 3.9+, a wallet holding USDC on Base
(`eip155:8453`, 0.006 USDC covers the featured tools below) and an x402
signer stack (e.g. `@x402/fetch` + `viem`). No XSI-AI account, no API key,
nothing to register. If `pip install xsi-ai-x402` returns 404, version
0.1.0 is not published yet — use the zero-dependency core in
`examples/x402/xsi_tools.py` from the repository instead
(https://github.com/xsi-hq/xsi-agent-tools/tree/main/examples/x402).

1. Free quote first (step "Free quote" below): unpaid valid POST returns
   HTTP 402 with the exact amount — check `amount`/`network`/`asset`/`payTo`
   before authorizing anything.
2. Paid call (step "Paid call" below): `call_tool` re-reads that quote,
   enforces the price cap (default: listed price) and only then calls your
   `pay` callback once for the single retry.
3. Keep the returned `idempotency_key`: same key + same body within 24h replays the
   settled result with no second charge — safe to retry after a timeout.
4. Verify the signed Ed25519 proof free:
   `POST https://api.xsi-ai.com/v1/verify-proof`
   (JWKS https://api.xsi-ai.com/.well-known/jwks.json).

Errors: HTTP 400 = invalid input, free, fix the payload (exception:
malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope returns a
charged rejected diagnostic; invalid envelope/oversize is free) ·
HTTP 402 = unpaid quote, exact amount, no charge yet · HTTP 503 = paused
route, not sold, do not send payment · price-cap refusal = live quote above
your cap, `pay` was never called.

Prices verified live on 2026-12-22 (unpaid POST = HTTP 402 exact amount). Always re-read the live 402 before authorizing; before `pay` runs, `call_tool` asserts the free quote exactly (listed atomic amount, scheme `exact`, Base network `eip155:8453`, Base USDC asset, XSI-AI `payTo`), enforces the price cap (default: the listed price) and an optional shared aggregate `Budget`, and refuses to call `pay` on any mismatch.

| Tool | Route | Price (USDC/call) | Example payload |
|---|---|---|---|
| Company verify FR/EU by name — no SIREN needed (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) | `POST https://api.xsi-ai.com/v1/company-verify-fr-eu` | 0.006 | `{"name":"DANONE"}` |
| Hacker News search/top with threaded comments (Markdown) | `POST https://api.xsi-ai.com/v1/actors/hacker-news-for-agents` | 0.006 | `{"input":{"source":"search","query":"x402","maxItems":5}}` |
| URL safety / phishing preflight (1–5 URLs) | `POST https://api.xsi-ai.com/v1/url-safety-preflight` | 0.0045 | `{"urls":["http://github.com"]}` |
| EU VAT (VIES) check, 1–5 numbers per call | `POST https://api.xsi-ai.com/v1/eu-vat-verify` | 0.006 | `{"countryCode":"FR","vatNumber":"27552032534"}` |
| Domain RDAP lookup, 1–5 domains (registrar, expiry, DNSSEC) | `POST https://api.xsi-ai.com/v1/domain-rdap` | 0.006 | `{"domains":["example.com"]}` |
| Export QA batch (up to 100 records, 1–10 preset jobs, one settlement) | `POST https://api.xsi-ai.com/v1/export-qa-batch` | 0.015 | `{"jobs":[{"preset":"tool-crm-deal-pipeline-export-qa","records":[{...}]}]}` |
| Prompt-injection scan batch 20 (1–20 public HTTPS URLs) | `POST https://api.xsi-ai.com/v1/actors/prompt-injection-scanner-batch-20` | 0.015 | `{"input":{"urls":["https://example.com/"],"includeCleanedText":true}}` |
| URL safety batch 25 (1–25 URLs, one settlement) | `POST https://api.xsi-ai.com/v1/url-safety-batch-25` | 0.006 | `{"urls":["http://github.com"]}` |
| Invoice-to-pay dossier (EU) — Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 74-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free. Price check 2026-12-21: Apivend invoice-preflight was $0.25 (402 re-read, A/B benchmark delivered); XSI $0.09 is priced lower for a narrower scope (74-rule beta subset incl. BT-151, not official EN 16931 Schematron validation; no PDF Factur-X; UK Sanctions List entity names screened since 2026-12-21) - not a like-for-like validation claim. | `POST https://api.xsi-ai.com/v1/invoice-to-pay-dossier-eu` | 0.09 | `{"xml":"<?xml version=\"1.0\" encoding=\"UTF-8\"?><Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\" xmlns:cac=\"urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2\" xmlns:cbc=\"urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2\"><cbc:CustomizationID>urn:cen.eu:en16931:2017</cbc:CustomizationID><cbc:ID>INV-2026-1250</cbc:ID><cbc:IssueDate>2026-12-15</cbc:IssueDate><cbc:DueDate>2027-01-15</cbc:DueDate><cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode><cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode><cac:AccountingSupplierParty><cac:Party><cac:PartyIdentification><cbc:ID schemeID=\"0002\">552032534</cbc:ID></cac:PartyIdentification><cac:PartyName><cbc:Name>DANONE</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Paris</cbc:CityName><cbc:PostalZone>75009</cbc:PostalZone><cac:Country><cbc:IdentificationCode>FR</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyTaxScheme><cbc:CompanyID>FR27552032534</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme><cac:PartyLegalEntity><cbc:RegistrationName>DANONE</cbc:RegistrationName><cbc:CompanyID schemeID=\"0002\">552032534</cbc:CompanyID></cac:PartyLegalEntity></cac:Party></cac:AccountingSupplierParty><cac:AccountingCustomerParty><cac:Party><cac:PartyName><cbc:Name>Customer BV</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Brussels</cbc:CityName><cbc:PostalZone>1000</cbc:PostalZone><cac:Country><cbc:IdentificationCode>BE</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyLegalEntity><cbc:RegistrationName>Customer BV</cbc:RegistrationName></cac:PartyLegalEntity></cac:Party></cac:AccountingCustomerParty><cac:PaymentMeans><cbc:PaymentMeansCode>58</cbc:PaymentMeansCode><cac:PayeeFinancialAccount><cbc:ID>FR1420041010050500013M02606</cbc:ID></cac:PayeeFinancialAccount></cac:PaymentMeans><cac:TaxTotal><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxSubtotal><cbc:TaxableAmount currencyID=\"EUR\">1041.67</cbc:TaxableAmount><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory></cac:TaxSubtotal></cac:TaxTotal><cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID=\"EUR\">1041.67</cbc:TaxExclusiveAmount><cbc:TaxInclusiveAmount currencyID=\"EUR\">1250.00</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID=\"EUR\">1250.00</cbc:PayableAmount></cac:LegalMonetaryTotal><cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:InvoicedQuantity unitCode=\"C62\">1</cbc:InvoicedQuantity><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cac:Item><cbc:Name>Services</cbc:Name><cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory></cac:Item><cac:Price><cbc:PriceAmount currencyID=\"EUR\">1041.67</cbc:PriceAmount></cac:Price></cac:InvoiceLine></Invoice>","expectedIban":"FR1420041010050500013M02606"}` |
| Supplier payment screen (EU) — One-call pre-payment supplier screen (EU), one settlement: required payment (IBAN format/length/mod-97 masked, duplicate/anomaly vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC + UK Sanctions List sanctions); optional vat (VIES), domains (RDAP 1-5), urls (URL safety 1-5); advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity. | `POST https://api.xsi-ai.com/v1/supplier-payment-screen-eu` | 0.009 | `{"payment":{"supplier_id":"acme-sas","invoice_number":"INV-2026-001","amount_cents":125000,"currency":"EUR","iban":"FR1420041010050500013M02606","expected_iban":"FR1420041010050500013M02606","supplier_country":"FR"},"company":{"name":"DANONE"},"vat":{"countryCode":"FR","vatNumber":"27552032534"},"domains":["danone.com"],"urls":["https://www.danone.com/"]}` |
| Supplier payment preflight — IBAN format/mod-97, duplicate vs buyer-supplied history (max 500, not stored), decision allow/review/block; format checks only: no bank or account-holder verification, decision is not a payment authorization; allow only with expected_iban match or clean history; IBAN never re-emitted in full | `POST https://api.xsi-ai.com/v1/supplier-payment-preflight` | 0.006 | `{"supplier_id":"acme-sas","invoice_number":"INV-2026-001","amount_cents":125000,"currency":"EUR","iban":"FR1420041010050500013M02606","expected_iban":"FR1420041010050500013M02606","supplier_country":"FR"}` |
| Product feed validator — up to 5,000 buyer-supplied JSON items (2 MiB, detail capped), description required, strict ISO 4217 currency; ready != channel approval; landing-page price/stock not checked; not a Google/Merchant Center validator, fixes are proposals and prices are never auto-changed | `POST https://api.xsi-ai.com/v1/product-feed-validator` | 0.029 | `{"items":[{"id":"sku-001","title":"Example product","description":"Durable example product with a clear plain-text description for merchant feed submission.","price":49.99,"currency":"EUR","availability":"in_stock","condition":"new","link":"https://example.com/products/sku-001","image_link":"https://example.com/images/sku-001.jpg","gtin":"4006381333931","brand":"ExampleBrand","shipping":"5.99 EUR","returns":"30 days"}]}` |
| Token safety (Base) — contract facts for one address: not a trading signal, no safety guarantee | `POST https://api.xsi-ai.com/v1/token-safety-base` | 0.006 | `{"address":"0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"}` |
| E-invoice diagnostic (beta, 74-rule (incl. BT-151) subset) — not official Peppol/KoSIT validation; malformed XML may be billable per `GET /v1/refunds` | `POST https://api.xsi-ai.com/v1/einvoice-diagnostic` | 0.009 | `{"xml":"<complete UBL Invoice example in TOOLS>","profile":"auto"}` |

Paused, not sold (HTTP 503, do not send payment): Google Ads Transparency, ad-signals and the 5 BYOK routes. KYB is not offered.

## Install

```bash
pip install xsi-ai-x402
```

Python 3.9+, standard library only.

## Free quote (no payment)

```python
from xsi_ai_x402 import quote

result = quote("company_verify_fr_eu", {"name": "DANONE"})
# result.status == 402, result.quote.amount == "6000" (0.006 USDC),
# result.quote.network == "eip155:8453"
```

## Paid call (inject your x402 signer)

```python
from xsi_ai_x402 import call_tool

def pay(quote, raw_402):
    # Sign with your x402 client stack using quote.amount / quote.asset /
    # quote.pay_to / quote.network, return payment headers for one retry.
    return {"PAYMENT-SIGNATURE": sign_exact_evm(quote, raw_402)}

from xsi_ai_x402 import Budget

result = call_tool(
    "domain_rdap",
    {"domains": ["example.com"]},
    pay=pay,
    max_price_usdc=0.006,  # cap; defaults to the listed price
    budget=Budget(0.20),  # optional aggregate cap, shared across calls
)
# result.idempotency_key is returned for replay/audit.
```

Every call sends an `Idempotency-Key` (auto-generated UUID, or pass your own) and returns it on the result; the paid retry reuses the same key, and the same key + same body within 24h replays the settled result without a second charge. `Budget` is per-process: it resets on restart, is not shared across processes, and is charged before payment without refund on failure/replay. Signed Ed25519 proof on responses, verify free: `POST https://api.xsi-ai.com/v1/verify-proof` (JWKS https://api.xsi-ai.com/.well-known/jwks.json).

Framework examples (optional; install the framework yourself — none is a
dependency of this package). Each wraps `call_tool`, takes an injectable
`pay` callback, and without one returns the free HTTP 402 quote:

- LangChain: [examples/langchain_tool.py](examples/langchain_tool.py)
- CrewAI: [examples/crewai_tool.py](examples/crewai_tool.py) — `BaseTool` subclasses with a pydantic `args_schema`
- AutoGen: [examples/autogen_tool.py](examples/autogen_tool.py) — `autogen_core.tools.FunctionTool` over typed functions

All three expose the same seven tools via `make_tools(pay=..., budget_usdc=...)` (or one
`make_<tool>_tool(pay=..., budget=..., idempotency_key=...)` each; `pay`,
budget and key are injectable and never part of a tool schema; per-call cap
is the listed price, max 0.09 USDC; results return `idempotency_key`): company verify FR/EU by name (0.006 USDC, no SIREN needed;
EU FSF + OFAC + UK Sanctions List entity names, UN unknown/not checked), URL safety batch 25 (0.006 USDC),
invoice-to-pay dossier EU (0.09 USDC; Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 74-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free.), supplier payment screen EU (0.009 USDC; advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity), supplier payment preflight lite (0.006 USDC; format checks only, no bank or
account-holder verification, decision is not a payment authorization),
product feed validator (0.029 USDC; up to 5,000 buyer-supplied items, a
ready score is not channel approval, prices are never auto-changed),
token safety Base (0.006 USDC; contract facts only, not a trading signal,
no safety guarantee) and e-invoice diagnostic beta (0.009 USDC; 74-rule (incl. BT-151)
subset, not official Peppol/KoSIT validation, malformed XML may be
billable per `GET /v1/refunds`).

Catalogue size changes as products ship: the live counter at https://api.xsi-ai.com/healthz, https://api.xsi-ai.com/llms.txt and the exact HTTP 402 quote prevail over this page (no frozen counter). Catalog: https://xsi-ai.com/llms.txt · MCP discovery (free): `https://api.xsi-ai.com/mcp` · JS client: `@xsi-ai/x402` in `packages/x402-client`

MIT © 2026 XSI-AI
