---
name: einvoice-diagnostic
description: "NOT in the XSI Tier-1 pack (removed 2026-12-27: free official EN 16931/Peppol validators are stronger for format validation). The beta diagnostic route stays long-tail at $0.009/call; for format-only checks use a free official validator first. Live HTTP 402 amount always prevails; paid call only with explicit approval and exact cap."
license: MIT
version: 1.0.2
compatibility: Long-tail beta diagnostic, not official EN 16931/Peppol/KoSIT validation.
metadata:
  publisher: xsi
  endpoint: https://api.xsi-ai.com/v1/einvoice-diagnostic
  priceUsd: "0.009"
  amountMicroUsdc: "9000"
---

# E-invoice diagnostic — long-tail, not Tier-1

Removed from the Tier-1 façade on 2026-12-27 after market audits: for
format validation, free official EN 16931/Peppol schematron validators
exist and are stronger than this beta subset — use them first, do not pay
XSI for format alone. The route itself remains available long-tail
(POST https://api.xsi-ai.com/v1/einvoice-diagnostic, $0.009/call,
9000 micro-USDC, USDC on Base `eip155:8453`) for combined repair-plan
diagnostics; it is **not** official validation. For the pay/no-pay
decision, see `xsi-invoice-to-pay-dossier-eu` / `xsi-supplier-payment-screen-eu`.
Never pay an amount different from the live HTTP 402 `accepts[0].amount`,
and only with the user's explicit approval, exact cap and total budget.
