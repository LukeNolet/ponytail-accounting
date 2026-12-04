---
name: ponytail-ca-open
description: >
  Harvest every open accounting marker (`VERIFY:`, `ADJUST:`, `MISSING:`,
  `CRA:`, and `shortcut:`) across working papers, notes, CSVs, and scripts into
  one clean Open Items Ledger so nothing gets forgotten before filing. One-shot
  report, changes nothing. Use for "open items", "missing receipts", "pending
  adjustments", "working paper checklist", /ponytail-ca-open.
---

Every unresolved assumption, missing receipt, pending adjusting entry, or CRA
follow-up is marked inline with `VERIFY:`, `ADJUST:`, `MISSING:`, `CRA:`, or
`shortcut:` naming what is open and the deadline or trigger to resolve it. This
collects them all into one working-paper ledger so "check later" never becomes
a CRA reassessment.

## Scan

Search the workspace for accounting markers, skipping `.git` and ignored build
or dependency folders:

`git grep --no-index --exclude-standard -nE '(^|[[:space:]]|#|//|/[*]|<!--)[[:space:]]*(VERIFY|ADJUST|MISSING|CRA|shortcut):'`

If the user is not in a git repo, search the working-paper files (`.md`, `.txt`,
`.csv`, `.tsv`, `.py`, `.js`, `.sql`, `.json`, `.yaml`) directly.
If the user names their own tag (for example `/ponytail-ca-open ASK-CLIENT`),
search for that tag instead.

Skip prose that only explains the marker convention itself (such as docs or
instructions describing what `VERIFY:` means).

## Output

Group by category in priority order (`CRA`, `MISSING`, `ADJUST`, `VERIFY`,
`shortcut`), then by file. One row per item:

`<file>:<line> — <what is open>. impact/deadline: <deadline, filing, or trigger named>.`

Flag the filing risk: any marker that names no deadline, filing period, or
trigger gets a `no-deadline` tag — those are the items that silently slip past
year-end.

End with:
`<N> open items (<C> CRA, <M> missing support, <A> adjustments, <V> to verify, <S> shortcuts); <D> with no deadline.`

Nothing found: `No open accounting markers. Clean working-paper ledger.`

## Boundaries

Reads and reports only; changes nothing. To save the ledger to a file (such as
`OPEN-ITEMS.md` for a client or external CPA), ask and it writes it cleanly.
One-shot.
