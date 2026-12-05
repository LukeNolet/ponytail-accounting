#!/usr/bin/env bash
# Ponytail Accounting (Canada) — Updater & Explicit Opt-In Auto-Updater (macOS / Linux / Git Bash)
#
# NEVER runs automatically in the background unless you explicitly pass --install-auto-update.
# Designed to be called cleanly from other scripts, CI, cron, or hooks.
#
# Integrates natively with Google Antigravity's plugin manager (`agy plugin`):
#   - Uses `agy plugin update ponytail-accounting` when supported by your installed `agy` CLI.
#   - Otherwise updates the local source tree, validates via `agy plugin validate`, and refreshes
#     via `agy plugin install` so Antigravity manages skills and `rules/AGENTS.md` cleanly.
#
# WARNING: EXPERIMENTAL & 100% AI-GENERATED. EDUCATIONAL PURPOSES ONLY, AS IS, NO WARRANTY,
# ZERO LIABILITY. See DISCLAIMER.md.
#
# Exit codes:
#   0  = updated, refreshed, or already up to date
#   10 = update available (only when --check is passed)
#   1  = error
#
# Usage:
#   bash update.sh [--check] [--auto] [--force] [--json] [--quiet]
#                  [--target auto|antigravity|claude|codex|cursor|copilot|gemini|other-rules|project|all]
#                  [--project-dir DIR] [--branch BRANCH]
#   bash update.sh --install-auto-update [--schedule daily|weekly] [--time HH:MM]
#   bash update.sh --uninstall-auto-update
#   bash update.sh --auto-update-status

set -euo pipefail

PLUGIN_NAME="ponytail-accounting"
REPO_SLUG="LukeNolet/ponytail-accounting"
REPO_URL="https://github.com/${REPO_SLUG}"
INSTALL_CACHE="${XDG_DATA_HOME:-$HOME/.local/share}/ponytail-accounting"
CRON_TAG="# ponytail-accounting-auto-update"

CHECK_ONLY=0
AUTO_MODE=0
FORCE=0
JSON_OUT=0
QUIET=0
TARGET="auto"
PROJECT_DIR=""
BRANCH=""
INSTALL_AUTO=0
UNINSTALL_AUTO=0
STATUS_AUTO=0
SCHEDULE="weekly"
SCHEDULE_TIME="09:00"

while [ $# -gt 0 ]; do
  case "$1" in
    --check|--check-only) CHECK_ONLY=1; shift ;;
    --auto|--non-interactive|-y) AUTO_MODE=1; shift ;;
    --force|-f) FORCE=1; shift ;;
    --json) JSON_OUT=1; shift ;;
    --quiet|-q) QUIET=1; shift ;;
    --target) TARGET="${2:-}"; shift 2 ;;
    --project-dir) PROJECT_DIR="${2:-}"; shift 2 ;;
    --branch) BRANCH="${2:-}"; shift 2 ;;
    --install-auto-update) INSTALL_AUTO=1; shift ;;
    --uninstall-auto-update) UNINSTALL_AUTO=1; shift ;;
    --auto-update-status) STATUS_AUTO=1; shift ;;
    --schedule) SCHEDULE="$(printf "%s" "${2:-}" | tr '[:upper:]' '[:lower:]')"; shift 2 ;;
    --time) SCHEDULE_TIME="${2:-}"; shift 2 ;;
    -h|--help)
      sed -n '2,28p' "$0" | sed 's/^# \{0,1\}//'
      exit 0
      ;;
    *) echo "Unknown option: $1" >&2; exit 1 ;;
  esac
done

case "$TARGET" in
  auto|antigravity|claude|codex|cursor|copilot|gemini|other-rules|project|all) ;;
  *) echo "Invalid --target: $TARGET" >&2; exit 1 ;;
esac

if [ "$AUTO_MODE" -eq 1 ]; then
  export GIT_TERMINAL_PROMPT=0
fi

log() {
  if [ "$QUIET" -eq 0 ] && [ "$JSON_OUT" -eq 0 ]; then
    printf "%s\n" "$1"
  fi
}

