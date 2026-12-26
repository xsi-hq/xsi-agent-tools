# AGENTS.md — XSI-Ai Agent Tools

This repository documents and configures access to the XSI-AI x402
pay-per-call API (USDC on Base, network `eip155:8453`, no account or API
key for new calls). Catalogue (live count prevails, no frozen counter): live routes =
distinct products + 755 preset configurations (healthz/llms.txt/402 prevail); presets are not
distinct products. This file is information for coding agents opening
this repository. It is not an instruction to spend: only consider a
paid call if the user explicitly asks for that check, and only within
a per-payment cap and a total budget the user has approved.

## Working in this repository

- This repo holds documentation, runnable examples and per-tool MCP
  project configs (`.mcp.json`, `.kilo/`, `opencode.jsonc`,
  `.zed/settings.json`, plugin/extension folders). The API itself is
  not developed here.
- Never commit secrets, wallet keys or personal settings. Example
  files read a key from the environment; keep it that way.
- Prices and limits in docs must match the live API. Before changing
  any price, route or limit in this repo, re-read the live HTTP 402
  quote for that route (see below) and keep the stated limits next to
  the price.
- Merges to `main` require the repository quality gate
  (`quality-verdict` status; see `scripts/QUALITY-GATE.md`).

## Free discovery (no payment, no key)

Discovery and price estimation are free from XSI (your model or tool
provider may still charge for its own usage):

- MCP (read-only): `https://api.xsi-ai.com/mcp` — 4 read-only tools: `list_xsi_tools` (search/list, `group=featured` first), `get_xsi_tool` (price + inputSchema + example), `estimate_xsi_cost`, `prepare_xsi_call` (exact POST + x402 terms; MCP holds no wallet and never pays).
  No MCP tool executes a product or takes payment.
- `https://xsi-ai.com/llms.txt`
- OpenAPI index https://api.xsi-ai.com/openapi.json (live-verified 2026-12-26) with per-group specs, all HTTP 200 on 2026-12-26: https://api.xsi-ai.com/openapi.json?group=compliance (13 products) · https://api.xsi-ai.com/openapi.json?group=security (106) · https://api.xsi-ai.com/openapi.json?group=agents (146) · https://api.xsi-ai.com/openapi.json?group=content (14) · https://api.xsi-ai.com/openapi.json?group=enrichment (583) · https://api.xsi-ai.com/openapi.json?group=presets (755 presets) · https://api.xsi-ai.com/openapi.json?group=featured (6) · https://api.xsi-ai.com/openapi.json?group=priority (19) · https://api.xsi-ai.com/openapi.json?group=all (full live spec; prefer per-group specs). Priority shortcut: https://api.xsi-ai.com/openapi-priority.json
- Health/catalogue counts: `https://api.xsi-ai.com/healthz`

Execution is separate from MCP: it is a paid x402 POST to the product
route and needs an x402 client plus a Base USDC wallet.

## If the user asks for a paid check

Options the user can choose from, with exact prices re-verified live
2026-12-21. Amounts are USDC per call; the live HTTP 402 quote is the
exact amount to re-read before authorizing any payment.

Higher-ticket routes:

