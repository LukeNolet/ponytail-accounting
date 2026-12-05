#!/usr/bin/env bash
# Ponytail Accounting (Canada) — Easy Installer for macOS & Linux
# Plain text, zero binaries. Works with or without Node.js or Git.
#
# Interactive:
#   bash install.sh
#   curl -fsSL https://raw.githubusercontent.com/LukeNolet/ponytail-accounting/main/install.sh | bash
#
# Non-interactive flags:
#   bash install.sh --target claude|codex|cursor|copilot|gemini|antigravity|windsurf|cline|kiro|project|clipboard|config \
#                   [--province ON] [--entity ccpc] [--project-dir /path] [--non-interactive]

set -euo pipefail

REPO_SLUG="LukeNolet/ponytail-accounting"
ARCHIVE_URL="https://github.com/${REPO_SLUG}/archive/refs/heads/main.tar.gz"
INSTALL_CACHE="${XDG_DATA_HOME:-$HOME/.local/share}/ponytail-accounting"
CONFIG_DIR="${XDG_CONFIG_HOME:-$HOME/.config}/ponytail-accounting"

TARGET=""
PROVINCE=""
ENTITY=""
PROJECT_DIR=""
NON_INTERACTIVE=0

while [ $# -gt 0 ]; do
  case "$1" in
    --target) TARGET="${2:-}"; shift 2 ;;
    --province) PROVINCE="${2:-}"; shift 2 ;;
    --entity) ENTITY="${2:-}"; shift 2 ;;
    --project-dir) PROJECT_DIR="${2:-}"; shift 2 ;;
    --non-interactive|-y) NON_INTERACTIVE=1; shift ;;
    -h|--help)
      echo "Usage: bash install.sh [--target clipboard|project|claude|codex|cursor|copilot|gemini|antigravity|windsurf|cline|kiro|config] [--province ON] [--entity ccpc] [--project-dir DIR] [--non-interactive]"
      exit 0
      ;;
    *) echo "Unknown option: $1" >&2; exit 1 ;;
  esac
done

# Detect whether we are running inside a local checkout or via curl | bash
SCRIPT_DIR=""
if [ -n "${BASH_SOURCE[0]:-}" ] && [ -f "${BASH_SOURCE[0]}" ]; then
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
fi

if [ -n "$SCRIPT_DIR" ] && [ -f "$SCRIPT_DIR/AGENTS.md" ] && [ -d "$SCRIPT_DIR/skills/ponytail-ca" ]; then
  SRC_DIR="$SCRIPT_DIR"
else
  echo "Downloading Ponytail Accounting (Canada) to $INSTALL_CACHE ..."
  mkdir -p "$INSTALL_CACHE"
  TMP_DIR="$(mktemp -d)"
  trap 'rm -rf "${TMP_DIR:-}"' EXIT
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL "$ARCHIVE_URL" -o "$TMP_DIR/repo.tar.gz"
    tar -xzf "$TMP_DIR/repo.tar.gz" -C "$TMP_DIR"
    EXTRACTED="$(find "$TMP_DIR" -mindepth 1 -maxdepth 1 -type d | head -n1)"
    rm -rf "$INSTALL_CACHE"
    mv "$EXTRACTED" "$INSTALL_CACHE"
  elif command -v git >/dev/null 2>&1; then
    rm -rf "$INSTALL_CACHE"
    git clone --depth 1 "https://github.com/${REPO_SLUG}.git" "$INSTALL_CACHE"
  else
    echo "Error: need curl or git to download the files." >&2
    exit 1
  fi
  SRC_DIR="$INSTALL_CACHE"
fi

TTY_IN="/dev/stdin"
if [ ! -t 0 ] && [ -r /dev/tty ]; then
  TTY_IN="/dev/tty"
fi

ask() {
  local prompt="$1"
  local reply=""
  printf "%s" "$prompt"
  IFS= read -r reply < "$TTY_IN" || reply=""
  printf "%s" "$reply"
}

