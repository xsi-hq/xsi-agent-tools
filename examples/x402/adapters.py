"""LangChain adapter for XSI x402 tools.

Tested 2026-12-15, catalogue aligned 2026-12-20 with langchain-core 1.9.5: 6 tools created, one unpaid
call returned the live HTTP 402 payload (amount 2000 = 0.002 USDC), 0 spend.
Inject `pay` from your x402 client stack to settle and retry automatically;
without it, the 402 payload is returned to your agent as-is.
"""
import json

from xsi_tools import TOOLS, call_tool


def _run(name, payload_json, pay=None):
    status, body = call_tool(name, json.loads(payload_json), pay=pay)
    return json.dumps({"status": status, "body": body})


def langchain_tools(pay=None):
    """Requires: langchain-core. Returns list[StructuredTool]."""
    from langchain_core.tools import StructuredTool
    return [
        StructuredTool.from_function(
            func=lambda payload_json, _n=name: _run(_n, payload_json, pay),
            name=f"xsi_{name}",
            description=f"{spec['description']} Price {spec['price_usdc']} USDC/call via x402. "
                        f"Argument: JSON string, e.g. {json.dumps(spec['example'])}")
        for name, spec in TOOLS.items()
    ]
