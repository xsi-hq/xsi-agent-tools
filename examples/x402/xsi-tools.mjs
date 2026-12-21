// XSI x402 tools — zero-dependency JS/TS-friendly copy-paste core
// (verified 2026-12-21). Twelve pay-per-call tools settled in USDC on Base
// via x402: featured 5, URL safety batch 25, and the higher-ticket
// supplier payment screen EU (0.059 USDC; advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity), supplier payment preflight lite (0.009 USDC; format/duplicate/anomaly only; no bank or account-holder verification, no company or sanctions check; not a payment authorization; allow only with expected_iban match or clean supplied history (neither = review); IBAN masked, never re-emitted in full), product feed validator
// (0.03), token safety Base (0.006) and e-invoice diagnostic beta
// (0.02). Unpaid valid POST = HTTP 402 exact amount (free quote);
// invalid input = HTTP 400 free, before any payment, except a malformed
// e-invoice XML diagnostic, which may be billable per GET /v1/refunds
// (empty/invalid envelope is free). Paused, not sold
// (HTTP 503, do not send payment): Google Ads Transparency, ad-signals
// and the 5 BYOK routes — absent from TOOLS.
//
// This module does NOT sign payments and never holds keys: inject a
// `pay` callback from your own x402 client stack (it receives the 402
// payload and returns headers for one retry), or handle the 402
// yourself. Before `pay` is ever called, the free quote is asserted
// exactly (listed atomic amount, scheme "exact", network
// "eip155:8453", Base USDC asset, XSI-AI payTo), the per-call cap is
// enforced (default: the listed price) and an optional shared Budget
// is reserved. `pay` must still carry its own spend cap: it re-quotes
// internally when signing, so its cap is the last line of defence
// (quote-to-payment TOCTOU). Every call sends an Idempotency-Key
// (auto-generated UUID or your own) on both the quote and the paid
// retry and returns it; same key + same body within 24h replays the
// settled result without a second charge. Verify the signed Ed25519
// proof free: POST /v1/verify-proof (JWKS /.well-known/jwks.json).
import { randomUUID } from "node:crypto";

export const BASE = "https://api.xsi-ai.com";

// Exact quote expectations, verified live 2026-12-21 on the free 402
// of the five higher-ticket tools (59000/50000/30000/20000/20000 atomic).
export const EXPECTED_NETWORK = "eip155:8453"; // Base
export const EXPECTED_ASSET = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"; // USDC on Base
export const EXPECTED_PAY_TO = "0xe6b3a8a917223549a4AD858a63318779ED41DfC8";

const EINVOICE_EXAMPLE_XML =
  '<?xml version="1.0" encoding="UTF-8"?>' +
  '<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" ' +
  'xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" ' +
  'xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">' +
  "<cbc:ID>INV-2026-001</cbc:ID><cbc:IssueDate>2026-12-01</cbc:IssueDate>" +
  "<cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode>" +
  "<cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode>" +
  "<cac:AccountingSupplierParty><cac:Party><cac:PartyName>" +
  "<cbc:Name>Supplier SAS</cbc:Name></cac:PartyName></cac:Party>" +
  "</cac:AccountingSupplierParty>" +
  "<cac:AccountingCustomerParty><cac:Party><cac:PartyName>" +
  "<cbc:Name>Customer BV</cbc:Name></cac:PartyName></cac:Party>" +
  "</cac:AccountingCustomerParty>" +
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

