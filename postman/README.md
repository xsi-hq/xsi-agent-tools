# XSI-AI x402 APIs — Postman collection

Importable Postman collection (schema v2.1) for the XSI-AI featured,
higher-ticket and batch APIs: [`xsi-ai-x402.postman_collection.json`](xsi-ai-x402.postman_collection.json).

XSI-AI sells pay-per-call APIs for AI agents **only via x402 (USDC on Base,
`eip155:8453`)**. There is no account, no API key and **no
secret header** — do not add one.

## Import and run (free, nothing is charged)

1. In Postman: **Import** → select `xsi-ai-x402.postman_collection.json`
   (or paste its raw GitHub URL).
2. The collection variable `baseUrl` defaults to `https://api.xsi-ai.com`.
3. Send any request, or run the whole collection with the Collection Runner.

Every POST in this collection is sent **without a payment signature**, so a
valid body returns a free **HTTP 402 quote** — exact `amount` (micro-USDC),
`asset`, `network` and `payTo` — and charges nothing. The embedded Postman
tests assert the 402 status, the exact amount, the USDC asset
(`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`) and the Base network
(`eip155:8453`, scheme `exact`). Invalid input, including `{}`, is rejected
free with **HTTP 400** before payment (exception: malformed e-invoice XML
may be billable as a rejected diagnostic per `GET /v1/refunds`; invalid
envelope/oversize is free); a failed execution is not settled.

## Routes and exact prices

Start with company verification **by company name — no SIREN needed**
(example body `{"name": "DANONE"}`). UN sanctions lists are
**unknown / not checked**, never reported as `no_match`.

| Route | Price | Example body |
| --- | --- | --- |
| `POST /v1/company-verify-fr-eu` | $0.006 | `{"name":"DANONE"}` (no SIREN) |
| `POST /v1/actors/hacker-news-for-agents` | $0.006 | `{"input":{"source":"top","maxItems":5,"includeComments":true,"maxCommentsPerStory":20}}` |
| `POST /v1/url-safety-preflight` (1–5 URLs) | $0.006 | `{"urls":["http://github.com"]}` |
| `POST /v1/eu-vat-verify` (1–5 ids) | $0.006 | `{"countryCode":"FR","vatNumber":"27552032534"}` |
| `POST /v1/domain-rdap` (1–5 domains) | $0.006 | `{"domains":["example.com","cloudflare.com","example.fr"]}` |
| `POST /v1/invoice-to-pay-dossier-eu` | $0.09 | `{"xml":"<?xml version=\"1.0\" encoding=\"UTF-8\"?><Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\" xmlns:cac=\"urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2\" xmlns:cbc=\"urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2\"><cbc:CustomizationID>urn:cen.eu:en16931:2017</cbc:CustomizationID><cbc:ID>INV-2026-1250</cbc:ID><cbc:IssueDate>2026-12-15</cbc:IssueDate><cbc:DueDate>2027-01-15</cbc:DueDate><cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode><cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode><cac:AccountingSupplierParty><cac:Party><cac:PartyIdentification><cbc:ID schemeID=\"0002\">552032534</cbc:ID></cac:PartyIdentification><cac:PartyName><cbc:Name>DANONE</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Paris</cbc:CityName><cbc:PostalZone>75009</cbc:PostalZone><cac:Country><cbc:IdentificationCode>FR</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyTaxScheme><cbc:CompanyID>FR27552032534</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme><cac:PartyLegalEntity><cbc:RegistrationName>DANONE</cbc:RegistrationName><cbc:CompanyID schemeID=\"0002\">552032534</cbc:CompanyID></cac:PartyLegalEntity></cac:Party></cac:AccountingSupplierParty><cac:AccountingCustomerParty><cac:Party><cac:PartyName><cbc:Name>Customer BV</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Brussels</cbc:CityName><cbc:PostalZone>1000</cbc:PostalZone><cac:Country><cbc:IdentificationCode>BE</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyLegalEntity><cbc:RegistrationName>Customer BV</cbc:RegistrationName></cac:PartyLegalEntity></cac:Party></cac:AccountingCustomerParty><cac:PaymentMeans><cbc:PaymentMeansCode>58</cbc:PaymentMeansCode><cac:PayeeFinancialAccount><cbc:ID>FR1420041010050500013M02606</cbc:ID></cac:PayeeFinancialAccount></cac:PaymentMeans><cac:TaxTotal><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxSubtotal><cbc:TaxableAmount currencyID=\"EUR\">1041.67</cbc:TaxableAmount><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory></cac:TaxSubtotal></cac:TaxTotal><cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID=\"EUR\">1041.67</cbc:TaxExclusiveAmount><cbc:TaxInclusiveAmount currencyID=\"EUR\">1250.00</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID=\"EUR\">1250.00</cbc:PayableAmount></cac:LegalMonetaryTotal><cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:InvoicedQuantity unitCode=\"C62\">1</cbc:InvoicedQuantity><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cac:Item><cbc:Name>Services</cbc:Name><cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory></cac:Item><cac:Price><cbc:PriceAmount currencyID=\"EUR\">1041.67</cbc:PriceAmount></cac:Price></cac:InvoiceLine></Invoice>","expectedIban":"FR1420041010050500013M02606"}` |
| `POST /v1/supplier-payment-screen-eu` | $0.059 | `{"payment":{"supplier_id":"acme-sas","invoice_number":"INV-2026-001","amount_cents":125000,"currency":"EUR","iban":"FR1420041010050500013M02606","expected_iban":"FR1420041010050500013M02606","supplier_country":"FR"},"company":{"name":"DANONE"},"vat":{"countryCode":"FR","vatNumber":"27552032534"},"domains":["danone.com"],"urls":["https://www.danone.com/"]}` |
| `POST /v1/supplier-payment-preflight` | $0.009 | `{"supplier_id":"acme-sas","invoice_number":"INV-2026-001","amount_cents":125000,"currency":"EUR","iban":"FR1420041010050500013M02606","expected_iban":"FR1420041010050500013M02606","supplier_country":"FR"}` |
| `POST /v1/product-feed-validator` (up to 5000 items) | $0.03 | `{"items":[{"id":"sku-001","title":"Example product","description":"Durable example product with a clear plain-text description for merchant feed submission.","price":49.99,"currency":"EUR","availability":"in_stock","condition":"new","link":"https://example.com/products/sku-001","image_link":"https://example.com/images/sku-001.jpg","gtin":"4006381333931","brand":"ExampleBrand","shipping":"5.99 EUR","returns":"30 days"}]}` |
| `POST /v1/token-safety-base` | $0.006 | `{"address":"0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"}` |
| `POST /v1/einvoice-diagnostic` (beta) | $0.02 | `{"xml":"<complete UBL Invoice example in the collection>"}` |
| `POST /v1/export-qa-batch` (1–10 jobs, 100 records max) | $0.015 | `{"jobs":[{"preset":"tool-crm-deal-pipeline-export-qa","records":[{...}]}]}` |
| `POST /v1/actors/prompt-injection-scanner-batch-20` (1–20 URLs) | $0.015 | `{"input":{"urls":["https://example.com/"],"includeCleanedText":true}}` |
| `POST /v1/url-safety-batch-25` (1–25 URLs) | $0.012 | `{"urls":["https://example.com"]}` |
| `POST /v1/agent-readiness-batch-10` (1–10 URLs) | $0.008 | `{"urls":["https://example.com/"]}` |

