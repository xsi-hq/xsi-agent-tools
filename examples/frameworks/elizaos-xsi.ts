// ElizaOS plugin for XSI-AI x402 APIs (pay per call, USDC on Base).
// Requires Node.js >= 24 (@elizaos/core@2.0.5 engines). Install: npm install @elizaos/core@2.0.5 @x402/fetch@2.34.0 @x402/core@2.34.0 @x402/evm@2.34.0 viem@2.58.14 zod@4.6.7
// Server-side only: the payment wallet key must never reach a browser bundle
// and is never part of the agent-facing action parameters.
// 8 actions (incl. invoice-to-pay-dossier-eu $0.09, supplier-payment-screen-eu $0.059, supplier-payment-preflight lite $0.009, product-feed-validator
// $0.03). Per-tool cap = exact listed price, aggregate budget
// XSI_MAX_TOTAL_USD (default $1 per process).
// Usage (character plugins):
//   import { xsiElizaPlugin } from "./elizaos-xsi";
//   plugins: [xsiElizaPlugin]
// Inject your own payment-wrapped fetch instead of the env wallet:
//   plugins: [createXsiElizaPlugin({ payFetch })]
import type { Action, ActionResult, Plugin } from "@elizaos/core";
import { wrapFetchWithPayment } from "@x402/fetch";
import { x402Client } from "@x402/core/client";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";
import { z } from "zod";
// @ts-ignore - plain JS core shared with the other framework adapters
import { XSI_TOOLS, callTool } from "./xsi-core.mjs";

export interface XsiElizaOptions {
  /**
   * Payment-wrapped fetch injected by the host app (outside action parameters).
   * The per-tool cap (exact listed price) is only enforced on the env-wallet
   * path; an injected fetch must carry its own spend controls (cap it at the
   * exact price of the most expensive tool it serves, $0.09 here, or tighter
   * per tool). The core still asserts the exact quoted
   * amount/asset/payTo before paying and enforces the aggregate budget, but
   * the paid call re-quotes server-side (quote-to-payment TOCTOU): the 402 of
   * the paid request is what your fetch actually signs.
   */
  payFetch?: typeof fetch;
}

// One cached payment fetch per tool price, capped at that exact price:
// a single $0.02 cap would block the $0.059/$0.09 tools, and a single
// $0.09 cap would over-authorize the $0.006 tool.
const payFetchByPrice = new Map<number, ReturnType<typeof wrapFetchWithPayment>>();
function payFetchFromEnv(tool: { priceUsd: number }) {
  const cached = payFetchByPrice.get(tool.priceUsd);
  if (cached) return cached;
  const key = process.env.EVM_PRIVATE_KEY;
  if (!key || !/^0x[0-9a-fA-F]{64}$/.test(key)) throw new Error("Set EVM_PRIVATE_KEY (0x + 64 hex) to a dedicated low-balance Base wallet holding a little USDC, or inject { payFetch }. Server-side only, never ship it to a browser bundle.");
  const client = new x402Client();
  client.setSpendControls({ maxAmountPerPayment: `$${tool.priceUsd}` });
  client.register("eip155:8453", new ExactEvmScheme(privateKeyToAccount(key as `0x${string}`)));
  const payFetch = wrapFetchWithPayment(fetch, client);
  payFetchByPrice.set(tool.priceUsd, payFetch);
  return payFetch;
}

const httpsUrl = z.string().refine((u) => {
  try { return new URL(u).protocol === "https:"; } catch { return false; }
}, "HTTPS URL required");
const idem = z.string().uuid().optional();

const CompanySchema = z.object({
  name: z.string().min(1).optional(),
  siren: z.string().regex(/^\d{9}$/).optional(),
  lei: z.string().length(20).optional(),
  idempotencyKey: idem,
}).refine((v) => v.name || v.siren || v.lei, "Provide name, siren or lei");
const Urls25Schema = z.object({ urls: z.array(httpsUrl).min(1).max(25), idempotencyKey: idem });
const Urls20Schema = z.object({
  urls: z.array(httpsUrl).min(1).max(20),
  includeCleanedText: z.boolean().default(false),
  idempotencyKey: idem,
});
const ExportQaSchema = z.object({
  jobs: z.array(z.object({
    preset: z.string().min(1),
    records: z.array(z.record(z.string(), z.unknown())).min(1).max(100),
  })).min(1).max(10),
  idempotencyKey: idem,
}).refine(
  (v) => v.jobs.reduce((n, j) => n + j.records.length, 0) <= 100,
  "100 records total max across jobs (rejected locally, not paid)",
);

