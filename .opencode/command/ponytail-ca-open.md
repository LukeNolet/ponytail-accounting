---
description: Harvest VERIFY:, ADJUST:, MISSING:, CRA:, and shortcut: open accounting markers into one ledger
---

Harvest every open accounting marker (VERIFY:, ADJUST:, MISSING:, CRA:, and shortcut:) across the workspace into one working-paper Open Items Ledger so nothing slips past filing. Search working papers, CSVs, notes, and scripts (skipping .git and ignored dependency/build folders; if the user specifies a custom tag like /ponytail-ca-open ASK-CLIENT, search for that tag instead; skip docs explaining the marker syntax). Group by priority (CRA, MISSING, ADJUST, VERIFY, shortcut) then by file. Format each row: <file>:<line> — <what is open>. impact/deadline: <deadline, filing, or trigger named>. Tag any marker without a deadline or trigger as no-deadline. End with total counts by category and how many lack a deadline. If none found: 'No open accounting markers. Clean working-paper ledger.' Report only; edit nothing.
