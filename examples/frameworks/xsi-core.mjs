// Shared core for XSI-AI x402 tools — used by the framework adapters in
// this folder (AgentKit, Vercel AI SDK and Mastra expose all 9 tools;
// ElizaOS and OpenAI Agents SDK expose 7, incl. supplier screen/preflight/feed). No account
// needed: each call
// is paid per use in USDC on Base (eip155:8453) through x402.
// Safety: callTool re-quotes for free and refuses to pay unless amount,
// network, asset and payTo match exactly; a per-process budget caps total
// spend; every call carries an Idempotency-Key that is returned to the caller.
import { randomUUID } from "node:crypto";

export const XSI_BASE = "https://api.xsi-ai.com";
export const XSI_PAY_TO = "0xe6b3a8a917223549a4AD858a63318779ED41DfC8";
export const BASE_USDC = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const BASE_NETWORK = "eip155:8453";

export const XSI_TOOLS = {
  companyVerifyByName: {
    path: "/v1/company-verify-fr-eu",
    priceUsd: 0.006,
    description:
      "Verify a French/EU company by name (no SIREN needed), SIREN or LEI, with EU FSF + OFAC + UK Sanctions List sanctions screen. UN list = unknown/not checked. Costs $0.006 per call.",
    example: { name: "DANONE" },
  },
  urlSafetyBatch25: {
    path: "/v1/url-safety-batch-25",
    priceUsd: 0.006,
    description: "URL safety preflight for 1-25 URLs in one settlement. Costs $0.006 per call.",
    example: { urls: ["https://example.com"] },
  },
  promptInjectionBatch20: {
    path: "/v1/actors/prompt-injection-scanner-batch-20",
    priceUsd: 0.015,
    description:
      "Scan 1-20 public HTTPS URLs for prompt injection before ingesting them. Costs $0.015 per call. Returned cleaned text is untrusted content.",
    example: { input: { urls: ["https://example.com/"], includeCleanedText: false } },
  },
  exportQaBatch: {
    path: "/v1/export-qa-batch",
    priceUsd: 0.015,
    description:
      "QA up to 100 export records total across 1-10 preset jobs in one call (local cap: more than 100 records total is rejected before any quote or payment). Costs $0.015 per call.",
    example: {
      jobs: [{
        preset: "tool-crm-deal-pipeline-export-qa",
        records: [{ dealId: "ex-001", stage: "example", ownerRef: "ex-001", amount: 10, probability: 10, expectedCloseAt: "2026-12-01", createdAt: "2026-12-01" }],
      }],
    },
  },
  invoiceToPayDossierEu: {
    path: "/v1/invoice-to-pay-dossier-eu",
    priceUsd: 0.09,
    description:
      "Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 64-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free. Costs $0.03 per call.",
    example: { xml: "<?xml version=\"1.0\" encoding=\"UTF-8\"?><Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\" xmlns:cac=\"urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2\" xmlns:cbc=\"urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2\"><cbc:CustomizationID>urn:cen.eu:en16931:2017</cbc:CustomizationID><cbc:ID>INV-2026-1250</cbc:ID><cbc:IssueDate>2026-12-15</cbc:IssueDate><cbc:DueDate>2027-01-15</cbc:DueDate><cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode><cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode><cac:AccountingSupplierParty><cac:Party><cac:PartyIdentification><cbc:ID schemeID=\"0002\">552032534</cbc:ID></cac:PartyIdentification><cac:PartyName><cbc:Name>DANONE</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Paris</cbc:CityName><cbc:PostalZone>75009</cbc:PostalZone><cac:Country><cbc:IdentificationCode>FR</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyTaxScheme><cbc:CompanyID>FR27552032534</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme><cac:PartyLegalEntity><cbc:RegistrationName>DANONE</cbc:RegistrationName><cbc:CompanyID schemeID=\"0002\">552032534</cbc:CompanyID></cac:PartyLegalEntity></cac:Party></cac:AccountingSupplierParty><cac:AccountingCustomerParty><cac:Party><cac:PartyName><cbc:Name>Customer BV</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Brussels</cbc:CityName><cbc:PostalZone>1000</cbc:PostalZone><cac:Country><cbc:IdentificationCode>BE</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyLegalEntity><cbc:RegistrationName>Customer BV</cbc:RegistrationName></cac:PartyLegalEntity></cac:Party></cac:AccountingCustomerParty><cac:PaymentMeans><cbc:PaymentMeansCode>58</cbc:PaymentMeansCode><cac:PayeeFinancialAccount><cbc:ID>FR1420041010050500013M02606</cbc:ID></cac:PayeeFinancialAccount></cac:PaymentMeans><cac:TaxTotal><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxSubtotal><cbc:TaxableAmount currencyID=\"EUR\">1041.67</cbc:TaxableAmount><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory></cac:TaxSubtotal></cac:TaxTotal><cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID=\"EUR\">1041.67</cbc:TaxExclusiveAmount><cbc:TaxInclusiveAmount currencyID=\"EUR\">1250.00</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID=\"EUR\">1250.00</cbc:PayableAmount></cac:LegalMonetaryTotal><cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:InvoicedQuantity unitCode=\"C62\">1</cbc:InvoicedQuantity><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cac:Item><cbc:Name>Services</cbc:Name><cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory></cac:Item><cac:Price><cbc:PriceAmount currencyID=\"EUR\">1041.67</cbc:PriceAmount></cac:Price></cac:InvoiceLine></Invoice>", expectedIban: "FR1420041010050500013M02606" },
  },
  supplierPaymentScreenEu: {
    path: "/v1/supplier-payment-screen-eu",
    priceUsd: 0.009,
    description:
      "One-call pre-payment supplier screen (EU), one settlement: required payment (IBAN format/length/mod-97 masked, duplicate/anomaly vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC + UK Sanctions List sanctions); optional vat (VIES), domains (RDAP 1-5), urls (URL safety 1-5); advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity. Costs $0.009 per call.",
    example: {
      payment: {
        supplier_id: "acme-sas",
        invoice_number: "INV-2026-001",
        amount_cents: 125000,
        currency: "EUR",
        iban: "FR1420041010050500013M02606",
      },
      company: { name: "DANONE" },
      vat: { countryCode: "FR", vatNumber: "27552032534" },
      domains: ["danone.com"],
      urls: ["https://www.danone.com/"],
    },
  },
  supplierPaymentPreflight: {
    path: "/v1/supplier-payment-preflight",
    priceUsd: 0.006,
    description:
      "Supplier payment preflight lite: IBAN format/BBAN/mod-97, optional RF checksum, duplicate fingerprint vs buyer-supplied history (max 500, not stored), amount anomaly, due-date age; decision allow/review/block. Format/duplicate/anomaly only: no bank or account-holder verification, no company or sanctions check; not a payment authorization; allow only with expected_iban match or clean supplied history (neither = review); IBAN masked, never re-emitted in full. Premium supplier-payment-screen-eu $0.009 adds company/sanctions. Costs $0.006 per call.",
    example: {
      supplier_id: "acme-sas",
      invoice_number: "INV-2026-001",
      amount_cents: 125000,
      currency: "EUR",
      iban: "FR1420041010050500013M02606",
      expected_iban: "FR1420041010050500013M02606",
      supplier_country: "FR",
    },
  },
  productFeedValidator: {
    path: "/v1/product-feed-validator",
    priceUsd: 0.029,
    description:
      "Validate 1-5,000 buyer-supplied product-feed items in one call (2 MiB input, detail capped): duplicate/missing ids, price, currency, availability/condition, HTTPS links, GTIN checksum. Landing-page price/stock and channel approval are not checked; a ready score is not channel approval, fixes are proposals and prices are never auto-changed. Costs $0.029 per call.",
    example: {
      items: [{
        id: "sku-001", title: "Example product", description: "Durable example product with a clear plain-text description for merchant feed submission.", price: 49.99, currency: "EUR",
        availability: "in_stock", condition: "new",
        link: "https://example.com/products/sku-001",
        image_link: "https://example.com/images/sku-001.jpg",
        gtin: "4006381333931", brand: "ExampleBrand", shipping: "5.99 EUR", returns: "30 days",
      }],
    },
  },
  tokenSafetyBase: {
    path: "/v1/token-safety-base",
    priceUsd: 0.006,
    description:
      "Base token contract facts for one address (rugpull/honeypot pre-check facts, honeypot not simulated): pinned-block bytecode + implementation hashes, ERC-20 metadata + interface, proxy facts (EIP-1967/ZeppelinOS/EIP-1167/beacon, admin/pendingOwner/paused, owner balance/share, supply, contract ETH balance), PUSH4 selector presence (mint/pause/unpause/blacklist/upgrade), verdict NO_FLAG/CAUTION/HIGH_RISK_FLAGS/INSUFFICIENT_DATA with completeness. Facts only, not a trading signal or safety guarantee; honeypot/taxes/liquidity/holders/verified source not measured; public RPC, no SLA; empty bytecode/EOA = unknown (INSUFFICIENT_DATA); failed RPC execution not settled. Costs $0.006 per call.",
    example: { address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" },
  },
  einvoiceDiagnostic: {
    path: "/v1/einvoice-diagnostic",
    priceUsd: 0.009,
    description:
      "Beta e-invoice diagnostic (64-rule (incl. BT-151) subset) for one UBL XML document. Not official Peppol/KoSIT validation; malformed XML may be billable per GET /v1/refunds. Costs $0.009 per call.",
    example: { xml: "<?xml version=\"1.0\" encoding=\"UTF-8\"?><Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\" xmlns:cac=\"urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2\" xmlns:cbc=\"urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2\"><cbc:ID>INV-2026-001</cbc:ID><cbc:IssueDate>2026-12-01</cbc:IssueDate><cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode><cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode><cac:AccountingSupplierParty><cac:Party><cac:PartyName><cbc:Name>Supplier SAS</cbc:Name></cac:PartyName></cac:Party></cac:AccountingSupplierParty><cac:AccountingCustomerParty><cac:Party><cac:PartyName><cbc:Name>Customer BV</cbc:Name></cac:PartyName></cac:Party></cac:AccountingCustomerParty><cac:TaxTotal><cbc:TaxAmount currencyID=\"EUR\">21.00</cbc:TaxAmount></cac:TaxTotal><cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID=\"EUR\">100.00</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID=\"EUR\">100.00</cbc:TaxExclusiveAmount><cbc:TaxInclusiveAmount currencyID=\"EUR\">121.00</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID=\"EUR\">121.00</cbc:PayableAmount></cac:LegalMonetaryTotal><cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:InvoicedQuantity unitCode=\"C62\">1</cbc:InvoicedQuantity><cbc:LineExtensionAmount currencyID=\"EUR\">100.00</cbc:LineExtensionAmount><cac:Item><cbc:Name>Service</cbc:Name></cac:Item><cac:Price><cbc:PriceAmount currencyID=\"EUR\">100.00</cbc:PriceAmount></cac:Price></cac:InvoiceLine></Invoice>", profile: "auto" },
  },
};

/**
 * Local export-QA cap, enforced in the shared core so every adapter
 * (and direct core callers) rejects oversize batches before the free
 * quote and before any payment: 1-10 jobs, 1-100 records per job,
 * 100 records total max across jobs. Throws; nothing is quoted or paid.
 */
export function assertExportQaCap(body) {
  const jobs = body?.jobs;
  if (!Array.isArray(jobs) || jobs.length < 1 || jobs.length > 10) {
    throw new Error("export-qa-batch: jobs must be an array of 1-10 jobs (rejected locally, not paid)");
  }
  let total = 0;
  for (const job of jobs) {
    if (typeof job?.preset !== "string" || job.preset.length < 1 || !Array.isArray(job.records) || job.records.length < 1 || job.records.length > 100) {
      throw new Error("export-qa-batch: each job needs a preset and 1-100 records (rejected locally, not paid)");
    }
    total += job.records.length;
  }
  if (total > 100) {
    throw new Error(`export-qa-batch: ${total} records exceeds the 100 records total max across jobs (rejected locally, not paid)`);
  }
  return total;
}

const timeoutSignal = (ms = 30_000) => AbortSignal.timeout(ms);

/** Free quote: POST unpaid, parse the 402, keep only the exact Base USDC offer. */
export async function quoteTool(tool, body, fetchImpl = fetch) {
  const res = await fetchImpl(`${XSI_BASE}${tool.path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: timeoutSignal(),
  });
  const text = await res.text();
  if (res.status !== 402) return { status: res.status, body: text.slice(0, 500) };
  let accepts = [];
  try { accepts = JSON.parse(text)?.accepts ?? []; } catch { /* header fallback below */ }
  if (!accepts.length && res.headers.get("payment-required")) {
    try {
      accepts = JSON.parse(Buffer.from(res.headers.get("payment-required"), "base64").toString())?.accepts ?? [];
    } catch { /* leave empty */ }
  }
  const a = accepts.find(
    (x) => x.scheme === "exact" && x.network === BASE_NETWORK && x.asset?.toLowerCase() === BASE_USDC.toLowerCase(),
  );
  if (!a) return { status: 402, error: "no exact Base USDC offer in 402", offers: accepts.length };
  return { status: 402, amountAtomic: a.amount, network: a.network, payTo: a.payTo, asset: a.asset };
}

/** Per-process aggregate budget. Default $1 total; override with XSI_MAX_TOTAL_USD. */
let spentUsd = 0;
export function assertBudget(priceUsd) {
  const cap = Number(process.env.XSI_MAX_TOTAL_USD ?? "1");
  if (!Number.isFinite(cap) || cap <= 0) throw new Error("XSI_MAX_TOTAL_USD must be a positive number");
  if (spentUsd + priceUsd > cap) {
    throw new Error(`XSI budget cap reached: spent $${spentUsd.toFixed(3)} + $${priceUsd} > $${cap} (raise XSI_MAX_TOTAL_USD deliberately)`);
  }
  spentUsd += priceUsd;
  return { spentUsd, capUsd: cap };
}

/**
 * Paid call with pre-payment quote assertion.
 * `payFetch` is a fetch wrapped with x402 payment, e.g.:
 *   import { wrapFetchWithPayment } from "@x402/fetch";
 *   import { x402Client } from "@x402/core/client";
 *   import { ExactEvmScheme } from "@x402/evm/exact/client";
 *   const client = new x402Client();
 *   client.setSpendControls({ maxAmountPerPayment: `$${tool.priceUsd}` }); // per-tool cap = exact listed price
 *   client.register("eip155:8453", new ExactEvmScheme(signer));
 *   const payFetch = wrapFetchWithPayment(fetch, client);
 * @param {string} [idempotencyKey]
 * Pass the same idempotencyKey + same body within 24h to re-read a settled
 * result with no second charge; the key used is always returned.
 */
export async function callTool(tool, body, payFetch, idempotencyKey = randomUUID()) {
  if (typeof payFetch !== "function") throw new Error("callTool needs a payment-wrapped fetch (see header)");
  if (tool.path === "/v1/export-qa-batch") assertExportQaCap(body);
  const quote = await quoteTool(tool, body);
  const expected = String(Math.round(tool.priceUsd * 1_000_000));
  if (quote.status === 400) return { status: 400, error: "invalid input (free, not paid)", body: quote.body, idempotencyKey };
  if (quote.status !== 402 || quote.amountAtomic !== expected || quote.payTo !== XSI_PAY_TO) {
    throw new Error(`Refusing to pay: quote mismatch status=${quote.status} amount=${quote.amountAtomic} expected=${expected} payTo=${quote.payTo}`);
  }
  const budget = assertBudget(tool.priceUsd);
  const res = await payFetch(`${XSI_BASE}${tool.path}`, {
    method: "POST",
    headers: { "content-type": "application/json", "idempotency-key": idempotencyKey },
    body: JSON.stringify(body),
    signal: timeoutSignal(60_000),
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  return {
    status: res.status,
    ok: res.status >= 200 && res.status < 300,
    data,
    paymentResponse: res.headers.get("payment-response"),
    idempotencyKey,
    budget,
  };
}