const InvoiceDossierSchema = z.object({
  xml: z.string().min(1).max(524288).describe("One buyer-supplied UBL/CII e-invoice XML (max 512 KiB). Advisory only: not KYB, not a payment authorization, not an official EN 16931/Peppol validator; malformed XML rejected free (400)"),
  expectedIban: z.string().min(1).max(42).optional().describe("Optional trusted expected supplier IBAN, required for allow (absent = review, ownership unverified); mismatch vs XML IBAN = block"),
  expectedAmount: z.number().positive().optional().describe("Optional expected payable amount; mismatch = block"),
  expectedCurrency: z.string().regex(/^[A-Z]{3}$/).optional().describe("Optional expected currency (ISO 3-letter); mismatch = block"),
  supplierCountry: z.string().regex(/^[A-Z]{2}$/).optional(),
  domains: z.array(z.string().min(1)).min(1).max(5).optional(),
  urls: z.array(httpsUrl).min(1).max(5).optional(),
  idempotencyKey: idem,
});
const SupplierSchema = z.object({
  supplier_id: z.string().min(1).max(128),
  invoice_number: z.string().min(1).max(128),
  amount_cents: z.number().int().positive(),
  currency: z.enum(["EUR", "USD", "GBP", "CHF", "SEK", "NOK", "DKK", "PLN", "CZK"]),
  iban: z.string().min(1).max(42),
  rf_reference: z.string().min(1).max(25).optional(),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  history: z.array(z.record(z.string(), z.unknown())).max(500).optional(),
  idempotencyKey: idem,
});
const SupplierScreenSchema = z.object({
  payment: SupplierSchema.omit({ idempotencyKey: true }),
  company: z.object({
    name: z.string().min(1).optional(),
    siren: z.string().regex(/^\d{9}$/).optional(),
    lei: z.string().length(20).optional(),
  }).refine((v) => v.name || v.siren || v.lei, "Provide company name, siren or lei"),
  expectedIban: z.string().min(1).max(42).optional().describe("Optional trusted expected supplier IBAN; allow only on match or with buyer-supplied history, neither = review; mismatch = block"),
  vat: z.object({
    countryCode: z.string().regex(/^[A-Z]{2}$/),
    vatNumber: z.string().min(1).max(32),
    expectedName: z.string().max(200).optional(),
  }).optional(),
  domains: z.array(z.string().min(1)).min(1).max(5).optional(),
  urls: z.array(httpsUrl).min(1).max(5).optional(),
  idempotencyKey: idem,
});
const ProductFeedSchema = z.object({
  items: z.array(z.record(z.string(), z.unknown())).min(1).max(5000)
    .refine((v) => new TextEncoder().encode(JSON.stringify(v)).byteLength <= 2 * 1024 * 1024, "items JSON must be <= 2 MiB"),
  idempotencyKey: idem,
});

// Note: @elizaos/core ActionParameterSchema has no minItems/maxItems;
// array bounds live in the descriptions and are enforced by zod in the
// handler before any quote or payment (the money gate).
const idemParam = {
  name: "idempotencyKey",
  description: "Optional UUID. Reuse the same key + same body within 24h to re-read a settled result with no second charge.",
  required: false,
  schema: { type: "string", pattern: "^[0-9a-fA-F-]{36}$" },
};

function toActionResult(result: Record<string, unknown>): ActionResult {
  const ok = result.ok === true;
  return {
    success: ok,
    text: JSON.stringify(result),
    data: {
      status: typeof result.status === "number" ? result.status : null,
      ok,
      idempotencyKey: typeof result.idempotencyKey === "string" ? result.idempotencyKey : null,
    },
    ...(ok ? {} : { error: typeof result.error === "string" ? result.error : "XSI call did not succeed" }),
  };
}

