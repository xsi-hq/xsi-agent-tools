// Coinbase AgentKit action provider for XSI-AI x402 tools.
// Install: npm install @coinbase/agentkit@0.10.4 @x402/fetch@2.34.0 @x402/core@2.34.0 @x402/evm@2.34.0 viem@2.58.14 zod@3.25.76
// tsconfig needs experimentalDecorators + emitDecoratorMetadata, and a real
// tsc build: esbuild/tsx do not emit decorator metadata and AgentKit throws.
// NOTE: payment uses a dedicated low-balance Base wallet from EVM_PRIVATE_KEY
// (server-side only), NOT the AgentKit wallet provider: x402 signing needs an
// EVM signer, which CDP/smart wallets do not expose as a raw key. Per-call cap
// $0.02, aggregate budget XSI_MAX_TOTAL_USD (default $1), quote asserted first.
// Usage:
//   const agentKit = await AgentKit.from({ walletProvider, actionProviders: [xsiActionProvider()] });
import { ActionProvider, CreateAction, Network, WalletProvider } from "@coinbase/agentkit";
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

class XsiActionProvider extends ActionProvider<WalletProvider> {
  constructor() { super("xsi-ai", []); }

  @CreateAction({ name: "xsi_company_verify", description: XSI_TOOLS.companyVerifyByName.description, schema: CompanySchema })
  async companyVerify(args: z.infer<typeof CompanySchema>): Promise<string> {
    const { idempotencyKey, ...body } = args;
    return JSON.stringify(await callTool(XSI_TOOLS.companyVerifyByName, body, payFetchFromEnv(), idempotencyKey));
  }

  @CreateAction({ name: "xsi_url_safety_batch_25", description: XSI_TOOLS.urlSafetyBatch25.description, schema: Urls25Schema })
  async urlSafetyBatch(args: z.infer<typeof Urls25Schema>): Promise<string> {
    return JSON.stringify(await callTool(XSI_TOOLS.urlSafetyBatch25, { urls: args.urls }, payFetchFromEnv(), args.idempotencyKey));
  }

  @CreateAction({ name: "xsi_prompt_injection_batch_20", description: XSI_TOOLS.promptInjectionBatch20.description, schema: Urls20Schema })
  async promptInjectionBatch(args: z.infer<typeof Urls20Schema>): Promise<string> {
    return JSON.stringify(await callTool(XSI_TOOLS.promptInjectionBatch20, { input: { urls: args.urls, includeCleanedText: args.includeCleanedText } }, payFetchFromEnv(), args.idempotencyKey));
  }

  @CreateAction({ name: "xsi_export_qa_batch", description: XSI_TOOLS.exportQaBatch.description, schema: ExportQaSchema })
  async exportQaBatch(args: z.infer<typeof ExportQaSchema>): Promise<string> {
    return JSON.stringify(await callTool(XSI_TOOLS.exportQaBatch, { jobs: args.jobs }, payFetchFromEnv(), args.idempotencyKey));
  }

  supportsNetwork = (network: Network) => network.networkId === "base-mainnet" || network.chainId === "8453";
}

export const xsiActionProvider = () => new XsiActionProvider();
