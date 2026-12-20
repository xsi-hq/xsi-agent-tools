# VERDICT-QUALITY

- content_sha: 2dc9b1f9de829c8e2381ab3db393e13a54d7b683
- ticket: revenu-eliza-openai-agents-2026-12-20
- verdict: PASS

ElizaOS (@elizaos/core@2.0.5) and OpenAI Agents SDK (@openai/agents@0.24.0)
adapters for the same 4 x402 tools, reusing xsi-core.mjs unchanged.
Evidence 2026-12-20: tsc strict PASS on both adapters with pinned deps
(zod@4.6.7); runtime smoke lists 4 ElizaOS actions + 4 OpenAI tools, Agent
creation OK, invalid input rejected locally before any payment; live free
quotes HTTP 402 amounts 4000/12000/15000/15000 on eip155:8453 with exact
payTo, POST {} = HTTP 400 free x4; no signed payment; API v0.24.106
unchanged. Bounded claims only; company-verify EU FSF/OFAC, UN unknown.
