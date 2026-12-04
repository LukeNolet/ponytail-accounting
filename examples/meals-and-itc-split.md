# Client Meals (50% ITC Restriction) & BC PST

**Prompt:** *"We're a GST/HST-registered Ontario CCPC. Paid $226.00 on the corporate Visa ($200.00 + $26.00 ON HST) for a client dinner in Toronto (receipt has restaurant's HST #), and paid $448.00 ($400.00 + $20.00 GST + $28.00 BC PST) for office supplies delivered to our Vancouver office."*

## Without Ponytail Accounting
- Claims the full `$26.00` HST as an ITC on the dinner (CRA audit trigger — meals ITCs are restricted to 50%).
- Claims `$28.00` BC PST as an Input Tax Credit (illegal — PST is a retail sales tax, not a VAT).

## With Ponytail Accounting (Canada)

1. **Toronto client dinner:** Only **50% of HST (`$13.00`)** is recoverable as an ITC. The non-recoverable `$13.00` goes to Meals & Entertainment (`$213.00` booked; 50% added back on **T2 Schedule 1** at year-end).
2. **Vancouver office supplies:** **5% GST (`$20.00`)** is a recoverable CRA ITC. **7% BC PST (`$28.00`)** is non-recoverable and expensed directly into Office Supplies (`$428.00`).

**Journal entry:**

| Account | Debit | Credit |
|---|---:|---:|
| 5410 Meals & Entertainment (50% tax-deductible) | $213.00 | |
| 5200 Office Supplies (incl. $28.00 BC PST) | $428.00 | |
| 2210 GST/HST Paid — ITCs (`$13.00 + $20.00`) | $33.00 | |
| 2150 Corporate Visa Payable | | $674.00 |
| **Total** | **$674.00** | **$674.00** |

*Assumed: regular GST/HST method (not Quick Method), dinner is ordinary client entertainment (not a 100%-deductible all-staff event), and both invoices meet CRA's $100–$499.99 ITC tier (supplier name, date, tax, and GST/HST #). Keep receipts for 6 years from the end of fiscal 2026.*
