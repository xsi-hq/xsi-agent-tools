# Verdict qualité — pack frameworks AgentKit / Vercel AI SDK / Mastra (re-audit indépendant)

- content_sha: `1f7d6187dfa21fce69ce2a385bdb9858a78207d9` (tree, head `1d06b6b`)
- ticket: `revenu-agentkit-2026-12-20-2120` (PR #78, xsi-hq/xsi-agent-tools)
- verdict: **PASS**
- date du re-audit: 2026-12-20 21:31 CET (Europe/Brussels)
- périmètre relu: `examples/frameworks/` — `README.md`, `agentkit-xsi.ts`, `mastra-xsi.ts`, `vercel-ai-sdk-xsi.ts`, `xsi-core.mjs`, `verify-quotes.mjs`

## Preuves

Corrections du premier audit FAIL, vérifiées par lecture du code corrigé :

- B1 Mastra: signature directe `execute: async ({ idempotencyKey, ...body }) => ...` sur les 4 outils ; aucune occurrence de `context` dans les adapters ni le core.
- B2 versions épinglées partout (en-têtes d'installation + README): `@coinbase/agentkit@0.10.4`, `ai@7.1.15`, `@mastra/core@1.91.0`, `@x402/fetch|core|evm@2.34.0`, `viem@2.58.14`, `zod@3.25.76`.
- B3 idempotence utilisable: `idempotencyKey` UUID optionnel exposé dans les 4 schémas de chaque adapter (4/4/4), transmis à `callTool`, généré par défaut (`randomUUID()`) si absent, et toujours retourné à l'appelant (succès et 400 gratuit) pour relecture 24 h sans second débit.
- B4 quote assertée + budget: `callTool` re-quote gratuitement avant paiement et refuse de payer sauf montant atomique exact et `payTo` exact ; l'offre retenue par `quoteTool` est filtrée `scheme=exact`, réseau `eip155:8453`, asset USDC Base exact (aucune offre conforme = refus). Cap par appel $0.02 (`setSpendControls`) dans les 3 adapters + budget agrégé par processus `XSI_MAX_TOTAL_USD`, défaut $1, vérifié avant chaque paiement.
- B5 claim wallet corrigé: l'adapter AgentKit et le README disent explicitement que le paiement utilise un wallet Base dédié à faible solde via `EVM_PRIVATE_KEY` (server-side only), PAS le wallet provider AgentKit/CDP.
- Couverture: 4 outils dans chaque adapter (4 `@CreateAction` AgentKit, 4 `createTool` Mastra, 4 `tool()` Vercel) — company-verify, url-safety-batch-25, prompt-injection-batch-20, export-qa-batch.
- SIREN/LEI passables: `siren` (9 chiffres) et `lei` (20 caractères) optionnels dans le schéma company des 3 adapters, refine `name || siren || lei`, transmis dans le corps de la requête.
- Lien catalogue corrigé dans le README: façade Tier 1 `https://api.xsi-ai.com/llms.txt`, catalogue complet `https://api.xsi-ai.com/?full=1` (830 routes = 75 produits + 755 presets).
- Vercel: exemple d'usage avec `stopWhen: stepCountIs(5)` présent.

Preuve live relancée par l'auditeur (gratuite, aucun paiement), `node verify-quotes.mjs`, exit 0, 8/8 PASS le 2026-12-20 21:31 CET :

```
PASS companyVerifyByName status=402 amount=4000 expected=4000 network=eip155:8453
PASS companyVerifyByName invalid-input status=400 expected=400 (free)
PASS urlSafetyBatch25 status=402 amount=12000 expected=12000 network=eip155:8453
PASS urlSafetyBatch25 invalid-input status=400 expected=400 (free)
PASS promptInjectionBatch20 status=402 amount=15000 expected=15000 network=eip155:8453
PASS promptInjectionBatch20 invalid-input status=400 expected=400 (free)
PASS exportQaBatch status=402 amount=15000 expected=15000 network=eip155:8453
PASS exportQaBatch invalid-input status=400 expected=400 (free)
```

Preuves parent rapportées (non relancées par l'auditeur): `tsc` strict PASS sur les 3 adapters avec dépendances épinglées, smoke runtime 4+4+4 outils.

## Limite

Ce PASS est un verdict qualité technique sur le pack d'exemples : il ne vaut pas validation commerciale. Aucun paiement n'a été effectué pendant ce re-audit, aucun acheteur externe indépendant n'est prouvé, et rien ici ne démontre demande, répétition ou marge réalisée.