function makeAction(
  name: string,
  description: string,
  parameters: Action["parameters"],
  schema: z.ZodType,
  similes: string[],
  toCall: (input: never) => { toolDef: unknown; body: unknown; idempotencyKey?: string },
  payFetch: typeof fetch | undefined,
): Action {
  return {
    name,
    description,
    similes,
    parameters,
    egress: ["api.xsi-ai.com"],
    validate: async () => true,
    handler: async (_runtime, _message, _state, options) => {
      const params = (options && "parameters" in options ? options.parameters : undefined) ?? {};
      const parsed = schema.safeParse(params);
      if (!parsed.success) {
        // Invalid input is rejected locally, before any quote or payment.
        return toActionResult({ ok: false, error: `invalid parameters (not paid): ${parsed.error.issues.map((i) => i.message).join("; ")}` });
      }
      try {
        const { toolDef, body, idempotencyKey } = toCall(parsed.data as never);
        const result = await callTool(toolDef, body, payFetch ?? payFetchFromEnv(toolDef as { priceUsd: number }), idempotencyKey);
        return toActionResult(result as Record<string, unknown>);
      } catch (err) {
        return toActionResult({ ok: false, error: err instanceof Error ? err.message : String(err) });
      }
    },
  };
}

export function createXsiElizaPlugin(options: XsiElizaOptions = {}): Plugin {
  const { payFetch } = options;
  const actions: Action[] = [
    makeAction(
      "XSI_COMPANY_VERIFY",
      XSI_TOOLS.companyVerifyByName.description,
      [
        { name: "name", description: "Company name, e.g. DANONE (no SIREN needed)", required: false, schema: { type: "string", minLength: 1 } },
        { name: "siren", description: "9-digit French SIREN", required: false, schema: { type: "string", pattern: "^\\d{9}$" } },
        { name: "lei", description: "20-character LEI", required: false, schema: { type: "string", minLength: 20, maxLength: 20 } },
        idemParam,
      ],
      CompanySchema,
      ["VERIFY_COMPANY", "COMPANY_CHECK", "SUPPLIER_VERIFY", "SANCTIONS_SCREEN"],
      (input: { name?: string; siren?: string; lei?: string; idempotencyKey?: string }) => {
        const { idempotencyKey, ...body } = input;
        return { toolDef: XSI_TOOLS.companyVerifyByName, body, idempotencyKey };
      },
      payFetch,
    ),
    makeAction(
      "XSI_URL_SAFETY_BATCH_25",
      XSI_TOOLS.urlSafetyBatch25.description,
      [
        { name: "urls", description: "1-25 HTTPS URLs to preflight in one settlement", required: true, schema: { type: "array", items: { type: "string", pattern: "^https://" } } },
        idemParam,
      ],
      Urls25Schema,
      ["URL_SAFETY", "CHECK_URLS", "URL_PREFLIGHT"],
      (input: { urls: string[]; idempotencyKey?: string }) => ({
        toolDef: XSI_TOOLS.urlSafetyBatch25, body: { urls: input.urls }, idempotencyKey: input.idempotencyKey,
      }),
      payFetch,
    ),
    makeAction(
      "XSI_PROMPT_INJECTION_BATCH_20",
      XSI_TOOLS.promptInjectionBatch20.description,
      [
        { name: "urls", description: "1-20 public HTTPS URLs to scan before ingesting", required: true, schema: { type: "array", items: { type: "string", pattern: "^https://" } } },
        { name: "includeCleanedText", description: "Cleaned page text is untrusted content; opt in deliberately (default false)", required: false, schema: { type: "boolean", default: false } },
        idemParam,
      ],
      Urls20Schema,
      ["PROMPT_INJECTION_SCAN", "SCAN_URLS_FOR_INJECTION"],
      (input: { urls: string[]; includeCleanedText: boolean; idempotencyKey?: string }) => ({
        toolDef: XSI_TOOLS.promptInjectionBatch20,
        body: { input: { urls: input.urls, includeCleanedText: input.includeCleanedText } },
        idempotencyKey: input.idempotencyKey,
      }),
      payFetch,
    ),
    makeAction(
      "XSI_EXPORT_QA_BATCH",
      XSI_TOOLS.exportQaBatch.description,
      [
        {
          name: "jobs",
          description: "1-10 preset jobs, each { preset, records[] } (up to 100 records total), one call",
          required: true,
          schema: {
            type: "array",
            items: {
              type: "object",
              properties: {
                preset: { type: "string", minLength: 1 },
                records: { type: "array", items: { type: "object", additionalProperties: true } },
              },
              required: ["preset", "records"],
            },
          },
        },
        idemParam,
      ],
      ExportQaSchema,
      ["EXPORT_QA", "QA_EXPORT_RECORDS"],
      (input: { jobs: unknown[]; idempotencyKey?: string }) => ({
        toolDef: XSI_TOOLS.exportQaBatch, body: { jobs: input.jobs }, idempotencyKey: input.idempotencyKey,
      }),
      payFetch,
    ),
    makeAction(
      "XSI_INVOICE_TO_PAY_DOSSIER_EU",
      XSI_TOOLS.invoiceToPayDossierEu.description,
      [
        { name: "xml", description: "Required buyer-supplied UBL/CII e-invoice XML string (max 512 KiB); malformed XML rejected free (400), not an official validator", required: true, schema: { type: "string", minLength: 1, maxLength: 524288 } },
        { name: "expectedIban", description: "Optional trusted expected supplier IBAN, required for allow (absent = review, ownership unverified); mismatch vs XML IBAN = block", required: false, schema: { type: "string" } },
        { name: "expectedAmount", description: "Optional expected payable amount; mismatch = block", required: false, schema: { type: "number" } },
        { name: "expectedCurrency", description: "Optional expected currency (ISO 3-letter); mismatch = block", required: false, schema: { type: "string", pattern: "^[A-Z]{3}$" } },
        { name: "supplierCountry", description: "Optional supplier country (ISO 2-letter)", required: false, schema: { type: "string", pattern: "^[A-Z]{2}$" } },
        { name: "domains", description: "Optional 1-5 domains (RDAP)", required: false, schema: { type: "array", items: { type: "string" } } },
        { name: "urls", description: "Optional 1-5 public HTTPS URLs (URL safety)", required: false, schema: { type: "array", items: { type: "string", pattern: "^https://" } } },
        idemParam,
      ],
      InvoiceDossierSchema,
      ["INVOICE_TO_PAY_DOSSIER", "INVOICE_DOSSIER_EU", "PAY_INVOICE_CHECK"],
      (input: Record<string, unknown> & { idempotencyKey?: string }) => {
        const { idempotencyKey, ...body } = input;
        return { toolDef: XSI_TOOLS.invoiceToPayDossierEu, body, idempotencyKey };
      },
      payFetch,
    ),
    makeAction(
      "XSI_SUPPLIER_PAYMENT_SCREEN_EU",
      XSI_TOOLS.supplierPaymentScreenEu.description,
      [
        { name: "payment", description: "Required supplier invoice payment object {supplier_id, invoice_number, amount_cents, currency, iban, rf_reference?, due_date?, history?}: IBAN format/length/mod-97 checked only, no bank or account-holder verification", required: true, schema: { type: "object", additionalProperties: true } },
        { name: "company", description: "Required company object {name} (no SIREN needed) or {siren} or {lei}; EU FSF + OFAC + UK Sanctions List sanctions, UN unknown", required: true, schema: { type: "object", additionalProperties: true } },
        { name: "vat", description: "Optional VAT object {countryCode, vatNumber} (VIES)", required: false, schema: { type: "object", additionalProperties: true } },
        { name: "domains", description: "Optional 1-5 domains (RDAP)", required: false, schema: { type: "array", items: { type: "string" } } },
        { name: "urls", description: "Optional 1-5 public HTTPS URLs (URL safety)", required: false, schema: { type: "array", items: { type: "string", pattern: "^https://" } } },
        idemParam,
      ],
      SupplierScreenSchema,
      ["SUPPLIER_PAYMENT_SCREEN", "SCREEN_SUPPLIER_INVOICE", "SUPPLIER_SCREEN_EU"],
      (input: Record<string, unknown> & { idempotencyKey?: string }) => {
        const { idempotencyKey, ...body } = input;
        return { toolDef: XSI_TOOLS.supplierPaymentScreenEu, body, idempotencyKey };
      },
      payFetch,
    ),
    makeAction(
      "XSI_SUPPLIER_PAYMENT_PREFLIGHT",
      XSI_TOOLS.supplierPaymentPreflight.description,
      [
        { name: "supplier_id", description: "Your supplier id (max 128 chars)", required: true, schema: { type: "string", minLength: 1, maxLength: 128 } },
        { name: "invoice_number", description: "Supplier invoice number (max 128 chars)", required: true, schema: { type: "string", minLength: 1, maxLength: 128 } },
        { name: "amount_cents", description: "Invoice amount in minor units (cents), integer > 0", required: true, schema: { type: "integer", minimum: 1 } },
        { name: "currency", description: "One of EUR USD GBP CHF SEK NOK DKK PLN CZK", required: true, schema: { type: "string", enum: ["EUR", "USD", "GBP", "CHF", "SEK", "NOK", "DKK", "PLN", "CZK"] } },
        { name: "iban", description: "Supplier IBAN: format/length/mod-97 checked only, no bank or account-holder verification", required: true, schema: { type: "string", minLength: 1, maxLength: 42 } },
        { name: "rf_reference", description: "Optional RF creditor reference (checksum only)", required: false, schema: { type: "string", minLength: 1, maxLength: 25 } },
        { name: "due_date", description: "Optional ISO due date YYYY-MM-DD", required: false, schema: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" } },
        { name: "history", description: "Optional buyer-supplied prior invoices for duplicate/anomaly checks (max 500, not stored)", required: false, schema: { type: "array", items: { type: "object", additionalProperties: true } } },
        idemParam,
      ],
      SupplierSchema,
      ["SUPPLIER_PAYMENT_PREFLIGHT", "CHECK_SUPPLIER_INVOICE", "IBAN_PREFLIGHT"],
      (input: Record<string, unknown> & { idempotencyKey?: string }) => {
        const { idempotencyKey, ...body } = input;
        return { toolDef: XSI_TOOLS.supplierPaymentPreflight, body, idempotencyKey };
      },
      payFetch,
    ),
    makeAction(
      "XSI_PRODUCT_FEED_VALIDATOR",
      XSI_TOOLS.productFeedValidator.description,
      [
        {
          name: "items",
          description: "1-5,000 buyer-supplied feed items (2 MiB input, detail capped). Landing-page price/stock and channel approval are not checked; a ready score is not channel approval",
          required: true,
          schema: { type: "array", items: { type: "object", additionalProperties: true } },
        },
        idemParam,
      ],
      ProductFeedSchema,
      ["PRODUCT_FEED_VALIDATOR", "VALIDATE_PRODUCT_FEED", "FEED_QA"],
      (input: { items: unknown[]; idempotencyKey?: string }) => ({
        toolDef: XSI_TOOLS.productFeedValidator, body: { items: input.items }, idempotencyKey: input.idempotencyKey,
      }),
      payFetch,
    ),
  ];
  return {
    name: "xsi-ai-x402",
    description: "XSI-AI pay-per-call x402 tools (USDC on Base): company verify by name, URL safety batch, prompt-injection batch, export-QA batch, invoice-to-pay dossier EU ($0.09, advisory allow/review/block; not KYB, not a payment authorization, not an official EN 16931/Peppol validator, UN unknown), supplier-payment screen EU ($0.059, advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity), supplier-payment preflight lite ($0.009, format checks only, no bank/account-holder verification), product-feed validator ($0.09, ready score is not channel approval). Free quote asserted before paying; per-tool cap = exact listed price.",
    actions,
  };
}

/** Default plugin using the EVM_PRIVATE_KEY env wallet (server-side only). */
export const xsiElizaPlugin: Plugin = createXsiElizaPlugin();
