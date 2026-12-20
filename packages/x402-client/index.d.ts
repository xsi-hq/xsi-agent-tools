export declare const BASE: string;

export interface ToolInfo {
  /** POST route on BASE. */
  route: string;
  /** Listed price per call, USDC (exact 402 amount / 1e6). */
  priceUsdc: number;
  description: string;
  /** Example payload (valid unpaid = HTTP 402). */
  example: Record<string, unknown>;
}

export declare const TOOLS: Record<string, ToolInfo>;

export interface Quote {
  /** Atomic amount string from the 402 (USDC has 6 decimals). */
  amount: string;
  amountUsdc: number;
  /** CAIP-2 network, e.g. "eip155:8453" (Base). */
  network: string | null;
  asset: string | null;
  payTo: string | null;
  scheme: string | null;
  raw: Record<string, unknown>;
}

export declare function parseQuote(body: unknown): Quote | null;

export declare class PriceCapError extends Error {
  tool: string;
  quote: Quote;
  maxPriceUsdc: number;
  constructor(tool: string, quote: Quote, maxPriceUsdc: number);
}

export interface CallOptions {
  /**
   * Injectable payment callback: receives the parsed quote and raw 402 body,
   * returns payment headers for one retry. Omit to surface the 402 unpaid.
   */
  pay?: ((quote: Quote, body: unknown) => Promise<Record<string, string>>) | null;
  fetchImpl?: typeof fetch;
  /** Defaults to a fresh random UUID; reused on the paid retry. */
  idempotencyKey?: string | null;
  /** Price cap in USDC; defaults to the tool's listed price. */
  maxPriceUsdc?: number;
  baseUrl?: string;
}

export interface CallResult {
  status: number;
  body: unknown;
  quote: Quote | null;
  idempotencyKey: string;
}

/** Free quote: POST unpaid and parse the exact 402. Never pays. */
export declare function quote(
  name: string,
  payload: Record<string, unknown>,
  options?: CallOptions,
): Promise<CallResult>;

/**
 * Quote, enforce the price cap, then (only with `pay`) settle and retry once
 * with the same Idempotency-Key. Without `pay`, returns the unpaid 402.
 */
export declare function callTool(
  name: string,
  payload: Record<string, unknown>,
  options?: CallOptions,
): Promise<CallResult>;

export declare function createClient(defaults?: CallOptions): {
  tools: typeof TOOLS;
  quote: typeof quote;
  callTool: typeof callTool;
};
