# VERDICT-QUALITY

- content_sha: 58ae0d32adbd97518312d57e5aa38c5e3aac78f3
- ticket: revenu-js-frameworks-exportqa-cap-2026-12-20-2350
- verdict: PASS

JS frameworks export-QA cap (PR #89 head 703d02b, base main 9f8c417):
closes the explicit PR #86 residual. AgentKit/Vercel AI SDK/Mastra
ExportQaSchema now caps records at 100/job and 100 total across 1-10
jobs (zod refine, same pattern as PR #83 ElizaOS/OpenAI, untouched, no
file overlap). Shared core assertExportQaCap() runs in callTool before
the free quote and any payment for /v1/export-qa-batch, so direct core
callers and every adapter reject oversize batches locally. Description
and README state the cap; no comparative claim, no secret, price/path
unchanged ($0.015), no product/route/API/Worker change, gel 21-23/12
intact, no payment signed.

Proofs 20/12/2026 evening, isolated install exact pins
(@coinbase/agentkit@0.10.4 ai@7.1.15 @mastra/core@1.91.0
@x402/fetch@2.34.0 @x402/core@2.34.0 @x402/evm@2.34.0 viem@2.58.14
zod@3.25.76 typescript@7.1.2 @types/node@24.19.5), fake payFetch,
stubbed exact quote, no real key, 0 spend: tsc --strict
--noUncheckedIndexedAccess --skipLibCheck PASS (3 adapters compiled);
adapter smoke 14/14 (8 tools/actions each, schema valid 100 total,
schema rejects 101, execute valid paid once via fake, AgentKit direct
101 throws in core with zero quote/payment); core smoke 8/8 (101 total,
101 one job, 11 jobs, empty records, no jobs, empty preset all throw
locally, zero quote/payment); static audit 34/34; diff re-read 5 files
only. Live free unpaid: export-qa 402 exact 15000 eip155:8453
asset/payTo exact, 100 records 402/15000, POST {} 400, 101 records 400
records_total_max_100, 11 jobs 400 (server already rejects oversize
free; local cap aligns adapters/core/description). No revenue or
commercial validation claimed; qualified baseline unchanged.
