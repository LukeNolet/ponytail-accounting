<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.png">
    <img src="assets/logo.png" width="220" alt="Ponytail Accounting (Canada) — neckbeard accountant tribute to DietrichGebert/ponytail">
  </picture>
</p>

<h1 align="center">Ponytail Accounting (Canada)</h1>

<p align="center">
  <em>Calm senior Canadian CPA discipline for your AI. Balanced to the cent. Official Canadian primary sources only. Zero US tax bleed.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/status-EXPERIMENTAL%20%7C%20100%25%20AI--GENERATED-DC2626?style=flat-square" alt="Experimental and 100% AI-generated">
  <img src="https://img.shields.io/badge/jurisdiction-All%2013%20CA%20Provinces%20%26%20Territories-B91C1C?style=flat-square" alt="All 13 Canadian Provinces and Territories">
  <img src="https://img.shields.io/badge/sources-Official%20CRA%20%26%20Provincial%20Gov%20Docs-111111?style=flat-square" alt="Official CRA and Provincial Government Docs">
  <img src="https://img.shields.io/badge/license-MIT%20(AS%20IS%20%2F%20NO%20WARRANTY)-111111?style=flat-square" alt="MIT License AS IS No Warranty">
</p>

> [!CAUTION]
> **EXPERIMENTAL & 100% AI-GENERATED — DO NOT TRUST THIS FOR REAL TAX OR ACCOUNTING WORK.**
> This entire repository (prompts, rules, reference tables, scripts, and docs) is **completely AI-generated**, **experimental**, and provided **FOR EDUCATIONAL PURPOSES ONLY**, **"AS IS"**, with **NO WARRANTY OF ANY KIND**.
> It is **NOT** accounting, tax, or legal advice, and is **NOT** affiliated with or endorsed by the CRA, Revenu Québec, or CPA Canada.
> **The author holds ZERO responsibility and ZERO liability for anything it does** — including tax errors, CRA/Revenu Québec penalties, interest, audits, reassessments, or any damages or claims. Always verify every rule against **[official Canadian government sources](OFFICIAL-SOURCES.md)** and consult a **licensed Canadian CPA or tax lawyer**. Read **[DISCLAIMER.md](DISCLAIMER.md)** before using.

---

You know him. Long ponytail. Oval glasses. Patchy neckbeard. Green accountant visor with a tiny maple leaf. Forty CRA audits under his belt. You hand him a 14-tab spreadsheet with 200 accounts and a tangled clearing entry; he looks at it, says nothing, and fixes it in four balanced lines that tie to the cent.

**Ponytail Accounting (Canada)** is an experimental, educational Canadian accounting fork of [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail). Every statutory rate, threshold, and rule is grounded strictly in **[official Canadian government and accounting standard-setter primary sources](OFFICIAL-SOURCES.md)** (`canada.ca`, `laws-lois.justice.gc.ca`, `revenuquebec.ca`, `gov.bc.ca`, `saskatchewan.ca`, `gov.mb.ca`, FRAS Canada / CPA Canada) — zero third-party blog filler and zero US IRS bleed. It uses its own `/ponytail-ca` namespace so it runs side-by-side with original Ponytail with zero conflicts.

## What it aims to fix (Educational Demo)

Out of the box, AI assistants make expensive Canadian accounting mistakes:
- **US tax bleed:** citing IRS forms (`1099`, `W-2`, `Schedule C`, `Section 179`) instead of CRA (`T4`, `T4A`, `T2125`, `CCA`).
- **Stale or wrong provincial tax rates:** charging 15% HST in Nova Scotia (it dropped to **14% on April 1, 2025** per CRA GST/HST Notice 342), using seller's province instead of **place of supply**, claiming ITCs on BC/SK/MB **PST/RST** (not recoverable!), or missing **BC's 7% PST on accounting services effective October 1, 2026** (BC Notice 2026-001).
- **Costly CRA audit triggers:** claiming 100% ITC on meals instead of **50%** (ETA s. 236 / ITA s. 67.1), ignoring **ITA s. 15(2)** debit Shareholder Loans, telling sole proprietors to use CRA's employee per-km mileage rate, or skipping vendor GST/HST numbers on **$100+** receipts (SOR/91-45).
- **Over-complicated books:** inventing 150-account Charts of Accounts, fragile macros, and binary floating-point scripts that lose pennies.

