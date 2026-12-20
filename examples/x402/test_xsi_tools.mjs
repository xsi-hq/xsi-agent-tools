// Offline tests: node --test examples/x402/test_xsi_tools.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { TOOLS, callTool } from "./xsi-tools.mjs";

const fake402 = (amount) => async () => ({
  status: 402,
  text: async () => JSON.stringify({ accepts: [{ amount: String(amount) }] }),
});

test("six tools, exact atomic amounts", async () => {
  const expected = { company_verify_fr_eu: 4000, hacker_news: 5000, url_safety_preflight: 4000, url_safety_batch_25: 12000, eu_vat_verify: 2000, domain_rdap: 2000 };
  assert.deepEqual(Object.keys(TOOLS).sort(), Object.keys(expected).sort());
  for (const [name, amount] of Object.entries(expected)) {
    const r = await callTool(name, TOOLS[name].example, { fetchImpl: fake402(amount) });
    assert.equal(r.status, 402);
    assert.equal(r.body.accepts[0].amount, String(amount));
  }
});

test("pay callback retries once with returned headers", async () => {
  let calls = 0;
  const fetchImpl = async (url, opts) => {
    calls++;
    if (calls === 1) return { status: 402, text: async () => JSON.stringify({ accepts: [{ amount: "4000" }] }) };
    assert.equal(opts.headers["PAYMENT-SIGNATURE"], "test-sig");
    return { status: 200, text: async () => JSON.stringify({ ok: true }) };
  };
  const r = await callTool("company_verify_fr_eu", { name: "DANONE" }, { fetchImpl, pay: async () => ({ "PAYMENT-SIGNATURE": "test-sig" }) });
  assert.equal(r.status, 200);
  assert.equal(calls, 2);
});

test("unknown tool throws, paused routes absent", async () => {
  await assert.rejects(() => callTool("google_ads_transparency", {}), /unknown tool/);
  assert.ok(!Object.keys(TOOLS).some((k) => /google|ads|visibility/.test(k)));
});
