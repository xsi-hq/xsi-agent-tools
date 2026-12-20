// OpenAI Agents SDK tools for XSI-AI x402 APIs (pay per call, USDC on Base).
// Install: npm install @openai/agents@0.24.0 @x402/fetch@2.34.0 @x402/core@2.34.0 @x402/evm@2.34.0 viem@2.58.14 zod@4.6.7
// Server-side only: the payment wallet key must never reach a browser bundle
// and is never part of the agent-facing tool schema.
// Per-call cap $0.02, aggregate budget XSI_MAX_TOTAL_USD (default $1).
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
   * The $0.02 per-call cap is only enforced on the env-wallet path; an injected
   * fetch must carry its own spend controls (e.g. setSpendControls
   * maxAmountPerPayment "$0.02"). The core still asserts the exact quoted
   * amount/asset/payTo before paying and enforces the aggregate budget, but
   * the paid call re-quotes server-side (quote-to-payment TOCTOU): the 402 of
   * the paid request is what your fetch actually signs.
   */
  payFetch?: typeof fetch;
}

let cachedPayFetch: ReturnType<typeof wrapFetchWithPayment> | undefined;
function payFetchFromEnv() {
  if (cachedPayFetch) return cachedPayFetch;
  const key = process.env.EVM_PRIVATE_KEY;
  if (!key || !/^0x[0-9a-fA-F]{64}$/.test(key)) throw new Error("Set EVM_PRIVATE_KEY (0x + 64 hex) to a dedicated low-balance Base wallet holding a little USDC, or inject { payFetch }. Server-side only, never ship it to a browser bundle.");
  const client = new x402Client();
  client.setSpendControls({ maxAmountPerPayment: "$0.02" });
  client.register("eip155:8453", new ExactEvmScheme(privateKeyToAccount(key as `0x${string}`)));
  cachedPayFetch = wrapFetchWithPayment(fetch, client);
  return cachedPayFetch;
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

type PayFetch = typeof fetch;
async function runTool(
  toolDef: unknown, body: unknown, payFetch: PayFetch | undefined, idempotencyKey: string | null,
) {
  try {
    return await callTool(toolDef, body, payFetch ?? payFetchFromEnv(), idempotencyKey ?? undefined);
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
  ];
}
