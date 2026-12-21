#!/usr/bin/env python3
"""Re-verify the Postman collection quotes against the live API, unsigned.

Reads xsi-ai-x402.postman_collection.json next to this script, sends each
quote request WITHOUT any payment signature (free HTTP 402 quote, nothing is
charged), and asserts the exact amount / USDC asset / Base network that the
embedded Postman tests assert. Also checks that an empty {} body is rejected
free with HTTP 400 on each quoted route. Signs nothing, spends nothing.

Usage: python3 postman/verify-quotes.py [baseUrl]
"""
import json
import pathlib
import re
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
COLLECTION = HERE / "xsi-ai-x402.postman_collection.json"
ASSET = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913"
NETWORK = "eip155:8453"


def walk(items):
    for item in items:
        if "item" in item:
            yield from walk(item["item"])
        else:
            yield item


def post(url, body):
    proc = subprocess.run(
        ["curl", "-sS", "-m", "25", "-w", "\n%{http_code}",
         "-H", "Content-Type: application/json",
         "-H", "User-Agent: xsi-postman-verify-quotes/1.0",
         "-d", body, url],
        capture_output=True, text=True)
    text, _, code = proc.stdout.rpartition("\n")
    return int(code), text


def main():
    collection = json.loads(COLLECTION.read_text())
    base = sys.argv[1] if len(sys.argv) > 1 else next(
        v["value"] for v in collection["variable"] if v["key"] == "baseUrl")
    quotes = []
    for item in walk(collection["item"]):
        scripts = " ".join(
            line for event in item.get("event", [])
            for line in event.get("script", {}).get("exec", []))
        match = re.search(r"exact amount (\d+) micro-USDC", scripts)
        if match:
            quotes.append((item, match.group(1)))
    if len(quotes) != 14:
        print(f"FAIL expected 14 quote requests, found {len(quotes)}")
        return 1
    passed = 0
    for item, expected_amount in quotes:
        request = item["request"]
        path = request["url"]["raw"].replace("{{baseUrl}}", "")
        status, text = post(base + path, request["body"]["raw"])
        accept = {}
        try:
            accept = (json.loads(text).get("accepts") or [{}])[0]
        except json.JSONDecodeError:
            pass
        empty_status, _ = post(base + path, "{}")
        ok = (status == 402
              and str(accept.get("amount")) == expected_amount
              and accept.get("asset") == ASSET
              and accept.get("network") == NETWORK
              and accept.get("scheme") == "exact"
              and bool(re.match(r"^0x[0-9a-fA-F]{40}$", accept.get("payTo", "")))
              and empty_status == 400)
        passed += ok
        print(f"{'PASS' if ok else 'FAIL'} {path} quote={status} "
              f"amount={accept.get('amount')} expected={expected_amount} "
              f"network={accept.get('network')} empty={{}}->{empty_status}")
    print(f"{passed}/14 quotes exact (402 amount/asset/network + free 400 on {{}})")
    return 0 if passed == 14 else 1


if __name__ == "__main__":
    raise SystemExit(main())
