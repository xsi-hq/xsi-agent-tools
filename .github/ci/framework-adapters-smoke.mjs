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
const tooManyRecords = [
  { preset: "tool-crm-deal-pipeline-export-qa", records: Array.from({ length: 101 }, (_, i) => ({ dealId: `ex-${i}` })) },
];

// --- ElizaOS: 4 actions ---
const { createXsiElizaPlugin } = await import("./dist/elizaos-xsi.js");
const plugin = createXsiElizaPlugin({ payFetch: fakePayFetch });
assert.equal(plugin.name, "xsi-ai-x402");
assert.deepEqual(
  plugin.actions.map((a) => a.name),
  ["XSI_COMPANY_VERIFY", "XSI_URL_SAFETY_BATCH_25", "XSI_PROMPT_INJECTION_BATCH_20", "XSI_EXPORT_QA_BATCH"],
);
for (const action of plugin.actions) {
  assert.ok(Array.isArray(action.similes) && action.similes.length > 0, `${action.name} similes`);
}

const elizaValid = [
  { name: "DANONE" },
  { urls: ["https://example.com"] },
  { urls: ["https://example.com/"], includeCleanedText: false },
  { jobs: exportJobs },
];
const elizaInvalid = [
  {},
  { urls: ["http://example.com"] },
  { urls: [] },
  { jobs: tooManyRecords },
];
for (let i = 0; i < 4; i += 1) {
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

// --- OpenAI Agents SDK: 4 tools ---
const { Agent, RunContext } = await import("@openai/agents");
const { xsiOpenAiTools } = await import("./dist/openai-agents-xsi.js");
const tools = xsiOpenAiTools({ payFetch: fakePayFetch });
assert.deepEqual(
  tools.map((t) => t.name),
  ["xsi_company_verify", "xsi_url_safety_batch_25", "xsi_prompt_injection_batch_20", "xsi_export_qa_batch"],
);
const agent = new Agent({ name: "xsi-ci-smoke", instructions: "smoke only", tools });
assert.equal(agent.tools.length, 4);
console.log("PASS openai Agent construction with 4 tools");

const openAiValid = [
  { name: "DANONE", siren: null, lei: null, idempotencyKey: null },
  { urls: ["https://example.com"], idempotencyKey: null },
  { urls: ["https://example.com/"], includeCleanedText: false, idempotencyKey: null },
  { jobs: exportJobs, idempotencyKey: null },
];
const openAiInvalid = [
  { name: null, siren: null, lei: null, idempotencyKey: null },
  { urls: ["http://example.com"], idempotencyKey: null },
  { urls: [], includeCleanedText: false, idempotencyKey: null },
  { jobs: tooManyRecords, idempotencyKey: null },
];

function parseResult(result) {
  if (typeof result === "string") {
    try { return JSON.parse(result); } catch { return { raw: result }; }
  }
  return result;
}

for (let i = 0; i < 4; i += 1) {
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

assert.equal(quoteCalls, 8, "exactly 8 free quotes (valid inputs only)");
assert.equal(payCalls, 8, "exactly 8 fake paid calls (valid inputs only)");
console.log(`SMOKE PASS eliza=4+4 openai=4+4 quotes=${quoteCalls} fakePaid=${payCalls} paidPaths=${paidPaths.join(",")}`);
