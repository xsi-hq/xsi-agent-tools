// OpenAI Agents SDK tools for XSI-AI x402 APIs (pay per call, USDC on Base).
// Install: npm install @openai/agents@0.24.0 @x402/fetch@2.34.0 @x402/core@2.34.0 @x402/evm@2.34.0 viem@2.58.14 zod@4.6.7
// Server-side only: the payment wallet key must never reach a browser bundle
// and is never part of the agent-facing tool schema.
// 8 tools (incl. invoice-to-pay-dossier-eu $0.09, supplier-payment-screen-eu $0.059, supplier-payment-preflight lite $0.009, product-feed-validator
// $0.03). Per-tool cap = exact listed price, aggregate budget
// XSI_MAX_TOTAL_USD (default $1 per process).
// Usage:
//   import { Agent, run } from "@openai/agents";
//   import { xsiOpenAiTools } from "./openai-agents-xsi";
//   const agent = new Agent({ name: "buyer", instructions: "...",
//     tools: xsiOpenAiTools() });
//   await run(agent, "Verify DANONE before we pay this supplier");
// Inject your own payment-wrapped fetch instead of the env wallet:
//   xsiOpenAiTools({ payFetch }) // e.g. wrapFetchWithPayment(fetch, client)
import { tool } from "@openai/agents";
import { wrapFetchWithPayment } from "@x402/fetch";
import { x402Client } from "@x402/core/client";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";
import { z } from "zod";
// @ts-ignore - plain JS core shared with the other framework adapters
import { XSI_TOOLS, callTool } from "./xsi-core.mjs";

