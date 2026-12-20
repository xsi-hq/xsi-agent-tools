// Vercel AI SDK tools for XSI-AI x402 APIs (pay per call, USDC on Base).
// Install: npm install ai@7.1.15 @x402/fetch@2.34.0 @x402/core@2.34.0 @x402/evm@2.34.0 viem@2.58.14 zod@3.25.76
// Server-side only: EVM_PRIVATE_KEY must never reach a browser bundle.
// Per-call cap $0.02, aggregate budget XSI_MAX_TOTAL_USD (default $1).
// Usage:
//   import { generateText, stepCountIs } from "ai";
//   import { xsiTools } from "./vercel-ai-sdk-xsi";
//   await generateText({ model, tools: xsiTools(), stopWhen: stepCountIs(5),
//     prompt: "Verify DANONE before we pay this supplier" });
import { tool } from "ai";
import { wrapFetchWithPayment } from "@x402/fetch";
import { x402Client } from "@x402/core/client";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";
import { z } from "zod";
// @ts-ignore - plain JS core shared with the other framework adapters
import { XSI_TOOLS, callTool } from "./xsi-core.mjs";

let cachedPayFetch: ReturnType<typeof wrapFetchWithPayment> | undefined;
function payFetchFromEnv() {
  if (cachedPayFetch) return cachedPayFetch;
  const key = process.env.EVM_PRIVATE_KEY;
  if (!key || !/^0x[0-9a-fA-F]{64}$/.test(key)) throw new Error("Set EVM_PRIVATE_KEY (0x + 64 hex) to a dedicated low-balance Base wallet holding a little USDC. Server-side only, never ship it to a browser bundle.");
  const client = new x402Client();
  client.setSpendControls({ maxAmountPerPayment: "$0.02" });
  client.register("eip155:8453", new ExactEvmScheme(privateKeyToAccount(key as `0x${string}`)));
  cachedPayFetch = wrapFetchWithPayment(fetch, client);
  return cachedPayFetch;
}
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
  jobs: z.array(z.object({ preset: z.string().min(1), records: z.array(z.record(z.string(), z.unknown())).min(1) })).min(1).max(10),
  idempotencyKey: idem,
});

export function xsiTools() {
  return {
    xsiCompanyVerify: tool({
      description: XSI_TOOLS.companyVerifyByName.description,
      inputSchema: CompanySchema,
      execute: async ({ idempotencyKey, ...body }) => callTool(XSI_TOOLS.companyVerifyByName, body, payFetchFromEnv(), idempotencyKey),
    }),
    xsiUrlSafetyBatch25: tool({
      description: XSI_TOOLS.urlSafetyBatch25.description,
      inputSchema: Urls25Schema,
      execute: async ({ urls, idempotencyKey }) => callTool(XSI_TOOLS.urlSafetyBatch25, { urls }, payFetchFromEnv(), idempotencyKey),
    }),
    xsiPromptInjectionBatch20: tool({
      description: XSI_TOOLS.promptInjectionBatch20.description,
      inputSchema: Urls20Schema,
      execute: async ({ urls, includeCleanedText, idempotencyKey }) =>
        callTool(XSI_TOOLS.promptInjectionBatch20, { input: { urls, includeCleanedText } }, payFetchFromEnv(), idempotencyKey),
    }),
    xsiExportQaBatch: tool({
      description: XSI_TOOLS.exportQaBatch.description,
      inputSchema: ExportQaSchema,
      execute: async ({ jobs, idempotencyKey }) => callTool(XSI_TOOLS.exportQaBatch, { jobs }, payFetchFromEnv(), idempotencyKey),
    }),
  };
}
