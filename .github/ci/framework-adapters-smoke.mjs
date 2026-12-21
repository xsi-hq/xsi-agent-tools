// Hermetic runtime smoke for the ElizaOS + OpenAI Agents SDK adapters.
// Both network legs are fake: global fetch serves the free 402 quote with
// the exact expected amount/asset/payTo, and the injected payFetch returns
// a canned 200. No payment is signed, no key is read, the live API is never
// called. Valid inputs must reach the fake payFetch exactly once each;
// invalid inputs must be rejected locally with zero quote/payment calls.
import assert from "node:assert/strict";

delete process.env.EVM_PRIVATE_KEY;
delete process.env.OPENAI_API_KEY;

const PAY_TO = "0xe6b3a8a917223549a4AD858a63318779ED41DfC8";
const ASSET = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
const AMOUNT_BY_PATH = new Map([
  ["/v1/company-verify-fr-eu", "4000"],
  ["/v1/url-safety-batch-25", "12000"],
  ["/v1/actors/prompt-injection-scanner-batch-20", "15000"],
  ["/v1/export-qa-batch", "15000"],
  ["/v1/invoice-to-pay-dossier-eu", "90000"],
  ["/v1/supplier-payment-screen-eu", "59000"],
  ["/v1/supplier-payment-preflight", "50000"],
  ["/v1/product-feed-validator", "90000"],
]);

let quoteCalls = 0;
let payCalls = 0;
const paidPaths = [];

globalThis.fetch = async (url, init = {}) => {
  quoteCalls += 1;
  const path = new URL(String(url)).pathname;
  const amount = AMOUNT_BY_PATH.get(path);
  assert.ok(amount, `unexpected quote path ${path}`);
  assert.equal(init.method, "POST");
  return new Response(
    JSON.stringify({
      accepts: [{ scheme: "exact", network: "eip155:8453", asset: ASSET, amount, payTo: PAY_TO }],
    }),
    { status: 402, headers: { "content-type": "application/json" } },
  );
};

const fakePayFetch = async (url, init = {}) => {
  payCalls += 1;
  const path = new URL(String(url)).pathname;
  paidPaths.push(path);
  assert.ok(AMOUNT_BY_PATH.has(path), `unexpected paid path ${path}`);
  const headers = init.headers ?? {};
  assert.ok(headers["idempotency-key"], "paid call must carry an Idempotency-Key");
  return new Response(JSON.stringify({ ok: true, fake: true, path }), {
    status: 200,
    headers: { "content-type": "application/json" },
  });
};

const exportJobs = [
  { preset: "tool-crm-deal-pipeline-export-qa", records: [{ dealId: "ex-001" }] },
];
const screenValid = {
  payment: {
    supplier_id: "acme-sas", invoice_number: "INV-2026-001", amount_cents: 125000,
    currency: "EUR", iban: "FR1420041010050500013M02606",
  },
  company: { name: "DANONE" },
  vat: { countryCode: "FR", vatNumber: "27552032534" },
  domains: ["danone.com"],
  urls: ["https://www.danone.com/"],
};
const supplierValid = {
  supplier_id: "acme-sas", invoice_number: "INV-2026-001", amount_cents: 125000,
  currency: "EUR", iban: "FR1420041010050500013M02606",
};
const feedValid = { items: [{ id: "sku-001", title: "Example product", price: 49.99, currency: "EUR", availability: "in_stock", condition: "new", link: "https://example.com/products/sku-001" }] };
const tooManyItems = { items: Array.from({ length: 5001 }, (_, i) => ({ id: `sku-${i}` })) };
const tooManyRecords = [
  { preset: "tool-crm-deal-pipeline-export-qa", records: Array.from({ length: 101 }, (_, i) => ({ dealId: `ex-${i}` })) },
];

// --- ElizaOS: 7 actions ---
const { createXsiElizaPlugin } = await import("./dist/elizaos-xsi.js");
const plugin = createXsiElizaPlugin({ payFetch: fakePayFetch });
assert.equal(plugin.name, "xsi-ai-x402");
assert.deepEqual(
  plugin.actions.map((a) => a.name),
  ["XSI_COMPANY_VERIFY", "XSI_URL_SAFETY_BATCH_25", "XSI_PROMPT_INJECTION_BATCH_20", "XSI_EXPORT_QA_BATCH", "XSI_SUPPLIER_PAYMENT_SCREEN_EU", "XSI_SUPPLIER_PAYMENT_PREFLIGHT", "XSI_PRODUCT_FEED_VALIDATOR"],
);
for (const action of plugin.actions) {
  assert.ok(Array.isArray(action.similes) && action.similes.length > 0, `${action.name} similes`);
}

