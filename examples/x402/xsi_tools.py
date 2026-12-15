"""XSI x402 tools - framework-agnostic core (verified 2026-12-15).

Routes/prices verified live 2026-12-15 (unpaid POST = HTTP 402, exact amount):
base https://api.getxsi-ai.com, routes/prices/examples below.
Unpaid POST returns HTTP 402 with exact amount; invalid input is rejected
free (400) before payment. This module does NOT sign payments: inject a
`pay` callable from your x402 client stack (it receives the 402 payload and
returns headers to retry with), or handle the 402 yourself. No claim is made
about any third-party x402 client API - pin and test yours before publishing.
"""
import json
import urllib.request
import urllib.error

BASE = "https://api.getxsi-ai.com"

TOOLS = {
    "google_ads_transparency": {
        "route": "/v1/actors/google-ads-transparency", "price_usdc": 0.005,
        "description": "Competitor Google ads for one domain (up to 10 ads, up to 3 regions).",
        "example": {"input": {"domain": "nike.com", "regions": ["US"], "maxAdsPerQuery": 10}}},
    "company_verify_fr_eu": {
        "route": "/v1/company-verify-fr-eu", "price_usdc": 0.004,
        "description": "FR/EU company verification + EU/UN/OFAC sanctions screening by SIREN/SIRET, LEI or exact legal name.",
        "example": {"siren": "552032534"}},
    "hacker_news": {
        "route": "/v1/actors/hacker-news-for-agents", "price_usdc": 0.005,
        "description": "Hacker News search/top stories with threaded comments as Markdown.",
        "example": {"input": {"source": "search", "query": "x402", "maxItems": 5}}},
    "url_safety_preflight": {
        "route": "/v1/url-safety-preflight", "price_usdc": 0.004,
        "description": "Phishing/safety preflight for 1-5 public URLs before opening them.",
        "example": {"urls": ["http://github.com"]}},
    "eu_vat_verify": {
        "route": "/v1/eu-vat-verify", "price_usdc": 0.002,
        "description": "EU VAT VIES check, 1-5 VAT numbers per call.",
        "example": {"countryCode": "FR", "vatNumber": "27552032534"}},
    "domain_rdap": {
        "route": "/v1/domain-rdap", "price_usdc": 0.002,
        "description": "RDAP lookup for 1-5 domains: registrar, expiry, age, DNSSEC.",
        "example": {"domain": "example.com"}},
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
