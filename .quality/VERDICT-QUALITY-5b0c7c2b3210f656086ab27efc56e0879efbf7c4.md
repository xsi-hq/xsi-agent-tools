# VERDICT-QUALITY

- content_sha: 5b0c7c2b3210f656086ab27efc56e0879efbf7c4
- ticket: llms dead links
- verdict: PASS

Audit 2026-12-25 Europe/Brussels. llms.txt and llms-full.txt no longer cite tools.xsi-ai.com. The old API documentation URL ends on HTTP 402, and its OpenAPI URL ends on HTTP 404. Those links now point to https://apify.com/xsi/agent-readiness-audit (HTTP 200). Guide and research URLs on the old host redirect to https://xsi-ai.com/catalogue (HTTP 200). Skill URLs now use the GitHub copies (HTTP 200). claim_guard PASS.
