// @xsi-ai/x402 — zero-dependency client for XSI-AI pay-per-call tools (x402, USDC on Base).
//
// Flow: POST a JSON payload unpaid -> HTTP 402 with the exact amount (free
// quote; structurally invalid input is HTTP 400 before any charge (except malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope: charged rejected diagnostic; invalid envelope/oversize free)) -> your injected `pay`
// callback signs with your own x402 stack and returns payment headers ->
// one retry with the same Idempotency-Key (same key + same body within 24h
// replays the settled result without a second charge). This package never
// holds keys and never signs payments itself.
//
// Prices below verified live 2026-12-22 (unpaid POST = HTTP 402 exact
// amount). Always re-read the live 402 before authorizing: `callTool`
// enforces a price cap (default: the listed price) and refuses to call
// `pay` when the quoted amount exceeds it.
//
// Paused, not sold (HTTP 503, do not send payment): Google Ads Transparency,
// ad-signals and the 5 BYOK routes — absent from TOOLS. KYB is not offered.

/** API base URL. */
export const BASE = "https://api.xsi-ai.com";

/**
 * @typedef {Object} ToolInfo
 * @property {string} route POST route on BASE.
 * @property {number} priceUsdc Listed price per call, USDC (exact 402 amount / 1e6).
 * @property {string} description What the tool returns.
 * @property {Record<string, unknown>} example Example payload (valid unpaid = 402).
 */

