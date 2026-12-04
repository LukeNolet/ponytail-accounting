# Cross-Province Invoicing & Nova Scotia 14% HST

**Prompt:** *"We're an Ontario CCPC (GST/HST registered). In May 2026 we invoiced three consulting clients $2,000 each: one in Halifax (NS), one in Calgary (AB), and one in Seattle (USA). Give me the invoices and journal entries."*

## Without Ponytail Accounting
- Bills all Canadian clients 13% Ontario HST (wrong — ignores CRA place-of-supply rules) or bills Nova Scotia 15% HST (outdated — NS cut HST to 14% on April 1, 2025).
- Marks the US client "exempt" instead of **zero-rated** (wrong — exempt supplies block Input Tax Credits; exported services are zero-rated at 0% and preserve full ITCs).

## With Ponytail Accounting (Canada)

Charge by **place of supply** (generally the customer's business address for services):

| Client | Supply Type | Rate | Subtotal | Tax | Invoice Total |
|---|---|---:|---:|---:|---:|
| Halifax, NS | Taxable (HST) | 14% *(NS rate since Apr 1, 2025)* | $2,000.00 | $280.00 | $2,280.00 |
| Calgary, AB | Taxable (GST) | 5% | $2,000.00 | $100.00 | $2,100.00 |
| Seattle, USA | Zero-rated export | 0% *(ITCs preserved)* | $2,000.00 | $0.00 | $2,000.00 |

**Journal entry (2026-05-31 — May consulting invoices):**

| Account | Debit | Credit |
|---|---:|---:|
| 1200 Accounts Receivable | $6,380.00 | |
| 4000 Consulting Revenue | | $6,000.00 |
| 2200 GST/HST Collected | | $380.00 |
| **Total** | **$6,380.00** | **$6,380.00** |

*Assumed: services performed under general place-of-supply rules (not real-property or in-person event services), billed in CAD, regular GST/HST method (not Quick Method). `VERIFY: confirm US client is a non-resident not registered for GST/HST before zero-rating under ETA Schedule VI, Part V, s. 7 (before Q2 GST/HST filing)`.*
