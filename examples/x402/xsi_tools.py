"""XSI x402 tools - framework-agnostic core (verified 2026-12-20).

Featured 5 + URL safety batch 25. Routes/prices verified live 2026-12-20
(unpaid valid POST = HTTP 402 exact amount: 4000/5000/4000/2000/2000/12000
atomic USDC; invalid input = HTTP 400 free before payment).
Base https://api.xsi-ai.com. Company verify by name - no SIREN needed
(EU FSF + OFAC screening; UN unknown, not checked).
Paused, not sold (HTTP 503, do not send payment): Google Ads Transparency,
ad-signals and the 5 BYOK routes - intentionally absent from TOOLS.
This module does NOT sign payments: inject a `pay` callable from your x402
client stack (it receives the 402 payload and returns headers to retry
with), or handle the 402 yourself. Always re-read the live 402 amount,
asset and recipient before authorizing. Send an Idempotency-Key on the paid
call; replaying the same key + same body within 24h returns the settled
result without a second charge. Verify the signed Ed25519 proof free:
POST https://api.xsi-ai.com/v1/verify-proof (JWKS
https://api.xsi-ai.com/.well-known/jwks.json).
"""
import json
import urllib.request
import urllib.error

BASE = "https://api.xsi-ai.com"

TOOLS = {
    "company_verify_fr_eu": {
        "route": "/v1/company-verify-fr-eu", "price_usdc": 0.004,
        "description": "Verify a French/EU company by name - no SIREN needed (SIRENE/GLEIF + EU FSF and OFAC screening; UN unknown, not checked).",
        "example": {"name": "DANONE"}},
    "hacker_news": {
        "route": "/v1/actors/hacker-news-for-agents", "price_usdc": 0.005,
        "description": "Hacker News search/top stories with threaded comments as Markdown.",
        "example": {"input": {"source": "search", "query": "x402", "maxItems": 5}}},
    "url_safety_preflight": {
        "route": "/v1/url-safety-preflight", "price_usdc": 0.004,
        "description": "Phishing/safety preflight for 1-5 public URLs before opening them.",
        "example": {"urls": ["http://github.com"]}},
    "url_safety_batch_25": {
        "route": "/v1/url-safety-batch-25", "price_usdc": 0.012,
        "description": "Screen 1-25 URLs in one settlement: block/warn/clear per URL.",
        "example": {"urls": ["http://github.com"]}},
    "eu_vat_verify": {
        "route": "/v1/eu-vat-verify", "price_usdc": 0.002,
        "description": "EU VAT VIES check, 1-5 VAT numbers per call.",
        "example": {"countryCode": "FR", "vatNumber": "27552032534"}},
    "domain_rdap": {
        "route": "/v1/domain-rdap", "price_usdc": 0.002,
        "description": "RDAP lookup for 1-5 domains: registrar, expiry, age, DNSSEC.",
        "example": {"domains": ["example.com"]}},
}

def call_tool(name, payload, pay=None, opener=None, timeout=60):
    """POST payload to a tool route. Returns (status, parsed_json_or_text).

    pay: optional callable(402_payload) -> dict of headers for one retry.
    opener: injectable for tests; defaults to urllib.request.urlopen.
    """
    if name not in TOOLS:
        raise KeyError(f"unknown tool {name!r}; known: {sorted(TOOLS)}")
    url = BASE + TOOLS[name]["route"]
    opener = opener or urllib.request.urlopen

    def _post(headers):
        req = urllib.request.Request(
            url, data=json.dumps(payload).encode(),
            headers={"Content-Type": "application/json", **headers}, method="POST")
        try:
            with opener(req, timeout=timeout) as resp:
                body = resp.read().decode()
                return resp.status, _parse(body)
        except urllib.error.HTTPError as e:
            return e.code, _parse(e.read().decode())

    status, body = _post({})
    if status == 402 and pay is not None:
        status, body = _post(pay(body))
    return status, body


def _parse(text):
    try:
        return json.loads(text)
    except (ValueError, TypeError):
        return text
