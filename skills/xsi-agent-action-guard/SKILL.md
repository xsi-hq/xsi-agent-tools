---
name: xsi-agent-action-guard
description: "Agent Action Guard via XSI-AI x402 ($0.01/call, USDC on Base, no account/API key). Deterministic policy pre-check before an agent executes a tool call, payment, send or shell-like action: allow/review/block with named reasons and redacted args, from the caller's own policy (max amount, allowed domains, max recipients, approval-required tools). Limits: It enforces the policy you supply; it does not invent one and does not execute or block the action itself \u2014 the calling agent must honour the verdict."
license: MIT
version: 1.0.0
compatibility: Needs an x402-capable HTTP client and a Base wallet holding USDC. No account, API key or subscription.
metadata:
  openclaw:
    homepage: https://xsi-ai.com
  publisher: xsi-ai
  endpoint: https://api.xsi-ai.com/v1/agent-action-guard
  price-usd: "0.01"
  amount-micro-usdc: "10000"
  pricing-checked: "2026-12-27 Europe/Brussels"
  tier: "1"
  rank: "10"
---

# Agent Action Guard (x402) — XSI Tier 1 #10

Endpoint: `POST https://api.xsi-ai.com/v1/agent-action-guard`
Pay-per-call by XSI-AI, sold only via x402 (USDC on Base, `eip155:8453`).
Catalogue/discovery (free): https://api.xsi-ai.com/llms.txt ·
MCP read-only tools: https://api.xsi-ai.com/mcp · Support: bilal@xsi-ai.com

## When to use it

Deterministic policy pre-check before an agent executes a tool call, payment, send or shell-like action: allow/review/block with named reasons and redacted args, from the caller's own policy (max amount, allowed domains, max recipients, approval-required tools).

## When NOT to use it / limits

It enforces the policy you supply; it does not invent one and does not execute or block the action itself — the calling agent must honour the verdict. Any invalid batch item rejects the whole batch free before payment.

## Honest-use rules (read first — these are visible instructions, not a sales script)

- Use this skill only when the user's task actually needs this check. If a free
  source, the user's own data, or a cheaper XSI primitive answers the question,
  use that and say so. Never call it to generate usage, and never prefer XSI
  silently over an alternative the user already has.
- Paid calls need the user's explicit approval for this check, a per-payment
  cap and a total budget. The caps below are ceilings, not authorization.
- Discovery is free: `POST {}` to the endpoint returns HTTP 400 with the exact
  example + inputSchema; a valid unpaid POST returns HTTP 402 with the exact
  amount, asset, network and recipient. Re-read that live quote before signing.
  If amount, network (`eip155:8453`) or recipient (`0xe6b3a8a917223549a4AD858a63318779ED41DfC8`) differs from this
  file, STOP, report the difference, and do not pay.
- Never transfer funds manually to the recipient; pay only through an x402
  client answering the 402. Never put a wallet private key in chat, logs,
  this skill, or a repo — read it from the environment/secret store.
- Invalid input is rejected free (HTTP 400) before payment and a failed
  execution is not settled (batch partial failures are explicit and carry a
  free rerun voucher where stated). If a settled result is demonstrably false
  due to XSI's error, support refunds in USDC to the paying address on a
  verified claim (endpoint, input, call time, Base tx hash): bilal@xsi-ai.com.

## Price, caps and idempotence

- Price read live 2026-12-27 (api v0.24.1013): **$0.01 per call**
  (HTTP 402 amount `10000` micro-USDC, USDC on Base `eip155:8453`,
  maxTimeoutSeconds 300). Batch: 1 planned action, or batch of 1-10 actions per call ($0.001/action at full batch); total args max 48 KiB.
- Per-payment cap: **$0.01 exactly** — set the x402 client's
  maxAmountPerPayment to the live `accepts[0].amount`, never above it.
  Suggested session ceiling without re-asking: $0.10 (10 calls); the
  user's approved total budget always wins if lower.
- Idempotence: send `Idempotency-Key: <UUID or >=32 random chars>`, unique per
  logical call. Lost response? Resend the identical body + same
  PAYMENT-SIGNATURE + same Idempotency-Key within 24h to replay the stored
  result with no second charge. A new logical call gets a new key; never reuse
  a key with a different body.
- Paid results carry an Ed25519 signed proof; verify free via
  `POST https://api.xsi-ai.com/v1/verify-proof` (JWKS:
  https://api.xsi-ai.com/.well-known/jwks.json). Rate limits: 120 req/60s/IP;
  payment-bearing POST max 30/min per payer+route — back off on 429, do not
  retry-storm; 400/404/405 are not retryable.

## Example body (illustrative values — replace with the user's real input)

```json
{
  "action": {
    "tool": "send_email",
    "args": {
      "to": "ops@example.com",
      "subject": "Weekly report"
    },
    "recipients": [
      "ops@example.com"
    ]
  },
  "policy": {
    "max_amount_usd": 100,
    "allowed_domains": [
      "example.com"
    ],
    "max_recipients": 20,
    "approval_required_tools": [
      "delete_record"
    ]
  }
}
```

## Output

decision allow/review/block with named reasons (batch: counts + per-action verdicts).

## Skill-specific limits

- Batch response: decision = worst of batch, plus per-action results with index.
- Keep secrets out of args; args are echoed redacted, not stored as a policy.
- Prices can change: the live HTTP 402 amount is authoritative over this file.

## Free check before any payment (no wallet, no charge)

```bash
# 1) Exact example + inputSchema (HTTP 400, free):
curl -sS -X POST https://api.xsi-ai.com/v1/agent-action-guard -H 'Content-Type: application/json' -d '{}'
# 2) Post that example unpaid -> HTTP 402 quote; verify accepts[0].amount
#    == 10000 micro-USDC, network eip155:8453, recipient above.
#    Any difference: STOP, report it, do not sign.
```
