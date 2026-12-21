---
name: token-safety-base
description: "Base token contract facts ($0.006/call) before interacting with one token address: pinned-block bytecode + implementation hashes, ERC-20 metadata + interface, proxy facts (EIP-1967/ZeppelinOS/EIP-1167/beacon, admin/pendingOwner/paused, owner balance/share, supply, contract ETH balance), PUSH4 selector presence (mint/pause/unpause/blacklist/upgrade), verdict NO_FLAG/CAUTION/HIGH_RISK_FLAGS/INSUFFICIENT_DATA with completeness and evidence hash. Use when an agent must inspect a Base (chainId 8453) token contract before a swap, approval or integration. Facts only, not a trading signal or safety guarantee; honeypot/liquidity/holders/source not measured; public RPC, no SLA; empty bytecode/EOA = unknown (INSUFFICIENT_DATA)."
license: MIT
compatibility: Needs an x402-capable HTTP client and a Base wallet holding USDC. No account, API key or subscription.
metadata:
  publisher: xsi
  endpoint: https://api.xsi-ai.com/v1/token-safety-base
  pricing-checked: "2026-12-21 Europe/Brussels"
---

# Base Token Safety Facts (x402)

Pay-per-call API by XSI-AI, sold only via x402 (USDC on Base, eip155:8453).
Endpoint: `POST https://api.xsi-ai.com/v1/token-safety-base`
Price read live on 2026-12-21: **$0.006 per call** for 1 token contract
address (HTTP 402 amount `6000` micro-USDC). Always re-read the live 402
amount, asset and recipient before authorizing a payment; never transfer
funds manually.

## When to use it

- An agent is about to swap, approve or integrate a Base token and needs
  contract facts first: proxy/implementation, owner and owner share of
  supply, privileged selectors, ERC-20 interface presence, explicit
  unknowns.
- A workflow needs an evidence hash over the observed contract state at a
  pinned block instead of an opaque score.

## When not to use it

- You need a buy/sell decision or a safety verdict: this returns facts
  only, not a trading signal and not a safety guarantee. Honeypot
  (not simulated), taxes, liquidity, holder distribution and
  verified source are not measured.
- The token is not on Base (chainId 8453): other chains are not covered.

## How to call it

1. POST the JSON body unpaid first. Invalid input (including `{}`) is
   rejected free with HTTP 400 before payment, with the input schema and
   an example in the response. Fix the input and retry.
2. A valid unpaid POST returns HTTP 402 with the exact amount, asset,
   network and recipient. Check the amount is `6000` (or stop and
   re-read the current price if it differs) before signing.
3. Retry the same POST with the x402 payment and a private
   `Idempotency-Key` (16–128 characters). Reusing the same key with the
   same route and identical body within 24h returns the settled result
   without a second charge. A failed execution is not settled.

Example body (USDC on Base; replace with the token to inspect).
The documented output example for this address is a real captured
result (2026-12-21, pinned block 73244193, CAUTION: ZeppelinOS
proxy implementation/admin, mint/pause/blacklist selectors):

```json
{
  "address": "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"
}
```

`address` must match `^0x[0-9a-fA-F]{40}$`. No other fields are accepted.

## Limits

- Facts only: flags and unknowns describe observed contract state; they
  do not prove a token is safe, liquid or honestly operated.
- Not measured: sellability/honeypot simulation, taxes, liquidity
  or LP lock, holder concentration, source-code verification, and
  timelock/multisig classification. Proxy facts cover
  EIP-1967/ZeppelinOS/EIP-1167/beacon slots; other proxy shapes
  may be missed. Selector presence is PUSH4-immediate scanning of
  the token + implementation bytecode, not a call simulation.
- Empty bytecode/EOA = unknown (INSUFFICIENT_DATA, completeness
  0), never NO_FLAG; completeness below 67% is never NO_FLAG.
- Public Base RPC reads have no SLA; an unreadable value is
  reported as an explicit unknown, never guessed, and a failed
  RPC execution is not settled. Settled deliveries carry an
  Ed25519 signed proof; idempotent replay within 24h.
- Prices can change: the live HTTP 402 amount is authoritative.

Support: bilal@xsi-ai.com (include endpoint, HTTP status, call time and
Base transaction hash if paid). Catalogue: https://xsi-ai.com/llms.txt
