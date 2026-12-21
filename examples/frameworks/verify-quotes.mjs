// Free live check: every framework tool quotes HTTP 402 at its exact price,
// and empty {} input is HTTP 400 free (no payment; malformed e-invoice XML instead quotes a charged rejected diagnostic). Run: node verify-quotes.mjs
import { XSI_TOOLS, XSI_PAY_TO, BASE_USDC, quoteTool } from "./xsi-core.mjs";

let fail = 0;
for (const [name, tool] of Object.entries(XSI_TOOLS)) {
  const q = await quoteTool(tool, tool.example);
  const expected = String(Math.round(tool.priceUsd * 1_000_000));
  const ok = q.status === 402 && q.amountAtomic === expected && q.network === "eip155:8453" && q.payTo === XSI_PAY_TO && q.asset?.toLowerCase() === BASE_USDC.toLowerCase();
  console.log(`${ok ? "PASS" : "FAIL"} ${name} status=${q.status} amount=${q.amountAtomic} expected=${expected} network=${q.network}`);
  if (!ok) fail++;
  const bad = await quoteTool(tool, {});
  const badOk = bad.status === 400;
  console.log(`${badOk ? "PASS" : "FAIL"} ${name} invalid-input status=${bad.status} expected=400 (free)`);
  if (!badOk) fail++;
}
process.exit(fail ? 1 : 0);