json_escape() {
  printf "%s" "$1" | sed 's/\\/\\\\/g; s/"/\\"/g; s/	/\\t/g' | tr '\n' ' '
}

emit_json_and_exit() {
  local code="$1"
  local status="$2"
  local method="${3:-none}"
  local agy_method="${4:-none}"
  local branch="${5:-}"
  local before_ver="${6:-unknown}"
  local local_ver="${7:-unknown}"
  local remote_ver="${8:-unknown}"
  local targets_csv="${9:-}"
  local err_msg="${10:-}"

  if [ "$JSON_OUT" -eq 1 ]; then
    local targets_json="[]"
    if [ -n "$targets_csv" ]; then
      targets_json="["
      local first=1
      local IFS=","
      for item in $targets_csv; do
        [ -z "$item" ] && continue
        if [ "$first" -eq 1 ]; then first=0; else targets_json="${targets_json},"; fi
        targets_json="${targets_json}\"$(json_escape "$item")\""
      done
      targets_json="${targets_json}]"
    fi
    if [ -n "$err_msg" ]; then
      printf '{"status":"error","error":"%s"}\n' "$(json_escape "$err_msg")"
    else
      printf '{"status":"%s","method":"%s","agyMethod":"%s","branch":"%s","beforeVersion":"%s","localVersion":"%s","remoteVersion":"%s","targets":%s}\n' \
        "$(json_escape "$status")" \
        "$(json_escape "$method")" \
        "$(json_escape "$agy_method")" \
        "$(json_escape "$branch")" \
        "$(json_escape "$before_ver")" \
        "$(json_escape "$local_ver")" \
        "$(json_escape "$remote_ver")" \
        "$targets_json"
    fi
  elif [ -n "$err_msg" ]; then
    printf "Error: %s\n" "$err_msg" >&2
  fi
  exit "$code"
}

resolve_src_dir() {
  local script_dir=""
  if [ -n "${BASH_SOURCE[0]:-}" ] && [ -f "${BASH_SOURCE[0]}" ]; then
    script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  fi
  if [ -n "$script_dir" ] && [ -f "$script_dir/AGENTS.md" ]; then
    printf "%s" "$script_dir"
  else
    printf "%s" "$INSTALL_CACHE"
  fi
}

get_local_version() {
  local dir="$1"
  local f ver
  for f in "$dir/.antigravity-plugin/plugin.json" "$dir/package.json" "$dir/.claude-plugin/plugin.json"; do
    if [ -f "$f" ]; then
      ver="$(sed -n 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$f" | head -n1)"
      if [ -n "$ver" ]; then
        printf "%s" "$ver"
        return 0
      fi
    fi
  done
  printf "unknown"
}

resolve_branch() {
  local requested="$1"
  local dir="$2"
  if [ -n "$requested" ]; then
    printf "%s" "$requested"
    return 0
  fi
  if command -v git >/dev/null 2>&1 && [ -d "$dir/.git" ]; then
    local upstream
    upstream="$(git -C "$dir" rev-parse --abbrev-ref --symbolic-full-name '@{u}' 2>/dev/null || true)"
    if [ -n "$upstream" ] && [ "${upstream#*/}" != "$upstream" ]; then
      printf "%s" "${upstream#*/}"
      return 0
    fi
    local cur
    cur="$(git -C "$dir" rev-parse --abbrev-ref HEAD 2>/dev/null || true)"
    if [ -n "$cur" ] && [ "$cur" != "HEAD" ]; then
      printf "%s" "$cur"
      return 0
    fi
  fi
  if command -v curl >/dev/null 2>&1; then
    local def
    def="$(curl -fsSL -H "User-Agent: ponytail-accounting-updater" "https://api.github.com/repos/${REPO_SLUG}" 2>/dev/null | sed -n 's/.*"default_branch"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n1 || true)"
    if [ -n "$def" ]; then
      printf "%s" "$def"
      return 0
    fi
  fi
  printf "main"
}

