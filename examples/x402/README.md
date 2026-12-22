# XSI x402 tools — copy-paste integration

Twelve pay-per-call data tools for AI agents, settled in USDC on Base via the
[x402](https://www.x402.org) protocol: featured 5, URL safety batch 25, and
the higher-ticket invoice-to-pay dossier EU, supplier payment screen EU, supplier payment preflight, product feed validator, token
safety (Base) and e-invoice diagnostic (beta). No account or API key needed,
pay per call only: POST a JSON payload, an unpaid call returns HTTP 402 with
the exact amount (free quote), retry with your x402 payment headers. Invalid
input is rejected free (400) before any charge, except a malformed
e-invoice XML diagnostic, which may be billable (see its row below and
`GET /v1/refunds`); an empty/invalid envelope is free. Prices verified live on
2026-12-22 (unpaid POST = HTTP 402 exact amount, empty input = HTTP 400;
re-run `python3 verify_quotes.py`). Paused, not sold (HTTP 503, do not send
payment): Google Ads Transparency, ad-signals and the 5 BYOK routes.

| Tool | Route | Price (USDC/call) | Example payload |
|---|---|---|---|
| Company verify FR/EU by name — no SIREN needed (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) | `POST https://api.xsi-ai.com/v1/company-verify-fr-eu` | 0.006 | `{"name":"DANONE"}` |
| Hacker News search/top with threaded comments (Markdown) | `POST https://api.xsi-ai.com/v1/actors/hacker-news-for-agents` | 0.006 | `{"input":{"source":"search","query":"x402","maxItems":5}}` |
| URL safety / phishing preflight (1–5 URLs) | `POST https://api.xsi-ai.com/v1/url-safety-preflight` | 0.0045 | `{"urls":["http://github.com"]}` |
| URL safety batch 25 (1–25 URLs, one settlement) | `POST https://api.xsi-ai.com/v1/url-safety-batch-25` | 0.006 | `{"urls":["http://github.com"]}` |
| EU VAT (VIES) check, 1–5 numbers per call | `POST https://api.xsi-ai.com/v1/eu-vat-verify` | 0.006 | `{"countryCode":"FR","vatNumber":"27552032534"}` |
| Domain RDAP lookup, 1–5 domains (registrar, expiry, DNSSEC) | `POST https://api.xsi-ai.com/v1/domain-rdap` | 0.006 | `{"domains":["example.com"]}` |
| Invoice-to-pay dossier (EU) — Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 64-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free. Price check 2026-12-21: Apivend invoice-preflight was $0.25 (402 re-read, A/B benchmark delivered); XSI $0.09 is priced lower for a narrower scope (64-rule beta subset incl. BT-151, not official EN 16931 Schematron validation; no PDF Factur-X; UK Sanctions List entity names screened since 2026-12-21) - not a like-for-like validation claim. | `POST https://api.xsi-ai.com/v1/invoice-to-pay-dossier-eu` | 0.09 | `{"xml":"<?xml version=\"1.0\" encoding=\"UTF-8\"?><Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\" xmlns:cac=\"urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2\" xmlns:cbc=\"urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2\"><cbc:CustomizationID>urn:cen.eu:en16931:2017</cbc:CustomizationID><cbc:ID>INV-2026-1250</cbc:ID><cbc:IssueDate>2026-12-15</cbc:IssueDate><cbc:DueDate>2027-01-15</cbc:DueDate><cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode><cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode><cac:AccountingSupplierParty><cac:Party><cac:PartyIdentification><cbc:ID schemeID=\"0002\">552032534</cbc:ID></cac:PartyIdentification><cac:PartyName><cbc:Name>DANONE</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Paris</cbc:CityName><cbc:PostalZone>75009</cbc:PostalZone><cac:Country><cbc:IdentificationCode>FR</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyTaxScheme><cbc:CompanyID>FR27552032534</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme><cac:PartyLegalEntity><cbc:RegistrationName>DANONE</cbc:RegistrationName><cbc:CompanyID schemeID=\"0002\">552032534</cbc:CompanyID></cac:PartyLegalEntity></cac:Party></cac:AccountingSupplierParty><cac:AccountingCustomerParty><cac:Party><cac:PartyName><cbc:Name>Customer BV</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Brussels</cbc:CityName><cbc:PostalZone>1000</cbc:PostalZone><cac:Country><cbc:IdentificationCode>BE</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyLegalEntity><cbc:RegistrationName>Customer BV</cbc:RegistrationName></cac:PartyLegalEntity></cac:Party></cac:AccountingCustomerParty><cac:PaymentMeans><cbc:PaymentMeansCode>58</cbc:PaymentMeansCode><cac:PayeeFinancialAccount><cbc:ID>FR1420041010050500013M02606</cbc:ID></cac:PayeeFinancialAccount></cac:PaymentMeans><cac:TaxTotal><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxSubtotal><cbc:TaxableAmount currencyID=\"EUR\">1041.67</cbc:TaxableAmount><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory></cac:TaxSubtotal></cac:TaxTotal><cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID=\"EUR\">1041.67</cbc:TaxExclusiveAmount><cbc:TaxInclusiveAmount currencyID=\"EUR\">1250.00</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID=\"EUR\">1250.00</cbc:PayableAmount></cac:LegalMonetaryTotal><cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:InvoicedQuantity unitCode=\"C62\">1</cbc:InvoicedQuantity><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cac:Item><cbc:Name>Services</cbc:Name><cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory></cac:Item><cac:Price><cbc:PriceAmount currencyID=\"EUR\">1041.67</cbc:PriceAmount></cac:Price></cac:InvoiceLine></Invoice>","expectedIban":"FR1420041010050500013M02606"}` |
| Supplier payment screen (EU) — One-call pre-payment supplier screen (EU), one settlement: required payment (IBAN format/length/mod-97 masked, duplicate/anomaly vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC + UK Sanctions List sanctions); optional vat (VIES), domains (RDAP 1-5), urls (URL safety 1-5); advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity. | `POST https://api.xsi-ai.com/v1/supplier-payment-screen-eu` | 0.009 | `{"payment":{"supplier_id":"acme-sas","invoice_number":"INV-2026-001","amount_cents":125000,"currency":"EUR","iban":"FR1420041010050500013M02606","expected_iban":"FR1420041010050500013M02606","supplier_country":"FR"},"company":{"name":"DANONE"},"vat":{"countryCode":"FR","vatNumber":"27552032534"},"domains":["danone.com"],"urls":["https://www.danone.com/"]}` |
| Supplier payment preflight — IBAN format/length/mod-97, optional RF checksum, duplicate fingerprint vs buyer-supplied history (max 500, not stored), amount anomaly, due-date age, decision allow/review/block; format checks only: no bank or account-holder verification, decision is not a payment authorization; allow only with expected_iban match or clean history; IBAN never re-emitted in full | `POST https://api.xsi-ai.com/v1/supplier-payment-preflight` | 0.009 | `{"supplier_id":"acme-sas","invoice_number":"INV-2026-001","amount_cents":125000,"currency":"EUR","iban":"FR1420041010050500013M02606","expected_iban":"FR1420041010050500013M02606","supplier_country":"FR"}` |
| Product feed validator — validate 1–5,000 buyer-supplied items in one call (2 MiB input, detail capped): duplicate/missing ids, title/description (description required), price/sale_price + dates, strict ISO 4217 currency, availability/condition, HTTPS links, strict GTIN, brand/identifiers, shipping/returns; ready != channel approval; landing-page price/stock not checked; not a Google/Merchant Center validator, fixes are proposals and prices are never auto-changed | `POST https://api.xsi-ai.com/v1/product-feed-validator` | 0.029 | `{"items":[{"id":"sku-001","title":"Example product","description":"Durable example product with a clear plain-text description for merchant feed submission.","price":49.99,"currency":"EUR","availability":"in_stock","condition":"new","link":"https://example.com/products/sku-001","image_link":"https://example.com/images/sku-001.jpg","gtin":"4006381333931","brand":"ExampleBrand","shipping":"5.99 EUR","returns":"30 days"}]}` |
| Token safety (Base) — contract facts for one address: not a trading signal, no safety guarantee | `POST https://api.xsi-ai.com/v1/token-safety-base` | 0.006 | `{"address":"0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"}` |
| E-invoice diagnostic (beta, 64-rule (incl. BT-151) subset, one UBL XML document) — not official Peppol/KoSIT validation; malformed XML may be billable per `GET /v1/refunds` | `POST https://api.xsi-ai.com/v1/einvoice-diagnostic` | 0.009 | `{"xml":"<complete UBL Invoice example in TOOLS>","profile":"auto"}` |

## First paid call in under 2 minutes (pre-equipped)

Pre-equipped means: Node 18+ or Python 3.9+, a wallet holding USDC on Base
(`eip155:8453`, 0.006 USDC covers the featured tools) and an x402 signer
stack. No XSI-AI account, no API key, nothing to register.

1. Free quote: `curl` unpaid (below) or `python3 verify_quotes.py` —
   HTTP 402 carries the exact amount; check it before authorizing.
2. Paid call: runnable files in `examples/` (install
   `@x402/fetch @x402/core @x402/evm viem`, set `EVM_PRIVATE_KEY` to your
   Base wallet key, run one file, e.g. `node company-verify-by-name.mjs
   "DANONE"`), or inject your `pay` callback into the cores below — the
   exact quote and price cap are asserted before `pay` runs.
3. Keep the `Idempotency-Key`: same key + same body within 24h replays the
   settled result with no second charge.
4. Verify the signed Ed25519 proof free:
   `POST https://api.xsi-ai.com/v1/verify-proof`.

Errors: HTTP 400 = invalid input, free (exception: malformed e-invoice XML
diagnostic may be billable, see `GET /v1/refunds`) · HTTP 402 = unpaid
quote, no charge yet · HTTP 503 = paused route, do not send payment ·
price-cap refusal = live quote above your cap, `pay` was never called.

## Safety rails (both cores)

Neither core signs payments or holds keys: you inject a `pay` callback from
your own x402 stack, closed over by your code and never part of any agent
tool schema. Before `pay` is ever called, the free 402 quote is asserted
exactly (listed atomic amount, scheme `exact`, network `eip155:8453`, Base
USDC asset, XSI-AI `payTo`), the per-call cap is enforced (default: the
listed price, so the 0.029 feed cap never over-authorizes a 0.006 call), and
an optional shared `Budget` aggregate cap is reserved (per process, resets
on restart, not shared across processes, charged before payment without
refund on failure/replay). `pay` must still carry its own spend cap — it
re-quotes internally when signing (quote-to-payment TOCTOU), so its cap is
the last line of defence. Every call sends an `Idempotency-Key`
(auto-generated UUID or your own) on the quote and the paid retry and
returns it; same key + same body within 24h replays the settled result
without a second charge. Signed Ed25519 proof on responses, verify free:
`POST https://api.xsi-ai.com/v1/verify-proof` (JWKS
https://api.xsi-ai.com/.well-known/jwks.json).

## Try it unpaid (free, shows the exact 402)

```bash
curl -i -X POST https://api.xsi-ai.com/v1/supplier-payment-preflight \
  -H 'Content-Type: application/json' \
  -d '{"supplier_id":"acme-sas","invoice_number":"INV-2026-001","amount_cents":125000,"currency":"EUR","iban":"FR1420041010050500013M02606","expected_iban":"FR1420041010050500013M02606","supplier_country":"FR"}'
# HTTP 402, accepts[0].amount = "9000" (0.009 USDC on Base)
python3 verify_quotes.py   # all 12 tools: exact 402 + empty-input 400, free
```

## Python (no dependencies)

[`xsi_tools.py`](xsi_tools.py) is a framework-agnostic core. It does not sign
payments: inject a `pay` callable from your x402 client stack (it receives the
402 payload and returns headers for one retry), or handle the 402 yourself.

```python
from xsi_tools import Budget, call_tool

result = call_tool(
    "supplier_payment_preflight",
    {"supplier_id": "acme-sas", "invoice_number": "INV-2026-001",
     "amount_cents": 125000, "currency": "EUR",
     "iban": "FR1420041010050500013M02606"},
    pay=my_x402_pay_callable,   # omit to surface the free 402 quote
    budget=Budget(0.20),        # optional shared aggregate cap
)
# result.status / result.body / result.idempotency_key
```

## JavaScript / TypeScript (no dependencies, Node 18+)

[`xsi-tools.mjs`](xsi-tools.mjs) — same twelve tools and safety rails, global
`fetch`, inject a `pay` callback from your x402 client stack or handle the
402 yourself:

```js
import { Budget, callTool } from "./xsi-tools.mjs";
const budget = new Budget(0.20);
const { status, body, idempotencyKey } = await callTool(
  "product_feed_validator",
  { items: [{ id: "sku-001", title: "Example product", description: "Durable example product with a clear plain-text description for merchant feed submission.", price: 49.99,
              currency: "EUR", availability: "in_stock", condition: "new",
              link: "https://example.com/products/sku-001" }] },
  { pay: myX402PayCallback, budget }); // omit pay to surface the free 402
```

Offline tests (mocked transport, zero spend):
`python3 -m unittest test_xsi_tools` (10 tests) and
`node --test examples/x402/test_xsi_tools.mjs` (5 tests).
Verified live unpaid 2026-12-22: 12/12 exact 402 amounts, empty input 400 free.

## LangChain

[`adapters.py`](adapters.py) — install the pinned framework yourself
(`pip install langchain-core==1.9.5`); exposes the same twelve tools. `pay`,
the shared budget and the cap are closed over by the factory, never part of
a tool schema; the agent only supplies `payload_json`, and results return
`idempotency_key`.

```python
from adapters import langchain_tools
tools = langchain_tools(pay=my_x402_pay_callable, budget_usdc=0.20)
# or pay=None to surface the free 402 quotes
```

CrewAI / AutoGen / LangChain typed tools also ship in the Python package
examples (`packages/x402-client-python/examples/`); AgentKit / Vercel AI SDK /
Mastra / ElizaOS / OpenAI Agents SDK adapters live in `examples/frameworks/`.

## MCP discovery (read-only, free)

Remote MCP server `https://api.xsi-ai.com/mcp` (streamable HTTP) exposes
`list_xsi_tools` and `estimate_xsi_cost` for discovery and price estimation.
Execution stays a POST x402 call on the product route above.

Cursor (`~/.cursor/mcp.json`):

```json
{"mcpServers": {"xsi-x402": {"url": "https://api.xsi-ai.com/mcp"}}}
```

VS Code (`.vscode/mcp.json`):

```json
{"servers": {"xsi-x402": {"type": "http", "url": "https://api.xsi-ai.com/mcp"}}}
```

## Repeat calls

Every response is designed for the next call: batch inputs (1–5 items on
VAT/RDAP/URL-safety at the same per-call price, up to 5,000 feed items in
one validator call), `relatedCalls`/`nextInput` hints in payloads, and stable
routes/prices — poll `list_xsi_tools` or the 402 amount to detect any change
before paying. Errors and invalid input are never charged, except the
disclosed malformed e-invoice XML diagnostic (see `GET /v1/refunds`).

Catalog: https://xsi-ai.com/llms.txt · OpenAPI priority (16 tools): https://api.xsi-ai.com/openapi-priority.json · Signed Ed25519 proof, verify free: `POST https://api.xsi-ai.com/v1/verify-proof` (JWKS https://api.xsi-ai.com/.well-known/jwks.json).
