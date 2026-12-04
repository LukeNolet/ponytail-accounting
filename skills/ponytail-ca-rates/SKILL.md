---
name: ponytail-ca-rates
description: >
  Zero-fluff Canadian accounting, sales tax (GST/HST/PST/QST), payroll
  (CPP/CPP2/EI/QPP/QPIP), and CRA deadline quick-reference card (2026 rates
  plus announced 2027 payroll changes). One-shot display, changes nothing. Use
  for /ponytail-ca-rates, "GST HST rates", "CPP EI max 2026", "CRA deadlines",
  "Canadian mileage rate".
---

# Canadian Accounting Quick Reference (2026)

Display this reference card when invoked. One-shot: do NOT change mode, write
flag files, or edit anything.

## 1. Sales Tax by Province & Territory (2026)

Charge by **place of supply** (generally buyer's delivery/address province).

| Province / Territory | Tax Type | Rate | Total | Recoverable (ITCs / ITRs)? |
|----------------------|----------|------|-------|----------------------------|
| AB, NT, NU, YT | GST | 5% | 5% | Yes — GST ITCs (CRA) |
| ON | HST | 13% | 13% | Yes — HST ITCs (CRA) |
| NS | HST | 14% *(cut from 15% Apr 1, 2025)* | 14% | Yes — HST ITCs (CRA) |
| NB, NL, PE | HST | 15% | 15% | Yes — HST ITCs (CRA) |
| BC | GST + PST | 5% + 7% | 12% | GST: Yes (CRA) · PST: **No** (expense/capitalize) |
| SK | GST + PST | 5% + 6% | 11% | GST: Yes (CRA) · PST: **No** (expense/capitalize) |
| MB | GST + RST | 5% + 7% | 12% | GST: Yes (CRA) · RST: **No** (expense/capitalize) |
| QC | GST + QST | 5% + 9.975% | 14.975% | GST: Yes · QST: **Yes** — ITRs (Revenu Québec) |

- **GST/HST small-supplier threshold:** $30,000 worldwide taxable + zero-rated supplies (any single calendar quarter or rolling 4 consecutive calendar quarters, including associated entities; $50,000 for public service bodies). Taxi/ride-share drivers must register from $1.
- **ITC receipt rules:** <$100 (supplier name, date, total) · $100–$499.99 (+ tax charged & supplier's GST/HST number) · $500+ (+ buyer's name, description, payment terms).

## 2. Payroll Ceilings & Rates (2026, with announced 2027 changes)

| Program | 2026 Ceiling / Band | 2026 Employee Rate | 2026 Max (Emp / Er) | 2027 Announced |
|---------|---------------------|--------------------|---------------------|----------------|
| **CPP** (outside QC) | $3,500 – $74,600 (YMPE) | 5.95% | $4,230.45 / $4,230.45 | 5.75%, YMPE $76,700 (max $4,209.00) |
| **CPP2** (outside QC) | $74,600 – $85,000 (YAMPE) | 4.00% | $416.00 / $416.00 | 4.00%, YAMPE $87,400 (max $428.00) |
| **EI** (outside QC) | $0 – $68,900 (MIE) | 1.63% (Er 1.4×) | $1,123.07 / $1,572.30 | 1.64%, MIE $70,800 (max $1,161.12 / $1,625.57) |
| **QPP** (Quebec) | $3,500 – $74,600 | 6.30% | $4,479.30 / $4,479.30 | 6.30%, YMPE $76,700 (max $4,611.60) |
| **QPP2** (Quebec) | $74,600 – $85,000 | 4.00% | $416.00 / $416.00 | 4.00%, YAMPE $87,400 (max $428.00) |
| **EI** (Quebec) | $0 – $68,900 | 1.30% (Er 1.4×) | $895.70 / $1,253.98 | 1.29%, MIE $70,800 (max $913.32) |
| **QPIP** (Quebec) | $0 – $103,000 | 0.430% (Er 0.602%) | $442.90 / $620.06 | Verify on revenuquebec.ca |

*Self-employed pay both employee and employer shares of CPP/QPP. Always verify per-pay-period source deductions with CRA PDOC / Revenu Québec WinRAS.*

## 3. Key Corporate, Expense & Compliance Limits (2026)

- **Federal CCPC Small Business Deduction:** 9% on first $500,000 active business income (shared across associated corporations); general federal rate 15%. Provincial rates apply on top.
- **Capital gains inclusion rate:** 50% (flat in 2026).
- **Meals & entertainment:** 50% deductible for income tax; 50% ITC restriction.
- **Auto per-km tax-free employee allowance (2026):** 73¢/km first 5,000 km, 67¢/km after in provinces (77¢ / 71¢ in territories). *Employees/owner-managers only — sole proprietors deduct actual costs × business-use % with a logbook.*
- **Auto CCA caps (2026):** Class 10.1 passenger vehicle $39,000 before tax (30% declining balance); Class 54 zero-emission vehicle $61,000.
- **Mandatory electronic filing:** 6+ information slips of one type (T4, T4A, T5, T5013, NR4), virtually all T2 corporate returns, and virtually all GST/HST returns (non-charity).
- **Record retention:** 6 years from the end of the last tax year the records relate to (keep capital-asset records 6 years after the year of disposal).

## 4. Key CRA Filing & Payment Deadlines

| Return / Slip | Filing Deadline | Payment Deadline |
|---------------|-----------------|------------------|
| **T4, T4A, T5** (and RL-1 in QC) | Last day of February *(2026 slips: Mar 1, 2027)* | N/A (remit source deductions per schedule) |
| **PD7A Payroll** (regular remitter) | 15th of following month | 15th of following month *(accelerated remitters differ)* |
| **T1 Personal** | April 30 | April 30 |
| **T1 Self-Employed** (T2125) | June 15 | **April 30** *(interest starts May 1!)* |
| **T2 Corporate** | 6 months after fiscal year-end | **2 months** after FYE (**3 months** for eligible CCPCs) |
| **GST/HST** (monthly / quarterly) | 1 month after period end | 1 month after period end |
| **GST/HST** (annual corp / Dec 31 sole prop) | 3 months after FYE (corp) / Jun 15 (sole prop) | 3 months (corp) / **Apr 30** (Dec 31 sole prop) |

*When a deadline lands on a weekend or CRA-recognized holiday, it rolls to the next business day.*

## Verification Boundary

Rates, thresholds, and provincial budgets change every year. Always match the
**tax year on the transaction or return** and confirm current figures against
`canada.ca` (CRA) and `revenuquebec.ca` before filing.

One-shot display. Edits nothing, changes no mode.