Higher-ticket bounds: invoice-to-pay-dossier-eu: Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 64-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free. Price check 2026-12-21: Apivend invoice-preflight was $0.25 (402 re-read, A/B benchmark delivered); XSI $0.09 is priced lower for a narrower scope (64-rule beta subset incl. BT-151, not official EN 16931 Schematron validation; no PDF Factur-X; UK Sanctions List entity names screened since 2026-12-21) - not a like-for-like validation claim. supplier-payment-screen-eu is advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity. supplier-payment-preflight is format checks only (no
bank or account-holder verification; the allow/review/block decision is not a
payment authorization). product-feed-validator checks buyer-supplied items
only; a `ready` verdict is not channel approval. token-safety-base returns
contract facts only, not a trading signal or safety guarantee.
einvoice-diagnostic is a beta diagnostic (64-rule (incl. BT-151) subset), not official
Peppol/KoSIT validation; malformed XML may be billable per `GET /v1/refunds`.

Batch routes are one settlement for the whole batch. Full catalog (832 routes
= 77 products + 755 export-QA presets): <https://api.xsi-ai.com/llms.txt>.

**Paused, not sold:** Google Ads transparency and BYOK routes are paused
pending source-rights review, return HTTP 503, and are intentionally absent
from this collection (no price).

## Paying for a call (from code, never from Postman)

Never put a wallet private key in Postman. To buy a call, use an x402 client
in your own code, for example `@x402/fetch`:

```ts
import { wrapFetchWithPayment, x402Client } from "@x402/fetch";
import { ExactEvmScheme } from "@x402/evm";
import { privateKeyToAccount } from "viem/accounts";

// Your signer stays in your own environment (env var / KMS), never in Postman.
const signer = privateKeyToAccount(process.env.EVM_PRIVATE_KEY as `0x${string}`);
const client = new x402Client().register("eip155:8453", new ExactEvmScheme(signer));
const fetchWithPayment = wrapFetchWithPayment(fetch, client);

const res = await fetchWithPayment("https://api.xsi-ai.com/v1/company-verify-fr-eu", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    // Stable per logical call: a replay returns the stored result, no double debit.
    "Idempotency-Key": crypto.randomUUID(),
  },
  body: JSON.stringify({ name: "DANONE" }), // by name, no SIREN needed
});
const result = await res.json();
```

Before signing, always re-read the live 402 requirements (amount, asset,
network, `payTo`) and cap the amount your client will accept — the prices
above are the current quotes, the live 402 is the contract. Settlement happens
only on a successful result; invalid input is rejected free (400) and is never
settled (malformed e-invoice XML exception above).

## Verify the signed proof (free)

Each paid result carries a signed Ed25519 proof. Verify it for free:

- `POST https://api.xsi-ai.com/v1/verify-proof` with the proof object returned
  with the result (fields `alg=EdDSA`, `kid`, `request_id`, `route`, `status`,
  `timestamp_utc`, `engine_version`, `tx_hash`, `input_sha256`,
  `output_sha256`, `signature_ed25519`).
- Public keys: `GET https://api.xsi-ai.com/.well-known/jwks.json`
  (kid `xsi-proof-2026-12-19-v1`).

Both checks are in the collection's "Free checks" folder.

## Re-verify the quotes without Postman

```bash
python3 postman/verify-quotes.py
```

This reads the collection, sends each of the 14 quote requests unsigned, and
asserts HTTP 402 with the exact amount, USDC asset and Base network, plus
HTTP 400 for an empty `{}` body on each route. It signs nothing and spends
nothing.

Support: bilal@xsi-ai.com · Website: <https://xsi-ai.com>
