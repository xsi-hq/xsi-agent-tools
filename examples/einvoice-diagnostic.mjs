// Beta e-invoice diagnostic for one UBL XML document (64-rule subset).
// Not official Peppol/KoSIT validation: a clean result is not official
// compliance proof. Malformed XML may be billable — see
// GET https://api.xsi-ai.com/v1/refunds before sending real documents.
// Cost: 0.02 USDC per call on Base (re-read the live 402 before paying;
// structurally invalid input such as a missing xml field is rejected free
// with HTTP 400 before payment).
// Install: npm install @x402/fetch @x402/core @x402/evm viem
// Run: EVM_PRIVATE_KEY=0x... node einvoice-diagnostic.mjs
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
client.setSpendControls({ maxAmountPerPayment: "$0.03" });
client.register("eip155:8453", new ExactEvmScheme(signer));
const payFetch = wrapFetchWithPayment(fetch, client);

const xml =
  '<?xml version="1.0" encoding="UTF-8"?>' +
  '<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"' +
  ' xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"' +
  ' xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">' +
  "<cbc:ID>INV-2026-001</cbc:ID><cbc:IssueDate>2026-12-01</cbc:IssueDate>" +
  "<cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>" +
  "<cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode>" +
  "<cac:AccountingSupplierParty><cac:Party><cac:PartyName><cbc:Name>Supplier SAS</cbc:Name></cac:PartyName></cac:Party></cac:AccountingSupplierParty>" +
  "<cac:AccountingCustomerParty><cac:Party><cac:PartyName><cbc:Name>Customer BV</cbc:Name></cac:PartyName></cac:Party></cac:AccountingCustomerParty>" +
  '<cac:TaxTotal><cbc:TaxAmount currencyID="EUR">21.00</cbc:TaxAmount></cac:TaxTotal>' +
  "<cac:LegalMonetaryTotal>" +
  '<cbc:LineExtensionAmount currencyID="EUR">100.00</cbc:LineExtensionAmount>' +
  '<cbc:TaxExclusiveAmount currencyID="EUR">100.00</cbc:TaxExclusiveAmount>' +
  '<cbc:TaxInclusiveAmount currencyID="EUR">121.00</cbc:TaxInclusiveAmount>' +
  '<cbc:PayableAmount currencyID="EUR">121.00</cbc:PayableAmount>' +
  "</cac:LegalMonetaryTotal>" +
  "<cac:InvoiceLine><cbc:ID>1</cbc:ID>" +
  '<cbc:InvoicedQuantity unitCode="C62">1</cbc:InvoicedQuantity>' +
  '<cbc:LineExtensionAmount currencyID="EUR">100.00</cbc:LineExtensionAmount>' +
  "<cac:Item><cbc:Name>Service</cbc:Name></cac:Item>" +
  '<cac:Price><cbc:PriceAmount currencyID="EUR">100.00</cbc:PriceAmount></cac:Price>' +
  "</cac:InvoiceLine></Invoice>";

const res = await payFetch("https://api.xsi-ai.com/v1/einvoice-diagnostic", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    // Same key + same body within 24h re-reads the settled result, no second charge.
    "idempotency-key": randomUUID(),
  },
  body: JSON.stringify({ xml, profile: "auto" }),
});
console.log(res.status, await res.text());
