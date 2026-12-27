#!/usr/bin/env python3
"""XSI Career Site Jobs API via x402 — quote-first, hard spend cap, idempotent.

Index: at least 413,000 open jobs / 18,000+ active career sites counted
27 Dec 2026 (partial, growing daily). Price: $0.009 USDC per call
(maxJobs 1-48). onlyNew alerts are Apify-only, not on this route.

Flow (no account, no API key):
  1. POST unpaid  -> HTTP 402 with the exact quote (free), or free HTTP 400
     if the input is invalid (body carries example + schema).
  2. Check the quote against your cap BEFORE signing anything.
  3. Sign with YOUR x402 stack (this file never holds keys) and retry once
     with the SAME Idempotency-Key and identical body.
  4. Response carries payment.signed_proof (Ed25519); verify free.

Dry-run (default, spends nothing):  python3 python_x402_jobs.py
Paid: inject sign_payment() below with your x402 client, then set
XSI_PAY=1. External payers sign Base (eip155:8453) only; the Sepolia accept in the quote is internal-test only.
"""
import base64
import json
import os
import time
import sys
import urllib.request
import uuid

URL = "https://api.xsi-ai.com/v1/actors/ats-jobs-api"
VERIFY_URL = "https://api.xsi-ai.com/v1/verify-proof"
CAP_MICRO_USDC = 9_000  # $0.009 hard cap — never sign above this
NETWORK = os.environ.get("XSI_NETWORK", "eip155:8453")  # Base mainnet; external payers sign this network only
BODY = {"input": {"keywords": ["data analyst"], "countries": ["DE"], "maxJobs": 20}}


def _read(resp):
    try:
        raw = resp.read()
    except Exception as e:  # IncompleteRead etc.: use the partial body
        raw = getattr(e, "partial", b"") or b""
    try:
        return json.loads(raw or b"{}")
    except json.JSONDecodeError:
        return {"raw": raw[:500].decode("utf-8", "replace")}


def post(url, body, headers=None):
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode(),
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
            "User-Agent": "xsi-jobs-example/1.0",
            "Connection": "close",
            **(headers or {}),
        },
        method="POST",
    )
    # Retry transient connection drops (same Idempotency-Key: safe to replay).
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.status, _read(r)
        except urllib.error.HTTPError as e:
            data = _read(e)
            if e.code == 402 and "accepts" not in data:
                # x402 v2: the quote is also in the PAYMENT-REQUIRED header.
                hdr = e.headers.get("PAYMENT-REQUIRED") if e.headers else None
                if hdr:
                    try:
                        data = {**data, **json.loads(base64.b64decode(hdr))}
                    except Exception:
                        pass
            return e.code, data
        except (urllib.error.URLError, ConnectionError, TimeoutError):
            if attempt == 2:
                raise
            time.sleep(1 + attempt)


def sign_payment(quote, raw402):
    """Inject your x402 signer here (e.g. an EIP-3009 exact-EVM client).

    Must return headers like {"PAYMENT-SIGNATURE": "<base64 payload>"}
    signed for quote['amount'] / quote['asset'] / quote['payTo'] /
    quote['network'] exactly as quoted. Never sign a different amount.
    """
    raise NotImplementedError("wire your x402 signer; dry-run needs none")


def main():
    idem = str(uuid.uuid4())  # one key per logical call; reuse on every retry
    status, data = post(URL, BODY, {"Idempotency-Key": idem})
    if status == 400:
        print("invalid input (free):", json.dumps(data)[:500]); return 1
    if status != 402:
        print(f"unexpected HTTP {status}:", json.dumps(data)[:500]); return 1

    quotes = [a for a in data.get("accepts", []) if a.get("network") == NETWORK]
    if not quotes:
        print(f"no quote for network {NETWORK}; refusing to sign"); return 1
    quote = quotes[0]
    amount = int(quote["amount"])
    print(f"quote: {amount} micro-USDC (${amount/1e6:.3f}) on {NETWORK} -> {quote['payTo']}")
    if amount > CAP_MICRO_USDC:
        print(f"ABOVE CAP {CAP_MICRO_USDC}; not signing"); return 1

    if os.environ.get("XSI_PAY") != "1":
        print("dry-run: quote within cap, nothing signed, nothing spent."); return 0

    headers = sign_payment(quote, data)
    status, result = post(URL, BODY, {"Idempotency-Key": idem, **headers})
    # On network error / 5xx after paying: do NOT pay again. Retry the exact
    # same body + PAYMENT-SIGNATURE + Idempotency-Key within 24h; the settled
    # result replays without a second charge. If execution failed server-side
    # you get a free re-run voucher for the same route (30 days, non-transferable).
    print(f"paid call HTTP {status}")
    proof = (result.get("payment") or {}).get("signed_proof")
    if proof:
        vstatus, verdict = post(VERIFY_URL, {"proof": proof})
        print("proof verify:", vstatus, json.dumps(verdict)[:300])
    print(json.dumps(result)[:2000])
    return 0 if status == 200 else 1


if __name__ == "__main__":
    sys.exit(main())