normalize_province() {
  local raw
  raw="$(printf "%s" "$1" | tr '[:upper:]' '[:lower:]' | tr -s '[:space:]' ' ' | sed 's/^ //;s/ $//')"
  case "$raw" in
    ab|alberta) printf "AB" ;;
    bc|"british columbia") printf "BC" ;;
    mb|manitoba) printf "MB" ;;
    nb|"new brunswick") printf "NB" ;;
    nl|newfoundland|"newfoundland and labrador") printf "NL" ;;
    ns|"nova scotia") printf "NS" ;;
    nt|nwt|"northwest territories") printf "NT" ;;
    nu|nunavut) printf "NU" ;;
    on|ontario) printf "ON" ;;
    pe|pei|"prince edward island") printf "PE" ;;
    qc|quebec|"québec"|"quÉbec") printf "QC" ;;
    sk|saskatchewan) printf "SK" ;;
    yt|yukon) printf "YT" ;;
    "") printf "" ;;
    *) printf "INVALID" ;;
  esac
}

normalize_entity() {
  local raw
  raw="$(printf "%s" "$1" | tr '[:upper:]' '[:lower:]' | tr -s '[:space:]' ' ' | sed 's/^ //;s/ $//' | tr ' ' '-')"
  case "$raw" in
    sole-prop|soleprop|sole|sole-proprietorship|self-employed|t2125) printf "sole-prop" ;;
    ccpc|corp|corporation|inc|t2) printf "ccpc" ;;
    partnership|t5013) printf "partnership" ;;
    npo|charity|asnpo|non-profit|nonprofit) printf "npo" ;;
    "") printf "" ;;
    *) printf "INVALID" ;;
  esac
}

save_config() {
  local prov="$1"
  local ent="$2"
  mkdir -p "$CONFIG_DIR"
  local cfg="$CONFIG_DIR/config.json"
  # Do not clobber an existing config.json when the user skipped both optional settings
  if [ -f "$cfg" ] && [ -z "$prov" ] && [ -z "$ent" ]; then
    echo "Kept existing settings in: $cfg"
    return 0
  fi
  if command -v node >/dev/null 2>&1; then
    PONYTAIL_CFG_PATH="$cfg" PONYTAIL_CFG_PROV="$prov" PONYTAIL_CFG_ENT="$ent" node -e '
      const fs = require("fs");
      const p = process.env.PONYTAIL_CFG_PATH;
      let obj = {};
      try { obj = JSON.parse(fs.readFileSync(p, "utf8").replace(/^\uFEFF/, "")); } catch (_) {}
      if (!obj || typeof obj !== "object" || Array.isArray(obj)) obj = {};
      if (!obj.defaultMode) obj.defaultMode = "full";
      if (process.env.PONYTAIL_CFG_PROV) obj.province = process.env.PONYTAIL_CFG_PROV;
      if (process.env.PONYTAIL_CFG_ENT) obj.entity = process.env.PONYTAIL_CFG_ENT;
      fs.writeFileSync(p, JSON.stringify(obj, null, 2) + "\n", "utf8");
    '
  else
    local lines='  "defaultMode": "full"'
    if [ -n "$prov" ]; then
      lines="${lines},\n  \"province\": \"${prov}\""
    fi
    if [ -n "$ent" ]; then
      lines="${lines},\n  \"entity\": \"${ent}\""
    fi
    printf "{\n%b\n}\n" "$lines" > "$cfg"
  fi
  echo "Saved settings to: $cfg"
}

copy_skills_to() {
  local dest="$1"
  mkdir -p "$dest"
  for s in ponytail-ca ponytail-ca-review ponytail-ca-audit ponytail-ca-open ponytail-ca-rates ponytail-ca-help; do
    rm -rf "${dest:?}/${s}"
    cp -R "$SRC_DIR/skills/$s" "$dest/$s"
  done
  echo "Installed 6 Canadian accounting skills into: $dest"
}

