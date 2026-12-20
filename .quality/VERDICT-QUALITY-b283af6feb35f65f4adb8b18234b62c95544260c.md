# VERDICT-QUALITY

- content_sha: b283af6feb35f65f4adb8b18234b62c95544260c
- ticket: revenu-examples-token-einvoice-2026-12-20-2332
- verdict: PASS

Independent audit (separate script, staging files read as text, free unsigned
probes, 2026-12-20 ~23:32 CET): examples/ had no standalone paid example for
token-safety-base or einvoice-diagnostic. Pre-merge audit FAIL 40/42 (audit
regex missed double-quoted XML string parts; the example XML itself parses),
audit corrected, re-audit 42/42 PASS: routes/prices exact (0.02 USDC each),
spend cap $0.03 each, ExactEvmScheme eip155:8453, Idempotency-Key randomUUID,
env key guard, no hardcoded key, limits complete (token facts only, not a
trading signal, no safety guarantee; einvoice beta 59-rule subset, not
official Peppol/KoSIT validation, malformed XML may be billable per
GET /v1/refunds), README links with price/cap/limits, no comparative claim.
node --check OK on both examples. Live free unsigned quotes HTTP 402 exact
20000/20000 eip155:8453 payTo/asset exact, POST {} HTTP 400 free x2.
Content SHA computed as root git tree excluding .quality/, algorithm
validated against main PR86 verdict c93bf04f. No product/price/API change,
no payment signed, gel test 21-23/12 intact.
