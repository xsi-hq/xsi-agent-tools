# XSI-AI x402 tools — MCP plugin install

MCP-only plugin. It bundles no skills, commands, agents or hooks; it
registers one remote MCP server for read-only discovery and price
estimation. Execution is a paid x402 POST to the product route and requires an
x402-capable client and a Base wallet holding USDC. No account or API key is
needed for discovery. Catalogue: 832 routes = 77 products + 755 preset
configurations (presets are configurations of one engine, not distinct
products), settled in USDC on Base (eip155:8453).

## Install the MCP plugin

Codex MCP plugin install, from your shell:

```bash
codex plugin marketplace add xsi-hq/xsi-agent-tools
codex plugin add xsi-ai@xsi-ai
```

Claude Code MCP plugin install, from your shell:

```bash
claude plugin marketplace add xsi-hq/xsi-agent-tools
claude plugin install xsi-ai@xsi-ai
```

Inside a Claude Code session, the equivalents are
`/plugin marketplace add xsi-hq/xsi-agent-tools` and
`/plugin install xsi-ai@xsi-ai`.

## What the MCP server does (read-only)

Server: `https://api.xsi-ai.com/mcp` (declared in `.mcp.json` as
`xsi-ai-x402`, type `http`; the MCP plugin manifests point at that same
`.mcp.json`).

- `list_xsi_tools` — lists the 11 priority (Tier 1 non-featured) and 5
  featured tools with x402 prices, product routes and examples. It does not
  list the whole 832-route catalogue; the full catalogue is at
  https://xsi-ai.com/llms.txt and https://api.xsi-ai.com/llms-full.txt
- `estimate_xsi_cost` — estimates the exact USDC cost for a purchasable
  catalogue tool id and volume, including the five higher-ticket routes
  below. Paused products return an error and no price.

Neither tool runs a product or takes a payment.

## Higher-ticket routes (paid execution)

Prices verified live on 2026-12-21 by unpaid POST (HTTP 402 exact amount).
Always re-read the live 402 amount, asset and recipient before signing; never
transfer funds manually. Structurally invalid input (including `{}`) is
rejected free with HTTP 400 before payment, except the charged e-invoice
diagnostic noted below.

### invoice-to-pay-dossier-eu — $0.09/call (402 amount `90000`), PRIORITY #1

`POST https://api.xsi-ai.com/v1/invoice-to-pay-dossier-eu`

Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 64-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free.
Price check 2026-12-21: Apivend invoice-preflight was $0.25 (402 re-read, A/B benchmark delivered); XSI $0.09 is priced lower for a narrower scope (64-rule beta subset incl. BT-151, not official EN 16931 Schematron validation; no PDF Factur-X; UK Sanctions List entity names screened since 2026-12-21) - not a like-for-like validation claim.
Example body (official example): `{"xml":"<?xml version=\"1.0\" encoding=\"UTF-8\"?><Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\" xmlns:cac=\"urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2\" xmlns:cbc=\"urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2\"><cbc:CustomizationID>urn:cen.eu:en16931:2017</cbc:CustomizationID><cbc:ID>INV-2026-1250</cbc:ID><cbc:IssueDate>2026-12-15</cbc:IssueDate><cbc:DueDate>2027-01-15</cbc:DueDate><cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode><cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode><cac:AccountingSupplierParty><cac:Party><cac:PartyIdentification><cbc:ID schemeID=\"0002\">552032534</cbc:ID></cac:PartyIdentification><cac:PartyName><cbc:Name>DANONE</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Paris</cbc:CityName><cbc:PostalZone>75009</cbc:PostalZone><cac:Country><cbc:IdentificationCode>FR</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyTaxScheme><cbc:CompanyID>FR27552032534</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme><cac:PartyLegalEntity><cbc:RegistrationName>DANONE</cbc:RegistrationName><cbc:CompanyID schemeID=\"0002\">552032534</cbc:CompanyID></cac:PartyLegalEntity></cac:Party></cac:AccountingSupplierParty><cac:AccountingCustomerParty><cac:Party><cac:PartyName><cbc:Name>Customer BV</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Brussels</cbc:CityName><cbc:PostalZone>1000</cbc:PostalZone><cac:Country><cbc:IdentificationCode>BE</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyLegalEntity><cbc:RegistrationName>Customer BV</cbc:RegistrationName></cac:PartyLegalEntity></cac:Party></cac:AccountingCustomerParty><cac:PaymentMeans><cbc:PaymentMeansCode>58</cbc:PaymentMeansCode><cac:PayeeFinancialAccount><cbc:ID>FR1420041010050500013M02606</cbc:ID></cac:PayeeFinancialAccount></cac:PaymentMeans><cac:TaxTotal><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxSubtotal><cbc:TaxableAmount currencyID=\"EUR\">1041.67</cbc:TaxableAmount><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory></cac:TaxSubtotal></cac:TaxTotal><cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID=\"EUR\">1041.67</cbc:TaxExclusiveAmount><cbc:TaxInclusiveAmount currencyID=\"EUR\">1250.00</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID=\"EUR\">1250.00</cbc:PayableAmount></cac:LegalMonetaryTotal><cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:InvoicedQuantity unitCode=\"C62\">1</cbc:InvoicedQuantity><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cac:Item><cbc:Name>Services</cbc:Name><cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory></cac:Item><cac:Price><cbc:PriceAmount currencyID=\"EUR\">1041.67</cbc:PriceAmount></cac:Price></cac:InvoiceLine></Invoice>","expectedIban":"FR1420041010050500013M02606"}`

