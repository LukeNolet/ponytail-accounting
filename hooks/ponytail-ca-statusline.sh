#!/usr/bin/env bash
# CLAUDE_CONFIG_DIR overrides ~/.claude, matching where hooks write the flag
flag="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/.ponytail-ca-active"
[ -f "$flag" ] || exit 0

mode=$(head -n1 "$flag" | tr -d '[:space:]')

color=108
[ "$mode" = "ultra" ] && color=173

if [ -z "$mode" ] || [ "$mode" = "full" ]; then
    printf '\033[38;5;%sm[PONYTAIL-CA]\033[0m' "$color"
else
    printf '\033[38;5;%sm[PONYTAIL-CA:%s]\033[0m' "$color" "$(printf '%s' "$mode" | tr '[:lower:]' '[:upper:]')"
fi