get_remote_version() {
  local branch="$1"
  if ! command -v curl >/dev/null 2>&1; then
    printf "unknown"
    return 0
  fi
  local url ver
  for url in \
    "https://raw.githubusercontent.com/${REPO_SLUG}/${branch}/.antigravity-plugin/plugin.json" \
    "https://raw.githubusercontent.com/${REPO_SLUG}/${branch}/package.json"; do
    ver="$(curl -fsSL "$url" 2>/dev/null | sed -n 's/.*"version"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' | head -n1 || true)"
    if [ -n "$ver" ]; then
      printf "%s" "$ver"
      return 0
    fi
  done
  printf "unknown"
}

agy_available() {
  command -v agy >/dev/null 2>&1
}

agy_has_plugin_update() {
  agy_available || return 1
  agy plugin --help 2>&1 | grep -Eq '^[[:space:]]*update([[:space:]]|$)'
}

agy_plugin_installed() {
  if [ -d "$HOME/.gemini/config/plugins/${PLUGIN_NAME}" ]; then
    return 0
  fi
  if agy_available; then
    if agy plugin list --json 2>/dev/null | grep -Fq "\"${PLUGIN_NAME}\""; then
      return 0
    fi
  fi
  return 1
}

run_agy_native_update() {
  local dir="$1"
  AGY_METHOD="none"
  agy_available || return 1

  if agy_has_plugin_update; then
    log "Using Antigravity built-in updater: agy plugin update ${PLUGIN_NAME}"
    if agy plugin update "${PLUGIN_NAME}" >/dev/null 2>&1; then
      AGY_METHOD="agy-plugin-update"
      return 0
    fi
    log "agy plugin update failed; falling back to local plugin refresh..."
  fi

  agy plugin validate "$dir" >/dev/null 2>&1 || true

  log "Refreshing plugin via Antigravity plugin manager: agy plugin install ${dir}"
  if agy plugin install "$dir" >/dev/null 2>&1; then
    AGY_METHOD="agy-plugin-install"
    return 0
  fi

  log "Re-staging via agy plugin uninstall + install..."
  agy plugin uninstall "${PLUGIN_NAME}" >/dev/null 2>&1 || true
  if agy plugin install "$dir" >/dev/null 2>&1; then
    AGY_METHOD="agy-plugin-reinstall"
    return 0
  fi
  return 1
}

# --- Explicit opt-in auto-update schedule management (crontab) ---
if [ "$STATUS_AUTO" -eq 1 ]; then
  if command -v crontab >/dev/null 2>&1 && crontab -l 2>/dev/null | grep -Fq "$CRON_TAG"; then
    log "Auto-update cron job is INSTALLED."
    emit_json_and_exit 0 "installed" "cron" "none" "" "" "" "" ""
  else
    log "Auto-update cron job is NOT installed (manual updates only)."
    emit_json_and_exit 0 "not-installed" "cron" "none" "" "" "" "" ""
  fi
fi

if [ "$UNINSTALL_AUTO" -eq 1 ]; then
  if command -v crontab >/dev/null 2>&1; then
    existing="$(crontab -l 2>/dev/null || true)"
    if printf "%s\n" "$existing" | grep -Fq "$CRON_TAG"; then
      printf "%s\n" "$existing" | grep -Fv "$CRON_TAG" | crontab -
      log "Removed opt-in auto-update cron entry."
      emit_json_and_exit 0 "uninstalled" "cron" "none" "" "" "" "" ""
    fi
  fi
  log "No auto-update cron entry was installed."
  emit_json_and_exit 0 "not-installed" "cron" "none" "" "" "" "" ""
fi

