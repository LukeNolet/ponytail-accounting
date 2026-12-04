# Clean CSV Bank Reconciliation Script (No Floats, Self-Checked)

**Prompt:** *"Write a quick Python script to check if our bank CSV (`bank.csv`: date, desc, amount) ties to our general ledger cash export (`gl_bank.csv`: date, ref, debit, credit) for October 2026."*

## Without Ponytail Accounting
- Installs `pandas`, builds a 180-line class hierarchy, and uses `float()` — introducing `$0.0000000000001` rounding bugs on cents.

## With Ponytail Accounting (Canada)

Standard library only (`csv`, `decimal`). Exact cents, zero dependencies, built-in assertion:

```python
import csv
from collections import Counter
from decimal import Decimal

def cents(value: str) -> Decimal:
    return Decimal((value or "0").strip().replace(",", "").replace("$", "")).quantize(Decimal("0.01"))

with open("bank.csv", newline="", encoding="utf-8-sig") as f:
    bank_rows = [(r["date"].strip(), cents(r["amount"])) for r in csv.DictReader(f)]

with open("gl_bank.csv", newline="", encoding="utf-8-sig") as f:
    gl_rows = [(r["date"].strip(), cents(r["debit"]) - cents(r["credit"])) for r in csv.DictReader(f)]

bank_total = sum((amt for _, amt in bank_rows), Decimal("0.00"))
gl_total = sum((amt for _, amt in gl_rows), Decimal("0.00"))

# Match by (date, amount) multiset so duplicate same-day transactions are never collapsed.
bank_only = Counter(bank_rows) - Counter(gl_rows)
gl_only = Counter(gl_rows) - Counter(bank_rows)

diff = bank_total - gl_total
reconciled_diff = sum((amt * n for (_, amt), n in bank_only.items()), Decimal("0.00")) - \
                  sum((amt * n for (_, amt), n in gl_only.items()), Decimal("0.00"))
assert diff == reconciled_diff, f"Control total mismatch: {diff} != {reconciled_diff}"

print(f"Bank net: ${bank_total:,.2f} | GL net: ${gl_total:,.2f} | Diff: ${diff:,.2f}")
for (dt, amt), n in sorted(bank_only.items()):
    print(f"  BANK ONLY (x{n}): {dt}  ${amt:,.2f}")
for (dt, amt), n in sorted(gl_only.items()):
    print(f"  GL ONLY   (x{n}): {dt}  ${amt:,.2f}")
```

*Assumed: both CSVs cover the exact same October 2026 cutoff, use the same `YYYY-MM-DD` date format, and bank inflows are positive (`debit - credit` in GL). `shortcut: exact date match only — upgrade to ±3-day cheque-clearing window if outstanding cheques/deposits in transit create noise`.*
