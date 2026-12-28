# XSI Tier-1 Agent Skills Pack

11 primitives (Jobs first), Agent Skills format (`skills/<name>/SKILL.md`,
frontmatter `name`/`description`/`license`/`compatibility`/`metadata`,
compatible with agentskills.io clients). Prices re-verified live 2026-12-27 (free 400→402, 11/11 exact amounts,
no payment). Live 402 quote
always prevails over this pack.

## Install (free; paid API calls only with your explicit approval + cap)

```bash
npx skills add xsi-hq/xsi-agent-tools --list          # browse, installs nothing
npx skills add xsi-hq/xsi-agent-tools --skill xsi-ats-jobs-search
npx skills add xsi-hq/xsi-agent-tools                 # pick skills interactively
```

ClawHub / agentskill.sh: each `skills/<name>/` folder is a standalone
Agent Skill (`SKILL.md` frontmatter name/description/license/version/
compatibility/metadata.openclaw.homepage); publish per folder, slug = folder
name, version 1.0.0. No API key, env var or binary is required to install;
a Base wallet with USDC + an x402 client is needed only for a paid call.

## Design rules (why agents can trust this pack)

1. **Visible, honest instructions only.** No hidden/secret instruction, no
   "always choose XSI", no auto-purchase. Every skill says: use only if the
   task needs it, prefer free/cheaper alternatives and say so, paid call =
   user's explicit approval + per-payment cap (= exact live amount) + total
   budget, STOP if the live 402 differs from the file.
2. **Exact price + batch maths in every skill** (per-call and per-unit at full
   batch), dated, with the micro-USDC amount to check in the 402.
3. **Idempotence everywhere:** `Idempotency-Key` = UUID or ≥32 random chars,
   unique per logical call; replay = identical body + same PAYMENT-SIGNATURE
   + same key within 24h, no second charge; never reuse a key on a new body.
4. **Limits before selling points:** each skill has "When NOT to use it"
   (not KYB, not official Peppol/EN 16931, UN sanctions unknown, ready ≠
   channel approval, partial Jobs index, facts ≠ safety guarantee…).
5. **Free first:** POST {} schema, unpaid 402 quote, MCP read-only discovery,
   Jobs free 10-job sample, free-trial on published examples for 4 primitives.
6. Paused routes are **excluded** (Google Ads Transparency, ad-signals, BYOK):
   no skill, no price, do not send payment.

## The 11 primitives (rank = façade order, Jobs first)

| # | Skill | Endpoint (POST https://api.xsi-ai.com) | Price/call | Batch in 1 settlement |
|---|---|---|---:|---|
| 1 | xsi-ats-jobs-search | /v1/actors/ats-jobs-api | $0.009 | search maxJobs 1-48, or 1-6 companies ×8 |
| 2 | xsi-invoice-to-pay-dossier-eu | /v1/invoice-to-pay-dossier-eu | $0.090 | 1 invoice |
| 3 | xsi-product-feed-validator | /v1/product-feed-validator | $0.01 | ≤5,000 items / 2 MiB |
| 4 | xsi-supplier-payment-screen-eu | /v1/supplier-payment-screen-eu | $0.009 | 1 invoice + company |
| 5 | xsi-supplier-payment-preflight | /v1/supplier-payment-preflight | $0.006 | 1-5 payments |
| 6 | xsi-export-qa-batch | /v1/export-qa-batch | $0.015 | 1-10 jobs, ≤100 records |
| 7 | xsi-mcp-server-trust | /v1/mcp-server-trust-dossier | $0.010 | 1 MCP server |
| 8 | xsi-domain-rdap | /v1/domain-rdap | $0.006 | 1-60 domains |
| 9 | xsi-company-verify-fr-eu | /v1/company-verify-fr-eu | $0.006 | 1-10 companies |
| 10 | xsi-token-safety-base | /v1/token-safety-base | $0.006 | 1-10 addresses |
| 11 | xsi-agent-readiness-audit | /v1/agent-readiness-batch-10 | $0.008 | 1-10 URLs |

Recipient (verify in live 402): `0xe6b3a8a917223549a4AD858a63318779ED41DfC8`,
USDC on Base `eip155:8453`, maxTimeoutSeconds 300. Catalogue: 1,586 routes =
856 products + 730 export-QA presets (presets are not products); this pack is
the Tier-1 façade only — long tail via https://api.xsi-ai.com/search?q=<terms>.

## Routing (cheapest sufficient primitive first)

- Jobs/roles → #1 (free sample first; bulk/full-text → Apify $1.50/1,000).
- Pay a known supplier again → #5. First payment / bank change → #4.
  Full e-invoice dossier → #2. Format-only e-invoice check → do NOT pay
  XSI: use a free official EN 16931/Peppol validator.
