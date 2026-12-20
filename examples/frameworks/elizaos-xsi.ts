// ElizaOS plugin for XSI-AI x402 APIs (pay per call, USDC on Base).
// Requires Node.js >= 24 (@elizaos/core@2.0.5 engines). Install: npm install @elizaos/core@2.0.5 @x402/fetch@2.34.0 @x402/core@2.34.0 @x402/evm@2.34.0 viem@2.58.14 zod@4.6.7
// Server-side only: the payment wallet key must never reach a browser bundle
// and is never part of the agent-facing action parameters.
// Per-call cap $0.02, aggregate budget XSI_MAX_TOTAL_USD (default $1).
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
        const result = await callTool(toolDef, body, payFetch ?? payFetchFromEnv(), idempotencyKey);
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
        { name: "urls", description: "1-25 HTTPS URLs to preflight in one settlement", required: true, schema: { type: "array", minItems: 1, maxItems: 25, items: { type: "string", pattern: "^https://" } } },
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
        { name: "urls", description: "1-20 public HTTPS URLs to scan before ingesting", required: true, schema: { type: "array", minItems: 1, maxItems: 20, items: { type: "string", pattern: "^https://" } } },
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
            minItems: 1,
            maxItems: 10,
            items: {
              type: "object",
              properties: {
                preset: { type: "string", minLength: 1 },
                records: { type: "array", minItems: 1, maxItems: 100, items: { type: "object", additionalProperties: true } },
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
  ];
  return {
    name: "xsi-ai-x402",
    description: "XSI-AI pay-per-call x402 tools (USDC on Base): company verify by name, URL safety batch, prompt-injection batch, export-QA batch. Free quote asserted before paying; per-call cap $0.02.",
    actions,
  };
}

/** Default plugin using the EVM_PRIVATE_KEY env wallet (server-side only). */
export const xsiElizaPlugin: Plugin = createXsiElizaPlugin();
