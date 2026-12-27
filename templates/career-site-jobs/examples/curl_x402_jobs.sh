#!/usr/bin/env bash
# XSI Career Site Jobs API via x402 — free quote first, hard cap $0.009.
# Index: 413,000+ open jobs / 18,000+ active career sites counted 27 Dec 2026.
# This script only fetches the free HTTP 402 quote and checks the cap.
# Signing needs an x402 client (see python_x402_jobs.py / js_x402_jobs.mjs).
set -euo pipefail
IDEM="$(python3 -c 'import uuid; print(uuid.uuid4())')"
BODY='{"input":{"keywords":["data analyst"],"countries":["DE"],"maxJobs":20}}'

echo "== Free sample (10 jobs, no payment) =="
curl -s "https://jobs-index.xsi-ai.com/free-search?q=data%20analyst" | head -c 600; echo

echo "== Unpaid POST -> HTTP 402 exact quote (free) =="
curl -s -w "\nHTTP %{http_code}\n" -X POST https://api.xsi-ai.com/v1/actors/ats-jobs-api \
  -H 'Content-Type: application/json' -H "Idempotency-Key: $IDEM" -d "$BODY" \
  | python3 -c '
import json,sys
raw=sys.stdin.read(); body,_,code=raw.rpartition("\nHTTP ")
d=json.loads(body)
for a in d.get("accepts",[]):
    print(a["network"], "amount", a["amount"], "micro-USDC =", int(a["amount"])/1e6, "USD ->", a["payTo"])
    assert int(a["amount"]) <= 9000, "ABOVE $0.009 CAP - do not sign"
print("cap check OK (<=9000 micro-USDC); HTTP", code.strip())
print("Next: sign accepts[] for your network with your x402 client and retry")
print("the identical body + PAYMENT-SIGNATURE + same Idempotency-Key:", "'"$IDEM"'")
'
echo "== Invalid input -> free HTTP 400 with example+schema =="
curl -s -o /dev/null -w "HTTP %{http_code}\n" -X POST https://api.xsi-ai.com/v1/actors/ats-jobs-api \
  -H 'Content-Type: application/json' -d '{}'
