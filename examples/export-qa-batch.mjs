// QA up to 100 export records across 1-10 preset jobs in one call.
// Cost: 0.015 USDC per call on Base, one settlement (re-read the live 402 before paying).
// Install: npm install @x402/fetch @x402/core @x402/evm viem
// Run: EVM_PRIVATE_KEY=0x... node export-qa-batch.mjs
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
client.setSpendControls({ maxAmountPerPayment: "$0.02" });
client.register("eip155:8453", new ExactEvmScheme(signer));
const payFetch = wrapFetchWithPayment(fetch, client);

const res = await payFetch("https://api.xsi-ai.com/v1/export-qa-batch", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    // Same key + same body within 24h re-reads the settled result, no second charge.
    "idempotency-key": randomUUID(),
  },
  body: JSON.stringify({
    jobs: [{
      preset: "tool-crm-deal-pipeline-export-qa",
      records: [{ dealId: "ex-001", stage: "example", ownerRef: "ex-001", amount: 10, probability: 10, expectedCloseAt: "2026-12-01", createdAt: "2026-12-01" }],
    }],
  }),
});
console.log(res.status, await res.text());
