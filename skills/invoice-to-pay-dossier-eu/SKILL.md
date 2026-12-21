---
name: invoice-to-pay-dossier-eu
description: "Decide whether to pay one buyer-supplied EU e-invoice (UBL/CII XML, max 512 KiB) in one x402 settlement: deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals), 64-rule (incl. BT-151) beta e-invoice diagnostic, company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked), VIES, and XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review), with advisory allow/review/block. Use when an agent or accounts-payable workflow is about to pay an e-invoice it received. Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator; malformed/DOCTYPE/non-invoice XML is rejected free (400) before payment."
license: MIT
compatibility: Needs an x402-capable HTTP client and a Base wallet holding USDC. No account, API key or subscription.
metadata:
  publisher: xsi
  endpoint: https://api.xsi-ai.com/v1/invoice-to-pay-dossier-eu
  pricing-checked: "2026-12-21 Europe/Brussels"
---

# Invoice-to-Pay Dossier (EU) (x402)

Pay-per-call API by XSI-AI, sold only via x402 (USDC on Base, eip155:8453).
Endpoint: `POST https://api.xsi-ai.com/v1/invoice-to-pay-dossier-eu`
Price read live on 2026-12-21: **$0.09 per invoice**, one settlement
(HTTP 402 amount `90000` micro-USDC), PRIORITY #1. Always re-read the
live 402 amount, asset and recipient before authorizing a payment;
never transfer funds manually.

Price check 2026-12-21: Apivend invoice-preflight was $0.25 (402 re-read, A/B benchmark delivered); XSI $0.09 is priced lower for a narrower scope (64-rule beta subset incl. BT-151, not official EN 16931 Schematron validation; no PDF Factur-X; UK Sanctions List entity names screened since 2026-12-21) - not a like-for-like validation claim.

## When to use it

- An agent or accounts-payable workflow received one UBL/CII e-invoice
  XML and wants extraction, a beta e-invoice diagnostic, supplier
  company/sanctions/VIES signals and XML-to-payment cross-checks in
  one call before paying.
- A named advisory allow/review/block decision with reasons, per-section
  evidence and explicit unknowns is needed before a human or a payment
  tool acts. Pass `expectedIban` (the IBAN you expect to pay) to get a
  `block` on mismatch with the IBAN printed in the XML.

## When not to use it

- You need KYB, onboarding/AML compliance or a payment authorization:
  this is advisory pre-payment signals only. An `allow` decision does
  not prove the supplier is legitimate or that the account belongs to it.
- You need official EN 16931/Peppol/Factur-X validation: the diagnostic
  is a documented 64-rule (incl. BT-151) beta subset, not an official validator, and
  PDF Factur-X is not parsed.
- You need UN sanctions: sanctions screening is EU FSF + OFAC + UK Sanctions List entity names
  only; UN is unknown/not checked and UK sanctions are not checked.

## How to call it

1. POST the JSON body unpaid first. `xml` (UBL/CII string, max 512 KiB)
   is required; `expectedIban` (trusted, required for `allow`; absent = `review`),
   `expectedAmount`/`expectedCurrency` (mismatch = `block`),
   `supplierCountry`, `domains` (1-5) and `urls` (1-5) are optional.
   IBAN coverage EU27+GB/CH/NO. Invalid input (including `{}`),
   malformed/DOCTYPE/non-invoice XML and oversize are rejected free
   with HTTP 400 before payment.
2. A valid unpaid POST returns HTTP 402 with the exact amount, asset,
   network and recipient. Check the amount is `90000` (or stop and
   re-read the current price if it differs) before signing.
3. Retry the same POST with the x402 payment and a private
   `Idempotency-Key` (16-128 characters). Reusing the same key with the
   same route and identical body within 24h returns the settled result
   without a second charge. A section failure or partial section is
   not settled; retry free.

Example body (official example):