/** @type {Record<string, ToolInfo>} */
export const TOOLS = {
  company_verify_fr_eu: {
    route: "/v1/company-verify-fr-eu",
    priceUsdc: 0.006,
    description:
      "Verify a French/EU company by name - no SIREN needed (SIRENE/GLEIF + EU FSF and OFAC screening; UN unknown, not checked).",
    example: { name: "DANONE" },
  },
  hacker_news: {
    route: "/v1/actors/hacker-news-for-agents",
    priceUsdc: 0.006,
    description: "Hacker News search/top stories with threaded comments as Markdown.",
    example: { input: { source: "search", query: "x402", maxItems: 5 } },
  },
  url_safety_preflight: {
    route: "/v1/url-safety-preflight",
    priceUsdc: 0.0045,
    description: "Phishing/safety preflight for 1-5 public URLs before opening them.",
    example: { urls: ["http://github.com"] },
  },
  eu_vat_verify: {
    route: "/v1/eu-vat-verify",
    priceUsdc: 0.006,
    description: "EU VAT VIES check, 1-5 VAT numbers per call.",
    example: { countryCode: "FR", vatNumber: "27552032534" },
  },
  domain_rdap: {
    route: "/v1/domain-rdap",
    priceUsdc: 0.006,
    description: "RDAP lookup for 1-5 domains: registrar, expiry, age, DNSSEC.",
    example: { domains: ["example.com"] },
  },
  export_qa_batch: {
    route: "/v1/export-qa-batch",
    priceUsdc: 0.015,
    description: "QA up to 100 export records across 1-10 preset jobs in one settlement.",
    example: {
      jobs: [
        {
          preset: "tool-crm-deal-pipeline-export-qa",
          records: [
            {
              dealId: "ex-001",
              stage: "example",
              ownerRef: "ex-001",
              amount: 10,
              probability: 10,
              expectedCloseAt: "2026-12-01",
              createdAt: "2026-12-01",
            },
          ],
        },
      ],
    },
  },
  prompt_injection_batch_20: {
    route: "/v1/actors/prompt-injection-scanner-batch-20",
    priceUsdc: 0.015,
    description: "Scan 1-20 public HTTPS URLs for prompt injection before ingesting them.",
    example: { input: { urls: ["https://example.com/"], includeCleanedText: true } },
  },
  url_safety_batch_25: {
    route: "/v1/url-safety-batch-25",
    priceUsdc: 0.006,
    description: "Screen 1-25 URLs in one settlement: block/warn/clear per URL.",
    example: { urls: ["http://github.com"] },
  },
  invoice_to_pay_dossier_eu: {
    route: "/v1/invoice-to-pay-dossier-eu",
    priceUsdc: 0.09,
    description:
      "Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 74-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free.",
    example: { xml: "<?xml version=\"1.0\" encoding=\"UTF-8\"?><Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\" xmlns:cac=\"urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2\" xmlns:cbc=\"urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2\"><cbc:CustomizationID>urn:cen.eu:en16931:2017</cbc:CustomizationID><cbc:ID>INV-2026-1250</cbc:ID><cbc:IssueDate>2026-12-15</cbc:IssueDate><cbc:DueDate>2027-01-15</cbc:DueDate><cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode><cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode><cac:AccountingSupplierParty><cac:Party><cac:PartyIdentification><cbc:ID schemeID=\"0002\">552032534</cbc:ID></cac:PartyIdentification><cac:PartyName><cbc:Name>DANONE</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Paris</cbc:CityName><cbc:PostalZone>75009</cbc:PostalZone><cac:Country><cbc:IdentificationCode>FR</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyTaxScheme><cbc:CompanyID>FR27552032534</cbc:CompanyID><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:PartyTaxScheme><cac:PartyLegalEntity><cbc:RegistrationName>DANONE</cbc:RegistrationName><cbc:CompanyID schemeID=\"0002\">552032534</cbc:CompanyID></cac:PartyLegalEntity></cac:Party></cac:AccountingSupplierParty><cac:AccountingCustomerParty><cac:Party><cac:PartyName><cbc:Name>Customer BV</cbc:Name></cac:PartyName><cac:PostalAddress><cbc:CityName>Brussels</cbc:CityName><cbc:PostalZone>1000</cbc:PostalZone><cac:Country><cbc:IdentificationCode>BE</cbc:IdentificationCode></cac:Country></cac:PostalAddress><cac:PartyLegalEntity><cbc:RegistrationName>Customer BV</cbc:RegistrationName></cac:PartyLegalEntity></cac:Party></cac:AccountingCustomerParty><cac:PaymentMeans><cbc:PaymentMeansCode>58</cbc:PaymentMeansCode><cac:PayeeFinancialAccount><cbc:ID>FR1420041010050500013M02606</cbc:ID></cac:PayeeFinancialAccount></cac:PaymentMeans><cac:TaxTotal><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxSubtotal><cbc:TaxableAmount currencyID=\"EUR\">1041.67</cbc:TaxableAmount><cbc:TaxAmount currencyID=\"EUR\">208.33</cbc:TaxAmount><cac:TaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:TaxCategory></cac:TaxSubtotal></cac:TaxTotal><cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID=\"EUR\">1041.67</cbc:TaxExclusiveAmount><cbc:TaxInclusiveAmount currencyID=\"EUR\">1250.00</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID=\"EUR\">1250.00</cbc:PayableAmount></cac:LegalMonetaryTotal><cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:InvoicedQuantity unitCode=\"C62\">1</cbc:InvoicedQuantity><cbc:LineExtensionAmount currencyID=\"EUR\">1041.67</cbc:LineExtensionAmount><cac:Item><cbc:Name>Services</cbc:Name><cac:ClassifiedTaxCategory><cbc:ID>S</cbc:ID><cbc:Percent>20</cbc:Percent><cac:TaxScheme><cbc:ID>VAT</cbc:ID></cac:TaxScheme></cac:ClassifiedTaxCategory></cac:Item><cac:Price><cbc:PriceAmount currencyID=\"EUR\">1041.67</cbc:PriceAmount></cac:Price></cac:InvoiceLine></Invoice>", expectedIban: "FR1420041010050500013M02606" },
  },
  supplier_payment_screen_eu: {
    route: "/v1/supplier-payment-screen-eu",
    priceUsdc: 0.009,
    description:
      "One-call pre-payment supplier screen (EU), one settlement: required payment (IBAN format/length/mod-97 masked, duplicate/anomaly vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC + UK Sanctions List sanctions); optional vat (VIES), domains (RDAP 1-5), urls (URL safety 1-5); advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity.",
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
  supplier_payment_preflight: {
    route: "/v1/supplier-payment-preflight",
    priceUsdc: 0.006,
    description:
      "Supplier payment preflight lite: IBAN format/BBAN/mod-97, optional RF checksum, duplicate fingerprint vs buyer-supplied history (max 500, not stored), amount anomaly, due-date age; decision allow/review/block. Format/duplicate/anomaly only: no bank or account-holder verification, no company or sanctions check; not a payment authorization; allow only with expected_iban match or clean supplied history (neither = review); IBAN masked, never re-emitted in full. Premium supplier-payment-screen-eu $0.009 adds company/sanctions.",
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
  product_feed_validator: {
    route: "/v1/product-feed-validator",
    priceUsdc: 0.029,
    description:
      "Validate up to 5,000 buyer-supplied product-feed items in one call (2 MiB input, detail capped): duplicate/missing ids, title/description (description required), price/sale_price + sale dates, strict ISO 4217 currency, availability/condition, HTTPS links, strict GTIN, brand/identifiers, shipping/returns; errors/warnings with suggestions. JSON items only, no feed_text/feed_url; ready != channel approval; landing-page price/stock not checked; not a Google/Merchant Center validator; fixes are proposals and prices are never auto-changed.",
    example: {
      items: [
        {
          id: "sku-001",
          title: "Example product",
          description: "Durable example product with a clear plain-text description for merchant feed submission.",
          price: 49.99,
          currency: "EUR",
          availability: "in_stock",
          condition: "new",
          link: "https://example.com/products/sku-001",
          image_link: "https://example.com/images/sku-001.jpg",
          gtin: "4006381333931",
          brand: "ExampleBrand",
          shipping: "5.99 EUR",
          returns: "30 days",
        },
      ],
    },
  },
  token_safety_base: {
    route: "/v1/token-safety-base",
    priceUsdc: 0.006,
    description: "Base token contract facts for one address (rugpull/honeypot pre-check facts, honeypot not simulated): pinned-block bytecode + implementation hashes, ERC-20 metadata + interface, proxy facts (EIP-1967/ZeppelinOS/EIP-1167/beacon, admin/pendingOwner/paused, owner balance/share, supply, contract ETH balance), PUSH4 selector presence (mint/pause/unpause/blacklist/upgrade), verdict NO_FLAG/CAUTION/HIGH_RISK_FLAGS/INSUFFICIENT_DATA with completeness. Facts only, not a trading signal or safety guarantee; honeypot/taxes/liquidity/holders/verified source not measured; public RPC, no SLA; empty bytecode/EOA = unknown (INSUFFICIENT_DATA); failed RPC execution not settled.",
    example: { address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" },
  },
  einvoice_diagnostic: {
    route: "/v1/einvoice-diagnostic",
    priceUsdc: 0.009,
    description:
      "Beta e-invoice diagnostic (74-rule (incl. BT-151) subset) for one UBL XML document: not official Peppol/KoSIT validation; malformed XML may be billable per GET /v1/refunds.",
    example: { xml: "<?xml version=\"1.0\" encoding=\"UTF-8\"?><Invoice xmlns=\"urn:oasis:names:specification:ubl:schema:xsd:Invoice-2\" xmlns:cac=\"urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2\" xmlns:cbc=\"urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2\"><cbc:ID>INV-2026-001</cbc:ID><cbc:IssueDate>2026-12-01</cbc:IssueDate><cbc:InvoiceTypeCode>380</cbc:InvoiceTypeCode><cbc:DocumentCurrencyCode>EUR</cbc:DocumentCurrencyCode><cac:AccountingSupplierParty><cac:Party><cac:PartyName><cbc:Name>Supplier SAS</cbc:Name></cac:PartyName></cac:Party></cac:AccountingSupplierParty><cac:AccountingCustomerParty><cac:Party><cac:PartyName><cbc:Name>Customer BV</cbc:Name></cac:PartyName></cac:Party></cac:AccountingCustomerParty><cac:TaxTotal><cbc:TaxAmount currencyID=\"EUR\">21.00</cbc:TaxAmount></cac:TaxTotal><cac:LegalMonetaryTotal><cbc:LineExtensionAmount currencyID=\"EUR\">100.00</cbc:LineExtensionAmount><cbc:TaxExclusiveAmount currencyID=\"EUR\">100.00</cbc:TaxExclusiveAmount><cbc:TaxInclusiveAmount currencyID=\"EUR\">121.00</cbc:TaxInclusiveAmount><cbc:PayableAmount currencyID=\"EUR\">121.00</cbc:PayableAmount></cac:LegalMonetaryTotal><cac:InvoiceLine><cbc:ID>1</cbc:ID><cbc:InvoicedQuantity unitCode=\"C62\">1</cbc:InvoicedQuantity><cbc:LineExtensionAmount currencyID=\"EUR\">100.00</cbc:LineExtensionAmount><cac:Item><cbc:Name>Service</cbc:Name></cac:Item><cac:Price><cbc:PriceAmount currencyID=\"EUR\">100.00</cbc:PriceAmount></cac:Price></cac:InvoiceLine></Invoice>", profile: "auto" },
  },
};

/**
 * @typedef {Object} Quote
 * @property {string} amount Atomic amount string from the 402 (USDC has 6 decimals).
 * @property {number} amountUsdc amount / 1e6.
 * @property {string|null} network CAIP-2 network, e.g. "eip155:8453" (Base).
 * @property {string|null} asset Token contract address.
 * @property {string|null} payTo Recipient address.
 * @property {string|null} scheme Payment scheme, e.g. "exact".
 * @property {Record<string, unknown>} raw The raw accepts[0] entry.
 */

/**
 * Parse an x402 HTTP 402 body into a Quote. Returns null when the body
 * carries no usable accepts entry.
 * @param {unknown} body Parsed JSON body of a 402 response.
 * @returns {Quote|null}
 */
export function parseQuote(body) {
  if (!body || typeof body !== "object") return null;
  const accepts = /** @type {{accepts?: unknown}} */ (body).accepts;
  if (!Array.isArray(accepts) || accepts.length === 0) return null;
  const first = accepts[0];
  if (!first || typeof first !== "object") return null;
  const amount = first.amount ?? first.maxAmountRequired;
  if (amount === undefined || amount === null || !/^\d+$/.test(String(amount))) return null;
  return {
    amount: String(amount),
    amountUsdc: Number(amount) / 1e6,
    network: first.network ?? null,
    asset: first.asset ?? null,
    payTo: first.payTo ?? null,
    scheme: first.scheme ?? null,
    raw: first,
  };
}

/** Thrown when the live 402 amount exceeds the caller's price cap. `pay` is not called. */
export class PriceCapError extends Error {
  /**
   * @param {string} tool Tool name.
   * @param {Quote} quote Parsed live quote.
   * @param {number} maxPriceUsdc Cap that was exceeded, USDC.
   */
  constructor(tool, quote, maxPriceUsdc) {
    super(
      `price cap exceeded for ${tool}: quoted ${quote.amountUsdc} USDC > cap ${maxPriceUsdc} USDC; payment not attempted`,
    );
    this.name = "PriceCapError";
    this.tool = tool;
    this.quote = quote;
    this.maxPriceUsdc = maxPriceUsdc;
  }
}

/**
 * @typedef {Object} CallOptions
 * @property {((quote: Quote, body: unknown) => Promise<Record<string, string>>)|null} [pay]
 *   Injectable payment callback: receives the parsed quote and raw 402 body,
 *   returns payment headers for one retry. Omit to surface the 402 unpaid.
 * @property {typeof fetch} [fetchImpl] Injectable fetch (tests); defaults to global fetch.
 * @property {string|null} [idempotencyKey] Defaults to a fresh random UUID.
 * @property {number} [maxPriceUsdc] Price cap; defaults to the tool's listed price.
 * @property {string} [baseUrl] Defaults to BASE.
 */

/**
 * @typedef {Object} CallResult
 * @property {number} status HTTP status of the final response.
 * @property {unknown} body Parsed JSON body (or raw text).
 * @property {Quote|null} quote Parsed 402 quote, when one was received.
 * @property {string} idempotencyKey Key sent on every attempt of this call.
 */

function newIdempotencyKey() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `xsi-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/**
 * Free quote: POST unpaid and parse the exact 402. Never pays.
 * Structurally invalid input returns status 400 with quote null, before any charge (except malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope: charged rejected diagnostic; invalid envelope/oversize free).
 * @param {string} name Tool name (key of TOOLS).
 * @param {Record<string, unknown>} payload JSON payload.
 * @param {CallOptions} [options]
 * @returns {Promise<CallResult>}
 */
export async function quote(name, payload, options = {}) {
  const tool = TOOLS[name];
  if (!tool) throw new Error(`unknown tool ${name}; known: ${Object.keys(TOOLS).sort().join(", ")}`);
  const fetchImpl = options.fetchImpl ?? fetch;
  const idempotencyKey = options.idempotencyKey ?? newIdempotencyKey();
  const res = await fetchImpl((options.baseUrl ?? BASE) + tool.route, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  return { status: res.status, body, quote: res.status === 402 ? parseQuote(body) : null, idempotencyKey };
}

/**
 * Quote, enforce the price cap, then (only with `pay`) settle and retry once
 * with the same Idempotency-Key. Without `pay`, returns the unpaid 402 result.
 * @param {string} name Tool name (key of TOOLS).
 * @param {Record<string, unknown>} payload JSON payload.
 * @param {CallOptions} [options]
 * @returns {Promise<CallResult>}
 */
export async function callTool(name, payload, options = {}) {
  const tool = TOOLS[name];
  if (!tool) throw new Error(`unknown tool ${name}; known: ${Object.keys(TOOLS).sort().join(", ")}`);
  const idempotencyKey = options.idempotencyKey ?? newIdempotencyKey();
  const first = await quote(name, payload, { ...options, idempotencyKey });
  if (first.status !== 402 || !options.pay) return first;
  if (!first.quote) throw new Error(`402 without a parseable accepts entry for ${name}; payment not attempted`);
  const cap = options.maxPriceUsdc ?? tool.priceUsdc;
  if (first.quote.amountUsdc > cap) throw new PriceCapError(name, first.quote, cap);
  const paymentHeaders = await options.pay(first.quote, first.body);
  const fetchImpl = options.fetchImpl ?? fetch;
  const res = await fetchImpl((options.baseUrl ?? BASE) + tool.route, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
      ...paymentHeaders,
    },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  return { status: res.status, body, quote: first.quote, idempotencyKey };
}

/**
 * Bind shared defaults (pay callback, fetch, cap, base URL) once.
 * @param {CallOptions} [defaults]
 * @returns {{quote: typeof quote, callTool: typeof callTool, tools: typeof TOOLS}}
 */
export function createClient(defaults = {}) {
  return {
    tools: TOOLS,
    quote: (name, payload, options = {}) => quote(name, payload, { ...defaults, ...options }),
    callTool: (name, payload, options = {}) => callTool(name, payload, { ...defaults, ...options }),
  };
}