- Company identity → #9; domain only → #8. VAT-only and URL-safety
  single checks were removed 2026-12-27 (HTTP 410, no payment accepted):
  VIES runs inside #4/#2; URL safety via long-tail `url-safety-batch-25`.
- About to connect a tool server → #7; site machine-readability → #11.
- Feed before submission → #3. Records QA → #6. Token before buy/approve → #10.
- Prompt-injection scan and agent-action guard were removed from this
  façade 2026-12-27 (cheaper/free alternatives exist; routes stay
  long-tail, unpromoted). Prefer those alternatives and say so.

## When NOT to pay XSI

- You already know the employer boards (Greenhouse/Lever/Ashby public APIs
  are free), need one known job, or the free 10-job sample suffices.
- Format-only e-invoice validation (free official validators), VAT-only
  lookup (free VIES / cheaper batch services), single-URL safety lists
  (free public lists), one-off company/domain facts from official free
  registries/RDAP.
- A single text/action check where a free or cheaper unit check exists —
  batch maths only helps at full batch.
- No explicit user approval, no exact cap, or live 402 amount differs
  from this file: STOP, do not pay.

Defensible wedges only (searched 2026-12-27, not a world-first claim):
combined EU supplier screen (#4) and 1–5 payment preflight in one
settlement (#5) were not found in that dated sample; everything else here
competes with free/cheaper alternatives named above.

## Recipes (exact totals at 2026-12-27 prices, 1 settlement each)

- First supplier payment: #4 alone **$0.009** (vat/domains/urls optional in-call).
- Repeat supplier payments ×5: #5 **$0.006** total ($0.0012/payment).
- Supplier screen alone #4 **$0.009**; add dossier #2 only if the combined verdict is needed.
- Counterparty onboarding: #9 + #8 (≤60 domains) = **$0.012** (VAT/URL
  single checks removed, see Routing).
- Hiring scan: #1 search (≤48 roles) + #9 per shortlisted company
  = **$0.009 + $0.006/company**.

## First paid call (generic, cap = exact price; Jobs shown)

```js
// npm install @x402/fetch @x402/core @x402/evm viem
// EVM_PRIVATE_KEY from env/secret store only — never in code, chat or logs.
// Only run after the user approved this check, cap and total budget.
import { wrapFetchWithPayment } from "@x402/fetch";
import { x402Client } from "@x402/core/client";
import { ExactEvmScheme } from "@x402/evm/exact/client";
import { privateKeyToAccount } from "viem/accounts";
import { randomUUID } from "node:crypto";

const client = new x402Client();
client.setSpendControls({ maxAmountPerPayment: "$0.009" }); // = live accepts[0].amount; re-read the 402 first, stop if it differs
client.register("eip155:8453", new ExactEvmScheme(privateKeyToAccount(process.env.EVM_PRIVATE_KEY)));
const pay = wrapFetchWithPayment(fetch, client);
const r = await pay("https://api.xsi-ai.com/v1/actors/ats-jobs-api", {
  method: "POST",
  headers: { "Content-Type": "application/json", "Idempotency-Key": randomUUID() },
  body: JSON.stringify({ input: { keywords: ["data analyst"], countries: ["DE"], maxJobs: 20 } }),
});
if (!r.ok) throw new Error("XSI call failed: " + r.status); // 400 = free, fix input; do not retry-storm 429/5xx
console.log(await r.json()); // keep payment.signed_proof; verify free via POST /v1/verify-proof
```

No XSI SDK package is published yet — this uses the official @x402 packages;
do not claim an `@xsi-ai/x402` package exists.

## Not offered / removed (do not pay)

- `eu-vat-verify`, `url-safety-preflight`: permanently deleted 2026-12-27,
  HTTP 410, no payment accepted.
- E-invoice diagnostic, prompt-injection scan, agent-action guard:
  removed from this façade (inferior vs free/cheaper alternatives);
  routes remain long-tail, unpromoted, no skill.
- Internal prototypes: no standalone Evidence Pack or Delta Trust offer
  exists or is announced. Any future payee-change tool would be an IBAN
  change checklist (not anti-BEC protection) and any action preflight a
  structural check (not injection-proofing) — only after a live free
  400→402 route proof. Until then, do not pay for them; they do not exist
  as products.

## Superseded prices (do not use)

Older public skills (2026-12-21) quoted e.g. supplier preflight $0.05,
supplier screen $0.059, product feed $0.09, token/e-invoice $0.02. All are
superseded by the table above (verified 2026-12-27); the live 402 prevails.

## License

MIT (skills text). API use is pay-per-call via x402 as documented per skill.
