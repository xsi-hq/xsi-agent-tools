# Verify a French company by SIREN with x402

Use XSI's [Company Verification API](https://xsi-ai.com/catalogue/company-verify-fr-eu) from a supplier-onboarding or B2B data workflow that already has an x402 client. Start with a known 9-digit SIREN. This guide is about the direct XSI API, not Apify billing or new prepaid credits.

## Inspect the price and requirements without paying

```bash
curl -sS -i --max-time 20 \
  -X POST 'https://xsi-x402.xsi-ai.workers.dev/v1/company-verify-fr-eu' \
  -H 'Content-Type: application/json' \
  --data '{"siren":"552032534"}'
```

This request is unsigned. It does not pay or return company data. On 13 December 2026 it returned HTTP 402 with an x402 v2 exact requirement of **0.03 USDC on Base mainnet** (chain `eip155:8453`). Always read the current `PAYMENT-REQUIRED` header and verify the network, asset, recipient, amount and request URL before authorizing a payment. Use an x402 client; do not make a manual transfer. A quote alone is not proof of settlement.

## Validate the integration

- Compare the returned legal entity and SIREN with the [official French company-search record for DANONE](https://recherche-entreprises.api.gouv.fr/search?q=552032534). An active legal entity can have a [closed establishment](https://annuaire-entreprises.data.gouv.fr/etablissement/55203253400646); don't infer establishment status from company status.
- Treat a missing or ambiguous match as a review case, not an automatic rejection. The endpoint is not complete KYB or an official certificate.
- Compare this with the free public register first. The API is for recurring machine lookups, not a reason to pay to check a single name by hand.
- Refer to the [Worker OpenAPI](https://xsi-x402.xsi-ai.workers.dev/openapi.json) for the current endpoint schema. Only retry a payment when your x402 client can determine what happened to the original request. Do not copy wallet credentials into n8n workflow exports, logs, or this repository.
