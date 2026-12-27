// XSI Career Site Jobs API via x402 — quote-first, hard spend cap, idempotent.
// Index: at least 413,000 open jobs / 18,000+ active career sites counted
// 27 Dec 2026 (partial, growing daily). Price: $0.009 USDC/call (maxJobs 1-48).
// onlyNew alerts are Apify-only, not on this route. Node 18+, zero dependencies.
//
// Dry-run (default, spends nothing):  node js_x402_jobs.mjs
// Paid: implement signPayment() with your x402 stack, then XSI_PAY=1 node js_x402_jobs.mjs
// External payers sign Base (eip155:8453) only; Sepolia accept = internal-test only

const URL = "https://api.xsi-ai.com/v1/actors/ats-jobs-api";
const VERIFY_URL = "https://api.xsi-ai.com/v1/verify-proof";
const CAP_MICRO_USDC = 9000; // $0.009 hard cap — never sign above this
const NETWORK = process.env.XSI_NETWORK || "eip155:8453"; // Base mainnet; external payers sign this network only
const BODY = { input: { keywords: ["data analyst"], countries: ["DE"], maxJobs: 20 } };

async function post(url, body, headers = {}) {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  return { status: r.status, data: await r.json().catch(() => ({})) };
}

// Inject your x402 signer (e.g. @x402/fetch + viem exact-EVM). Return headers
// like { "PAYMENT-SIGNATURE": "<base64>" } for the quoted amount/asset/payTo/
// network exactly. This file never holds keys.
async function signPayment(quote, raw402) {
  throw new Error("wire your x402 signer; dry-run needs none");
}

const idem = crypto.randomUUID(); // one key per logical call; reuse on retries
const first = await post(URL, BODY, { "Idempotency-Key": idem });
if (first.status === 400) { console.log("invalid input (free):", JSON.stringify(first.data).slice(0, 500)); process.exit(1); }
if (first.status !== 402) { console.log("unexpected HTTP", first.status, JSON.stringify(first.data).slice(0, 500)); process.exit(1); }

const quote = (first.data.accepts || []).find((a) => a.network === NETWORK);
if (!quote) { console.log(`no quote for network ${NETWORK}; refusing to sign`); process.exit(1); }
const amount = Number(quote.amount);
console.log(`quote: ${amount} micro-USDC ($${(amount / 1e6).toFixed(3)}) on ${NETWORK} -> ${quote.payTo}`);
if (amount > CAP_MICRO_USDC) { console.log(`ABOVE CAP ${CAP_MICRO_USDC}; not signing`); process.exit(1); }

if (process.env.XSI_PAY !== "1") { console.log("dry-run: quote within cap, nothing signed, nothing spent."); process.exit(0); }

const headers = await signPayment(quote, first.data);
const paid = await post(URL, BODY, { "Idempotency-Key": idem, ...headers });
// On network error / 5xx after paying: do NOT pay again. Retry the exact same
// body + PAYMENT-SIGNATURE + Idempotency-Key within 24h (settled result replays,
// no second charge). Server-side execution failure = free re-run voucher for the
// same route (30 days, non-transferable).
console.log("paid call HTTP", paid.status);
const proof = paid.data?.payment?.signed_proof;
if (proof) {
  const verdict = await post(VERIFY_URL, { proof });
  console.log("proof verify:", verdict.status, JSON.stringify(verdict.data).slice(0, 300));
}
console.log(JSON.stringify(paid.data).slice(0, 2000));
process.exit(paid.status === 200 ? 0 : 1);