const elizaValid = [
  { name: "DANONE" },
  { urls: ["https://example.com"] },
  { urls: ["https://example.com/"], includeCleanedText: false },
  { jobs: exportJobs },
  screenValid,
  supplierValid,
  feedValid,
];
const elizaInvalid = [
  {},
  { urls: ["http://example.com"] },
  { urls: [] },
  { jobs: tooManyRecords },
  { payment: { ...screenValid.payment, amount_cents: 0 }, company: screenValid.company },
  { ...supplierValid, amount_cents: 0 },
  tooManyItems,
];
for (let i = 0; i < 7; i += 1) {
  const action = plugin.actions[i];
  const beforeQuote = quoteCalls;
  const beforePay = payCalls;
  const ok = await action.handler(null, null, null, { parameters: elizaValid[i] });
  assert.equal(ok.success, true, `Eliza ${action.name} valid: ${ok.text}`);
  assert.equal(quoteCalls, beforeQuote + 1, `Eliza ${action.name} quote count`);
  assert.equal(payCalls, beforePay + 1, `Eliza ${action.name} pay count`);
  console.log(`PASS eliza valid ${action.name}`);

  const bad = await action.handler(null, null, null, { parameters: elizaInvalid[i] });
  assert.equal(bad.success, false, `Eliza ${action.name} invalid must fail`);
  assert.match(bad.text, /not paid/, `Eliza ${action.name} invalid must say not paid`);
  assert.equal(quoteCalls, beforeQuote + 1, `Eliza ${action.name} invalid must not quote`);
  assert.equal(payCalls, beforePay + 1, `Eliza ${action.name} invalid must not pay`);
  console.log(`PASS eliza invalid-unpaid ${action.name}`);
}

// --- OpenAI Agents SDK: 7 tools ---
const { Agent, RunContext } = await import("@openai/agents");
const { xsiOpenAiTools } = await import("./dist/openai-agents-xsi.js");
const tools = xsiOpenAiTools({ payFetch: fakePayFetch });
assert.deepEqual(
  tools.map((t) => t.name),
  ["xsi_company_verify", "xsi_url_safety_batch_25", "xsi_prompt_injection_batch_20", "xsi_export_qa_batch", "xsi_supplier_payment_screen_eu", "xsi_supplier_payment_preflight", "xsi_product_feed_validator"],
);
const agent = new Agent({ name: "xsi-ci-smoke", instructions: "smoke only", tools });
assert.equal(agent.tools.length, 7);
console.log("PASS openai Agent construction with 7 tools");

const openAiValid = [
  { name: "DANONE", siren: null, lei: null, idempotencyKey: null },
  { urls: ["https://example.com"], idempotencyKey: null },
  { urls: ["https://example.com/"], includeCleanedText: false, idempotencyKey: null },
  { jobs: exportJobs, idempotencyKey: null },
  { ...screenValid, idempotencyKey: null },
  { ...supplierValid, rf_reference: null, due_date: null, history: null, idempotencyKey: null },
  { ...feedValid, idempotencyKey: null },
];
const openAiInvalid = [
  { name: null, siren: null, lei: null, idempotencyKey: null },
  { urls: ["http://example.com"], idempotencyKey: null },
  { urls: [], includeCleanedText: false, idempotencyKey: null },
  { jobs: tooManyRecords, idempotencyKey: null },
  { payment: { ...screenValid.payment, amount_cents: 12.5 }, company: screenValid.company, vat: null, domains: null, urls: null, idempotencyKey: null },
  { ...supplierValid, amount_cents: 12.5, rf_reference: null, due_date: null, history: null, idempotencyKey: null },
  { ...tooManyItems, idempotencyKey: null },
];

function parseResult(result) {
  if (typeof result === "string") {
    try { return JSON.parse(result); } catch { return { raw: result }; }
  }
  return result;
}

for (let i = 0; i < 7; i += 1) {
  const tool = tools[i];
  const beforeQuote = quoteCalls;
  const beforePay = payCalls;
  const ok = parseResult(await tool.invoke(new RunContext(), JSON.stringify(openAiValid[i])));
  assert.equal(ok.ok, true, `OpenAI ${tool.name} valid: ${JSON.stringify(ok)}`);
  assert.equal(quoteCalls, beforeQuote + 1, `OpenAI ${tool.name} quote count`);
  assert.equal(payCalls, beforePay + 1, `OpenAI ${tool.name} pay count`);
  console.log(`PASS openai valid ${tool.name}`);

  let bad;
  try {
    bad = parseResult(await tool.invoke(new RunContext(), JSON.stringify(openAiInvalid[i])));
  } catch (err) {
    // SDK-side schema validation may throw instead of returning; either way
    // the input must be rejected before any quote or payment.
    bad = { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
  assert.notEqual(bad.ok, true, `OpenAI ${tool.name} invalid must not succeed: ${JSON.stringify(bad)}`);
  assert.equal(quoteCalls, beforeQuote + 1, `OpenAI ${tool.name} invalid must not quote`);
  assert.equal(payCalls, beforePay + 1, `OpenAI ${tool.name} invalid must not pay`);
  console.log(`PASS openai invalid-unpaid ${tool.name}`);
}

assert.equal(quoteCalls, 16, "exactly 16 free quotes (valid inputs only)");
assert.equal(payCalls, 16, "exactly 16 fake paid calls (valid inputs only)");
console.log(`SMOKE PASS eliza=7+7 openai=7+7 quotes=${quoteCalls} fakePaid=${payCalls} paidPaths=${paidPaths.join(",")}`);
