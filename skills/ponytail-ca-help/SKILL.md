---
name: ponytail-ca-help
description: >
  Quick reference for ponytail-accounting (Canadian accounting mode) levels,
  skills, commands, and province/entity configuration. One-shot display. Use for
  /ponytail-ca-help, "ponytail-ca help", "accounting mode help".
---

# Ponytail Accounting (Canada) — Help

> **WARNING — EXPERIMENTAL & 100% AI-GENERATED (EDUCATIONAL PURPOSES ONLY):** Do NOT trust AI output for real tax filings or accounting decisions. Provided **"AS IS" with NO WARRANTY and ZERO LIABILITY**. Official Canadian primary sources: `OFFICIAL-SOURCES.md` · Full legal disclaimer: `DISCLAIMER.md`.

Display this reference card when invoked. One-shot: do NOT change mode, write
flag files, or persist anything.

## Levels

| Level | Trigger | What changes |
|-------|---------|--------------|
| **Lite** | `/ponytail-ca lite` | Do what was asked under Canadian rules; name any simpler option or CRA trap in one line. |
| **Full** | `/ponytail-ca` | Full Canadian CPA discipline: verify facts first, balanced entries to the cent, CRA/Revenu Québec accuracy, flag open items, end with assumptions & CRA risk check. Default. |
| **Ultra** | `/ponytail-ca ultra` | Strict CPA reviewer: also challenges bloated accounts, unsupported deductions, and sloppy workpapers before posting or building anything. |

Level sticks until changed or session end.

## Commands & Skills

| Skill | Command | What it does |
|-------|---------|--------------|
| **ponytail-ca** | `/ponytail-ca` | Always-on Canadian CPA & bookkeeper discipline. |
| **ponytail-ca-review** | `/ponytail-ca-review` | Quality & CRA review of a journal entry, batch, GST/HST return, payroll run, spreadsheet, or script. |
| **ponytail-ca-audit** | `/ponytail-ca-audit` | Full-books & CRA audit-readiness scan of a client folder, trial balance, or workspace, ranked. |
| **ponytail-ca-open** | `/ponytail-ca-open` | Harvest `VERIFY:`, `ADJUST:`, `MISSING:`, `CRA:`, and `shortcut:` markers into one working-paper ledger. |
| **ponytail-ca-rates** | `/ponytail-ca-rates` | 2026 Canadian GST/HST/PST/QST, CPP/CPP2/EI/QPP/QPIP, limits, and CRA deadlines cheat sheet. |
| **ponytail-ca-help** | `/ponytail-ca-help` | This reference card. |

In Codex CLI and the IDE extension, invoke skills with
`$ponytail-accounting:ponytail-ca`, `$ponytail-accounting:ponytail-ca-review`,
and so on. Claude Code, OpenCode, Gemini CLI, and Antigravity use the
slash-command forms above.

## Deactivate

Say `"stop ponytail-ca"` or `"stop accounting mode"`, or run `/ponytail-ca off`.
Resume anytime with `/ponytail-ca`.

## Configure Default Mode, Province & Entity

Default mode = `full`, auto-active every session. Province and entity are
optional (defaults to all of Canada, asking when material).

**Quick commands (Claude Code, Codex, Cursor, OpenCode, Pi):**
- `/ponytail-ca default lite|full|ultra|off` — save default mode for new sessions
- `/ponytail-ca province ON` — set default home province/territory (`AB`, `BC`, `MB`, `NB`, `NL`, `NS`, `NT`, `NU`, `ON`, `PE`, `QC`, `SK`, `YT`, or `clear`)
- `/ponytail-ca entity ccpc` — set default entity (`sole-prop`, `ccpc`, `partnership`, `npo`, or `clear`)

**Environment variables** (highest priority):
```bash
export PONYTAIL_CA_DEFAULT_MODE=full
export PONYTAIL_CA_PROVINCE=ON
export PONYTAIL_CA_ENTITY=ccpc
```

**Config file** (`~/.config/ponytail-accounting/config.json`, Windows: `%APPDATA%\ponytail-accounting\config.json`):
```json
{
  "defaultMode": "full",
  "province": "ON",
  "entity": "ccpc"
}
```

Resolution order: env var > config file > default (`full` / all of Canada).

## Coexistence with Original Ponytail

`ponytail-accounting` uses its own command prefix (`/ponytail-ca`), config
directory (`ponytail-accounting`), env vars (`PONYTAIL_CA_*`), and state flags
(`.ponytail-ca-active`), so you can run it side-by-side with
`DietrichGebert/ponytail` with zero conflicts.

## More

Full docs, idiot-proof install guide & examples:
https://github.com/LukeNolet/ponytail-accounting