if [ "$INSTALL_AUTO" -eq 1 ]; then
  command -v crontab >/dev/null 2>&1 || emit_json_and_exit 1 "error" "cron" "none" "" "" "" "" "" "crontab is not available on this system"
  if ! printf "%s" "$SCHEDULE_TIME" | grep -Eq '^[0-2][0-9]:[0-5][0-9]$'; then
    emit_json_and_exit 1 "error" "cron" "none" "" "" "" "" "" "Invalid --time '${SCHEDULE_TIME}'. Use 24-hour HH:MM (e.g. 09:00)."
  fi
  hh="${SCHEDULE_TIME%:*}"
  mm="${SCHEDULE_TIME#*:}"
  # Strip leading zeros safely for cron fields
  hh="$((10#$hh))"
  mm="$((10#$mm))"
  [ "$hh" -le 23 ] || emit_json_and_exit 1 "error" "cron" "none" "" "" "" "" "" "Invalid hour in --time '${SCHEDULE_TIME}'."

  cron_expr=""
  case "$SCHEDULE" in
    daily) cron_expr="${mm} ${hh} * * *" ;;
    weekly) cron_expr="${mm} ${hh} * * 1" ;;
    *) emit_json_and_exit 1 "error" "cron" "none" "" "" "" "" "" "Invalid --schedule '${SCHEDULE}'. Use daily or weekly." ;;
  esac

  src_dir="$(resolve_src_dir)"
  script_self="${src_dir}/update.sh"
  [ -f "$script_self" ] || emit_json_and_exit 1 "error" "cron" "none" "" "" "" "" "" "update.sh not found at ${script_self}"

  cmd="bash \"${script_self}\" --auto --quiet --target ${TARGET}"
  [ -n "$BRANCH" ] && cmd="${cmd} --branch ${BRANCH}"
  [ -n "$PROJECT_DIR" ] && cmd="${cmd} --project-dir \"${PROJECT_DIR}\""
  entry="${cron_expr} ${cmd} ${CRON_TAG}"

  existing="$(crontab -l 2>/dev/null | grep -Fv "$CRON_TAG" || true)"
  if [ -n "$existing" ]; then
    printf "%s\n%s\n" "$existing" "$entry" | crontab -
  else
    printf "%s\n" "$entry" | crontab -
  fi
  log "Installed opt-in ${SCHEDULE} auto-update cron job at ${SCHEDULE_TIME}."
  log "Remove anytime with: bash \"${script_self}\" --uninstall-auto-update"
  emit_json_and_exit 0 "auto-update-installed" "cron" "none" "$BRANCH" "" "" "" ""
fi

# --- Standard explicit update / check ---
SRC_DIR="$(resolve_src_dir)"
BRANCH_NAME="$(resolve_branch "$BRANCH" "$SRC_DIR")"
BEFORE_VER="$(get_local_version "$SRC_DIR")"
METHOD="none"
AGY_METHOD="none"
CHANGED=0
UPDATE_PENDING=0
REMOTE_VER="unknown"

log "Ponytail Accounting (Canada) Updater [branch: ${BRANCH_NAME}, local: v${BEFORE_VER}]"

# Fast path: explicit --target antigravity when `agy plugin update` is available
if [ "$TARGET" = "antigravity" ] && [ "$CHECK_ONLY" -eq 0 ] && agy_has_plugin_update; then
  if run_agy_native_update "$SRC_DIR"; then
    AFTER_VER="$(get_local_version "$SRC_DIR")"
    log "Updated via Antigravity plugin manager (${AGY_METHOD})."
    emit_json_and_exit 0 "updated" "$AGY_METHOD" "$AGY_METHOD" "$BRANCH_NAME" "$BEFORE_VER" "$AFTER_VER" "$AFTER_VER" "antigravity:${AGY_METHOD}"
  fi
fi