export const TOOLS = {
  company_verify_fr_eu: {
    route: "/v1/company-verify-fr-eu", price_usdc: 0.006,
    description: "Verify a French/EU company by name - no SIREN needed (SIRENE/GLEIF + EU FSF and OFAC screening; UN unknown, not checked).",
    example: { name: "DANONE" } },
  hacker_news: {
    route: "/v1/actors/hacker-news-for-agents", price_usdc: 0.006,
    description: "Hacker News search/top stories with threaded comments as Markdown.",
    example: { input: { source: "search", query: "x402", maxItems: 5 } } },
  url_safety_preflight: {
    route: "/v1/url-safety-preflight", price_usdc: 0.006,
    description: "Phishing/safety preflight for 1-5 public URLs before opening them.",
    example: { urls: ["http://github.com"] } },
  url_safety_batch_25: {
    route: "/v1/url-safety-batch-25", price_usdc: 0.012,
    description: "Screen 1-25 URLs in one settlement: block/warn/clear per URL.",
    example: { urls: ["http://github.com"] } },
  eu_vat_verify: {
    route: "/v1/eu-vat-verify", price_usdc: 0.006,
    description: "EU VAT VIES check, 1-5 VAT numbers per call.",
    example: { countryCode: "FR", vatNumber: "27552032534" } },
  domain_rdap: {
    route: "/v1/domain-rdap", price_usdc: 0.006,
    description: "RDAP lookup for 1-5 domains: registrar, expiry, age, DNSSEC.",
    example: { domains: ["example.com"] } },
  invoice_to_pay_dossier_eu: {
    route: "/v1/invoice-to-pay-dossier-eu", price_usdc: 0.09,
    description: "Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 64-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free.",
    example: { xml: "<?xml version=\"1.0\" encoding=\"UTF-8\"?><Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\" xmlns:cac=\"urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2\" xmlns:cbc=\"urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2\"><cbc:CustomizationID>urn:cen.eu:en16931:2017</cbc:CustomizationID><cbc:ID>INV-2026-1250</cbc:ID><cbc:IssueDate>2026-12-15</cbc:IssueDate><cbc:DueDate>2027-01-15</cbc:DueDate><cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode><cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode><cac:AccountingSupplierParty><cac:Party><cac:PartyIdentification><cbc:ID schemeID=\"0002\">552032534</cbc:ID></cac:PartyIdentification><cac:PartyName><cbc:Name>DANONE</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Paris</cbc:CityName><cbc:PostalZone>75009</cbc:PostalZone><cac:Country><cbc:IdentificationCode>FR</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyTaxScheme><cbc:CompanyID>FR27552032534</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme><cac:PartyLegalEntity><cbc:RegistrationName>DANONE</cbc:RegistrationName><cbc:CompanyID schemeID=\"0002\">552032534</cbc:CompanyID></cac:PartyLegalEntity></cac:Party></cac:AccountingSupplierParty><cac:AccountingCustomerParty><cac:Party><cac:PartyName><cbc:Name>Customer BV</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Brussels</cbc:CityName><cbc:PostalZone>1000</cbc:PostalZone><cac:Country><cbc:IdentificationCode>BE</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyLegalEntity><cbc:RegistrationName>Customer BV</cbc:RegistrationName></cac:PartyLegalEntity></cac:Party></cac:AccountingCustomerParty><cac:PaymentMeans><cbc:PaymentMeansCode>58</cbc:PaymentMeansCode><cac:PayeeFinancialAccount><cbc:ID>FR1420041010050500013M02606</cbc:ID></cac:PayeeFinancialAccount></cac:PaymentMeans><cac:TaxTotal><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxSubtotal><cbc:TaxableAmount currencyID=\"EUR\">1041.67</cbc:TaxableAmount><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory></cac:TaxSubtotal></cac:TaxTotal><cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID=\"EUR\">1041.67</cbc:TaxExclusiveAmount><cbc:TaxInclusiveAmount currencyID=\"EUR\">1250.00</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID=\"EUR\">1250.00</cbc:PayableAmount></cac:LegalMonetaryTotal><cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:InvoicedQuantity unitCode=\"C62\">1</cbc:InvoicedQuantity><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cac:Item><cbc:Name>Services</cbc:Name><cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory></cac:Item><cac:Price><cbc:PriceAmount currencyID=\"EUR\">1041.67</cbc:PriceAmount></cac:Price></cac:InvoiceLine></Invoice>", expectedIban: "FR1420041010050500013M02606" } },
  supplier_payment_screen_eu: {
    route: "/v1/supplier-payment-screen-eu", price_usdc: 0.059,
    description: "One-call pre-payment supplier screen (EU), one settlement: required payment (IBAN format/length/mod-97 masked, duplicate/anomaly vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC + UK Sanctions List sanctions); optional vat (VIES), domains (RDAP 1-5), urls (URL safety 1-5); advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity.",
    example: { payment: { supplier_id: "acme-sas", invoice_number: "INV-2026-001",
               amount_cents: 125000, currency: "EUR",
               iban: "FR1420041010050500013M02606" },
               company: { name: "DANONE" },
               vat: { countryCode: "FR", vatNumber: "27552032534" },
               domains: ["danone.com"], urls: ["https://www.danone.com/"] } },
  supplier_payment_preflight: {
    route: "/v1/supplier-payment-preflight", price_usdc: 0.009,
    description: "Supplier payment preflight lite: IBAN format/BBAN/mod-97, optional RF checksum, duplicate fingerprint vs buyer-supplied history (max 500, not stored), amount anomaly, due-date age; decision allow/review/block. Format/duplicate/anomaly only: no bank or account-holder verification, no company or sanctions check; not a payment authorization; allow only with expected_iban match or clean supplied history (neither = review); IBAN masked, never re-emitted in full. Premium supplier-payment-screen-eu $0.059 adds company/sanctions.",
    example: { supplier_id: "acme-sas", invoice_number: "INV-2026-001",
               amount_cents: 125000, currency: "EUR",
               iban: "FR1420041010050500013M02606" } },
  product_feed_validator: {
    route: "/v1/product-feed-validator", price_usdc: 0.03,
    description: "Validate 1-5,000 buyer-supplied JSON product-feed items in one call (2 MiB input, detail capped): duplicate/missing ids, title/description (description required), price/sale_price + dates, strict ISO 4217 currency, availability/condition, HTTPS links, strict GTIN, brand/identifiers, shipping/returns; errors/warnings with suggestions. JSON only, no feed_text/feed_url; ready score is not channel approval; landing-page price/stock not checked; not a Google/Merchant Center validator; fixes are proposals and prices are never auto-changed.",
    example: { items: [{
      id: "sku-001", title: "Example product", description: "Durable example product with a clear plain-text description for merchant feed submission.", price: 49.99,
      currency: "EUR", availability: "in_stock", condition: "new",
      link: "https://example.com/products/sku-001",
      image_link: "https://example.com/images/sku-001.jpg",
      gtin: "4006381333931", brand: "ExampleBrand",
      shipping: "5.99 EUR", returns: "30 days" }] } },
  token_safety_base: {
    route: "/v1/token-safety-base", price_usdc: 0.006,
    description: "Base token contract facts for one address (rugpull/honeypot pre-check facts, honeypot not simulated): pinned-block bytecode + implementation hashes, ERC-20 metadata + interface, proxy facts (EIP-1967/ZeppelinOS/EIP-1167/beacon, admin/pendingOwner/paused, owner balance/share, supply, contract ETH balance), PUSH4 selector presence (mint/pause/unpause/blacklist/upgrade), verdict NO_FLAG/CAUTION/HIGH_RISK_FLAGS/INSUFFICIENT_DATA with completeness. Facts only, not a trading signal or safety guarantee; honeypot/taxes/liquidity/holders/verified source not measured; public RPC, no SLA; empty bytecode/EOA = unknown (INSUFFICIENT_DATA); failed RPC execution not settled.",
    example: { address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" } },
  einvoice_diagnostic: {
    route: "/v1/einvoice-diagnostic", price_usdc: 0.02,
    description: "Beta e-invoice diagnostic (64-rule (incl. BT-151) subset) for one UBL XML document: not official Peppol/KoSIT validation; malformed XML may be billable per GET /v1/refunds.",
    example: { xml: EINVOICE_EXAMPLE_XML, profile: "auto" } },
};

/**
 * Aggregate per-process spend cap, shared across tools/calls. Tracked
 * in atomic USDC; reserved before `pay` runs and not refunded if the
 * paid retry then fails or replays (conservative). In-memory only:
 * resets on restart, not shared across processes.
 */
export class Budget {
  constructor(totalUsdc) {
    if (totalUsdc < 0) throw new Error("budget totalUsdc must be >= 0");
    this.totalAtomic = Math.round(totalUsdc * 1_000_000);
    this.spentAtomic = 0;
  }
  get spentUsdc() { return this.spentAtomic / 1_000_000; }
  get remainingUsdc() { return (this.totalAtomic - this.spentAtomic) / 1_000_000; }
  reserve(amountAtomic) {
    if (this.spentAtomic + amountAtomic > this.totalAtomic) {
      throw new Error(
        `aggregate budget exceeded: spent ${this.spentUsdc} + ` +
        `${amountAtomic / 1_000_000} USDC > budget ` +
        `${this.totalAtomic / 1_000_000} USDC; payment not attempted`);
    }
    this.spentAtomic += amountAtomic;
  }
}

/** Parse the first `accepts` entry of a 402 body (object or raw text
 *  — large 402 bodies can arrive truncated, accepts sits at the head). */
export function parseQuote(body) {
  if (body && typeof body === "object") {
    const first = Array.isArray(body.accepts) ? body.accepts[0] : null;
    if (!first) return null;
    const amount = first.amount ?? first.maxAmountRequired;
    if (amount == null || !/^\d+$/.test(String(amount))) return null;
    return { amount: String(amount), scheme: first.scheme,
             network: first.network, asset: first.asset, payTo: first.payTo };
  }
  if (typeof body === "string") {
    const at = body.indexOf('"accepts"');
    if (at < 0) return null;
    const segment = body.slice(at, at + 1200);
    const field = (name) =>
      segment.match(new RegExp(`"${name}"\\s*:\\s*"([^"]+)"`))?.[1] ?? null;
    const amount = field("amount") ?? field("maxAmountRequired");
    if (!amount || !/^\d+$/.test(amount)) return null;
    return { amount, scheme: field("scheme"), network: field("network"),
             asset: field("asset"), payTo: field("payTo") };
  }
  return null;
}

/** Assert a free 402 quote exactly before any payment is authorized. */
export function assertQuoteExact(name, quote) {
  const expectedAmount = String(Math.round(TOOLS[name].price_usdc * 1_000_000));
  for (const [field, expected] of [["amount", expectedAmount],
                                   ["scheme", "exact"],
                                   ["network", EXPECTED_NETWORK]]) {
    if (quote[field] !== expected) {
      throw new Error(
        `quote mismatch for ${name}: ${field} expected ${expected}, ` +
        `got ${quote[field]}; payment not attempted`);
    }
  }
  for (const [field, expected] of [["asset", EXPECTED_ASSET],
                                   ["payTo", EXPECTED_PAY_TO]]) {
    const got = quote[field];
    if (typeof got !== "string" || got.toLowerCase() !== expected.toLowerCase()) {
      throw new Error(
        `quote mismatch for ${name}: ${field} expected ${expected}, ` +
        `got ${got}; payment not attempted`);
    }
  }
}

/**
 * Quote free, assert it exactly, then optionally pay and retry once.
 * Returns { status, body, idempotencyKey }. Without `pay` the unpaid
 * 402 (or free 400) is returned and no budget is charged. `pay` is
 * closed over by the caller, never part of any agent tool schema.
 * fetchImpl is injectable for offline tests (Node 18+ default fetch).
 */
export async function callTool(name, payload, {
  pay = null, maxPriceUsdc = null, budget = null,
  idempotencyKey = null, fetchImpl = fetch,
} = {}) {
  const tool = TOOLS[name];
  if (!tool) throw new Error(`unknown tool ${name}; known: ${Object.keys(TOOLS).sort().join(", ")}`);
  const key = idempotencyKey ?? randomUUID();
  const post = async (headers) => {
    const res = await fetchImpl(BASE + tool.route, {
      method: "POST",
      headers: { "Content-Type": "application/json",
                 "Accept": "application/json",
                 "Idempotency-Key": key, ...headers },
      body: JSON.stringify(payload),
    });
    const text = await res.text();
    let body; try { body = JSON.parse(text); } catch { body = text; }
    return { status: res.status, body };
  };
  // Bounded retry of the unpaid quote only (never a paid call).
  let result = null;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      result = await post({});
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
      continue;
    }
    if (result.status === 402 && !parseQuote(result.body) && attempt < 3) {
      await new Promise((r) => setTimeout(r, 250 * (attempt + 1)));
      continue;
    }
    break;
  }
  if (result.status !== 402 || !pay) return { ...result, idempotencyKey: key };
  const quote = parseQuote(result.body);
  if (!quote) {
    throw new Error(`402 without a parseable accepts entry for ${name}; payment not attempted`);
  }
  const cap = maxPriceUsdc ?? tool.price_usdc;
  if (Number(quote.amount) > Math.round(cap * 1_000_000)) {
    throw new Error(
      `price cap exceeded for ${name}: quoted ${Number(quote.amount) / 1_000_000} ` +
      `USDC > cap ${cap} USDC; payment not attempted`);
  }
  assertQuoteExact(name, quote);
  if (budget) budget.reserve(Number(quote.amount));
  result = await post(await pay(result.body));
  return { ...result, idempotencyKey: key };
}

// Direct run: unpaid quote demo (free, shows the exact 402).
if (import.meta.url === `file://${process.argv[1]}`) {
  const { status, body } = await callTool(
    "supplier_payment_preflight", TOOLS.supplier_payment_preflight.example);
  console.log(status, JSON.stringify(body).slice(0, 400));
}
