# Cursor Hooks for Ponytail Accounting (Canada)

`node scripts/cursor-hooks.js install` merges two native hooks into
`~/.cursor/hooks.json` (or `<project>/.cursor/hooks.json` with `--project`):

- `sessionStart` → runs `hooks/ponytail-ca-activate.js` and injects the active
  Canadian accounting ruleset (plus optional province/entity profile) via
  `additional_context`.
- `beforeSubmitPrompt` → runs `hooks/ponytail-ca-mode-tracker.js` to handle
  `/ponytail-ca lite|full|ultra|off`, `/ponytail-ca province <XX|clear>`,
  `/ponytail-ca entity <type|clear>`, `/ponytail-ca default <mode>`, and
  `"stop ponytail-ca"` / `"stop accounting mode"`.

## Coexistence

- **With existing Cursor hooks (including original `DietrichGebert/ponytail`):**
  `scripts/cursor-hooks.js` only adds or removes entries pointing at
  `hooks/ponytail-ca-*.js`. Every other hook stays untouched.
- **With `.cursor/rules/ponytail-ca.mdc`:** The always-on rule file and hooks
  are alternatives. If `.cursor/rules/ponytail-ca.mdc` exists in the workspace,
  the hooks automatically step back with a short notice rather than injecting a
  duplicate or conflicting copy. Delete the rule file if you want live mode
  switching through hooks.

## Uninstall

```bash
node scripts/cursor-hooks.js uninstall
# or for a project-level install:
node scripts/cursor-hooks.js uninstall --project
```