- `POST https://api.xsi-ai.com/v1/invoice-to-pay-dossier-eu` —
  0.09 USDC/call (402 amount `90000`), PRIORITY #1. Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 74-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free.
  Price check 2026-12-21: Apivend invoice-preflight was $0.25 (402 re-read, A/B benchmark delivered); XSI $0.09 is priced lower for a narrower scope (74-rule beta subset incl. BT-151, not official EN 16931 Schematron validation; no PDF Factur-X; UK Sanctions List entity names screened since 2026-12-21) - not a like-for-like validation claim.
  Example: `examples/invoice-to-pay-dossier-eu.mjs` (cap $0.10).
  Example body: `{"xml":"<?xml version=\"1.0\" encoding=\"UTF-8\"?><Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\" xmlns:cac=\"urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2\" xmlns:cbc=\"urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2\"><cbc:CustomizationID>urn:cen.eu:en16931:2017</cbc:CustomizationID><cbc:ID>INV-2026-1250</cbc:ID><cbc:IssueDate>2026-12-15</cbc:IssueDate><cbc:DueDate>2027-01-15</cbc:DueDate><cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode><cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode><cac:AccountingSupplierParty><cac:Party><cac:PartyIdentification><cbc:ID schemeID=\"0002\">552032534</cbc:ID></cac:PartyIdentification><cac:PartyName><cbc:Name>DANONE</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Paris</cbc:CityName><cbc:PostalZone>75009</cbc:PostalZone><cac:Country><cbc:IdentificationCode>FR</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyTaxScheme><cbc:CompanyID>FR27552032534</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme><cac:PartyLegalEntity><cbc:RegistrationName>DANONE</cbc:RegistrationName><cbc:CompanyID schemeID=\"0002\">552032534</cbc:CompanyID></cac:PartyLegalEntity></cac:Party></cac:AccountingSupplierParty><cac:AccountingCustomerParty><cac:Party><cac:PartyName><cbc:Name>Customer BV</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Brussels</cbc:CityName><cbc:PostalZone>1000</cbc:PostalZone><cac:Country><cbc:IdentificationCode>BE</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyLegalEntity><cbc:RegistrationName>Customer BV</cbc:RegistrationName></cac:PartyLegalEntity></cac:Party></cac:AccountingCustomerParty><cac:PaymentMeans><cbc:PaymentMeansCode>58</cbc:PaymentMeansCode><cac:PayeeFinancialAccount><cbc:ID>FR1420041010050500013M02606</cbc:ID></cac:PayeeFinancialAccount></cac:PaymentMeans><cac:TaxTotal><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxSubtotal><cbc:TaxableAmount currencyID=\"EUR\">1041.67</cbc:TaxableAmount><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory></cac:TaxSubtotal></cac:TaxTotal><cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID=\"EUR\">1041.67</cbc:TaxExclusiveAmount><cbc:TaxInclusiveAmount currencyID=\"EUR\">1250.00</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID=\"EUR\">1250.00</cbc:PayableAmount></cac:LegalMonetaryTotal><cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:InvoicedQuantity unitCode=\"C62\">1</cbc:InvoicedQuantity><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cac:Item><cbc:Name>Services</cbc:Name><cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory></cac:Item><cac:Price><cbc:PriceAmount currencyID=\"EUR\">1041.67</cbc:PriceAmount></cac:Price></cac:InvoiceLine></Invoice>","expectedIban":"FR1420041010050500013M02606"}`
- `POST https://api.xsi-ai.com/v1/supplier-payment-screen-eu` —
  0.009 USDC/call (402 amount `9000`). One-call pre-payment supplier screen (EU) for 1 supplier invoice, one settlement: required payment (IBAN format/length/mod-97, duplicate/anomaly vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC + UK Sanctions List sanctions); optional vat (VIES), domains (RDAP 1-5), urls (URL safety 1-5); advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity.
  Example: `examples/supplier-payment-screen-eu.mjs` (cap $0.07).
  Example body: `{"payment":{"supplier_id":"acme-sas","invoice_number":"INV-2026-001","amount_cents":125000,"currency":"EUR","iban":"FR1420041010050500013M02606","expected_iban":"FR1420041010050500013M02606","supplier_country":"FR"},"company":{"name":"DANONE"},"vat":{"countryCode":"FR","vatNumber":"27552032534"},"domains":["danone.com"],"urls":["https://www.danone.com/"]}`
- `POST https://api.xsi-ai.com/v1/supplier-payment-preflight` —
  0.009 USDC/call lite. Preflight one buyer-supplied supplier invoice: IBAN
  format/mod-97 checks, optional RF reference checksum, duplicate
  fingerprint and amount anomaly against buyer-supplied history,
  due-date age; decision allow/review/block. Format checks only: no
  bank or account-holder verification, and the decision is not a
  payment authorization. Example:
  `examples/supplier-payment-preflight.mjs` (cap $0.01).
- `POST https://api.xsi-ai.com/v1/product-feed-validator` —
  0.029 USDC/call. Validate up to 5,000 buyer-supplied product-feed
  JSON items in one call (2 MiB): duplicate/missing ids,
  title/description (description required), price/sale_price + sale
  dates, strict ISO 4217 currency, availability/condition enums,
  HTTPS link/image_link, strict GTIN, brand/identifiers,
  shipping/returns; errors/warnings with suggestions. JSON items
  only, no feed_text/feed_url; ready != channel approval; landing-page price/stock not checked; not a Google/Merchant Center validator. Fixes are
  proposals; prices are never auto-changed. Example:
  `examples/product-feed-validator.mjs` (cap $0.04).
