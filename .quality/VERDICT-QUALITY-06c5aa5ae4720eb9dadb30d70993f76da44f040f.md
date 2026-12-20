# VERDICT-QUALITY

- content_sha: 06c5aa5ae4720eb9dadb30d70993f76da44f040f
- ticket: PR67 readme-paid-examples-2026-12-20
- verdict: PASS

Audit indépendant du 2026-12-20 (Europe/Brussels), PR #67 xsi-hq/xsi-agent-tools, head ceae25a3e755720e3383b9ee94a4c39098f13a24, base main 25693b8d08c30cd6b42be32b0d0f8d24bb3e9d6d. Content_sha recalculé depuis l'arbre racine GitHub hors .quality/ : 06c5aa5ae4720eb9dadb30d70993f76da44f040f, concordant avec l'attendu et le statut quality-verdict en attente. Check Actions "Quality gate" success sur ce head ; PR ouverte, non mergée.

- Diff vs base : 1 fichier (README.md), +14/-0, section "Run a paid call (copy-paste, spend-capped)" uniquement. Aucun apex/API/prix/produit touché ; gel intact.
- Fichiers liés existent sur la branche : examples/company-verify-by-name.mjs, examples/url-safety-batch-25.mjs, examples/export-qa-batch.mjs, examples/prompt-injection-batch-20.mjs, examples/x402/README.md (cores Python xsi_tools.py, JS xsi-tools.mjs et adaptateur LangChain adapters.py présents).
- Caps/idempotency relus dans chaque exemple : setSpendControls maxAmountPerPayment $0.01 (company) et $0.02 (3 batchs), conformes au README ; Idempotency-Key randomUUID() (36 car., dans la plage 16-128 du corps 402 live) avec commentaire 24h sans second règlement ; ligne d'installation @x402/fetch présente dans chaque fichier.
- Live revérifié le 2026-12-20 ~19h56 CET, POST non signés/non payés (0 dépense) avec les corps exacts des exemples sur api.xsi-ai.com, Base eip155:8453 : company-verify-fr-eu {"name":"DANONE"} 402 amount 4000 (0.004 USDC), url-safety-batch-25 402/12000 (0.012), export-qa-batch 402/15000 (0.015), actors/prompt-injection-scanner-batch-20 402/15000 (0.015). Entrée invalide company {} : 400 invalid_input gratuit. Idempotency 24h même clé+même corps sans second règlement confirmée dans le champ recovery du 402 live.
- Aucun claim faux ni pausé vendu dans le diff : les 4 routes liées répondent 402 payables aux prix annoncés, aucune route Google Ads/BYOK pausée (503) n'est liée ni tarifée ; "no SIREN needed" conforme au schéma live (anyOf siren/lei/name) ; consigne de relire le montant 402 live avant d'autoriser présente.
- Aucun secret, aucune donnée personnelle, aucun nouveau produit/prix/canal.
Limite : PASS sur l'exactitude documentaire/liens/prix du diff uniquement, pas une validation commerciale des offres ni un achat de bout en bout (aucun paiement signé pendant l'audit).
