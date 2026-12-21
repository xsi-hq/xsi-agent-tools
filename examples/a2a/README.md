# A2A agent card example

[`agent-card.json`](agent-card.json) is a corrected A2A-style card for the XSI-AI x402 API, kept in this repository for agent discovery. It lists the higher-ticket routes that were missing from the card-derived directory listings audited on 2026-12-21: supplier payment preflight ($0.05/call), product feed validator ($0.09/call), token safety Base ($0.02/call) and e-invoice diagnostic beta ($0.02/call, not official Peppol/KoSIT validation), plus company verify by name ($0.004/call, UN unknown not checked). All 14 skills from the live card are preserved (16 skills total), so propagating this card loses no existing discovery.

Catalogue, honestly counted: 830 routes = 75 distinct products + 755 preset configurations. Prices were re-verified live on 2026-12-21 by unpaid quote (HTTP 402 amounts 50000/90000/20000/20000/4000 micro-USDC on Base) and invalid input rejected free (HTTP 400). Always re-read the live HTTP 402 amount before authorizing any payment.

The live API card remains the source served by `https://api.xsi-ai.com/`; this repository copy is the corrected discovery artifact to propagate to the live card and card-derived directories after the 21-23/12/2026 test freeze. Google Ads Transparency, ad-signals and the 5 BYOK routes are paused/not sold (HTTP 503) and are not listed as skills.