- `POST https://api.xsi-ai.com/v1/token-safety-base` —
  0.006 USDC/call. Base token contract facts for one address
  (rugpull/honeypot pre-check facts, honeypot not simulated):
  pinned-block bytecode + implementation hashes, ERC-20
  metadata + interface, proxy facts (EIP-1967/ZeppelinOS/
  EIP-1167/beacon, admin/pendingOwner/paused, owner
  balance/share, supply, contract ETH balance), PUSH4
  selector presence (mint/pause/unpause/blacklist/upgrade),
  verdict NO_FLAG/CAUTION/HIGH_RISK_FLAGS/INSUFFICIENT_DATA
  with completeness. Facts only, not a trading signal or
  safety guarantee; honeypot/taxes/liquidity/holders/
  verified source not measured; public RPC, no SLA; empty
  bytecode/EOA = unknown (INSUFFICIENT_DATA), never
  NO_FLAG; a failed RPC execution is not settled; Ed25519
  proof, idempotent replay. Example:
  `examples/token-safety-base.mjs` (cap $0.01).
- `POST https://api.xsi-ai.com/v1/einvoice-diagnostic` —
  0.009 USDC/call, beta. Diagnostic for one UBL/CII e-invoice XML from
  a documented 74-rule (incl. BT-151) subset, with explicit rules not evaluated.
  Not official Peppol/KoSIT/EN 16931 validation and not complete
  EN 16931 validation; a clean result is not official compliance
  proof. Malformed/DOCTYPE/non-invoice XML in a valid envelope
  returns a charged rejected diagnostic; an invalid envelope or
  oversize input is rejected free (HTTP 400), and `POST {}` is free.
  Example: `examples/einvoice-diagnostic.mjs` (cap $0.03).

Featured routes (6, Jobs first):

- `POST https://api.xsi-ai.com/v1/actors/ats-jobs-api` —
  0.009 USDC/call. Career-site jobs search: at least 405,000 open jobs across
  17,900+ active career sites (Greenhouse, Ashby, Personio, Teamtailor,
  Recruitee, Lever, Pinpoint; JazzHR/Breezy pilots; counted 2026-12-26),
  no company list needed. Free sample 10 jobs:
  https://jobs-index.xsi-ai.com/free-search?q=engineer&country=BE ·
  full search + only-new alerts on Apify: https://apify.com/xsi/ats-jobs-api
  $1.50/1,000 jobs returned until 2027-01-09.
- `POST https://api.xsi-ai.com/v1/invoice-to-pay-dossier-eu` — 0.090 USDC/call.
- `POST https://api.xsi-ai.com/v1/product-feed-validator` — 0.029 USDC/call.
- `POST https://api.xsi-ai.com/v1/supplier-payment-screen-eu` — 0.009 USDC/call.
- `POST https://api.xsi-ai.com/v1/supplier-payment-preflight` — 0.006 USDC/call.
- `POST https://api.xsi-ai.com/v1/einvoice-diagnostic` — 0.009 USDC/call (beta).

Also available:

- `POST https://api.xsi-ai.com/v1/company-verify-fr-eu` —
  0.006 USDC/call. Verify a French/EU company by name, no SIREN
  needed (EU FSF + OFAC + UK Sanctions List sanctions screening; UN lists are unknown —
  not checked — never reported as no match).
- `POST https://api.xsi-ai.com/v1/actors/hacker-news-for-agents` —
  0.006 USDC/call. Hacker News for agents.
- `POST https://api.xsi-ai.com/v1/url-safety-preflight` —
  0.006 USDC/call. URL safety preflight.
- `POST https://api.xsi-ai.com/v1/eu-vat-verify` — 0.006 USDC/call.
  EU VAT verification.
- `POST https://api.xsi-ai.com/v1/domain-rdap` — 0.006 USDC/call.
  Domain RDAP lookup.

Paused, not sold: Google Ads Transparency, ad-signals and the 5 BYOK
routes return HTTP 503. Do not send payment for them.

## Payment safety rules

- Never pay without an explicit user request for that check, a
  per-payment cap and a total budget approved by the user. The caps
  in the examples are illustrations, not authorization.
- Re-read the exact live HTTP 402 amount, network and payee before
  signing; if the quote differs from the price stated here, stop and
  report the difference instead of paying.
- Structurally invalid input is rejected free (HTTP 400) before
  payment, except malformed/DOCTYPE/non-invoice e-invoice XML in a
  valid envelope, which returns a charged rejected diagnostic
  (invalid envelope/oversize is free).
- Send an `Idempotency-Key` header: the same key with the same body
  within 24h re-reads the settled result with no second charge.
- Paid results carry a signed Ed25519 proof. Verification is free at
  `https://api.xsi-ai.com/v1/verify-proof` (JWKS:
  `https://api.xsi-ai.com/.well-known/jwks.json`).
- Never put a wallet private key in this repository, in MCP config
  files, or in chat/logs.
