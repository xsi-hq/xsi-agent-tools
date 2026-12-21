// Screen one supplier invoice before paying it or changing bank details, in
// one settlement: payment (IBAN format/length/mod-97 masked, duplicate/anomaly
// vs buyer-supplied history) + company (FR/EU registry/LEI, EU FSF + OFAC + UK Sanctions List
// sanctions); optional vat (VIES), domains (RDAP 1-5), urls (URL safety 1-5).
// Advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a
// payment authorization. Unknowns: UN sanctions, IBAN account holder,
// directors/UBO, PEP sanctions, FR national freezes, invoice authenticity.
// Cost: 0.059 USDC per call on Base (re-read the live 402 before paying).
// Install: npm install @x402/fetch @x402/core @x402/evm viem
// Run: EVM_PRIVATE_KEY=0x... node supplier-payment-screen-eu.mjs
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
client.setSpendControls({ maxAmountPerPayment: "$0.07" });
client.register("eip155:8453", new ExactEvmScheme(signer));
const payFetch = wrapFetchWithPayment(fetch, client);

const res = await payFetch("https://api.xsi-ai.com/v1/supplier-payment-screen-eu", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    // Same key + same body within 24h re-reads the settled result, no second charge.
    "idempotency-key": randomUUID(),
  },
  body: JSON.stringify({
    payment: {
      supplier_id: "acme-sas",
      invoice_number: "INV-2026-001",
      amount_cents: 125000,
      currency: "EUR",
      iban: "FR1420041010050500013M02606",
    },
    company: { name: "DANONE" },
    expectedIban: "FR1420041010050500013M02606",
    vat: { countryCode: "FR", vatNumber: "27552032534" },
    domains: ["danone.com"],
    urls: ["https://www.danone.com/"],
  }),
});
console.log(res.status, await res.text());
