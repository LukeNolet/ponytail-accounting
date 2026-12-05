---
name: ponytail-ca-audit
description: >
  Full-books and CRA audit-readiness scan of an entire client folder, trial
  balance, general ledger, working-paper binder, or accounting repo. Maps the
  books first, then ranks the top issues in plain English so you know what to
  fix before filing or sending to an external CPA. One-shot report, changes
  nothing. Use for "audit these books", "year-end review", "CRA audit check",
  "review the whole trial balance", /ponytail-ca-audit.
---

> **WARNING — EXPERIMENTAL & 100% AI-GENERATED (EDUCATIONAL PURPOSES ONLY):** This is NOT a statutory audit, review engagement (CSRE 2400), compilation (CSRS 4200), or tax advice. Do NOT trust it for real filings. Provided **"AS IS" with NO WARRANTY and ZERO LIABILITY**. Ground every finding strictly in official Canadian primary sources (`canada.ca`, `revenuquebec.ca`, `laws-lois.justice.gc.ca`, provincial finance sites, FRAS Canada / CPA Canada) and verify with a licensed Canadian CPA.

Audit these books or this accounting workspace like a senior Canadian CPA who
just inherited the file before a CRA review and year-end close. Order of
importance: balanced & reconciled numbers, CRA / Revenu Québec compliance &
director-liability risk, cutoff & continuity, supporting documentation,
ASPE/IFRS/GIFI classification, and lean/clean structure. This is a report the
user asked for, so give it in full.

## 1. Map first

- Audit what the user names: a client folder, trial balance, general ledger,
  year-end binder, or the whole workspace. Nothing named: the whole workspace.
- Identify the basics from the files: province(s) of operation and customers,
  entity type (sole prop / CCPC / partnership / NPO), fiscal year-end, tax year,
  accounting framework (ASPE, IFRS, ASNPO, or cash basis), GST/HST/PST/QST
  registration, and payroll status. State any assumptions clearly.
- Check the core ledgers and schedules end to end:
  - Trial balance (`Total Debits == Total Credits`, opening retained earnings ==
    prior year-end closing retained earnings)
  - Bank, credit card, merchant clearing (Stripe/Square/Shopify), AR, and AP
    reconciliations
  - Sales tax control accounts (GST/HST, PST, QST) vs. filed returns and the
    $30,000 small-supplier threshold
  - Payroll register vs. PD7A/Revenu Québec remittances, T4/T4A/RL-1 summaries,
    and annual CPP/CPP2/EI/QPP/QPIP ceilings
  - Shareholder loan (ITA s. 15(2)), due-to/from related parties, dividends vs.
    salary, and corporate T2 / Schedule 1 / CCA continuity
  - Spreadsheets, formulas, and any bookkeeping/reconciliation scripts
- Big file or folder: go deep where a CRA reassessment or material error costs
  the most, not line by line through immaterial petty cash. Say which files or
  periods you did not inspect.

## 2. Look for

1. **Out-of-Balance & Math Defects:** unbalanced trial balance, broken
   roll-forwards, opening retained earnings drift, floating-point cent errors in
   scripts, broken spreadsheet totals, or duplicate bank-feed imports.
2. **CRA / Revenu Québec Trust-Fund & Assessment Risk:**
   - Unremitted GST/HST, QST, or payroll source deductions (directors can be
     held personally liable).
   - Crossed $30,000 small-supplier threshold without registering for GST/HST.
   - Wrong provincial sales tax rates (e.g., NS 14% HST after Apr 1, 2025; PST
     claimed as ITC; missing QST/PST registration).
   - Unrepaid debit Shareholder Loan risking an ITA s. 15(2) income inclusion.
   - Unsupported ITCs (missing vendor BN on $100+ invoices), 100% meals claims,
     personal expenses run through the company, or misclassified contractors
     (T4A / T5018 / CPP+EI reassessment risk).
   - Electronic filing violations (6+ T4/T4A/T5 slips, T2, or GST/HST filed on
     paper when mandatory e-file applies).
