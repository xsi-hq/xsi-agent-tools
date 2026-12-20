// Shared core for XSI-AI x402 tools — used by the AgentKit, Vercel AI SDK
// and Mastra adapters in this folder. No account, no subscription: each call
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
    priceUsd: 0.004,
    description:
      "Verify a French/EU company by name (no SIREN needed), SIREN or LEI, with EU FSF + OFAC sanctions screen. UN list = unknown/not checked. Costs $0.004 per call.",
    example: { name: "DANONE" },
  },
  urlSafetyBatch25: {
    path: "/v1/url-safety-batch-25",
    priceUsd: 0.012,
    description: "URL safety preflight for 1-25 URLs in one settlement. Costs $0.012 per call.",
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
    description: "QA up to 100 export records across 1-10 preset jobs in one call. Costs $0.015 per call.",
    example: {
      jobs: [{
        preset: "tool-crm-deal-pipeline-export-qa",
        records: [{ dealId: "ex-001", stage: "example", ownerRef: "ex-001", amount: 10, probability: 10, expectedCloseAt: "2026-12-01", createdAt: "2026-12-01" }],
      }],
    },
  },
};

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
 *   client.setSpendControls({ maxAmountPerPayment: "$0.02" });
 *   client.register("eip155:8453", new ExactEvmScheme(signer));
 *   const payFetch = wrapFetchWithPayment(fetch, client);
 * @param {string} [idempotencyKey]
 * Pass the same idempotencyKey + same body within 24h to re-read a settled
 * result with no second charge; the key used is always returned.
 */
export async function callTool(tool, body, payFetch, idempotencyKey = randomUUID()) {
  if (typeof payFetch !== "function") throw new Error("callTool needs a payment-wrapped fetch (see header)");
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
