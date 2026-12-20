// XSI x402 tools — zero-dependency JS/TS-friendly core (verified 2026-12-20).
// Featured 5 + URL safety batch 25. Unpaid valid POST = HTTP 402 exact
// amount; invalid input = HTTP 400 free before payment. This module does
// NOT sign payments: inject a `pay` callback from your x402 client stack
// (it receives the 402 payload and returns headers for one retry), or
// handle the 402 yourself. Always re-read the live 402 amount, asset and
// recipient before authorizing. Send an Idempotency-Key on the paid call;
// same key + same body within 24h replays without a second charge.
// Verify the signed Ed25519 proof free: POST /v1/verify-proof
// (JWKS https://api.xsi-ai.com/.well-known/jwks.json).
// Paused, not sold (HTTP 503, do not send payment): Google Ads
// Transparency, ad-signals and the 5 BYOK routes — absent from TOOLS.

export const BASE = "https://api.xsi-ai.com";

export const TOOLS = {
  company_verify_fr_eu: {
    route: "/v1/company-verify-fr-eu", price_usdc: 0.004,
    description: "Verify a French/EU company by name - no SIREN needed (SIRENE/GLEIF + EU FSF and OFAC screening; UN unknown, not checked).",
    example: { name: "DANONE" } },
  hacker_news: {
    route: "/v1/actors/hacker-news-for-agents", price_usdc: 0.005,
    description: "Hacker News search/top stories with threaded comments as Markdown.",
    example: { input: { source: "search", query: "x402", maxItems: 5 } } },
  url_safety_preflight: {
    route: "/v1/url-safety-preflight", price_usdc: 0.004,
    description: "Phishing/safety preflight for 1-5 public URLs before opening them.",
    example: { urls: ["http://github.com"] } },
  url_safety_batch_25: {
    route: "/v1/url-safety-batch-25", price_usdc: 0.012,
    description: "Screen 1-25 URLs in one settlement: block/warn/clear per URL.",
    example: { urls: ["http://github.com"] } },
  eu_vat_verify: {
    route: "/v1/eu-vat-verify", price_usdc: 0.002,
    description: "EU VAT VIES check, 1-5 VAT numbers per call.",
    example: { countryCode: "FR", vatNumber: "27552032534" } },
  domain_rdap: {
    route: "/v1/domain-rdap", price_usdc: 0.002,
    description: "RDAP lookup for 1-5 domains: registrar, expiry, age, DNSSEC.",
    example: { domains: ["example.com"] } },
};

/**
 * POST payload to a tool route. Returns { status, body }.
 * pay: optional async (402Payload) => headers object for one retry.
 * fetchImpl: injectable for tests; defaults to global fetch (Node 18+).
 */
export async function callTool(name, payload, { pay = null, fetchImpl = fetch, idempotencyKey = null } = {}) {
  const tool = TOOLS[name];
  if (!tool) throw new Error(`unknown tool ${name}; known: ${Object.keys(TOOLS).sort().join(", ")}`);
  const post = async (headers) => {
    const res = await fetchImpl(BASE + tool.route, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}), ...headers },
      body: JSON.stringify(payload),
    });
    const text = await res.text();
    let body; try { body = JSON.parse(text); } catch { body = text; }
    return { status: res.status, body };
  };
  let result = await post({});
  if (result.status === 402 && pay) result = await post(await pay(result.body));
  return result;
}

// Direct run: unpaid quote demo (free, shows the exact 402).
if (import.meta.url === `file://${process.argv[1]}`) {
  const { status, body } = await callTool("company_verify_fr_eu", TOOLS.company_verify_fr_eu.example);
  console.log(status, JSON.stringify(body).slice(0, 400));
}
