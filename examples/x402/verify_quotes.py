"""Free live check, no payment: every tool quotes HTTP 402 at its exact
listed amount (scheme/network/asset/payTo asserted), and empty input
is HTTP 400 free. Run: python3 verify_quotes.py  (from examples/x402/)
"""
import sys

from xsi_tools import TOOLS, assert_quote_exact, call_tool, parse_quote


def main():
    fail = 0
    for name, spec in TOOLS.items():
        expected = str(round(spec["price_usdc"] * 1_000_000))
        result = call_tool(name, spec["example"])  # unpaid: free quote
        quote = parse_quote(result.body) if result.status == 402 else None
        ok = quote is not None
        if ok:
            try:
                assert_quote_exact(name, quote)
            except Exception as error:  # noqa: BLE001 - report, then fail
                ok = False
                print(f"FAIL {name} {error}")
        print(f"{'PASS' if ok else 'FAIL'} {name} status={result.status} "
              f"amount={quote['amount'] if quote else None} expected={expected}")
        fail += 0 if ok else 1
        bad = call_tool(name, {})
        bad_ok = bad.status == 400
        print(f"{'PASS' if bad_ok else 'FAIL'} {name} invalid-input "
              f"status={bad.status} expected=400 (free)")
        fail += 0 if bad_ok else 1
    return 1 if fail else 0


if __name__ == "__main__":
    sys.exit(main())
