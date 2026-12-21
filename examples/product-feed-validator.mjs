// Validate up to 5,000 buyer-supplied product-feed items in one call:
// duplicate/missing ids, title, price/sale_price, currency, availability/
// condition enums, HTTPS link/image_link, GTIN checksum, shipping/returns.
// Description required, strict ISO 4217 currency. JSON items only.
// ready != channel approval; landing-page price/stock not checked;
// not a Google/Merchant Center validator;
// fixes are proposals, prices are never auto-changed.
// Cost: 0.03 USDC per call on Base (re-read the live 402 before paying).
// Install: npm install @x402/fetch @x402/core @x402/evm viem
// Run: EVM_PRIVATE_KEY=0x... node product-feed-validator.mjs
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
client.setSpendControls({ maxAmountPerPayment: "$0.04" });
client.register("eip155:8453", new ExactEvmScheme(signer));
const payFetch = wrapFetchWithPayment(fetch, client);

const res = await payFetch("https://api.xsi-ai.com/v1/product-feed-validator", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    // Same key + same body within 24h re-reads the settled result, no second charge.
    "idempotency-key": randomUUID(),
  },
  body: JSON.stringify({
    items: [{
      id: "sku-001",
      title: "Example product",
      description: "Durable example product with a clear plain-text description for merchant feed submission.",
      price: 49.99,
      currency: "EUR",
      availability: "in_stock",
      condition: "new",
      link: "https://example.com/products/sku-001",
      image_link: "https://example.com/images/sku-001.jpg",
      gtin: "4006381333931",
      brand: "ExampleBrand",
      shipping: "5.99 EUR",
      returns: "30 days",
    }],
  }),
});
console.log(res.status, await res.text());