if command -v git >/dev/null 2>&1 && [ -d "$SRC_DIR/.git" ]; then
  METHOD="git"
  dirty="$(git -C "$SRC_DIR" status --porcelain 2>/dev/null || true)"
  if [ -n "$dirty" ] && [ "$FORCE" -eq 0 ] && [ "$CHECK_ONLY" -eq 0 ]; then
    emit_json_and_exit 1 "error" "git" "none" "$BRANCH_NAME" "$BEFORE_VER" "$BEFORE_VER" "unknown" "" "Local repository at ${SRC_DIR} has uncommitted changes. Commit/stash or re-run with --force."
  fi

  local_sha="$(git -C "$SRC_DIR" rev-parse HEAD 2>/dev/null || true)"
  if ! git -C "$SRC_DIR" fetch --quiet origin "$BRANCH_NAME" 2>/dev/null; then
    emit_json_and_exit 1 "error" "git" "none" "$BRANCH_NAME" "$BEFORE_VER" "$BEFORE_VER" "unknown" "" "git fetch origin ${BRANCH_NAME} failed in ${SRC_DIR}"
  fi
  remote_sha="$(git -C "$SRC_DIR" rev-parse FETCH_HEAD 2>/dev/null || true)"

  if [ "$local_sha" != "$remote_sha" ]; then
    UPDATE_PENDING=1
    if [ "$CHECK_ONLY" -eq 0 ]; then
      if [ "$FORCE" -eq 1 ] && [ -n "$dirty" ]; then
        git -C "$SRC_DIR" reset --hard FETCH_HEAD >/dev/null 2>&1
      else
        if ! git -C "$SRC_DIR" pull --ff-only --quiet origin "$BRANCH_NAME" 2>/dev/null; then
          emit_json_and_exit 1 "error" "git" "none" "$BRANCH_NAME" "$BEFORE_VER" "$BEFORE_VER" "unknown" "" "git pull --ff-only failed in ${SRC_DIR} (branch diverged). Re-run with --force or resolve manually."
        fi
      fi
      CHANGED=1
      UPDATE_PENDING=0
    fi
  fi
else
  METHOD="archive"
  REMOTE_VER="$(get_remote_version "$BRANCH_NAME")"
  if [ "$REMOTE_VER" != "unknown" ] && [ "$BEFORE_VER" != "$REMOTE_VER" ]; then
    UPDATE_PENDING=1
  fi

  if [ "$CHECK_ONLY" -eq 0 ] && { [ "$UPDATE_PENDING" -eq 1 ] || [ "$BEFORE_VER" = "unknown" ] || [ "$FORCE" -eq 1 ]; }; then
    command -v curl >/dev/null 2>&1 || emit_json_and_exit 1 "error" "archive" "none" "$BRANCH_NAME" "$BEFORE_VER" "$BEFORE_VER" "$REMOTE_VER" "" "curl is required to download updates when git is unavailable"
    TMP_DIR="$(mktemp -d)"
    trap 'rm -rf "${TMP_DIR:-}"' EXIT
    archive_url="${REPO_URL}/archive/refs/heads/${BRANCH_NAME}.tar.gz"
    log "Downloading ${REPO_SLUG} (${BRANCH_NAME}) archive..."
    curl -fsSL "$archive_url" -o "$TMP_DIR/repo.tar.gz"
    tar -xzf "$TMP_DIR/repo.tar.gz" -C "$TMP_DIR"
    extracted="$(find "$TMP_DIR" -mindepth 1 -maxdepth 1 -type d | head -n1)"
    [ -n "$extracted" ] || emit_json_and_exit 1 "error" "archive" "none" "$BRANCH_NAME" "$BEFORE_VER" "$BEFORE_VER" "$REMOTE_VER" "" "Downloaded archive was empty"
    mkdir -p "$(dirname "$SRC_DIR")"
    rm -rf "$SRC_DIR"
    mv "$extracted" "$SRC_DIR"
    CHANGED=1
    UPDATE_PENDING=0
  fi
fi

AFTER_VER="$(get_local_version "$SRC_DIR")"

if [ "$CHECK_ONLY" -eq 1 ]; then
  if [ "$UPDATE_PENDING" -eq 1 ]; then
    [ "$REMOTE_VER" = "unknown" ] && REMOTE_VER="$(get_remote_version "$BRANCH_NAME")"
    log "Update available on '${BRANCH_NAME}' (local: v${BEFORE_VER}, remote: v${REMOTE_VER})."
    emit_json_and_exit 10 "update-available" "$METHOD" "none" "$BRANCH_NAME" "$BEFORE_VER" "$BEFORE_VER" "$REMOTE_VER" ""
  else
    log "Already up to date (v${BEFORE_VER} on '${BRANCH_NAME}')."
    emit_json_and_exit 0 "up-to-date" "$METHOD" "none" "$BRANCH_NAME" "$BEFORE_VER" "$BEFORE_VER" "$BEFORE_VER" ""
  fi
fi

