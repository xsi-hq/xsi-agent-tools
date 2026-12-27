---
name: invoice-to-pay-dossier-eu
description: "SUPERSEDED 2026-12-27 by xsi-invoice-to-pay-dossier-eu (same endpoint, current price $0.090/call verified live free 400 to 402 on 2026-12-27). Do not use this old file or its old price; install xsi-invoice-to-pay-dossier-eu instead: npx skills add xsi-hq/xsi-agent-tools --skill xsi-invoice-to-pay-dossier-eu. Live HTTP 402 amount always prevails; paid call only with the user's explicit approval and exact cap."
license: MIT
version: 1.0.1
compatibility: Superseded stub. Use xsi-invoice-to-pay-dossier-eu.
metadata:
  publisher: xsi
  endpoint: https://api.xsi-ai.com/v1/invoice-to-pay-dossier-eu
  supersededBy: xsi-invoice-to-pay-dossier-eu
  priceUsd: "0.090"
  amountMicroUsdc: "90000"
---

# Superseded — use xsi-invoice-to-pay-dossier-eu

This skill was replaced on 2026-12-27 by [xsi-invoice-to-pay-dossier-eu](../xsi-invoice-to-pay-dossier-eu/SKILL.md) in the
same repository, with the current verified price **$0.090/call**
(90000 micro-USDC, USDC on Base `eip155:8453`, re-verified
free 400→402 on 2026-12-27, no payment). Older prices quoted for this route
are superseded; never pay an amount different from the live HTTP 402
`accepts[0].amount`, and only with the user's explicit approval, exact
per-payment cap and total budget. Prefer free or cheaper alternatives when
they suffice and say so.