Skill: https://github.com/xsi-hq/xsi-agent-tools/blob/main/skills/invoice-to-pay-dossier-eu/SKILL.md

### supplier-payment-screen-eu — $0.059/call (402 amount `59000`)

`POST https://api.xsi-ai.com/v1/supplier-payment-screen-eu`

One-call pre-payment supplier screen (EU) for 1 supplier invoice, one settlement: required payment (IBAN format/length/mod-97, duplicate/anomaly vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC + UK Sanctions List sanctions); optional vat (VIES), domains (RDAP 1-5), urls (URL safety 1-5); advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity. Required: `payment` + `company`; optional: `vat`, `domains`, `urls`.
Example body (official example): `{"payment":{"supplier_id":"acme-sas","invoice_number":"INV-2026-001","amount_cents":125000,"currency":"EUR","iban":"FR1420041010050500013M02606","expected_iban":"FR1420041010050500013M02606","supplier_country":"FR"},"company":{"name":"DANONE"},"vat":{"countryCode":"FR","vatNumber":"27552032534"},"domains":["danone.com"],"urls":["https://www.danone.com/"]}`

Skill: https://github.com/xsi-hq/xsi-agent-tools/blob/main/skills/supplier-payment-screen-eu/SKILL.md

### supplier-payment-preflight lite — $0.009/call (402 amount `9000`)

`POST https://api.xsi-ai.com/v1/supplier-payment-preflight`

Preflight one buyer-supplied supplier invoice payment: IBAN format, length
and mod-97 checksum (EU27+GB/CH/NO (30 countries), IBAN masked in output, never echoed in
full), optional RF creditor reference checksum, duplicate-invoice fingerprint
and amount anomaly against buyer-supplied history (max 500, not stored, may be
incomplete), due-date age, allow/review/block decision with named reasons.
Limits: format checks only — no bank or account-holder verification; an
`allow` decision is not a payment authorization and does not prove the
account belongs to the supplier.

Skill: https://github.com/xsi-hq/xsi-agent-tools/blob/main/skills/supplier-payment-preflight/SKILL.md

### product-feed-validator — $0.03/call (402 amount `30000`)

`POST https://api.xsi-ai.com/v1/product-feed-validator`

Validate up to 5,000 buyer-supplied product-feed items in one call (JSON body
max 2 MiB, detailed results capped at 500 items with issues): duplicate or
missing ids, title, price/sale_price, currency, availability and condition
enums, HTTPS link/image_link, GTIN checksum, brand/MPN, variant, shipping and
returns, with a ready/block verdict, score and proposed fixes. Limits:
landing-page price and stock agreement is not checked (linked pages are not
fetched or compared); a `ready` verdict is not channel approval; fixes are
proposals only and prices are never auto-changed.

Skill: https://github.com/xsi-hq/xsi-agent-tools/blob/main/skills/product-feed-validator/SKILL.md

### token-safety-base — $0.02/call (402 amount `20000`)

`POST https://api.xsi-ai.com/v1/token-safety-base`

Base token contract facts for one address: pinned-block bytecode and
implementation hashes, ERC-20 metadata and core-interface selector presence,
owner and owner share of supply, proxy detection (EIP-1967 patterns only),
privileged-selector presence, flags and explicit unknowns. Limits: facts
only — not a trading signal and not a safety guarantee; honeypot/sellability,
liquidity or LP lock, holder concentration and source-code verification are
not measured; Base (chainId 8453) only.

Skill: https://github.com/xsi-hq/xsi-agent-tools/blob/main/skills/token-safety-base/SKILL.md

### einvoice-diagnostic (beta) — $0.02/call (402 amount `20000`)

`POST https://api.xsi-ai.com/v1/einvoice-diagnostic`

Beta pre-check of one UBL 2.1 or CII e-invoice XML document (max 512 KiB):
findings with rule, severity, XPath and correction, an ordered repair plan
and explicit `rules_not_evaluated`, from a documented 64-rule (incl. BT-151) subset of
EN 16931 plus XRechnung BR-DE and XML-safety checks. Limits: beta and
non-official — not full EN 16931, XRechnung, Peppol or Factur-X validation,
and passing does not prove acceptance by any access point or authority.
Malformed, DOCTYPE-bearing or non-invoice XML inside a valid envelope returns
a charged rejected diagnostic; an invalid envelope or oversize input is
rejected free (HTTP 400). Validate the XML locally before paying.

Skill: https://github.com/xsi-hq/xsi-agent-tools/blob/main/skills/einvoice-diagnostic/SKILL.md

## Paused routes

Google Ads Transparency, ad-signals and the 5 BYOK routes are paused, return
HTTP 503 and are not sold. Do not send payment for them. This plugin does not
bundle the repository `skills/` directory, so paused skills are not loaded by
installing it; use the five skill links above for the higher-ticket routes.

## Support

bilal@xsi-ai.com — include the endpoint, HTTP status, call time and Base
transaction hash if paid. Discovery: https://xsi-ai.com/llms.txt ·
https://api.xsi-ai.com/openapi-priority.json · MCP https://api.xsi-ai.com/mcp
