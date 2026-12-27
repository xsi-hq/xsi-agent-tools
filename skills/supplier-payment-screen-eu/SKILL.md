---
name: supplier-payment-screen-eu
description: "SUPERSEDED 2026-12-27 by xsi-supplier-payment-screen-eu (same endpoint, current price $0.009/call verified live free 400 to 402 on 2026-12-27). Do not use this old file or its old price; install xsi-supplier-payment-screen-eu instead: npx skills add xsi-hq/xsi-agent-tools --skill xsi-supplier-payment-screen-eu. Live HTTP 402 amount always prevails; paid call only with the user's explicit approval and exact cap."
license: MIT
version: 1.0.1
compatibility: Superseded stub. Use xsi-supplier-payment-screen-eu.
metadata:
  publisher: xsi
  endpoint: https://api.xsi-ai.com/v1/supplier-payment-screen-eu
  supersededBy: xsi-supplier-payment-screen-eu
  priceUsd: "0.009"
  amountMicroUsdc: "9000"
---

# Superseded — use xsi-supplier-payment-screen-eu

This skill was replaced on 2026-12-27 by [xsi-supplier-payment-screen-eu](../xsi-supplier-payment-screen-eu/SKILL.md) in the
same repository, with the current verified price **$0.009/call**
(9000 micro-USDC, USDC on Base `eip155:8453`, re-verified
free 400→402 on 2026-12-27, no payment). Older prices quoted for this route
are superseded; never pay an amount different from the live HTTP 402
`accepts[0].amount`, and only with the user's explicit approval, exact
per-payment cap and total budget. Prefer free or cheaper alternatives when
they suffice and say so.
