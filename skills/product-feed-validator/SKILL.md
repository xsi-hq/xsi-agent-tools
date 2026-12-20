---
name: product-feed-validator
description: "Validate up to 5,000 buyer-supplied product-feed items in one call before submission: duplicate or missing ids, title, price and sale_price, currency, availability and condition enums, HTTPS link and image_link, GTIN checksum (EAN/UPC), brand and MPN fallback, variant color and size, shipping and returns presence, with a ready/block verdict, score, per-item errors and warnings, and safe proposed fixes. Use when an agent generates or edits a merchant product feed and must know what would be rejected before submitting it. Landing-page price and stock agreement and channel approval are not checked."
license: MIT
compatibility: Needs an x402-capable HTTP client and a Base wallet holding USDC. No account, API key or subscription.
metadata:
  publisher: xsi
  endpoint: https://api.xsi-ai.com/v1/product-feed-validator
  pricing-checked: "2026-12-20 Europe/Brussels"
---

# Product Feed Validator (x402)

Pay-per-call API by XSI-AI, sold only via x402 (USDC on Base, eip155:8453).
Endpoint: `POST https://api.xsi-ai.com/v1/product-feed-validator`
Price read live on 2026-12-20: **$0.09 per call** for up to 5,000
buyer-supplied feed items (JSON body max 2 MiB) in one settlement
(HTTP 402 amount `90000` micro-USDC). Always re-read the live 402 amount,
asset and recipient before authorizing a payment; never transfer funds
manually.

## When to use it

- An agent generates or edits a merchant feed (for example a shopping or
  catalogue feed) and must find duplicate ids, bad GTIN checksums,
  invalid availability values or non-HTTPS links before submission.
- A feed pipeline wants one ready/block verdict with a score and
  per-item errors instead of submitting and waiting for a channel
  rejection report.

## When not to use it

- You need landing-page agreement checked: the price and stock on the
  linked pages are not fetched or compared.
- You need a channel approval decision: a `ready` verdict and the score
  are not channel approval, and proposed fixes are proposals only
  (currency case, availability normalization; prices are never
  auto-changed).

## How to call it

1. POST the JSON body unpaid first. An invalid envelope (including `{}`)
   is rejected free with HTTP 400 before payment, with the input schema
   and an example in the response. Fix the input and retry.
2. A valid unpaid POST returns HTTP 402 with the exact amount, asset,
   network and recipient. Check the amount is `90000` (or stop and
   re-read the current price if it differs) before signing.
3. Retry the same POST with the x402 payment and a private
   `Idempotency-Key` (16–128 characters). Reusing the same key with the
   same route and identical body within 24h returns the settled result
   without a second charge. A failed execution is not settled.

Example body (illustrative values):

```json
{
  "items": [
    {
      "id": "sku-001",
      "title": "Example product",
      "price": 49.99,
      "currency": "EUR",
      "availability": "in_stock",
      "condition": "new",
      "link": "https://example.com/products/sku-001",
      "image_link": "https://example.com/images/sku-001.jpg",
      "gtin": "4006381333931",
      "brand": "ExampleBrand",
      "shipping": "5.99 EUR",
      "returns": "30 days"
    }
  ]
}
```

Detailed results are capped at 500 items with issues; counts cover all
items. Availability values: `in_stock`, `out_of_stock`, `preorder`,
`backorder` (case, space and hyphen variants are normalized as a
proposed fix).

Runnable example with a spend cap:
https://github.com/xsi-hq/xsi-agent-tools/blob/main/examples/product-feed-validator.mjs

## Limits

- Buyer-supplied feed only: nothing is fetched from the item links and
  nothing is stored.
- The verdict, score and fixes do not ensure acceptance by any
  shopping channel.
- Prices can change: the live HTTP 402 amount is authoritative.

Support: bilal@xsi-ai.com (include endpoint, HTTP status, call time and
Base transaction hash if paid). Catalogue: https://xsi-ai.com/llms.txt
