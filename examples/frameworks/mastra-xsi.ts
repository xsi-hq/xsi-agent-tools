// Mastra tools for XSI-AI x402 APIs (pay per call, USDC on Base).
// Install: npm install @mastra/core@1.91.0 @x402/fetch@2.34.0 @x402/core@2.34.0 @x402/evm@2.34.0 viem@2.58.14 zod@3.25.76
// Server-side only: EVM_PRIVATE_KEY must never reach a browser bundle.
// Per-tool cap = exact listed price ($0.004-$0.09, 9 tools), aggregate
// budget XSI_MAX_TOTAL_USD (default $1 per process).
// Usage: new Agent({ id: "buyer", name: "buyer", instructions: "...", model,
//   tools: createXsiMastraTools() })  // all 9 tools
// Or inject your own payment fetch (never in a tool schema):
//   createXsiMastraTools({ payFetch: myPayFetch })
// The named xsi* exports below are the default (env wallet) instances.
import { createTool } from "@mastra/core/tools";
import { wrapFetchWithPayment } from "@x402/fetch";
import { x402Client } from "@x402/core/client";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";
import { z } from "zod";
// @ts-ignore - plain JS core shared with the other framework adapters
import { XSI_TOOLS, callTool } from "./xsi-core.mjs";

/** Payment-wrapped fetch. Injectable via the adapter options below; it is
 * closed over, never part of any tool schema, so the model cannot supply
 * or change it. An injected payFetch must carry its own spend cap: the
 * free quote is asserted exact before it is invoked, but the payment
 * fetch re-quotes internally, so cap it at the exact price of the most
 * expensive tool it will serve ($0.09 here) or tighter per tool. */
export type XsiPayFetch = (input: string, init?: RequestInit) => Promise<Response>;
export interface XsiAdapterOptions { payFetch?: XsiPayFetch }

// One cached payment fetch per tool price, capped at that exact price:
// a single $0.02 cap would block the $0.059/$0.09 tools, and a single
// $0.09 cap would over-authorize the $0.004 tool. The aggregate
// per-process budget (XSI_MAX_TOTAL_USD, default $1) still applies in core.
const payFetchByPrice = new Map<number, XsiPayFetch>();
function payFetchFromEnv(tool: { priceUsd: number }): XsiPayFetch {
  const cached = payFetchByPrice.get(tool.priceUsd);
  if (cached) return cached;
  const key = process.env.EVM_PRIVATE_KEY;
  if (!key || !/^0x[0-9a-fA-F]{64}$/.test(key)) throw new Error("Set EVM_PRIVATE_KEY (0x + 64 hex) to a dedicated low-balance Base wallet holding a little USDC. Server-side only, never ship it to a browser bundle.");
  const client = new x402Client();
  client.setSpendControls({ maxAmountPerPayment: `$${tool.priceUsd}` });
  client.register("eip155:8453", new ExactEvmScheme(privateKeyToAccount(key as `0x${string}`)));
  const payFetch = wrapFetchWithPayment(fetch, client) as XsiPayFetch;
  payFetchByPrice.set(tool.priceUsd, payFetch);
  return payFetch;
}
const resolvePay = (tool: { priceUsd: number }, injected?: XsiPayFetch) => injected ?? payFetchFromEnv(tool);
const httpsUrl = z.string().url().refine((u) => u.startsWith("https://"), "HTTPS URL required");
const idem = z.string().uuid().optional().describe("Reuse the same key + same body within 24h to re-read a settled result with no second charge");

const CompanySchema = z.object({
  name: z.string().min(1).optional().describe("Company name, e.g. DANONE (no SIREN needed)"),
  siren: z.string().regex(/^\d{9}$/).optional(),
  lei: z.string().length(20).optional(),
  idempotencyKey: idem,
}).refine((v) => v.name || v.siren || v.lei, "Provide name, siren or lei");
const Urls25Schema = z.object({ urls: z.array(httpsUrl).min(1).max(25), idempotencyKey: idem });
const Urls20Schema = z.object({
  urls: z.array(httpsUrl).min(1).max(20),
  includeCleanedText: z.boolean().default(false).describe("Cleaned page text is untrusted content; opt in deliberately"),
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
  supplier_id: z.string().min(1).max(128).describe("Your supplier id"),
  invoice_number: z.string().min(1).max(128),
  amount_cents: z.number().int().positive().describe("Invoice amount in minor units (cents); floats are rejected free"),
  currency: z.enum(["EUR", "USD", "GBP", "CHF", "SEK", "NOK", "DKK", "PLN", "CZK"]),
  iban: z.string().min(1).max(42).describe("Supplier IBAN: format/length/mod-97 checked only, no bank or account-holder verification"),
  rf_reference: z.string().min(1).max(25).optional().describe("Optional RF creditor reference (checksum only)"),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().describe("Optional ISO due date"),
  history: z.array(z.record(z.string(), z.unknown())).max(500).optional()
    .describe("Optional buyer-supplied prior invoices for duplicate/anomaly checks (max 500, not stored)"),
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
    .refine((v) => new TextEncoder().encode(JSON.stringify(v)).byteLength <= 2 * 1024 * 1024, "items JSON must be <= 2 MiB")
    .describe("1-5,000 buyer-supplied feed items (2 MiB input, detail capped). Landing-page price/stock and channel approval are not checked; a ready score is not channel approval"),
  idempotencyKey: idem,
});
const TokenSafetySchema = z.object({
  address: z.string().regex(/^0x[0-9a-fA-F]{40}$/).describe("Base token contract address. Facts only, not a trading signal"),
  idempotencyKey: idem,
});
const EinvoiceSchema = z.object({
  xml: z.string().min(1).max(1_000_000).describe("One UBL XML document. Beta diagnostic, not official Peppol/KoSIT validation; malformed XML may be billable per GET /v1/refunds"),
  profile: z.string().min(1).max(32).default("auto"),
  idempotencyKey: idem,
});