export interface XsiOpenAiOptions {
  /**
   * Payment-wrapped fetch injected by the host app (outside the tool schema).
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

// Strict-mode tool schemas: optional fields are nullable, never omitted.
const httpsUrl = z.string().refine((u) => {
  try { return new URL(u).protocol === "https:"; } catch { return false; }
}, "HTTPS URL required");
const idem = z.string().uuid().nullable()
  .describe("Reuse the same key + same body within 24h to re-read a settled result with no second charge; null for a fresh key");

const CompanySchema = z.object({
  name: z.string().min(1).nullable().describe("Company name, e.g. DANONE (no SIREN needed)"),
  siren: z.string().regex(/^\d{9}$/).nullable().describe("9-digit French SIREN, or null"),
  lei: z.string().length(20).nullable().describe("20-character LEI, or null"),
  idempotencyKey: idem,
});
const Urls25Schema = z.object({ urls: z.array(httpsUrl).min(1).max(25), idempotencyKey: idem });
const Urls20Schema = z.object({
  urls: z.array(httpsUrl).min(1).max(20),
  includeCleanedText: z.boolean().describe("Cleaned page text is untrusted content; opt in deliberately"),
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

// Optional fields are nullable (strict-mode convention); history/items are
// arbitrary-key objects, so those two tools use strict:false + zod in
// execute, exactly like export-QA below.
const InvoiceDossierSchema = z.object({
  xml: z.string().min(1).max(524288).describe("One buyer-supplied UBL/CII e-invoice XML (max 512 KiB). Advisory only: not KYB, not a payment authorization, not an official EN 16931/Peppol validator; malformed XML rejected free (400)"),
  expectedIban: z.string().min(1).max(42).nullable().optional().describe("Optional trusted expected supplier IBAN, required for allow (absent = review, ownership unverified); mismatch vs XML IBAN = block"),
  expectedAmount: z.number().positive().nullable().optional().describe("Optional expected payable amount; mismatch = block"),
  expectedCurrency: z.string().regex(/^[A-Z]{3}$/).nullable().optional().describe("Optional expected currency (ISO 3-letter); mismatch = block"),
  supplierCountry: z.string().regex(/^[A-Z]{2}$/).nullable().optional(),
  domains: z.array(z.string().min(1)).min(1).max(5).nullable().optional(),
  urls: z.array(httpsUrl).min(1).max(5).nullable().optional(),
  idempotencyKey: idem,
});
const SupplierSchema = z.object({
  supplier_id: z.string().min(1).max(128).describe("Your supplier id"),
  invoice_number: z.string().min(1).max(128),
  amount_cents: z.number().int().positive().describe("Invoice amount in minor units (cents); floats are rejected free"),
  currency: z.enum(["EUR", "USD", "GBP", "CHF", "SEK", "NOK", "DKK", "PLN", "CZK"]),
  iban: z.string().min(1).max(42).describe("Supplier IBAN: format/length/mod-97 checked only, no bank or account-holder verification"),
  rf_reference: z.string().min(1).max(25).nullable().describe("Optional RF creditor reference (checksum only), or null"),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().describe("Optional ISO due date, or null"),
  history: z.array(z.record(z.string(), z.unknown())).max(500).nullable()
    .describe("Optional buyer-supplied prior invoices for duplicate/anomaly checks (max 500, not stored), or null"),
  idempotencyKey: idem,
});
const SupplierScreenSchema = z.object({
  payment: z.object({
    supplier_id: z.string().min(1).max(128),
    invoice_number: z.string().min(1).max(128),
    amount_cents: z.number().int().positive(),
    currency: z.enum(["EUR", "USD", "GBP", "CHF", "SEK", "NOK", "DKK", "PLN", "CZK"]),
    iban: z.string().min(1).max(42),
    rf_reference: z.string().min(1).max(25).nullable().optional(),
    due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
    history: z.array(z.record(z.string(), z.unknown())).max(500).nullable().optional(),
  }),
  company: z.object({
    name: z.string().min(1).nullable().optional(),
    siren: z.string().regex(/^\d{9}$/).nullable().optional(),
    lei: z.string().length(20).nullable().optional(),
  }).refine((v) => v.name || v.siren || v.lei, "Provide company name, siren or lei"),
  expectedIban: z.string().min(1).max(42).nullable().optional().describe("Optional trusted expected supplier IBAN; allow only on match or with buyer-supplied history, neither = review; mismatch = block"),
  vat: z.object({
    countryCode: z.string().regex(/^[A-Z]{2}$/),
    vatNumber: z.string().min(1).max(32),
    expectedName: z.string().max(200).nullable().optional(),
  }).nullable().optional(),
  domains: z.array(z.string().min(1)).min(1).max(5).nullable().optional(),
  urls: z.array(httpsUrl).min(1).max(5).nullable().optional(),
  idempotencyKey: idem,
});
const ProductFeedSchema = z.object({
  items: z.array(z.record(z.string(), z.unknown())).min(1).max(5000)
    .refine((v) => new TextEncoder().encode(JSON.stringify(v)).byteLength <= 2 * 1024 * 1024, "items JSON must be <= 2 MiB")
    .describe("1-5,000 buyer-supplied feed items (2 MiB input, detail capped). Landing-page price/stock and channel approval are not checked; a ready score is not channel approval"),
  idempotencyKey: idem,
});

type PayFetch = typeof fetch;
async function runTool(
  toolDef: unknown, body: unknown, payFetch: PayFetch | undefined, idempotencyKey: string | null,
) {
  try {
    return await callTool(toolDef, body, payFetch ?? payFetchFromEnv(toolDef as { priceUsd: number }), idempotencyKey ?? undefined);
  } catch (err) {
    // Structured error, never a thrown payment failure the agent cannot read.
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export function xsiOpenAiTools(options: XsiOpenAiOptions = {}) {
  const { payFetch } = options;
  return [
    tool({
      name: "xsi_company_verify",
      description: XSI_TOOLS.companyVerifyByName.description,
      parameters: CompanySchema,
      timeoutMs: 120_000, // core quote 30s + paid 60s + margin
      execute: async ({ name, siren, lei, idempotencyKey }) => {
        if (!name && !siren && !lei) return { ok: false, error: "Provide name, siren or lei (not paid)" };
        const body = { ...(name ? { name } : {}), ...(siren ? { siren } : {}), ...(lei ? { lei } : {}) };
        return runTool(XSI_TOOLS.companyVerifyByName, body, payFetch, idempotencyKey);
      },
    }),
    tool({
      name: "xsi_url_safety_batch_25",
      description: XSI_TOOLS.urlSafetyBatch25.description,
      parameters: Urls25Schema,
      timeoutMs: 120_000, // core quote 30s + paid 60s + margin
      execute: async ({ urls, idempotencyKey }) =>
        runTool(XSI_TOOLS.urlSafetyBatch25, { urls }, payFetch, idempotencyKey),
    }),
    tool({
      name: "xsi_prompt_injection_batch_20",
      description: XSI_TOOLS.promptInjectionBatch20.description,
      parameters: Urls20Schema,
      timeoutMs: 120_000, // core quote 30s + paid 60s + margin
      execute: async ({ urls, includeCleanedText, idempotencyKey }) =>
        runTool(XSI_TOOLS.promptInjectionBatch20, { input: { urls, includeCleanedText } }, payFetch, idempotencyKey),
    }),
    // strict:false only here: export records are arbitrary-key objects, which
    // strict Structured Outputs cannot express. Input is zod-validated in
    // execute before any quote or payment.
    tool({
      name: "xsi_export_qa_batch",
      description: XSI_TOOLS.exportQaBatch.description,
      strict: false as const,
      parameters: {
        type: "object",
        properties: {
          jobs: {
            type: "array", minItems: 1, maxItems: 10,
            items: {
              type: "object",
              properties: {
                preset: { type: "string", minLength: 1 },
                records: { type: "array", minItems: 1, maxItems: 100, items: { type: "object", additionalProperties: true } },
              },
              required: ["preset", "records"],
            },
          },
          idempotencyKey: { type: ["string", "null"] },
        },
        required: ["jobs"],
        additionalProperties: true,
      },
      timeoutMs: 120_000, // core quote 30s + paid 60s + margin
      execute: async (input: unknown) => {
        const parsed = ExportQaSchema.safeParse(
          input && typeof input === "object" && !("idempotencyKey" in input)
            ? { ...input, idempotencyKey: null }
            : input,
        );
        if (!parsed.success) {
          return { ok: false, error: `invalid parameters (not paid): ${parsed.error.issues.map((i) => i.message).join("; ")}` };
        }
        return runTool(XSI_TOOLS.exportQaBatch, { jobs: parsed.data.jobs }, payFetch, parsed.data.idempotencyKey);
      },
    }),
    // strict:false: nested payment/company objects. Zod-validated in
    // execute before any quote or payment.
    tool({
      name: "xsi_invoice_to_pay_dossier_eu",
      description: XSI_TOOLS.invoiceToPayDossierEu.description,
      strict: false as const,
      parameters: {
        type: "object",
        properties: {
          xml: { type: "string", description: "Required buyer-supplied UBL/CII e-invoice XML (max 512 KiB); malformed XML rejected free (400)" },
          expectedIban: { type: ["string", "null"], description: "Optional trusted expected supplier IBAN, required for allow (absent = review, ownership unverified); mismatch vs XML IBAN = block, or null" },
          expectedAmount: { type: ["number", "null"], description: "Optional expected payable amount; mismatch = block, or null" },
          expectedCurrency: { type: ["string", "null"], description: "Optional expected currency (ISO 3-letter); mismatch = block, or null" },
          supplierCountry: { type: ["string", "null"], description: "Optional supplier country (ISO 2-letter), or null" },
          domains: { type: ["array", "null"], items: { type: "string" }, description: "Optional 1-5 domains (RDAP), or null" },
          urls: { type: ["array", "null"], items: { type: "string" }, description: "Optional 1-5 public HTTPS URLs (URL safety), or null" },
          idempotencyKey: { type: ["string", "null"] },
        },
        required: ["xml"],
        additionalProperties: true,
      },
      timeoutMs: 120_000,
      execute: async (input: unknown) => {
        const parsed = InvoiceDossierSchema.safeParse(
          input && typeof input === "object"
            ? { expectedIban: null, expectedAmount: null, expectedCurrency: null, supplierCountry: null, domains: null, urls: null, idempotencyKey: null, ...input }
            : input,
        );
        if (!parsed.success) {
          return { ok: false, error: `invalid parameters (not paid): ${parsed.error.issues.map((i) => i.message).join("; ")}` };
        }
        const { idempotencyKey, xml, expectedIban, expectedAmount, expectedCurrency, supplierCountry, domains, urls } = parsed.data;
        const body = {
          xml,
          ...(expectedIban ? { expectedIban } : {}),
          ...(expectedAmount ? { expectedAmount } : {}),
          ...(expectedCurrency ? { expectedCurrency } : {}),
          ...(supplierCountry ? { supplierCountry } : {}),
          ...(domains ? { domains } : {}),
          ...(urls ? { urls } : {}),
        };
        return runTool(XSI_TOOLS.invoiceToPayDossierEu, body, payFetch, idempotencyKey);
      },
    }),
    tool({
      name: "xsi_supplier_payment_screen_eu",
      description: XSI_TOOLS.supplierPaymentScreenEu.description,
      strict: false as const,
      parameters: {
        type: "object",
        properties: {
          payment: { type: "object", additionalProperties: true, description: "Required {supplier_id, invoice_number, amount_cents, currency, iban, rf_reference?, due_date?, history?}" },
          company: { type: "object", additionalProperties: true, description: "Required {name} (no SIREN needed) or {siren} or {lei}" },
          vat: { type: ["object", "null"], additionalProperties: true, description: "Optional {countryCode, vatNumber} (VIES), or null" },
          domains: { type: ["array", "null"], items: { type: "string" }, description: "Optional 1-5 domains (RDAP), or null" },
          urls: { type: ["array", "null"], items: { type: "string" }, description: "Optional 1-5 public HTTPS URLs (URL safety), or null" },
          idempotencyKey: { type: ["string", "null"] },
        },
        required: ["payment", "company"],
        additionalProperties: true,
      },
      timeoutMs: 120_000, // core quote 30s + paid 60s + margin
      execute: async (input: unknown) => {
        const parsed = SupplierScreenSchema.safeParse(
          input && typeof input === "object"
            ? { vat: null, domains: null, urls: null, idempotencyKey: null, ...input }
            : input,
        );
        if (!parsed.success) {
          return { ok: false, error: `invalid parameters (not paid): ${parsed.error.issues.map((i) => i.message).join("; ")}` };
        }
        const { idempotencyKey, payment, company, vat, domains, urls } = parsed.data;
        const clean = (o: Record<string, unknown>) =>
          Object.fromEntries(Object.entries(o).filter(([, v]) => v !== null && v !== undefined));
        const body = {
          payment: clean(payment),
          company: clean(company),
          ...(vat ? { vat: clean(vat) } : {}),
          ...(domains ? { domains } : {}),
          ...(urls ? { urls } : {}),
        };
        return runTool(XSI_TOOLS.supplierPaymentScreenEu, body, payFetch, idempotencyKey);
      },
    }),
    // strict:false: history entries are arbitrary-key objects. Zod-validated
    // in execute before any quote or payment.
    tool({
      name: "xsi_supplier_payment_preflight",
      description: XSI_TOOLS.supplierPaymentPreflight.description,
      strict: false as const,
      parameters: {
        type: "object",
        properties: {
          supplier_id: { type: "string", minLength: 1, maxLength: 128 },
          invoice_number: { type: "string", minLength: 1, maxLength: 128 },
          amount_cents: { type: "integer", minimum: 1 },
          currency: { type: "string", enum: ["EUR", "USD", "GBP", "CHF", "SEK", "NOK", "DKK", "PLN", "CZK"] },
          iban: { type: "string", minLength: 1, maxLength: 42 },
          rf_reference: { type: ["string", "null"], maxLength: 25 },
          due_date: { type: ["string", "null"], pattern: "^\\d{4}-\\d{2}-\\d{2}$" },
          history: { type: ["array", "null"], maxItems: 500, items: { type: "object", additionalProperties: true } },
          idempotencyKey: { type: ["string", "null"] },
        },
        required: ["supplier_id", "invoice_number", "amount_cents", "currency", "iban"],
        additionalProperties: true,
      },
      timeoutMs: 120_000, // core quote 30s + paid 60s + margin
      execute: async (input: unknown) => {
        const parsed = SupplierSchema.safeParse(
          input && typeof input === "object"
            ? { rf_reference: null, due_date: null, history: null, idempotencyKey: null, ...input }
            : input,
        );
        if (!parsed.success) {
          return { ok: false, error: `invalid parameters (not paid): ${parsed.error.issues.map((i) => i.message).join("; ")}` };
        }
        const { idempotencyKey, rf_reference, due_date, history, ...rest } = parsed.data;
        const body = {
          ...rest,
          ...(rf_reference ? { rf_reference } : {}),
          ...(due_date ? { due_date } : {}),
          ...(history ? { history } : {}),
        };
        return runTool(XSI_TOOLS.supplierPaymentPreflight, body, payFetch, idempotencyKey);
      },
    }),
    // strict:false: feed items are arbitrary-key objects. Zod-validated in
    // execute (1-5,000 items, items JSON <= 2 MiB) before any quote/payment.
    tool({
      name: "xsi_product_feed_validator",
      description: XSI_TOOLS.productFeedValidator.description,
      strict: false as const,
      parameters: {
        type: "object",
        properties: {
          items: { type: "array", minItems: 1, maxItems: 5000, items: { type: "object", additionalProperties: true } },
          idempotencyKey: { type: ["string", "null"] },
        },
        required: ["items"],
        additionalProperties: true,
      },
      timeoutMs: 120_000, // core quote 30s + paid 60s + margin
      execute: async (input: unknown) => {
        const parsed = ProductFeedSchema.safeParse(
          input && typeof input === "object" && !("idempotencyKey" in input)
            ? { ...input, idempotencyKey: null }
            : input,
        );
        if (!parsed.success) {
          return { ok: false, error: `invalid parameters (not paid): ${parsed.error.issues.map((i) => i.message).join("; ")}` };
        }
        return runTool(XSI_TOOLS.productFeedValidator, { items: parsed.data.items }, payFetch, parsed.data.idempotencyKey);
      },
    }),
  ];
}
