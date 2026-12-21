// Invoice-to-pay dossier (EU): advisory allow/review/block before paying
// 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB), one settlement:
// deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) +
// 64-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names;
// UN unknown, not checked) + VIES + XML-to-payment cross-checks
// (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review).
// Not KYB, not onboarding, not a payment authorization, not an official
// EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and
// invalid envelope are rejected free (400) before payment; any attempted
// section failure/partial is not settled, retry free.
// Cost: 0.09 USDC per call on Base (re-read the live 402 before paying).
// Install: npm install @x402/fetch @x402/core @x402/evm viem
// Run: EVM_PRIVATE_KEY=0x... node invoice-to-pay-dossier-eu.mjs
import { wrapFetchWithPayment } from "@x402/fetch";
import { x402Client } from "@x402/core/client";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";
import { randomUUID } from "node:crypto";

if (!process.env.EVM_PRIVATE_KEY) {
  console.error("Set EVM_PRIVATE_KEY to a Base wallet holding a little USDC.");
  process.exit(1);
}
const signer = privateKeyToAccount(process.env.EVM_PRIVATE_KEY);
const client = new x402Client();
client.setSpendControls({ maxAmountPerPayment: "$0.10" });
client.register("eip155:8453", new ExactEvmScheme(signer));
const payFetch = wrapFetchWithPayment(fetch, client);

// Official example invoice (DANONE, 1,250 EUR); replace with your XML.
const xml =
  "<?xml version=\"1.0\" encoding=\"UTF-8\"?><Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\" " +
  "xmlns:cac=\"urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2\" xmlns:cbc=\"urn:oasis:name" +
  "s:specification:ubl:schema:xsd:CommonBasicComponents-2\"><cbc:CustomizationID>urn:cen.eu:en16931:2017</cbc:Cust" +
  "omizationID><cbc:ID>INV-2026-1250</cbc:ID><cbc:IssueDate>2026-12-15</cbc:IssueDate><cbc:DueDate>2027-01-15</cb" +
  "c:DueDate><cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode><cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCod" +
  "e><cac:AccountingSupplierParty><cac:Party><cac:PartyIdentification><cbc:ID schemeID=\"0002\">552032534</cbc:ID><" +
  "/cac:PartyIdentification><cac:PartyName><cbc:Name>DANONE</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:Cit" +
  "yName>Paris</cbc:CityName><cbc:PostalZone>75009</cbc:PostalZone><cac:Country><cbc:IdentificationCode>FR</cbc:I" +
  "dentificationCode></cac:Country></cac:PostalAddress><cac:PartyTaxScheme><cbc:CompanyID>FR27552032534</cbc:Comp" +
  "anyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme><cac:PartyLegalEntity><cbc:Regis" +
  "trationName>DANONE</cbc:RegistrationName><cbc:CompanyID schemeID=\"0002\">552032534</cbc:CompanyID></cac:PartyLe" +
  "galEntity></cac:Party></cac:AccountingSupplierParty><cac:AccountingCustomerParty><cac:Party><cac:PartyName><cb" +
  "c:Name>Customer BV</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Brussels</cbc:CityName><cbc:Post" +
  "alZone>1000</cbc:PostalZone><cac:Country><cbc:IdentificationCode>BE</cbc:IdentificationCode></cac:Country></ca" +
  "c:PostalAddress><cac:PartyLegalEntity><cbc:RegistrationName>Customer BV</cbc:RegistrationName></cac:PartyLegal" +
  "Entity></cac:Party></cac:AccountingCustomerParty><cac:PaymentMeans><cbc:PaymentMeansCode>58</cbc:PaymentMeansC" +
  "ode><cac:PayeeFinancialAccount><cbc:ID>FR1420041010050500013M02606</cbc:ID></cac:PayeeFinancialAccount></cac:P" +
  "aymentMeans><cac:TaxTotal><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxSubtotal><cbc:TaxableA" +
  "mount currencyID=\"EUR\">1041.67</cbc:TaxableAmount><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:T" +
  "axCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme><" +
  "/cac:TaxCategory></cac:TaxSubtotal></cac:TaxTotal><cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID=" +
  "\"EUR\">1041.67</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID=\"EUR\">1041.67</cbc:TaxExclusiveAmoun" +
  "t><cbc:TaxInclusiveAmount currencyID=\"EUR\">1250.00</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID=\"EUR\"" +
  ">1250.00</cbc:PayableAmount></cac:LegalMonetaryTotal><cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:InvoicedQuantity " +
  "unitCode=\"C62\">1</cbc:InvoicedQuantity><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmo" +
  "unt><cac:Item><cbc:Name>Services</cbc:Name><cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory></cac:Item><cac:Price><cbc:PriceAmount currencyID=\"EUR\">1041.67</cb" +
  "c:PriceAmount></cac:Price></cac:InvoiceLine></Invoice>";

const res = await payFetch("https://api.xsi-ai.com/v1/invoice-to-pay-dossier-eu", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    // Same key + same body within 24h re-reads the settled result, no second charge.
    "idempotency-key": randomUUID(),
  },
  body: JSON.stringify({ xml, expectedIban: "FR1420041010050500013M02606", expectedAmount: 1250, expectedCurrency: "EUR" }),
});
console.log(res.status, await res.text());
