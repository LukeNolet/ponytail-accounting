# Contributing to Ponytail Accounting (Canada)

Thanks for helping keep Canadian accounting rules sharp, accurate, and bloat-free.

## Before opening a PR

1. **Verify against primary Canadian sources** — link the official CRA (`canada.ca`), Revenu Québec (`revenuquebec.ca`), provincial ministry of finance, or CPA Canada source for any tax rate, ceiling, or compliance change.
2. **Keep rule copies in sync** — if you edit `AGENTS.md`, run:
   ```bash
   node scripts/check-rule-copies.js --sync
   ```
   And if you edit any `skills/ponytail-ca*/SKILL.md`, regenerate `.openclaw/skills/`:
   ```bash
   node scripts/build-openclaw-skills.js
   ```
3. **Run the full test suite** (zero external dependencies, requires Node 22+ and Python 3.12+):
   ```bash
   npm test
   ```
4. **No binaries** — never commit `.exe`, `.dll`, or compiled executables. Keep every installer and hook plain, readable text.
5. **Preserve coexistence** — keep all hooks, flags, env vars, and commands strictly under the `ponytail-ca` / `ponytail-accounting` namespace so `DietrichGebert/ponytail` continues to work alongside it.