```json
{"xml":"<?xml version=\"1.0\" encoding=\"UTF-8\"?><Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\" xmlns:cac=\"urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2\" xmlns:cbc=\"urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2\"><cbc:CustomizationID>urn:cen.eu:en16931:2017</cbc:CustomizationID><cbc:ID>INV-2026-1250</cbc:ID><cbc:IssueDate>2026-12-15</cbc:IssueDate><cbc:DueDate>2027-01-15</cbc:DueDate><cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode><cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode><cac:AccountingSupplierParty><cac:Party><cac:PartyIdentification><cbc:ID schemeID=\"0002\">552032534</cbc:ID></cac:PartyIdentification><cac:PartyName><cbc:Name>DANONE</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Paris</cbc:CityName><cbc:PostalZone>75009</cbc:PostalZone><cac:Country><cbc:IdentificationCode>FR</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyTaxScheme><cbc:CompanyID>FR27552032534</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme><cac:PartyLegalEntity><cbc:RegistrationName>DANONE</cbc:RegistrationName><cbc:CompanyID schemeID=\"0002\">552032534</cbc:CompanyID></cac:PartyLegalEntity></cac:Party></cac:AccountingSupplierParty><cac:AccountingCustomerParty><cac:Party><cac:PartyName><cbc:Name>Customer BV</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Brussels</cbc:CityName><cbc:PostalZone>1000</cbc:PostalZone><cac:Country><cbc:IdentificationCode>BE</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyLegalEntity><cbc:RegistrationName>Customer BV</cbc:RegistrationName></cac:PartyLegalEntity></cac:Party></cac:AccountingCustomerParty><cac:PaymentMeans><cbc:PaymentMeansCode>58</cbc:PaymentMeansCode><cac:PayeeFinancialAccount><cbc:ID>FR1420041010050500013M02606</cbc:ID></cac:PayeeFinancialAccount></cac:PaymentMeans><cac:TaxTotal><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxSubtotal><cbc:TaxableAmount currencyID=\"EUR\">1041.67</cbc:TaxableAmount><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory></cac:TaxSubtotal></cac:TaxTotal><cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID=\"EUR\">1041.67</cbc:TaxExclusiveAmount><cbc:TaxInclusiveAmount currencyID=\"EUR\">1250.00</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID=\"EUR\">1250.00</cbc:PayableAmount></cac:LegalMonetaryTotal><cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:InvoicedQuantity unitCode=\"C62\">1</cbc:InvoicedQuantity><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cac:Item><cbc:Name>Services</cbc:Name><cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory></cac:Item><cac:Price><cbc:PriceAmount currencyID=\"EUR\">1041.67</cbc:PriceAmount></cac:Price></cac:InvoiceLine></Invoice>","expectedIban":"FR1420041010050500013M02606","expectedAmount":1250,"expectedCurrency":"EUR"}
```

Runnable example with a spend cap:
https://github.com/xsi-hq/xsi-agent-tools/blob/main/examples/invoice-to-pay-dossier-eu.mjs

## Limits

- Advisory only: not KYB, not onboarding, never a payment authorization.
- Not an official EN 16931/Peppol validator (64-rule (incl. BT-151) beta subset);
  no PDF Factur-X parsing.
- Sanctions screening is EU FSF + OFAC + UK Sanctions List (entity names/aliases, homonym = review); UN sanctions are unknown
  and UK sanctions are not checked. A printed identifier that is absent
  (identity/VAT/IBAN) is a named finding with `review`, never `allow`.
- IBAN is masked in output, never echoed in full; no bank or
  account-holder verification. `allow` only on trusted `expectedIban`
  match; without it the decision is `review` (ownership unverified).
- Prices can change: the live HTTP 402 amount is authoritative.

Support: bilal@xsi-ai.com (include endpoint, HTTP status, call time and
Base transaction hash if paid). Catalogue: https://xsi-ai.com/llms.txt
