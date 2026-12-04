# Agent Portability

Ponytail Accounting (Canada) is an agent-portable skill distribution. The six
skills in `skills/` hold the canonical Canadian accounting behavior;
`COPY-PASTE-PROMPT.md` serves non-technical browser/desktop users; host-specific
files are thin adapters.

Everything is cleanly namespaced (`ponytail-accounting`, `/ponytail-ca`,
`PONYTAIL_CA_*`, `~/.config/ponytail-accounting/`) so it can run side-by-side
with `DietrichGebert/ponytail` with zero collisions.

## Supported Hosts

| Host | Files | Tier / Notes |
|------|-------|--------------|
| Claude Desktop / Claude.ai | `COPY-PASTE-PROMPT.md` | Zero-terminal copy-paste into Projects or Profile Preferences. |
| ChatGPT / Gemini / M365 Copilot | `COPY-PASTE-PROMPT.md` (or `AGENTS.md`) | Zero-terminal copy-paste into Projects, Custom Instructions, Gems, or Agents. |
| Claude Code & CodeBuddy | `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `hooks/claude-codex-hooks.json`, `hooks/`, `skills/` | Full plugin install with session activation, `/ponytail-ca` level/province/entity tracking, subagent injection, and statusline badge (`[PONYTAIL-CA]`). |
| Codex (CLI & Desktop) | `.codex-plugin/plugin.json`, `.agents/plugins/marketplace.json`, `hooks/claude-codex-hooks.json`, `hooks/`, `skills/` | Full plugin install with lifecycle hooks and `$ponytail-accounting:ponytail-ca*` skills. |
| GitHub Copilot CLI | `.github/plugin/`, `hooks/copilot-hooks.json`, `commands/`, `skills/` | Native plugin with session hooks and slash commands. |
| GitHub Copilot Chat (IDE) | `.github/copilot-instructions.md` | Always-on workspace rules. |
| Cursor | `hooks/cursor-hooks.json`, `scripts/cursor-hooks.js`, `.cursor/rules/ponytail-ca.mdc`, `skills/` | Native hooks (with `/ponytail-ca` switching) or zero-Node always-on rule file. |
| Gemini CLI & Qwen Code | `gemini-extension.json`, `AGENTS.md`, `commands/`, `skills/` | Always-on context via `AGENTS.md` + all 6 `/ponytail-ca*` commands and skills. |
| Antigravity CLI & IDE | `plugin.json`, `skills/`, `commands/`, `AGENTS.md`, `.agents/rules/ponytail-ca.md` | Plugin installs skills + slash commands; `AGENTS.md` / `.agents/rules/ponytail-ca.md` gives always-on rules. |
| OpenCode & Kilo Code | `.opencode/plugins/ponytail-ca.mjs`, `.opencode/plugins/index.js`, `.opencode/command/`, `hooks/`, `skills/` | Server plugin (V1 & V2) injects ruleset every turn and persists `/ponytail-ca` mode/province/entity. |
| Pi & Oh My Pi (omp) | `pi-extension/index.js`, `package.json`, `skills/` | Native extension with status indicator, completions, and `/ponytail-ca*` commands. |
| Hermes Agent | `plugin.yaml`, `__init__.py`, `after-install.md`, `skills/` | Native Python plugin with `pre_llm_call` injection and gateway slash-command rewriting. |
| Qoder | `.qoder-plugin/plugin.json`, `.qoder/rules/ponytail-ca.md`, `hooks/qoder-hooks.json`, `skills/` | Plugin hooks + per-project rules. |
| Devin CLI | `.devin-plugin/plugin.json`, `skills/` | Plugin install exposing `/ponytail-accounting:ponytail-ca*`. |
| Grok Build | `plugin.json`, `.grok-plugin/marketplace.json`, `skills/`, `commands/` | Plugin install exposing `/ponytail-ca*`. |
| Kimi Code | `.kimi-plugin/plugin.json`, `AGENTS.md`, `skills/` | Native plugin loading `AGENTS.md` into the system prompt every turn + 6 skills. |
| OpenClaw | `.openclaw/skills/`, `scripts/build-openclaw-skills.js` | Generated single-line-description skills matching `skills/`. |
| Windsurf / Cline / Kiro | `.windsurf/rules/ponytail-ca.md`, `.clinerules/ponytail-ca.md`, `.kiro/steering/ponytail-ca.md` | Always-on rules synced with `AGENTS.md`. |
| Zed / Aider / Goose / Amp / Jules / Junie | `AGENTS.md`, `skills/` | Standard `AGENTS.md` always-on instruction file. |

## Portable Behavior

- `skills/ponytail-ca/SKILL.md`: senior Canadian CPA & bookkeeper mode (`lite` / `full` / `ultra` / `off`)
- `skills/ponytail-ca-review/SKILL.md`: quality & CRA review of an entry, return, payroll run, spreadsheet, or script
- `skills/ponytail-ca-audit/SKILL.md`: full-books & CRA audit-readiness scan of a client folder or trial balance
- `skills/ponytail-ca-open/SKILL.md`: harvest `VERIFY:`, `ADJUST:`, `MISSING:`, `CRA:`, and `shortcut:` open items
- `skills/ponytail-ca-rates/SKILL.md`: 2026 Canadian tax, sales tax, payroll, limits, and CRA deadlines reference card
- `skills/ponytail-ca-help/SKILL.md`: quick command & config reference
- `AGENTS.md`: compact always-on instruction set
- `COPY-PASTE-PROMPT.md`: zero-terminal standalone prompt for browser/desktop AI apps
