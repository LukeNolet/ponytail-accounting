# Idiot-Proof Install Guide — Ponytail Accounting (Canada)

> [!CAUTION]
> **EXPERIMENTAL & 100% AI-GENERATED — DO NOT TRUST IT.**
> This project is provided **for educational purposes only**, **"AS IS"**, with **NO WARRANTY OF ANY KIND**. The author holds **ZERO responsibility and ZERO liability** for what it does or for any tax, accounting, payroll, or financial errors. Verify everything against **[official Canadian government sources](OFFICIAL-SOURCES.md)** and a licensed Canadian CPA. Read **[DISCLAIMER.md](DISCLAIMER.md)** before installing.

**No coding experience required.** Find the AI app you use below and follow the numbered clicks.

> **Safety note:** This repo is 100% plain-text prompts and readable scripts — zero `.exe`, `.dll`, or binary installers. You can read every line before running anything.

---

## Quick Picker: Which section should I read?

- **I use Claude.ai, Claude Desktop, ChatGPT, Google Gemini, or Microsoft Copilot** → jump to **[Part 1: Zero-Terminal Setup](#part-1-zero-terminal-setup-claude-desktop-claudeai-chatgpt-gemini-copilot)** *(takes 60 seconds!)*
- **I want an automatic installer on Windows or Mac** → jump to **[Part 2: Double-Click or 1-Line Installer](#part-2-double-click-or-1-line-installer-windows-and-mac)**
- **I use Claude Code, Codex, Cursor, Copilot CLI, Gemini CLI, OpenCode, Antigravity, Windsurf, Cline, etc.** → jump to **[Part 3: Direct Install by AI Tool](#part-3-direct-install-by-ai-tool)**

---

## Part 1: Zero-Terminal Setup (Claude Desktop, Claude.ai, ChatGPT, Gemini, Copilot)

You do **not** need Git, Node.js, PowerShell, or Terminal for this.

### Step 1: Copy the prompt
1. Click **[COPY-PASTE-PROMPT.md](COPY-PASTE-PROMPT.md)** in this repository.
2. Scroll to the grey box starting with `# Ponytail Accounting (Canada)`.
3. Click the little **Copy** button in the top-right corner of that grey box.

### Step 2: Paste it into your AI app

#### Claude Desktop App or Claude.ai (Recommended — uses Claude Projects)
1. Open **Claude** (the desktop app or [claude.ai](https://claude.ai)).
2. In the left sidebar, click **Projects**.
3. Click **+ New project**.
4. Name it **`Canadian Accounting`** and click **Create project**.
5. On the right side under **Instructions** (or **Set project instructions**), click to open the text box.
6. Press **`Ctrl + V`** (Windows) or **`Cmd + V`** (Mac) to paste the prompt.
7. *(Optional)* Scroll to the bottom line of what you pasted and replace `[Optional: ...]` with your province and business type, for example:
   `Default province: Ontario. Entity: CCPC (Dec 31 year-end), GST/HST registered.`
8. Click **Save instructions**.
9. Done! Any chat you start inside your **Canadian Accounting** project — and any CSVs, PDFs, receipts, or spreadsheets you drag into it — automatically uses Canadian CPA rules.

> **Don't have Claude Projects (Free plan)?**
> Click your initials in the bottom-left corner → **Settings** → **Profile** → **What personal preferences should Claude consider in responses?** → Paste → **Save**. *(Or simply attach `COPY-PASTE-PROMPT.md` at the start of any accounting chat!)*

#### ChatGPT (Web, Windows App, or Mac App)
**With ChatGPT Projects (Plus / Team / Pro):**
1. Open [chatgpt.com](https://chatgpt.com) or the ChatGPT desktop app.
2. In the left sidebar, hover over **Projects** and click **`+`** (**New project**).
3. Name it **`Canadian Accounting`** and click **Create project**.
4. Click **Add instructions** (or the **`...`** menu → **Instructions**).
5. Press **`Ctrl + V`** (Windows) or **`Cmd + V`** (Mac) to paste the prompt.
6. *(Optional)* Fill in your province and business type on the last line.
7. Click **Save**.

**Free ChatGPT plan (Custom Instructions):**
1. Click your profile picture in the bottom-left (or top-right) corner.
2. Click **Customize ChatGPT**.
3. Paste the prompt into **"How would you like ChatGPT to respond?"** (if it shows a 1,500-character limit, scroll down in [`COPY-PASTE-PROMPT.md`](COPY-PASTE-PROMPT.md#compact-version-under-1500-characters-for-chatgpt-free) and copy the **Compact Version** box — it is guaranteed under 1,500 characters!).
4. Make sure **"Enable for new chats"** is switched ON and click **Save**.

#### Google Gemini (Gems)
1. Open [gemini.google.com](https://gemini.google.com).
2. In the left sidebar, click **Gem manager** → **New Gem**.
3. Name it **`Canadian Accounting`**.
4. Paste the prompt into the **Instructions** box and click **Save**.

#### Microsoft Copilot
1. In Microsoft 365 Copilot / Copilot Studio, create a new **Agent** (or **Copilot Notebook**), name it `Canadian Accounting`, and paste the contents of [`COPY-PASTE-PROMPT.md`](COPY-PASTE-PROMPT.md) into **Instructions**.

---

## Part 2: Double-Click or 1-Line Installer (Windows and Mac)

Works **without** Git or Node.js. Gives you a friendly numbered menu that can:
- Copy a customized prompt (with your province & business type pre-filled!) straight to your clipboard, **or**
- Install the 6 Canadian accounting skills and rules automatically for Claude Code, Codex, Cursor, Copilot, Gemini, Antigravity, Windsurf, Cline, Kiro, or any client folder on your computer.

### Windows 10 / 11

#### Method A: Double-Click (Easiest — zero typing!)
1. At the top of this GitHub page, click the green **`<> Code`** button, then click **Download ZIP**.
2. Open File Explorer → **Downloads**.
3. Right-click **`ponytail-accounting-main.zip`** → click **Extract All…** → click **Extract**.
4. Open the extracted **`ponytail-accounting-main`** folder.
5. Double-click **`install-windows.bat`**.
   - *If Windows SmartScreen shows a blue box saying "Windows protected your PC", click **More info** → **Run anyway**. (You can right-click `install-windows.bat` → Edit in Notepad first to confirm it is just 6 lines calling `install.ps1`.)*
6. Type a number from the menu (e.g., `1` for clipboard, `3` for Claude Code, `5` for Cursor) and press **Enter**.
7. Answer the two optional questions (your province and business type — or just press **Enter** to skip).

#### Method B: One-Line Copy-Paste in PowerShell
1. Press the **Windows key** on your keyboard.
2. Type **`PowerShell`** and click **Windows PowerShell** (or **Terminal**).
3. Copy this line, right-click inside the PowerShell window to paste it, and press **Enter**:
   ```powershell
   irm https://raw.githubusercontent.com/LukeNolet/ponytail-accounting/main/install.ps1 | iex
   ```
4. Follow the numbered menu!

### macOS (MacBook / iMac)

#### Method A: Double-Click
1. At the top of this GitHub page, click the green **`<> Code`** button → **Download ZIP**.
2. Open **Downloads** in Finder and double-click **`ponytail-accounting-main.zip`** to unzip it.
3. Open the **`ponytail-accounting-main`** folder.
4. **Right-click** (or Control-click) **`install-mac.command`** → click **Open**.
   - *Why right-click instead of double-click? macOS blocks double-clicking scripts downloaded from the internet on the first try. Right-click → **Open** lets you approve it once.*
5. Type a number from the menu and press **Return**.

#### Method B: One-Line Copy-Paste in Terminal
1. Press **`Command (⌘) + Space`** on your keyboard to open Spotlight.
2. Type **`Terminal`** and press **Return**.
3. Copy and paste this line into Terminal and press **Return**:
   ```bash
   curl -fsSL https://raw.githubusercontent.com/LukeNolet/ponytail-accounting/main/install.sh | bash
   ```
4. Follow the numbered menu!

### Linux
```bash
curl -fsSL https://raw.githubusercontent.com/LukeNolet/ponytail-accounting/main/install.sh | bash
```

**Non-interactive / scripted install examples (IT admins & power users):**
```bash
# macOS / Linux
bash install.sh --target claude --province ON --entity ccpc --non-interactive

# Windows PowerShell
powershell -ExecutionPolicy Bypass -File .\install.ps1 -Target claude -Province ON -Entity ccpc -NonInteractive
```

---

## Part 3: Direct Install by AI Tool

> **Note about Node.js for lifecycle hooks:** Claude Code, Codex, Copilot CLI, and Cursor hooks use tiny Node.js scripts so `/ponytail-ca lite|full|ultra|off` and `/ponytail-ca province ON` persist automatically across turns. If Node.js is not installed, the skills and `AGENTS.md` rules still work — installing [Node.js LTS](https://nodejs.org) simply enables automatic mode switching.

### Claude Code (Terminal & Desktop App Code Tab)
Send these as **two separate prompts** inside Claude Code:
```text
/plugin marketplace add LukeNolet/ponytail-accounting
```
```text
/plugin install ponytail-accounting@ponytail-accounting
```
*(In Claude Desktop's **Code** tab, type those two prompts into the chat box, or click **+** → **Plugins** → **Add plugin**.)*

### Codex (CLI & Desktop App)
```bash
codex plugin marketplace add LukeNolet/ponytail-accounting
codex plugin add ponytail-accounting@ponytail-accounting
```
Then open `/hooks` in Codex, review and trust its two lifecycle hooks, and start a new thread. Restart Codex Desktop if it was open.

### Cursor
**Option A — Native hooks (supports `/ponytail-ca lite|full|ultra|off` and `/ponytail-ca province ON`):**
```bash
git clone https://github.com/LukeNolet/ponytail-accounting
node ponytail-accounting/scripts/cursor-hooks.js install
```
*(Add `--project` to install into one folder's `.cursor/hooks.json` instead of globally. Details in [docs/cursor-hooks.md](docs/cursor-hooks.md).)*

**Option B — Always-on rule file (zero Node.js needed):**
Copy [`.cursor/rules/ponytail-ca.mdc`](.cursor/rules/ponytail-ca.mdc) into your folder's `.cursor/rules/` directory.

### GitHub Copilot CLI & VS Code Copilot Chat
**Copilot CLI:**
```bash
copilot plugin marketplace add LukeNolet/ponytail-accounting
copilot plugin install ponytail-accounting@ponytail-accounting
```
*(Or in an interactive Copilot CLI session: `/plugin marketplace add LukeNolet/ponytail-accounting` then `/plugin install ponytail-accounting@ponytail-accounting`.)*

**VS Code / JetBrains / Visual Studio Copilot Chat (rule file):**
Copy [`.github/copilot-instructions.md`](.github/copilot-instructions.md) into your workspace's `.github/` folder (or `~/.copilot/copilot-instructions.md` globally for Copilot CLI).

### Gemini CLI & Qwen Code
```bash
gemini extensions install https://github.com/LukeNolet/ponytail-accounting
```
Qwen Code:
```bash
qwen extensions install LukeNolet/ponytail-accounting:ponytail-accounting
```

### Antigravity CLI, App & IDE
```bash
agy plugin validate --strict /path/to/ponytail-accounting
agy plugin install /path/to/ponytail-accounting
```
*(Or from GitHub: `agy plugin install https://github.com/LukeNolet/ponytail-accounting`.)*

This repo includes a native **`.antigravity-plugin/plugin.json`** manifest (with semver `version`, `repository`, `logo`, and `starterPrompts`) plus **`rules/AGENTS.md`** (automatically loaded as an always-on rule whenever the plugin is enabled in Antigravity's Plugin Manager — no manual file copy required). For standalone workspace rules without the plugin manager, copy [`AGENTS.md`](AGENTS.md) or [`.agents/rules/ponytail-ca.md`](.agents/rules/ponytail-ca.md).

### OpenCode & Kilo Code
From a local checkout, add to `opencode.json`:
```json
{ "plugins": ["/absolute/path/to/ponytail-accounting/.opencode/plugins"] }
```
*(OpenCode also auto-loads `AGENTS.md` from any project root.)*

### Pi & Oh My Pi (omp)
```bash
pi install git:github.com/LukeNolet/ponytail-accounting
```
Oh My Pi:
```bash
omp plugin marketplace add LukeNolet/ponytail-accounting
omp plugin install ponytail-accounting@ponytail-accounting
```

### Hermes Agent
```bash
git clone https://github.com/LukeNolet/ponytail-accounting.git ~/.hermes/plugins/ponytail-accounting
hermes plugins enable ponytail-accounting
```

### Devin CLI, Grok Build, Kimi Code, Qoder, Goose, Skills CLI
- **Devin CLI:** `devin plugins install LukeNolet/ponytail-accounting`
- **Grok Build:** `grok plugin install LukeNolet/ponytail-accounting --trust` (then enable `ponytail-accounting` in `/plugins`)
- **Kimi Code:** `/plugins install https://github.com/LukeNolet/ponytail-accounting` then `/reload`
- **Goose:** `goose plugin install https://github.com/LukeNolet/ponytail-accounting.git` (plus copy `AGENTS.md` to `~/.agents/AGENTS.md`)
- **Qoder:** `qodercli plugins install <path-to-ponytail-accounting>` (or copy `.qoder/rules/ponytail-ca.md` into `.qoder/rules/`)
- **Skills CLI (universal):** `npx skills add LukeNolet/ponytail-accounting --skill '*' --global`

### Windsurf, Cline, Kiro, Zed, Aider, Amp, Jules, Junie (Rules File Only)
Copy one matching file into your project or global rules folder:
- **Windsurf:** [`.windsurf/rules/ponytail-ca.md`](.windsurf/rules/ponytail-ca.md) → `.windsurf/rules/`
- **Cline:** [`.clinerules/ponytail-ca.md`](.clinerules/ponytail-ca.md) → `.clinerules/` (or `~/.cline/rules/`)
- **Kiro:** [`.kiro/steering/ponytail-ca.md`](.kiro/steering/ponytail-ca.md) → `.kiro/steering/` (or `~/.kiro/steering/`)
- **Zed, Aider, Amp, Jules, Junie, CodeWhale:** copy [`AGENTS.md`](AGENTS.md) to your project root.

Full host compatibility matrix: [docs/agent-portability.md](docs/agent-portability.md).

---

## Part 4: Optional Settings (Province, Business Type & Default Level)

Nothing is required — it works Canada-wide out of the box. If you want to skip repeating your province or business type, set them once:

**Inside Claude Code / Codex / Cursor / OpenCode / Pi:**
```text
/ponytail-ca province ON
/ponytail-ca entity ccpc
/ponytail-ca default full
```
*(Valid provinces: `AB`, `BC`, `MB`, `NB`, `NL`, `NS`, `NT`, `NU`, `ON`, `PE`, `QC`, `SK`, `YT`, or `clear`. Valid entities: `sole-prop`, `ccpc`, `partnership`, `npo`, or `clear`.)*

**Or edit your config file directly:**
- **macOS / Linux:** `~/.config/ponytail-accounting/config.json`
- **Windows:** `%APPDATA%\ponytail-accounting\config.json`

```json
{
  "defaultMode": "full",
  "province": "ON",
  "entity": "ccpc"
}
```

**Or set environment variables** (highest priority):
- `PONYTAIL_CA_DEFAULT_MODE` (`lite` | `full` | `ultra` | `off`)
- `PONYTAIL_CA_PROVINCE` (e.g., `ON`, `BC`, `QC`, `AB`, `NS`)
- `PONYTAIL_CA_ENTITY` (`sole-prop` | `ccpc` | `partnership` | `npo`)
- `PONYTAIL_CA_SUBAGENT_MATCHER` (optional regex to scope subagent injection)

---

## Part 5: 1-Minute Test (Verify It Works)

Open a **new chat** and paste this exact test:

> I am a sole proprietor in Nova Scotia, GST/HST registered. In June 2026 I billed a Halifax client $1,000 + tax and spent $150 + tax on a client lunch (receipt has the restaurant's GST/HST number). Give me the journal entries.

Check these four boxes:
- [ ] Uses **14% Nova Scotia HST** (`$140.00`), NOT 15% and NOT US tax terms
- [ ] Splits the lunch HST 50/50 (**`$10.50` ITC recoverable**, **`$10.50` added to Meals & Entertainment** = `$160.50`, noting 50% tax deductibility on Form **T2125**)
- [ ] Shows **balanced debits and credits (`Dr = Cr`) to the cent**
- [ ] Ends with **1–2 lines** of assumptions and CRA compliance/deadline reminders

---

## Part 6: Troubleshooting

| Problem | Plain-English Fix |
|---|---|
| **Windows says "running scripts is disabled on this system"** | Use **`install-windows.bat`** (double-click it — it automatically adds `-ExecutionPolicy Bypass`), or run `powershell -ExecutionPolicy Bypass -File .\install.ps1`. |
| **Mac says "`install-mac.command` cannot be opened because it is from an unidentified developer"** | **Right-click** (Control-click) `install-mac.command` → click **Open** → click **Open** again. Or use the 1-line Terminal command above. |
| **Claude Code / Codex shows `node: command not found`** | Install the free LTS version of [Node.js](https://nodejs.org) and restart your terminal/app. (Skills still work without it, Node just runs the automatic mode hooks.) |
| **My AI still mentions IRS / 1099 / US sales tax** | Make sure you started a **brand-new chat** inside the Project (or restarted Claude Code / Cursor after installing). Old chats keep their old system prompt. |
| **I already have `DietrichGebert/ponytail` installed — will they conflict?** | **No.** `ponytail-accounting` uses `/ponytail-ca`, `~/.config/ponytail-accounting`, `PONYTAIL_CA_*`, and `.ponytail-ca-active`, completely separate from original Ponytail. |

---

## Part 7: Updating & Explicit Opt-In Auto-Update

**Nothing ever auto-updates in the background unless you explicitly ask for it.** Use `update.ps1` (Windows PowerShell 5.1 & PowerShell 7+) or `update.sh` (macOS / Linux / Git Bash) manually or from your own scripts, CI, or hooks:

- **Antigravity Plugin Manager integration:** Automatically detects `agy` CLI — runs `agy plugin update ponytail-accounting` if supported by your `agy` version, or validates and refreshes via `agy plugin install` so Antigravity manages skills and `rules/AGENTS.md`.
- **Script-friendly exit codes & JSON:** `--check` / `-CheckOnly` exits `0` (up to date), `10` (update available), or `1` (error). Add `--json` / `-Json` for machine-readable output and `--quiet` / `-Quiet` for silent callers.

**Windows PowerShell (5.1 & 7+):**
```powershell
# Check only (exit 0 = up-to-date, 10 = update available)
.\update.ps1 -CheckOnly -Json

# Run update now (callable from other scripts with -Auto -Quiet)
.\update.ps1 -Auto

# Target Antigravity's plugin manager specifically
.\update.ps1 -Target antigravity -Auto

# EXPLICIT OPT-IN ONLY: install/check/remove a Windows Scheduled Task
.\update.ps1 -InstallAutoUpdate -Schedule Weekly -Time 09:00
.\update.ps1 -AutoUpdateStatus
.\update.ps1 -UninstallAutoUpdate
```

**macOS / Linux / Git Bash:**
```bash
# Check only (exit 0 = up-to-date, 10 = update available)
bash ./update.sh --check --json

# Run update now (callable from other scripts with --auto --quiet)
bash ./update.sh --auto

# Target Antigravity's plugin manager specifically
bash ./update.sh --target antigravity --auto

# EXPLICIT OPT-IN ONLY: install/check/remove a user cron entry
bash ./update.sh --install-auto-update --schedule weekly --time 09:00
bash ./update.sh --auto-update-status
bash ./update.sh --uninstall-auto-update
```

---

## Part 8: Clean Uninstall

Uninstalling `ponytail-accounting` **never** touches original `DietrichGebert/ponytail` files or unrelated hooks.

| Where you installed it | How to remove it |
|---|---|
| **Claude.ai / ChatGPT / Gemini Project** | Open the Project → clear Instructions (or delete the Project) |
| **Claude Code** | Run `node scripts/uninstall.js` first (if cloned), then `/plugin remove ponytail-accounting` |
| **Codex** | `codex plugin remove ponytail-accounting` |
| **Cursor hooks** | `node scripts/cursor-hooks.js uninstall` (add `--project` if installed per-project) |
| **Gemini CLI** | `gemini extensions uninstall ponytail-accounting` |
| **Antigravity CLI** | `agy plugin remove ponytail-accounting` |
| **Pi** | `pi uninstall ponytail-accounting` |
| **Copied rule files** | Delete `AGENTS.md`, `.cursor/rules/ponytail-ca.mdc`, `.windsurf/rules/ponytail-ca.md`, etc. |
| **Saved config & flags** | Run `node scripts/uninstall.js`, or delete `~/.config/ponytail-accounting` (`%APPDATA%\ponytail-accounting` on Windows) |