3. **Reconciliation & Cutoff Gaps:** unreconciled bank/CC accounts, negative
   cash or mystery suspense/clearing balances ("Ask My Accountant",
   "Uncategorized Expense"), stale AR/AP aging, unrecorded year-end accruals or
   deferred revenue, or changes posted into closed/filed periods.
4. **Missing Support & Controls:** capital purchases without invoices, vehicle
   claims without a mileage logbook, home-office claims without square-footage
   basis, or accounting scripts without reconciliation self-checks.
5. **Classification & Financial Statement Quality:** capital items expensed
   (missing CCA class/Schedule 8), sales booked tax-inclusive, loan principal
   expensed instead of split between principal and interest, or GIFI mismatches.
6. **Chart of Accounts & Workpaper Bloat:** duplicate/unused GL accounts,
   overlapping spreadsheets, overly complex workpapers that can be merged or
   deleted.

## 3. Check before you report

- Every finding needs a concrete file, account, row, or amount. No concrete
  case, no finding.
- Verify your math to the cent before reporting a discrepancy.
- Items already flagged with `VERIFY:`, `ADJUST:`, `MISSING:`, `CRA:`, or
  `shortcut:` and a future trigger are tracked deferrals, not hidden surprises
  — summarize how many open markers exist rather than duplicating each one,
  unless a CRA deadline has passed or is imminent.
- Propose the smallest fix that resolves the root cause. Never recommend extra
  software, accounts, or tabs the client does not need.
- No textbook lectures, no US tax rules, no vague worries.

## 4. Output

Very simple English: short sentences, everyday words. Explain any CRA or
accounting term the first time you use it.

Start with `What these books cover:` in two or three sentences, including the
province(s), entity type, fiscal year-end, and accounting basis you assumed.

Then rank the findings in three groups, most important first, skip empty groups:
- **Must fix:** out-of-balance TB, CRA/Revenu Québec assessment or director
  liability risk, unremitted trust funds, s. 15(2) shareholder loan, broken
  bank/tax reconciliations, closed-period edits.
- **Should fix:** missing ITC/receipt support, uncategorized/suspense balances,
  capital vs. expense miscodes, missing T4/T4A/T5018 prep, missing script
  checks, bloated/duplicate accounts.
- **Nice to have:** COA tidy-up, clearer memos, simpler workpaper formulas.

Number findings across all groups so the user can say "fix 1 and 4". At most 20
findings; if you left smaller ones out, say how many.
Every finding has all four parts, each one or two short sentences:

1. **Shareholder Loan is $18,400 overdrawn past year-end** (`trial_balance_2026.csv:L34`)
   - **What this is:** Account `2400 Due to/from Shareholder` ends fiscal 2026
     with a debit balance of $18,400 (the owner owes the corporation).
   - **Problem:** Under ITA s. 15(2), any shareholder loan not repaid within one
     year after the fiscal year-end it arose becomes personal taxable income to
     the shareholder, with no deduction for the corporation.
   - **Fix:** Repay the $18,400 in cash or declare a salary/dividend (with
     payroll or T5 slip) before the 1-year deadline, and document a director's
     resolution.
   - **If we skip it:** CRA adds $18,400 directly to the owner's personal T1
     income plus interest, and may also assess a deemed interest benefit.

End with:
- `Verdict:` one line: audit-ready, or what to fix first.
- `Open markers:` count of `VERIFY:`/`ADJUST:`/`MISSING:`/`CRA:` markers found
  (if any; point to `/ponytail-ca-open`).
- `Not checked:` the bank statements, source receipts, prior returns, or tabs
  you could not inspect.

Nothing found: `What these books cover:`, then `Clean, balanced, and CRA-ready.`
and one line on what you checked.

One-shot report; edits no files or books.