backup_and_copy() {
  local src="$1"
  local dst="$2"
  mkdir -p "$(dirname "$dst")"
  if [ -f "$dst" ] && ! cmp -s "$src" "$dst"; then
    local bak="${dst}.bak.$(date +%Y%m%d%H%M%S)"
    cp "$dst" "$bak"
    echo "Backed up existing file to: $bak"
  fi
  cp "$src" "$dst"
  echo "Installed rules file: $dst"
}

extract_prompt() {
  local prov="$1"
  local ent="$2"
  local prompt_text
  prompt_text="$(awk '
    /^```markdown/ { in_block=1; next }
    /^```$/ && in_block { in_block=0; exit }
    in_block { print }
  ' "$SRC_DIR/COPY-PASTE-PROMPT.md")"

  if [ -n "$prov" ] || [ -n "$ent" ]; then
    local footer="Default profile:"
    [ -n "$prov" ] && footer="${footer} Home province: ${prov}."
    [ -n "$ent" ] && footer="${footer} Entity type: ${ent}."
    prompt_text="$(printf "%s\n" "$prompt_text" | sed "s|^\[Optional:.*|${footer}|")"
  fi
  printf "%s\n" "$prompt_text"
}

copy_to_clipboard() {
  local text="$1"
  if command -v pbcopy >/dev/null 2>&1 && printf "%s" "$text" | pbcopy 2>/dev/null; then
    echo "Copied the Canadian accounting prompt straight to your macOS clipboard!"
    return 0
  elif command -v xclip >/dev/null 2>&1 && printf "%s" "$text" | xclip -selection clipboard 2>/dev/null; then
    echo "Copied the Canadian accounting prompt to your clipboard (xclip)!"
    return 0
  elif command -v xsel >/dev/null 2>&1 && printf "%s" "$text" | xsel --clipboard --input 2>/dev/null; then
    echo "Copied the Canadian accounting prompt to your clipboard (xsel)!"
    return 0
  elif command -v wl-copy >/dev/null 2>&1 && printf "%s" "$text" | wl-copy 2>/dev/null; then
    echo "Copied the Canadian accounting prompt to your clipboard (wl-copy)!"
    return 0
  else
    local out="$HOME/ponytail-accounting-prompt.txt"
    printf "%s" "$text" > "$out"
    echo "No active clipboard found, so we saved the ready-to-paste prompt to:"
    echo "  $out"
    return 0
  fi
}

if [ "$NON_INTERACTIVE" -eq 0 ] && [ -z "$TARGET" ]; then
  echo ""
  echo "============================================================"
  echo "  Ponytail Accounting (Canada) — Easy Installer"
  echo "  WARNING: EXPERIMENTAL & 100% AI-GENERATED."
  echo "  EDUCATIONAL PURPOSES ONLY — AS IS, NO WARRANTY, NO LIABILITY."
  echo "  DO NOT TRUST FOR REAL TAX FILINGS. See DISCLAIMER.md."
  echo "============================================================"
  echo ""
  echo "Pick how you want to use it (just type a number and press Enter):"
  echo ""
  echo "  1) Copy prompt for Claude Desktop / Claude.ai / ChatGPT / Gemini"
  echo "     (Easiest! Zero developer tools needed — just paste & go)"
  echo "  2) Install into a specific folder (adds AGENTS.md + skills/)"
  echo "  3) Claude Code (installs 6 skills to ~/.claude/skills/)"
  echo "  4) Codex CLI / VS Code Codex (~/.codex/AGENTS.md + ~/.agents/skills/)"
  echo "  5) Cursor (installs hooks if Node.js is available, else rule file)"
  echo "  6) GitHub Copilot (~/.copilot/copilot-instructions.md + skills)"
  echo "  7) Gemini CLI (~/.gemini/skills/)"
  echo "  8) Antigravity CLI / IDE (~/.agents/skills/ + ~/.agents/rules/)"
  echo "  9) Cline / Kiro (global rules; use --target windsurf for Windsurf folders)"
  echo " 10) Save default Province & Business Type settings only"
  echo "  0) Exit"
  echo ""
  choice="$(ask "Your choice [1]: ")"
  choice="${choice:-1}"
  case "$choice" in
    1) TARGET="clipboard" ;;
    2) TARGET="project" ;;
    3) TARGET="claude" ;;
    4) TARGET="codex" ;;
    5) TARGET="cursor" ;;
    6) TARGET="copilot" ;;
    7) TARGET="gemini" ;;
    8) TARGET="antigravity" ;;
    9) TARGET="other-rules" ;;
    10) TARGET="config" ;;
    0) echo "No changes made. Bye!"; exit 0 ;;
    *) echo "Unrecognized choice: $choice" >&2; exit 1 ;;
  esac
