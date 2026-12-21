// Base token contract facts for one address (example: USDC on Base;
// replace with the token to inspect). Facts only, not a trading signal
// or safety guarantee; honeypot/liquidity/holders/source not measured;
// public RPC, no SLA; empty bytecode/EOA = unknown (INSUFFICIENT_DATA);
// a failed RPC execution is not settled. Ed25519 proof + replay.
// Cost: 0.006 USDC per call on Base (402 amount 6000; re-read the live
// 402 before paying; invalid input is rejected free with HTTP 400).
// Install: npm install @x402/fetch @x402/core @x402/evm viem
// Run: EVM_PRIVATE_KEY=0x... node token-safety-base.mjs
import { wrapFetchWithPayment } from "@x402/fetch";
import { x402Client } from "@x402/core/client";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";
import { randomUUID } from "node:crypto";

if (!process.env.EVM_PRIVATE_KEY) {
  console.error("Set EVM_PRIVATE_KEY to a Base wallet holding a little USDC.");
  process.exit(1);
}
const signer = privateKeyToAccount(process.env.EVM_PRIVATE_KEY);
const client = new x402Client();
client.setSpendControls({ maxAmountPerPayment: "$0.01" });
client.register("eip155:8453", new ExactEvmScheme(signer));
const payFetch = wrapFetchWithPayment(fetch, client);

const res = await payFetch("https://api.xsi-ai.com/v1/token-safety-base", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    // Same key + same body within 24h re-reads the settled result, no second charge.
    "idempotency-key": randomUUID(),
  },
  body: JSON.stringify({
    address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
  }),
});
console.log(res.status, await res.text());