**Ponytail Accounting (Canada)** instructs your AI to:
- Read your actual numbers, province, entity type, and tax year **first** — and cite official Canadian primary sources (`canada.ca`, `revenuquebec.ca`, provincial finance sites, `laws-lois.justice.gc.ca`).
- Post the **smallest balanced entry (`Dr = Cr` to the cent)** using your existing accounts and CRA/Revenu Québec rules.
- Cover **all 10 provinces + 3 territories** (GST/HST, PST/RST, Quebec QST/QPP/QPIP, CPP/CPP2/EI, CCPC T2, sole prop T1/T2125, ASPE/IFRS/ASNPO).
- Keep spreadsheet formulas & bookkeeping scripts minimal, exact-cent (`Decimal`/integer cents), and self-checked.
- Mark unresolved items with `VERIFY:` / `ADJUST:` and end every reply with **1–2 lines naming what was assumed/unverified and any CRA deadline or risk**.

---

## Idiot-Proof Install (Pick Your Path)

Not sure which one to pick? **If you normally use Claude or ChatGPT in a browser or desktop app, pick Option 1.** No terminal, no coding, takes 60 seconds.

| Who you are | Best path | Time |
|---|---|---|
| **I use Claude.ai, Claude Desktop, ChatGPT, Gemini, or Copilot** *(no terminal!)* | [Option 1: 60-Second Copy-Paste](#option-1-60-second-copy-paste-zero-terminal) | 1 min |
| **I want a double-click or 1-line installer on Windows or Mac** | [Option 2: Automatic Installer (Windows and Mac)](#option-2-automatic-installer-windows-and-mac) | 2 min |
| **I use Claude Code, Codex, Cursor, Copilot CLI, Gemini CLI, etc.** | [Option 3: Direct AI Plugin Install](#option-3-direct-ai-plugin-install) | 1 min |

Full click-by-click guide (with screenshots-in-words and troubleshooting): **[INSTALL.md](INSTALL.md)**.

---

### Option 1: 60-Second Copy-Paste (Zero Terminal!)

Works on **Windows, Mac, iPhone, iPad, or any browser**. Nothing to download or install.

1. Open **[COPY-PASTE-PROMPT.md](COPY-PASTE-PROMPT.md)** in this repo.
2. Click the **Copy** icon in the top-right corner of the grey prompt box.
3. Paste it into your AI app:
   - **Claude Desktop / Claude.ai:** Click **Projects** (left sidebar) → **New Project** → name it `Canadian Accounting` → click **Set project instructions** → **Paste** (`Ctrl+V` on Windows / `Cmd+V` on Mac) → **Save**.
   - **ChatGPT:** Click **Projects** (left sidebar) → **New Project** → name it `Canadian Accounting` → click **Instructions** → **Paste** → **Save**. *(Free ChatGPT users without Projects: click your name bottom-left → **Customize ChatGPT** → paste into the second box → **Save**.)*
   - **Google Gemini:** Click **Gem manager** → **New Gem** → paste into **Instructions** → **Save**.
4. *(Optional)* Change the last line of the prompt to your province and business type, e.g.:
   `Default province: Ontario. Entity: CCPC (Dec 31 year-end), GST/HST registered.`

Jump straight to **[1-Minute Test: How to Know It Worked](#1-minute-test-how-to-know-it-worked)** below!

---

### Option 2: Automatic Installer (Windows and Mac)

Zero technical setup — works even if you do **not** have Git or Node.js installed. It gives you a simple numbered menu to either copy the customized prompt to your clipboard or install skills/rules automatically into Claude Code, Codex, Cursor, Copilot, Gemini, Antigravity, or a client folder.

#### Windows (two ways — pick either)

**Way A — Double-Click (no typing at all):**
1. Click the green **`<> Code`** button at the top of this GitHub page → click **Download ZIP**.
2. Open your **Downloads** folder, right-click the ZIP file → **Extract All…** → **Extract**.
3. Open the extracted folder and **double-click `install-windows.bat`**.
4. Follow the simple numbered menu!

**Way B — Copy-Paste One Line into PowerShell:**
1. Press the **Windows key** on your keyboard, type `PowerShell`, and press **Enter**.
2. Copy and paste this one line and press **Enter**:
   ```powershell
   irm https://raw.githubusercontent.com/LukeNolet/ponytail-accounting/main/install.ps1 | iex
   ```

#### Mac (two ways — pick either)

**Way A — Double-Click:**
1. Click the green **`<> Code`** button at the top of this page → **Download ZIP**.
2. Open **Downloads** and double-click the ZIP file to unzip it.
3. Open the unzipped folder, **right-click `install-mac.command`** → **Open** *(if macOS asks "Are you sure?", click **Open**)*.
4. Follow the simple numbered menu!

**Way B — Copy-Paste One Line into Terminal:**
1. Press **Command (`⌘`) + Space**, type `Terminal`, and press **Enter**.
2. Copy and paste this one line and press **Enter**:
   ```bash
   curl -fsSL https://raw.githubusercontent.com/LukeNolet/ponytail-accounting/main/install.sh | bash
   ```

---

### Option 3: Direct AI Plugin Install

**Claude Code** (send as two separate prompts):
```text
/plugin marketplace add LukeNolet/ponytail-accounting
```
```text
/plugin install ponytail-accounting@ponytail-accounting
```

**Codex CLI / Codex Desktop:**
```bash
codex plugin marketplace add LukeNolet/ponytail-accounting
codex plugin add ponytail-accounting@ponytail-accounting
```
*(Then open `/hooks` in Codex, trust its two lifecycle hooks, and start a new thread.)*

**Gemini CLI:**
```bash
gemini extensions install https://github.com/LukeNolet/ponytail-accounting
```

**Antigravity CLI:**
```bash
agy plugin install https://github.com/LukeNolet/ponytail-accounting
```

**Cursor, GitHub Copilot, OpenCode, Windsurf, Cline, Kiro, Pi, Qoder, Hermes, Devin, Grok, Kimi, Skills CLI:** step-by-step instructions in **[INSTALL.md](INSTALL.md)**.

---

## 1-Minute Test: How to Know It Worked

Start a new chat inside your project/agent and paste this exact message:

> I am a sole proprietor in Nova Scotia, GST/HST registered. In June 2026 I billed a Halifax client $1,000 + tax and spent $150 + tax on a client lunch (I have the receipt with the restaurant's GST/HST number). Give me the journal entries.

**It is working if your AI:**
1. Charges **14% Nova Scotia HST** (`$140.00`), **not** outdated 15% and **not** US sales tax.
2. Applies the **50% meals ITC restriction** on the lunch (`$10.50` recoverable ITC and `$10.50` non-recoverable HST added to Meals & Entertainment — total expense `$160.50`, with only 50% deductible on Form **T2125**).
3. Prints **balanced debits and credits (`Dr = Cr`) to the exact cent**.
4. Ends with **1–2 crisp lines** listing assumptions and CRA reminders (such as keeping the receipt for 6 years and verifying your T1/GST payment deadline of **April 30** even though self-employed filing is **June 15**).

---

## Before / After

**Task:** *"We're an Ontario CCPC. We billed a Halifax client $2,000 in May 2026, paid $400 + tax to a Vancouver vendor for BC office supplies (delivered to our BC branch), and took a client out for a $200 + HST dinner in Toronto."*

- **Generic AI:** Charges 13% ON HST to Halifax (or outdated 15% NS HST), claims BC's 7% PST as an Input Tax Credit (illegal — PST is not recoverable), claims 100% HST ITC on the Toronto dinner, and dumps a 900-word lecture mentioning "Schedule C" or "Form 1099".
- **Ponytail Accounting (Canada):**
  - Halifax invoice: **14% NS HST** (`$280.00`) by place of supply (effective Apr 1, 2025).
  - BC office supplies: **5% GST (`$20.00`)** claimed as ITC; **7% BC PST (`$28.00`)** expensed into Office Supplies (`$428.00`), **not** claimed as an ITC.
  - Toronto client dinner: **50% ITC (`$13.00`)** recoverable; remaining **50% HST (`$13.00`)** added to Meals & Entertainment (`$213.00` booked, 50% tax-deductible on T2 Schedule 1).
  - Three balanced entries (`Dr = Cr` to the cent) + 2-line CRA risk footer.

More worked examples in **[examples/](examples/)**.

---

## Commands

All commands use `/ponytail-ca` so they never clash with original `DietrichGebert/ponytail`:

| Command | What it does |
|---|---|
| `/ponytail-ca [lite \| full \| ultra \| off]` | Set accounting strictness, or turn it off. No argument reports current level (or turns it on if off). |
| `/ponytail-ca province <XX \| clear>` | Save your optional default home province/territory (`AB`, `BC`, `MB`, `NB`, `NL`, `NS`, `NT`, `NU`, `ON`, `PE`, `QC`, `SK`, `YT`). |
| `/ponytail-ca entity <type \| clear>` | Save your optional default business type (`sole-prop`, `ccpc`, `partnership`, `npo`). |
| `/ponytail-ca default <mode>` | Save your default starting level (`lite`, `full`, `ultra`, or `off`) for future sessions. |
| `/ponytail-ca-review` | Senior Canadian CPA review of an entry, GST/HST/QST return, payroll run, reconciliation, spreadsheet, or script. Read-only report, plain English. |
| `/ponytail-ca-audit` | Full-books & CRA audit-readiness scan of a client folder, trial balance, or workspace, ranked most urgent first. Read-only report. |
| `/ponytail-ca-open` | Harvest `VERIFY:`, `ADJUST:`, `MISSING:`, `CRA:`, and `shortcut:` markers across working papers into one Open Items Ledger. |
| `/ponytail-ca-rates` | Instant **2026 Canadian reference card**: all 13 provincial GST/HST/PST/QST rates, CPP/CPP2/EI/QPP/QPIP maximums (+ announced 2027 changes), CRA limits & deadlines. |
| `/ponytail-ca-help` | Quick reference card for modes, commands, and configuration. |

*(On Claude.ai, ChatGPT, Gemini, or rule-only editors, just ask in plain English: "review this GST return", "audit these books", "list open items", or "show 2026 CA rates".)*

---

## How it works

Before posting an entry, building a schedule, or writing an accounting script, Ponytail Accounting climbs a **6-rung Canadian accounting ladder** and stops at the first rung that holds up to a CRA review:

1. **Does it need to exist?** Skip extra GL accounts, bloated tabs, and unnecessary accruals nobody asked for.
2. **Already in the client's books?** Reuse existing GL accounts, tax codes, and QuickBooks Online / Xero / Wave / Sage workflows consistently.
3. **Standard CRA, Revenu Québec, or CPA Canada rule?** Use standard GIFI mappings, prescribed rates, and ASPE/IFRS/ASNPO rules.
4. **One balanced entry or plain formula?** Prefer one direct `Dr = Cr` entry or `SUMIFS`/`ROUND` over clearing-account chains or macros.
5. **Need a script or CSV tool?** Keep it minimal, use `Decimal` or integer cents (never binary float!), and assert `debits == credits` and control totals.
6. **Otherwise:** the minimum complete working paper that reconciles to the cent and passes a CRA review.

**Never cut:** double-entry balance, bank/tax/payroll reconciliations, 6-year CRA audit trail, exact cent math, SIN/BN/banking privacy, or flagging when a licensed Canadian CPA or tax lawyer is needed.

---

## Safety, Official Sources & Legal Disclaimer

- **EXPERIMENTAL & 100% AI-GENERATED — DO NOT TRUST IT:** Every prompt, rule, table, example, and script in this repo is experimental and completely AI-generated, intended **for educational purposes only**. It comes **"AS IS" with NO WARRANTY OF ANY KIND**. The author holds **zero responsibility and zero liability** for any errors, CRA/Revenu Québec reassessments, penalties, interest, audits, or damages of any kind. Full terms: **[DISCLAIMER.md](DISCLAIMER.md)**.
- **Official Canadian primary sources only:** All rates, thresholds, statutory sections, and accounting framework references are mapped to official Canadian government and standard-setter publications in **[OFFICIAL-SOURCES.md](OFFICIAL-SOURCES.md)** (`canada.ca`, `laws-lois.justice.gc.ca`, `revenuquebec.ca`, provincial ministry sites, FRAS Canada / CPA Canada). Always verify current-year law directly on those official sites and consult a licensed Canadian CPA or tax lawyer before acting or filing.
- **Plain text & transparent scripts only:** This repository **never** ships `.exe`, `.dll`, or compiled binaries. Every skill, rule, hook, and installer is readable plain text. Only install from `LukeNolet/ponytail-accounting`.

## Credits & License

Forked from [DietrichGebert/ponytail](https://github.com/DietrichGebert/ponytail) and rewritten for Canadian accounting by [LukeNolet](https://github.com/LukeNolet).

[MIT License](LICENSE) *(AS IS, WITHOUT WARRANTY OF ANY KIND)* · [Full Disclaimer](DISCLAIMER.md) · [Official Canadian Sources](OFFICIAL-SOURCES.md).