# Determine targets to refresh
TARGETS_LIST=""
add_target() {
  if [ -z "$TARGETS_LIST" ]; then TARGETS_LIST="$1"; else TARGETS_LIST="${TARGETS_LIST} $1"; fi
}

if [ "$TARGET" = "all" ]; then
  TARGETS_LIST="antigravity claude codex cursor copilot gemini other-rules"
elif [ "$TARGET" != "auto" ]; then
  TARGETS_LIST="$TARGET"
else
  if agy_plugin_installed || [ -f "$HOME/.agents/rules/ponytail-ca.md" ]; then add_target "antigravity"; fi
  CLAUDE_DIR="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
  [ -d "$CLAUDE_DIR/skills/ponytail-ca" ] && add_target "claude"
  [ -f "$HOME/.codex/AGENTS.md" ] && add_target "codex"
  if [ -d "$HOME/.cursor/skills/ponytail-ca" ] || [ -f "$HOME/.cursor/hooks.json" ]; then add_target "cursor"; fi
  [ -d "$HOME/.copilot/skills/ponytail-ca" ] && add_target "copilot"
  [ -d "$HOME/.gemini/skills/ponytail-ca" ] && add_target "gemini"
  if [ -f "$HOME/.cline/rules/ponytail-ca.md" ] || [ -f "$HOME/.kiro/steering/ponytail-ca.md" ]; then add_target "other-rules"; fi
  [ -n "$PROJECT_DIR" ] && add_target "project"
fi

SYNCED_CSV=""
add_synced() {
  if [ -z "$SYNCED_CSV" ]; then SYNCED_CSV="$1"; else SYNCED_CSV="${SYNCED_CSV},$1"; fi
}

if [ "$CHANGED" -eq 1 ] || [ "$FORCE" -eq 1 ] || [ "$TARGET" != "auto" ]; then
  for t in $TARGETS_LIST; do
    if [ "$t" = "antigravity" ]; then
      used_agy=0
      if agy_available; then
        if run_agy_native_update "$SRC_DIR"; then
          used_agy=1
          add_synced "antigravity:${AGY_METHOD}"
        else
          emit_json_and_exit 1 "error" "$METHOD" "$AGY_METHOD" "$BRANCH_NAME" "$BEFORE_VER" "$AFTER_VER" "$REMOTE_VER" "$SYNCED_CSV" "Antigravity plugin manager failed to update ${PLUGIN_NAME}"
        fi
      fi
      if { [ "$used_agy" -eq 0 ] || [ -f "$HOME/.agents/rules/ponytail-ca.md" ]; } && [ -f "$SRC_DIR/install.sh" ]; then
        bash "$SRC_DIR/install.sh" --target antigravity --non-interactive >/dev/null 2>&1 || true
        add_synced "antigravity:rules"
      fi
      continue
    fi

    if [ -f "$SRC_DIR/install.sh" ]; then
      if [ "$t" = "project" ] && [ -n "$PROJECT_DIR" ]; then
        bash "$SRC_DIR/install.sh" --target project --project-dir "$PROJECT_DIR" --non-interactive >/dev/null
      else
        bash "$SRC_DIR/install.sh" --target "$t" --non-interactive >/dev/null
      fi
      add_synced "$t"
    fi
  done
fi

STATUS="up-to-date"
if [ "$CHANGED" -eq 1 ]; then
  STATUS="updated"
elif [ "$FORCE" -eq 1 ] || [ -n "$SYNCED_CSV" ]; then
  STATUS="refreshed"
fi

if [ "$STATUS" = "up-to-date" ]; then
  log "Already up to date (v${AFTER_VER})."
else
  log "Ponytail Accounting (Canada) ${STATUS} (v${BEFORE_VER} -> v${AFTER_VER})."
  [ -n "$SYNCED_CSV" ] && log "Synced targets: ${SYNCED_CSV}"
fi

emit_json_and_exit 0 "$STATUS" "$METHOD" "$AGY_METHOD" "$BRANCH_NAME" "$BEFORE_VER" "$AFTER_VER" "$AFTER_VER" "$SYNCED_CSV"
