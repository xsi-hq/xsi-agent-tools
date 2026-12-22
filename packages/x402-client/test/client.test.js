import assert from "node:assert/strict";
import test from "node:test";
import { TOOLS, parseQuote, quote, callTool, createClient, PriceCapError } from "../index.js";

const body402 = (amount) => ({
  x402Version: 2,
  accepts: [
    {
      scheme: "exact",
      network: "eip155:8453",
      amount: String(amount),
      asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      payTo: "0xe6b3a8a900000000000000000000000000000000",
    },
  ],
});

function fakeFetch(responses, calls) {
  return async (url, init) => {
    calls.push({ url, init });
    const next = responses.shift();
    return { status: next.status, text: async () => JSON.stringify(next.body) };
  };
}

test("TOOLS lists 5 + 3 batches + 6 higher-ticket at exact prices, paused routes absent", () => {
  const prices = Object.fromEntries(Object.entries(TOOLS).map(([k, v]) => [k, v.priceUsdc]));
  assert.deepEqual(prices, {
    company_verify_fr_eu: 0.006,
    hacker_news: 0.006,
    url_safety_preflight: 0.0045,
    eu_vat_verify: 0.006,
    domain_rdap: 0.006,
    export_qa_batch: 0.015,
    prompt_injection_batch_20: 0.015,
    url_safety_batch_25: 0.006,
    invoice_to_pay_dossier_eu: 0.09,
    supplier_payment_screen_eu: 0.009,
    supplier_payment_preflight: 0.006,
    product_feed_validator: 0.029,
    token_safety_base: 0.006,
    einvoice_diagnostic: 0.009,
  });
  for (const tool of Object.values(TOOLS)) {
    assert.ok(!/google-ads|byok|kyb/i.test(tool.route), tool.route);
  }
});

test("parseQuote parses amount/network/payTo and rejects garbage", () => {
  const q = parseQuote(body402(6000));
  assert.equal(q.amount, "6000");
  assert.equal(q.amountUsdc, 0.006);
  assert.equal(q.network, "eip155:8453");
  assert.equal(parseQuote(null), null);
  assert.equal(parseQuote({ accepts: [] }), null);
  assert.equal(parseQuote({ accepts: [{ amount: "abc" }] }), null);
  assert.equal(parseQuote({ accepts: [{ maxAmountRequired: "6000" }] }).amountUsdc, 0.006);
});

test("quote is a free unpaid POST returning the exact 402, with Idempotency-Key", async () => {
  const calls = [];
  const fetchImpl = fakeFetch([{ status: 402, body: body402(6000) }], calls);
  const res = await quote("company_verify_fr_eu", { name: "DANONE" }, { fetchImpl });
  assert.equal(res.status, 402);
  assert.equal(res.quote.amountUsdc, 0.006);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.xsi-ai.com/v1/company-verify-fr-eu");
  assert.ok(calls[0].init.headers["Idempotency-Key"]);
  assert.equal(res.idempotencyKey, calls[0].init.headers["Idempotency-Key"]);
});

test("callTool without pay surfaces the 402 and never retries", async () => {
  const calls = [];
  const fetchImpl = fakeFetch([{ status: 402, body: body402(6000) }], calls);
  const res = await callTool("domain_rdap", { domains: ["example.com"] }, { fetchImpl });
  assert.equal(res.status, 402);
  assert.equal(calls.length, 1);
});

test("callTool with pay retries once, same Idempotency-Key, payment headers merged", async () => {
  const calls = [];
  const fetchImpl = fakeFetch(
    [
      { status: 402, body: body402(6000) },
      { status: 200, body: { ok: true } },
    ],
    calls,
  );
  let seenQuote = null;
  const res = await callTool("domain_rdap", { domains: ["example.com"] }, {
    fetchImpl,
    idempotencyKey: "test-key-1",
    pay: async (q) => {
      seenQuote = q;
      return { "PAYMENT-SIGNATURE": "signed" };
    },
  });
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { ok: true });
  assert.equal(seenQuote.amount, "6000");
  assert.equal(calls.length, 2);
  assert.equal(calls[0].init.headers["Idempotency-Key"], "test-key-1");
  assert.equal(calls[1].init.headers["Idempotency-Key"], "test-key-1");
  assert.equal(calls[1].init.headers["PAYMENT-SIGNATURE"], "signed");
  assert.equal(calls[1].init.body, calls[0].init.body);
});

test("price cap: quote above listed price refuses before pay is called", async () => {
  const calls = [];
  const fetchImpl = fakeFetch([{ status: 402, body: body402(999000) }], calls);
  let payCalled = false;
  await assert.rejects(
    callTool("eu_vat_verify", { countryCode: "FR", vatNumber: "27552032534" }, {
      fetchImpl,
      pay: async () => {
        payCalled = true;
        return {};
      },
    }),
    PriceCapError,
  );
  assert.equal(payCalled, false);
  assert.equal(calls.length, 1);
});

test("explicit maxPriceUsdc overrides the listed-price cap", async () => {
  const calls = [];
  const fetchImpl = fakeFetch(
    [
      { status: 402, body: body402(9000) },
      { status: 200, body: { ok: true } },
    ],
    calls,
  );
  const res = await callTool("eu_vat_verify", { countryCode: "FR", vatNumber: "27552032534" }, {
    fetchImpl,
    maxPriceUsdc: 0.01,
    pay: async () => ({ "PAYMENT-SIGNATURE": "signed" }),
  });
  assert.equal(res.status, 200);
});

test("invalid input 400 is returned free, pay not called; unknown tool throws", async () => {
  const calls = [];
  const fetchImpl = fakeFetch([{ status: 400, body: { error: "invalid" } }], calls);
  let payCalled = false;
  const res = await callTool("domain_rdap", {}, {
    fetchImpl,
    pay: async () => {
      payCalled = true;
      return {};
    },
  });
  assert.equal(res.status, 400);
  assert.equal(res.quote, null);
  assert.equal(payCalled, false);
  await assert.rejects(quote("nope", {}, { fetchImpl }), /unknown tool/);
});

test("createClient binds defaults", async () => {
  const calls = [];
  const fetchImpl = fakeFetch([{ status: 402, body: body402(6000) }], calls);
  const client = createClient({ fetchImpl });
  const res = await client.quote("url_safety_batch_25", { urls: ["http://github.com"] });
  assert.equal(res.quote.amountUsdc, 0.006);
  assert.equal(client.tools.url_safety_batch_25.route, "/v1/url-safety-batch-25");
});