fi

if [ "$NON_INTERACTIVE" -eq 0 ]; then
  if [ -z "$PROVINCE" ]; then
    echo ""
    prov_in="$(ask "Optional: Home province/territory? (AB, BC, MB, NB, NL, NS, NT, NU, ON, PE, QC, SK, YT — or Enter for All of Canada): ")"
    PROVINCE="$(normalize_province "$prov_in")"
    if [ "$PROVINCE" = "INVALID" ]; then
      echo "Unrecognized province '$prov_in' — defaulting to All of Canada."
      PROVINCE=""
    fi
  fi
  if [ -z "$ENTITY" ]; then
    ent_in="$(ask "Optional: Business type? (sole-prop, ccpc, partnership, npo — or Enter to skip): ")"
    ENTITY="$(normalize_entity "$ent_in")"
    if [ "$ENTITY" = "INVALID" ]; then
      echo "Unrecognized entity '$ent_in' — skipping default entity."
      ENTITY=""
    fi
  fi
else
  if [ -n "$PROVINCE" ]; then
    PROVINCE="$(normalize_province "$PROVINCE")"
    [ "$PROVINCE" = "INVALID" ] && { echo "Invalid --province" >&2; exit 1; }
  fi
  if [ -n "$ENTITY" ]; then
    ENTITY="$(normalize_entity "$ENTITY")"
    [ "$ENTITY" = "INVALID" ] && { echo "Invalid --entity" >&2; exit 1; }
  fi
fi

