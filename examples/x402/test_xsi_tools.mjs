// Offline tests: node --test examples/x402/test_xsi_tools.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { TOOLS, Budget, EXPECTED_ASSET, EXPECTED_PAY_TO, callTool } from "./xsi-tools.mjs";

const EXPECTED = {
  company_verify_fr_eu: 6000, hacker_news: 6000,
  url_safety_preflight: 4500, url_safety_batch_25: 6000,
  eu_vat_verify: 6000, domain_rdap: 6000,
  invoice_to_pay_dossier_eu: 90000, supplier_payment_screen_eu: 9000, supplier_payment_preflight: 6000, product_feed_validator: 29000,
  token_safety_base: 6000, einvoice_diagnostic: 9000,
};

const quote402 = (amount) => async () => ({
  status: 402,
  text: async () => JSON.stringify({ accepts: [{
    scheme: "exact", network: "eip155:8453", amount: String(amount),
    asset: EXPECTED_ASSET, payTo: EXPECTED_PAY_TO }] }),
});

test("twelve tools, exact atomic amounts, paused routes absent", async () => {
  assert.deepEqual(Object.keys(TOOLS).sort(), Object.keys(EXPECTED).sort());
  assert.ok(!Object.keys(TOOLS).some((k) => /google|ads/.test(k)));
  for (const [name, amount] of Object.entries(EXPECTED)) {
    assert.equal(Math.round(TOOLS[name].price_usdc * 1_000_000), amount, name);
    const r = await callTool(name, TOOLS[name].example, { fetchImpl: quote402(amount) });
    assert.equal(r.status, 402);
    assert.equal(r.body.accepts[0].amount, String(amount));
    assert.ok(r.idempotencyKey);
  }
});

test("higher-ticket limits in descriptions", () => {
  assert.match(TOOLS.invoice_to_pay_dossier_eu.description, /Not KYB, not onboarding, not a payment authorization, not an official EN 16931\/Peppol validator/);
  assert.match(TOOLS.invoice_to_pay_dossier_eu.description, /UN unknown, not checked/);
  assert.match(TOOLS.invoice_to_pay_dossier_eu.description, /rejected free \(400\)/);
  assert.match(TOOLS.supplier_payment_screen_eu.description, /not KYB, not onboarding\/AML compliance, not a payment authorization/);
  assert.match(TOOLS.supplier_payment_screen_eu.description, /UN sanctions, IBAN account holder, directors\/UBO, PEP sanctions, FR national freezes, invoice authenticity/);
  assert.match(TOOLS.supplier_payment_preflight.description, /no bank or account-holder verification/);
  assert.match(TOOLS.supplier_payment_preflight.description, /not a payment authorization/);
  assert.match(TOOLS.product_feed_validator.description, /ready score is not channel approval/);
  assert.match(TOOLS.token_safety_base.description, /not a trading signal/);
  assert.match(TOOLS.einvoice_diagnostic.description, /not official Peppol\/KoSIT/);
  assert.match(TOOLS.einvoice_diagnostic.description, /malformed XML may be billable/);
});

test("pay retries once, same Idempotency-Key on quote and retry", async () => {
  const seen = [];
  const fetchImpl = async (url, opts) => {
    seen.push(opts.headers);
    if (seen.length === 1) return quote402(9000)();
    return { status: 200, text: async () => JSON.stringify({ ok: true }) };
  };
  const r = await callTool("supplier_payment_preflight",
    TOOLS.supplier_payment_preflight.example,
    { fetchImpl, pay: async () => ({ "PAYMENT-SIGNATURE": "test-sig" }) });
  assert.equal(r.status, 200);
  assert.equal(seen.length, 2);
  assert.equal(seen[0]["Idempotency-Key"], r.idempotencyKey);
  assert.equal(seen[1]["Idempotency-Key"], r.idempotencyKey);
  assert.equal(seen[1]["PAYMENT-SIGNATURE"], "test-sig");
});

test("quote mismatch and cap refuse pay; budget is shared", async () => {
  let paid = 0;
  const pay = async () => { paid++; return {}; };
  await assert.rejects(
    () => callTool("product_feed_validator", TOOLS.product_feed_validator.example,
      { fetchImpl: quote402(99999), pay, maxPriceUsdc: 1.0 }),
    /quote mismatch/);
  await assert.rejects(
    () => callTool("product_feed_validator", TOOLS.product_feed_validator.example,
      { fetchImpl: quote402(90000), pay, maxPriceUsdc: 0.05 }),
    /price cap exceeded/);
  assert.equal(paid, 0);

  const budget = new Budget(0.035); // supplier preflight 0.006 + feed 0.029 exactly
  const okFetch = (amount) => {
    let calls = 0;
    return async () => (++calls === 1 ? quote402(amount)()
      : { status: 200, text: async () => '{"ok":true}' });
  };
  await callTool("supplier_payment_preflight", TOOLS.supplier_payment_preflight.example,
    { fetchImpl: okFetch(6000), pay, budget });
  await callTool("product_feed_validator", TOOLS.product_feed_validator.example,
    { fetchImpl: okFetch(29000), pay, budget });
  assert.equal(budget.remainingUsdc, 0);
  await assert.rejects(
    () => callTool("token_safety_base", TOOLS.token_safety_base.example,
      { fetchImpl: okFetch(6000), pay, budget }),
    /aggregate budget exceeded/);
});

test("unknown tool throws", async () => {
  await assert.rejects(() => callTool("google_ads_transparency", {}), /unknown tool/);
});