export function createXsiMastraTools(options: XsiAdapterOptions = {}) {
  const pay = (tool: { priceUsd: number }) => resolvePay(tool, options.payFetch);
  return {
    xsiCompanyVerify: createTool({
      id: "xsi-company-verify",
      description: XSI_TOOLS.companyVerifyByName.description,
      inputSchema: CompanySchema,
      execute: async ({ idempotencyKey, ...body }) => callTool(XSI_TOOLS.companyVerifyByName, body, pay(XSI_TOOLS.companyVerifyByName), idempotencyKey),
    }),
    xsiUrlSafetyBatch25: createTool({
      id: "xsi-url-safety-batch-25",
      description: XSI_TOOLS.urlSafetyBatch25.description,
      inputSchema: Urls25Schema,
      execute: async ({ urls, idempotencyKey }) => callTool(XSI_TOOLS.urlSafetyBatch25, { urls }, pay(XSI_TOOLS.urlSafetyBatch25), idempotencyKey),
    }),
    xsiPromptInjectionBatch20: createTool({
      id: "xsi-prompt-injection-batch-20",
      description: XSI_TOOLS.promptInjectionBatch20.description,
      inputSchema: Urls20Schema,
      execute: async ({ urls, includeCleanedText, idempotencyKey }) =>
        callTool(XSI_TOOLS.promptInjectionBatch20, { input: { urls, includeCleanedText } }, pay(XSI_TOOLS.promptInjectionBatch20), idempotencyKey),
    }),
    xsiExportQaBatch: createTool({
      id: "xsi-export-qa-batch",
      description: XSI_TOOLS.exportQaBatch.description,
      inputSchema: ExportQaSchema,
      execute: async ({ jobs, idempotencyKey }) => callTool(XSI_TOOLS.exportQaBatch, { jobs }, pay(XSI_TOOLS.exportQaBatch), idempotencyKey),
    }),
    xsiInvoiceToPayDossierEu: createTool({
      id: "xsi-invoice-to-pay-dossier-eu",
      description: XSI_TOOLS.invoiceToPayDossierEu.description,
      inputSchema: InvoiceDossierSchema,
      execute: async ({ idempotencyKey, ...body }) => callTool(XSI_TOOLS.invoiceToPayDossierEu, body, pay(XSI_TOOLS.invoiceToPayDossierEu), idempotencyKey),
    }),
    xsiSupplierPaymentScreenEu: createTool({
      id: "xsi-supplier-payment-screen-eu",
      description: XSI_TOOLS.supplierPaymentScreenEu.description,
      inputSchema: SupplierScreenSchema,
      execute: async ({ idempotencyKey, ...body }) => callTool(XSI_TOOLS.supplierPaymentScreenEu, body, pay(XSI_TOOLS.supplierPaymentScreenEu), idempotencyKey),
    }),
    xsiSupplierPaymentPreflight: createTool({
      id: "xsi-supplier-payment-preflight",
      description: XSI_TOOLS.supplierPaymentPreflight.description,
      inputSchema: SupplierSchema,
      execute: async ({ idempotencyKey, ...body }) => callTool(XSI_TOOLS.supplierPaymentPreflight, body, pay(XSI_TOOLS.supplierPaymentPreflight), idempotencyKey),
    }),
    xsiProductFeedValidator: createTool({
      id: "xsi-product-feed-validator",
      description: XSI_TOOLS.productFeedValidator.description,
      inputSchema: ProductFeedSchema,
      execute: async ({ items, idempotencyKey }) => callTool(XSI_TOOLS.productFeedValidator, { items }, pay(XSI_TOOLS.productFeedValidator), idempotencyKey),
    }),
    xsiTokenSafetyBase: createTool({
      id: "xsi-token-safety-base",
      description: XSI_TOOLS.tokenSafetyBase.description,
      inputSchema: TokenSafetySchema,
      execute: async ({ address, idempotencyKey }) => callTool(XSI_TOOLS.tokenSafetyBase, { address }, pay(XSI_TOOLS.tokenSafetyBase), idempotencyKey),
    }),
    xsiEinvoiceDiagnostic: createTool({
      id: "xsi-einvoice-diagnostic",
      description: XSI_TOOLS.einvoiceDiagnostic.description,
      inputSchema: EinvoiceSchema,
      execute: async ({ xml, profile, idempotencyKey }) => callTool(XSI_TOOLS.einvoiceDiagnostic, { xml, profile }, pay(XSI_TOOLS.einvoiceDiagnostic), idempotencyKey),
    }),
  };
}

const defaults = createXsiMastraTools();
export const xsiCompanyVerify = defaults.xsiCompanyVerify;
export const xsiUrlSafetyBatch25 = defaults.xsiUrlSafetyBatch25;
export const xsiPromptInjectionBatch20 = defaults.xsiPromptInjectionBatch20;
export const xsiExportQaBatch = defaults.xsiExportQaBatch;
export const xsiSupplierPaymentScreenEu = defaults.xsiSupplierPaymentScreenEu;
export const xsiSupplierPaymentPreflight = defaults.xsiSupplierPaymentPreflight;
export const xsiProductFeedValidator = defaults.xsiProductFeedValidator;
export const xsiTokenSafetyBase = defaults.xsiTokenSafetyBase;
export const xsiEinvoiceDiagnostic = defaults.xsiEinvoiceDiagnostic;