echo ""
case "$TARGET" in
  clipboard)
    prompt_body="$(extract_prompt "$PROVINCE" "$ENTITY")"
    copy_to_clipboard "$prompt_body"
    save_config "$PROVINCE" "$ENTITY"
    echo ""
    echo "Next step (takes 20 seconds):"
    echo "  - Claude Desktop / Claude.ai: Projects -> New Project -> Project Instructions -> Paste (Cmd+V / Ctrl+V)"
    echo "  - ChatGPT: Projects -> New Project -> Instructions -> Paste (Cmd+V / Ctrl+V)"
    ;;
  project)
    if [ -z "$PROJECT_DIR" ]; then
      if [ "$NON_INTERACTIVE" -eq 1 ]; then
        PROJECT_DIR="$(pwd)"
      else
        PROJECT_DIR="$(ask "Folder path to install into [$(pwd)]: ")"
        PROJECT_DIR="${PROJECT_DIR:-$(pwd)}"
      fi
    fi
    backup_and_copy "$SRC_DIR/AGENTS.md" "$PROJECT_DIR/AGENTS.md"
    copy_skills_to "$PROJECT_DIR/.agents/skills"
    save_config "$PROVINCE" "$ENTITY"
    ;;
  claude)
    CLAUDE_DIR="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
    copy_skills_to "$CLAUDE_DIR/skills"
    save_config "$PROVINCE" "$ENTITY"
    echo ""
    echo "Tip: For automatic session hooks in Claude Code, you can also run these two prompts inside Claude Code:"
    echo "  /plugin marketplace add ${REPO_SLUG}"
    echo "  /plugin install ponytail-accounting@ponytail-accounting"
    ;;
  codex)
    backup_and_copy "$SRC_DIR/AGENTS.md" "$HOME/.codex/AGENTS.md"
    copy_skills_to "$HOME/.agents/skills"
    save_config "$PROVINCE" "$ENTITY"
    ;;
  cursor)
    copy_skills_to "$HOME/.cursor/skills"
    if command -v node >/dev/null 2>&1; then
      node "$SRC_DIR/scripts/cursor-hooks.js" install
    else
      echo "Node.js not found — installing always-on rule into current folder instead."
      backup_and_copy "$SRC_DIR/.cursor/rules/ponytail-ca.mdc" "${PROJECT_DIR:-$(pwd)}/.cursor/rules/ponytail-ca.mdc"
    fi
    save_config "$PROVINCE" "$ENTITY"
    ;;
  copilot)
    backup_and_copy "$SRC_DIR/.github/copilot-instructions.md" "$HOME/.copilot/copilot-instructions.md"
    copy_skills_to "$HOME/.copilot/skills"
    save_config "$PROVINCE" "$ENTITY"
    ;;
  gemini)
    copy_skills_to "$HOME/.gemini/skills"
    save_config "$PROVINCE" "$ENTITY"
    echo "Tip: If you have Gemini CLI installed, you can also run:"
    echo "  gemini extensions install https://github.com/${REPO_SLUG}"
    ;;
  antigravity)
    if command -v agy >/dev/null 2>&1; then
      if agy plugin install "$SRC_DIR"; then
        echo "Installed Ponytail Accounting (Canada) via Antigravity plugin manager (agy plugin install)."
      else
        echo "agy plugin install did not succeed; falling back to ~/.agents/rules and ~/.agents/skills."
        backup_and_copy "$SRC_DIR/.agents/rules/ponytail-ca.md" "$HOME/.agents/rules/ponytail-ca.md"
        copy_skills_to "$HOME/.agents/skills"
      fi
    else
      backup_and_copy "$SRC_DIR/.agents/rules/ponytail-ca.md" "$HOME/.agents/rules/ponytail-ca.md"
      copy_skills_to "$HOME/.agents/skills"
      echo "Tip: When Antigravity CLI (agy) is installed, run: agy plugin install \"$SRC_DIR\""
    fi
    save_config "$PROVINCE" "$ENTITY"
    ;;
  windsurf)
    dest="${PROJECT_DIR:-$(pwd)}"
    backup_and_copy "$SRC_DIR/.windsurf/rules/ponytail-ca.md" "$dest/.windsurf/rules/ponytail-ca.md"
    save_config "$PROVINCE" "$ENTITY"
    ;;
  cline)
    backup_and_copy "$SRC_DIR/.clinerules/ponytail-ca.md" "$HOME/.cline/rules/ponytail-ca.md"
    copy_skills_to "$HOME/.agents/skills"
    save_config "$PROVINCE" "$ENTITY"
    ;;
  kiro)
    backup_and_copy "$SRC_DIR/.kiro/steering/ponytail-ca.md" "$HOME/.kiro/steering/ponytail-ca.md"
    save_config "$PROVINCE" "$ENTITY"
    ;;
  other-rules)
    backup_and_copy "$SRC_DIR/.clinerules/ponytail-ca.md" "$HOME/.cline/rules/ponytail-ca.md"
    backup_and_copy "$SRC_DIR/.kiro/steering/ponytail-ca.md" "$HOME/.kiro/steering/ponytail-ca.md"
    copy_skills_to "$HOME/.agents/skills"
    save_config "$PROVINCE" "$ENTITY"
    ;;
  config)
    save_config "$PROVINCE" "$ENTITY"
    ;;
  *)
    echo "Unknown target: $TARGET" >&2
    exit 1
    ;;
esac

echo ""
echo "============================================================"
echo "  ALL DONE! 1-Minute Test to confirm it works:"
echo "============================================================"
echo '  Paste this into your AI:'
echo '  "I am a sole prop in Nova Scotia. In June 2026 I billed a'
echo '   Halifax client $1,000 + tax and spent $150 + tax on a'
echo '   client lunch. Give me the journal entries."'
echo ""
echo "  Look for: 14% NS HST (not 15%), 50% meals ITC restriction,"
echo "  balanced Dr = Cr totals, and a 1-2 line CRA risk check."
echo "============================================================"
