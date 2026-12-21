# XSI-AI — APIs.guru submission packet

Ready-to-submit OpenAPI definition for the APIs.guru OpenAPI Directory
(`APIs-guru/openapi-directory`), prepared 2026-12-20.

## Spec

- File: [`openapi.json`](./openapi.json)
- Raw URL (after merge to `main`):
  `https://raw.githubusercontent.com/xsi-hq/xsi-agent-tools/main/apis-guru/openapi.json`
- Live source specs: `https://api.xsi-ai.com/openapi-featured.json`
  (featured 5) and `https://api.xsi-ai.com/openapi.json` (full catalog).
- `info.x-providerName`: `xsi-ai.com`
- `info.x-serviceName`: `api`
- `info.x-preferred`: `true`
- `info.x-apisguru-categories`: `developer_tools`, `security`, `open_data`
- Contact: `bilal@xsi-ai.com` — Logo: `https://xsi-ai.com/icon-512.png` —
  Terms: `https://xsi-ai.com/terms`

## Acceptance criteria (official CONTRIBUTING.md / README.md)

- **Public** — anyone can call: POST without payment returns the x402
  requirements (amount, asset, network `eip155:8453`, payTo); retry with
  `PAYMENT-SIGNATURE` (USDC on Base, pay per call, no account needed for
  new calls). Structurally invalid input (including `{}`) is rejected free with `400`
  before payment, except malformed/DOCTYPE/non-invoice e-invoice XML in a valid envelope, which returns a charged rejected diagnostic (invalid envelope/oversize is free); settlement happens only on a successful result (or a charged rejected e-invoice diagnostic).
- **Persistent** — long-lived production service at `https://api.xsi-ai.com`,
  not an event/hackathon API.
- **Useful** — agent pre-flight trust checks (company/VAT/domain/URL
  verification, prompt-injection and export-QA batches, Hacker News for
  agents, invoice-to-pay dossier EU, supplier payment screen EU, supplier payment preflight, product feed validation, Base token
  safety facts, e-invoice diagnostic beta), useful beyond the owner.
- Machine-readable OpenAPI 3.1 definition; not already in the collection
  (checked `https://api.apis.guru/v2/list.json` and open upstream issues
  for `xsi-ai.com` / `XSI-AI` on 2026-12-20: absent, no duplicate).

## Included operations (13, all live and purchasable)

| Path | Price (USD/call) | Unsigned quote amount (USDC base units) |
|---|---|---|
| `POST /v1/company-verify-fr-eu` | 0.004 | 4000 |
| `POST /v1/eu-vat-verify` | 0.002 | 2000 |
| `POST /v1/domain-rdap` | 0.002 | 2000 |
| `POST /v1/url-safety-preflight` | 0.004 | 4000 |
| `POST /v1/actors/hacker-news-for-agents` | 0.005 | 5000 |
| `POST /v1/url-safety-batch-25` | 0.012 | 12000 |
| `POST /v1/actors/prompt-injection-scanner-batch-20` | 0.015 | 15000 |
| `POST /v1/export-qa-batch` | 0.015 | 15000 |
| `POST /v1/invoice-to-pay-dossier-eu` | 0.09 | 90000 |
| `POST /v1/supplier-payment-screen-eu` | 0.059 | 59000 |
| `POST /v1/supplier-payment-preflight` | 0.009 | 9000 |
| `POST /v1/product-feed-validator` | 0.03 | 30000 |
| `POST /v1/token-safety-base` | 0.02 | 20000 |
| `POST /v1/einvoice-diagnostic` | 0.02 | 20000 |

Only live purchasable routes are included. UN sanctions lists are
**unknown** (not checked), never reported as `no_match`.

## Validation (2026-12-20 and 2026-12-21, free unsigned probes only, no payment)

For each of the 8 original paths: POST with the spec example body returned
`402` with the exact amount above on `eip155:8453`, and POST `{}` returned
`400`. 16/16 checks passed (2026-12-20). The 5 higher-ticket paths were re-probed the same way on 2026-12-21: example bodies returned `402` with
amounts 59000/50000/30000/20000/20000 and POST `{}` returned `400`.
Limits stay explicit: invoice-to-pay-dossier-eu: Invoice-to-pay dossier (EU), one settlement: advisory allow/review/block before paying 1 buyer-supplied UBL/CII e-invoice XML (max 512 KiB) - deterministic extraction (supplier, VAT/SIREN, masked IBAN, totals) + 64-rule (incl. BT-151) beta e-invoice diagnostic + company/sanctions (EU FSF + OFAC + UK Sanctions List entity names; UN unknown, not checked) + VIES + XML-to-payment cross-checks (allow only on trusted expectedIban match; no expectedIban = review, IBAN ownership unverified; expectedIban mismatch = block; optional expectedAmount/expectedCurrency mismatch = block; IBAN EU27+GB/CH/NO; IBAN-country mismatch = review). Not KYB, not onboarding, not a payment authorization, not an official EN 16931/Peppol validator. Malformed/DOCTYPE/non-invoice XML and invalid envelope rejected free (400) before payment; any attempted section failure/partial is not settled, retry free. Price check 2026-12-21: Apivend invoice-preflight was $0.25 (402 re-read, A/B benchmark delivered); XSI $0.09 is priced lower for a narrower scope (64-rule beta subset incl. BT-151, not official EN 16931 Schematron validation; no PDF Factur-X; UK Sanctions List entity names screened since 2026-12-21) - not a like-for-like validation claim. supplier-payment-screen-eu is advisory allow/review/block (allow only with trusted expectedIban match or buyer-supplied history; neither = review; expectedIban mismatch = block; IBAN EU27+GB/CH/NO); not KYB, not onboarding/AML compliance, not a payment authorization; unknowns: UN sanctions, IBAN account holder, directors/UBO, PEP sanctions, FR national freezes, invoice authenticity; supplier-payment-preflight is format checks only (no
bank or account-holder verification), product-feed-validator `ready` is not
channel approval, token-safety-base is facts only (not a trading signal or
safety guarantee), einvoice-diagnostic is a beta 64-rule (incl. BT-151) subset (not
official Peppol/KoSIT validation). JSON parses; all `$ref`s resolve;
`operationId`s are unique.

## How to submit (official process)

Per `APIs-guru/openapi-directory` `CONTRIBUTING.md`, the process to
request an API be added is the web form at <https://apis.guru/add-api/>
(direct PRs editing `openapi.yaml`/`swagger.yaml` upstream are closed,
as definitions are auto-updated from their original source). Submit the
raw URL above, provider `xsi-ai.com`, service `api`, categories
`developer_tools` / `security` / `open_data`, logo
`https://xsi-ai.com/icon-512.png`. Do not submit twice; the submission already exists as
`APIs-guru/openapi-directory` issue #5464 — after a spec update merges to
`main`, comment on that issue instead of resubmitting (definitions are
re-fetched from the raw source URL). Check
`https://api.apis.guru/v2/list.json` and open upstream issues first.

Note (2026-12-21): operation descriptions for the 5 higher-ticket paths carry
an explicit limits sentence in this submission spec; the live full OpenAPI
summaries are truncated, so this spec is intentionally more explicit than
live until the live summaries are aligned post-freeze.
