// Preflight one supplier invoice payment before paying it: IBAN format/mod-97,
// optional RF reference checksum, duplicate fingerprint vs buyer-supplied
// history (max 500), amount anomaly, due-date age; decision allow/review/block.
// Format checks only: no bank or account-holder verification.
// Cost: 0.05 USDC per call on Base (re-read the live 402 before paying).
// Install: npm install @x402/fetch @x402/core @x402/evm viem
// Run: EVM_PRIVATE_KEY=0x... node supplier-payment-preflight.mjs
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
client.setSpendControls({ maxAmountPerPayment: "$0.06" });
client.register("eip155:8453", new ExactEvmScheme(signer));
const payFetch = wrapFetchWithPayment(fetch, client);

const res = await payFetch("https://api.xsi-ai.com/v1/supplier-payment-preflight", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    // Same key + same body within 24h re-reads the settled result, no second charge.
    "idempotency-key": randomUUID(),
  },
  body: JSON.stringify({
    supplier_id: "acme-sas",
    invoice_number: "INV-2026-001",
    amount_cents: 125000,
    currency: "EUR",
    iban: "FR1420041010050500013M02606",
  }),
});
console.log(res.status, await res.text());
