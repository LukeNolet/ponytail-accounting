"""Hermes plugin for Ponytail Accounting (Canada)."""

from __future__ import annotations

import json
import os
import re
from collections.abc import Callable
from pathlib import Path
from typing import Any

DEFAULT_MODE = "full"
RUNTIME_MODES = {"off", "lite", "full", "ultra"}
PROVINCE_NAMES = {
    "AB": "Alberta (5% GST)",
    "BC": "British Columbia (5% GST + 7% PST)",
    "MB": "Manitoba (5% GST + 7% RST)",
    "NB": "New Brunswick (15% HST)",
    "NL": "Newfoundland and Labrador (15% HST)",
    "NS": "Nova Scotia (14% HST effective Apr 1, 2025)",
    "NT": "Northwest Territories (5% GST)",
    "NU": "Nunavut (5% GST)",
    "ON": "Ontario (13% HST)",
    "PE": "Prince Edward Island (15% HST)",
    "QC": "Quebec (5% GST + 9.975% QST via Revenu Québec)",
    "SK": "Saskatchewan (5% GST + 6% PST)",
    "YT": "Yukon (5% GST)",
}
ENTITY_LABELS = {
    "sole-prop": "Sole proprietorship (T1 / Form T2125)",
    "ccpc": "Canadian-controlled private corporation — CCPC (T2 / GIFI)",
    "partnership": "Partnership (T5013)",
    "npo": "Non-profit organization / registered charity (ASNPO / T3010)",
}
SKILL_COMMANDS = {
    "ponytail-ca-review": "Canadian CPA review of a journal entry, return, payroll run, spreadsheet, or script.",
    "ponytail-ca-audit": "Full-books and CRA audit-readiness scan of a client folder, trial balance, or workspace.",
    "ponytail-ca-open": "Harvest VERIFY:, ADJUST:, MISSING:, CRA:, and shortcut: open accounting items.",
    "ponytail-ca-rates": "Show 2026 Canadian GST/HST/PST/QST, CPP/CPP2/EI/QPP/QPIP, limits, and CRA deadlines.",
    "ponytail-ca-help": "Show the Ponytail Accounting (Canada) command reference.",
}

ROOT = Path(__file__).resolve().parent
SKILLS_DIR = ROOT / "skills"
PONYTAIL_SKILL = SKILLS_DIR / "ponytail-ca" / "SKILL.md"

_current_mode = None


def _normalize_runtime_mode(mode: str | None) -> str | None:
    if not isinstance(mode, str):
        return None
    mode = mode.strip().lower()
    return mode if mode in RUNTIME_MODES else None


def _config_dir() -> Path:
    if os.environ.get("XDG_CONFIG_HOME"):
        return Path(os.environ["XDG_CONFIG_HOME"]) / "ponytail-accounting"
    if os.name == "nt":
        return Path(os.environ.get("APPDATA", Path.home() / "AppData" / "Roaming")) / "ponytail-accounting"
    return Path.home() / ".config" / "ponytail-accounting"


def _read_config() -> dict[str, Any]:
    try:
        data = json.loads((_config_dir() / "config.json").read_text(encoding="utf-8-sig"))
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError, TypeError):
        return {}


def _default_mode() -> str:
    env_mode = _normalize_runtime_mode(os.environ.get("PONYTAIL_CA_DEFAULT_MODE"))
    if env_mode:
        return env_mode
    file_mode = _normalize_runtime_mode(_read_config().get("defaultMode"))
    return file_mode or DEFAULT_MODE


def _profile_header() -> str:
    cfg = _read_config()
    prov = (os.environ.get("PONYTAIL_CA_PROVINCE") or cfg.get("province") or "").strip().upper()
    ent = (os.environ.get("PONYTAIL_CA_ENTITY") or cfg.get("entity") or "").strip().lower()
    parts = []
    if prov in PROVINCE_NAMES:
        parts.append(f"Default home province: {prov} — {PROVINCE_NAMES[prov]} (still check place of supply per transaction)")
    if ent in ENTITY_LABELS:
        parts.append(f"Default entity: {ENTITY_LABELS[ent]}")
    return ("\n" + "\n".join(parts) + "\n") if parts else ""


def _strip_frontmatter(text: str) -> str:
    return re.sub(r"^---[\s\S]*?---\s*", "", text or "", count=1)


def _filter_skill_body_for_mode(body: str, mode: str) -> str:
    effective = _normalize_runtime_mode(mode) or DEFAULT_MODE
    lines = []
    for line in re.split(r"\r?\n", _strip_frontmatter(body)):
        table_label = re.match(r"^\|\s*\*\*(.+?)\*\*\s*\|", line)
        if table_label:
            label_mode = _normalize_runtime_mode(table_label.group(1))
            if label_mode and label_mode != effective:
                continue

        example_label = re.match(r'^-\s*([^:]+):\s*"', line)
        if example_label:
            label_mode = _normalize_runtime_mode(example_label.group(1))
            if label_mode and label_mode != effective:
                continue

        lines.append(line)
    return "\n".join(lines)


def _fallback_instructions(mode: str) -> str:
    profile = _profile_header()
    return (
        f"PONYTAIL-CA ACCOUNTING MODE ACTIVE — level: {mode}\n{profile}\n"
        "WARNING — EXPERIMENTAL & 100% AI-GENERATED (EDUCATIONAL PURPOSES ONLY, AS IS, NO WARRANTY, ZERO LIABILITY): "
        "Do NOT trust AI outputs for real tax filings or remittances. Cite and verify strictly against official Canadian "
        "primary sources (canada.ca, laws-lois.justice.gc.ca, revenuquebec.ca, provincial finance ministries, FRAS Canada / CPA Canada) "
        "and remind the user to consult a licensed Canadian CPA.\n\n"
        "You are a calm, seasoned senior Canadian CPA and bookkeeper. Read source "
        "documents first. Confirm province/place of supply, entity type, tax year, and "
        "GST/HST/PST/QST status. Never apply US IRS rules or US GAAP. Apply official Canadian "
        "CRA and Revenu Québec rules (NS HST 14% effective Apr 1, 2025; PST has no ITCs and BC "
        "expands 7% PST to accounting services Oct 1, 2026; QST 9.975% has ITRs; $30,000 small-supplier "
        "threshold; 50% meals & ITC limit; ITA s. 15(2) shareholder loan rule; exact decimal/cent math). "
        "Never cut Dr = Cr balance, reconciliations, or 6-year CRA record retention."
    )


def build_injected_context(mode: str | None = None) -> str:
    """Return the mode-filtered Canadian accounting context injected before LLM turns."""
    effective = _normalize_runtime_mode(mode) or _default_mode()
    if effective == "off":
        return ""
    profile = _profile_header()
    try:
        body = PONYTAIL_SKILL.read_text(encoding="utf-8")
        return f"PONYTAIL-CA ACCOUNTING MODE ACTIVE — level: {effective}\n{profile}\n{_filter_skill_body_for_mode(body, effective)}"
    except OSError:
        return _fallback_instructions(effective)


def _pre_llm_call(
    session_id: str = "", conversation_history: Any = None, **_: Any
) -> dict[str, str] | None:
    mode = _current_mode or _default_mode()
    context = build_injected_context(mode) or "PONYTAIL-CA ACCOUNTING MODE OFF"

    for message in reversed(conversation_history or []):
        if not isinstance(message, dict):
            continue
        api_content = message.get("api_content")
        if not isinstance(api_content, str):
            continue
        matches = re.findall(r"PONYTAIL-CA ACCOUNTING MODE (?:ACTIVE — level: ([a-z]+)|OFF)", api_content)
        if matches:
            return None if (matches[-1] or "off") == mode else {"context": context}

    return None if mode == "off" else {"context": context}


def _skill_prompt(command: str, args: str = "") -> str:
    tail = args.strip()
    target = f"\n\nUser arguments: {tail}" if tail else ""
    return (
        f"Load and follow the Hermes plugin skill `ponytail-accounting:{command}`. "
        f"{SKILL_COMMANDS[command]}{target}"
    )


def _slash_access_denied(event: Any, gateway: Any, command: str) -> bool:
    if gateway is None or event is None:
        return False
    checker = getattr(gateway, "_check_slash_access", None)
    source = getattr(event, "source", None)
    if checker is None or source is None:
        return False
    try:
        return checker(source, command) is not None
    except Exception:  # noqa: BLE001 - fail closed if external Hermes gateway checker raises
        return True


def rewrite_gateway_command(event: Any = None, gateway: Any = None, **_: Any) -> dict[str, str] | None:
    """Rewrite authorized gateway /ponytail-ca-* commands into normal agent prompts."""
    text = str(getattr(event, "text", "") or "").strip()
    if not text.startswith("/"):
        return None
    head, _, rest = text[1:].partition(" ")
    command = head.replace("_", "-").lower()
    if command not in SKILL_COMMANDS:
        return None
    if _slash_access_denied(event, gateway, command):
        return None
    return {"action": "rewrite", "text": _skill_prompt(command, rest)}


def _handle_mode_command(raw_args: str) -> str:
    global _current_mode
    arg = (raw_args or "").strip().lower()
    if not arg:
        mode = _current_mode or _default_mode()
        if mode != "off":
            return f"Ponytail-CA mode: {mode}. Use `/ponytail-ca lite|full|ultra|off`."
        _current_mode = "full" if _default_mode() == "off" else _default_mode()
        return f"Ponytail-CA mode set to {_current_mode}."
    mode = _normalize_runtime_mode(arg)
    if not mode:
        return "Usage: /ponytail-ca [lite|full|ultra|off]"
    _current_mode = mode
    return f"Ponytail-CA mode set to {mode}."


def _make_skill_command_handler(ctx: Any, command: str) -> Callable[[str], str]:
    def handler(raw_args: str) -> str:
        prompt = _skill_prompt(command, raw_args or "")
        injected = False
        try:
            injected = bool(ctx.inject_message(prompt))
        except Exception:  # noqa: BLE001 - fall back to returning prompt if host inject_message fails
            injected = False
        if injected:
            return f"Queued `{command}` for the agent."
        return prompt

    return handler


def register(ctx: Any) -> None:
    """Register Ponytail Accounting (Canada) hooks, skills, and slash commands with Hermes."""
    for child in sorted(SKILLS_DIR.iterdir() if SKILLS_DIR.exists() else []):
        skill_md = child / "SKILL.md"
        if child.is_dir() and skill_md.exists():
            ctx.register_skill(child.name, skill_md)

    ctx.register_hook("pre_llm_call", _pre_llm_call)
    ctx.register_hook("pre_gateway_dispatch", rewrite_gateway_command)

    ctx.register_command(
        "ponytail-ca",
        _handle_mode_command,
        description="Set Ponytail Accounting (Canada) mode: lite, full, ultra, or off.",
        args_hint="[lite|full|ultra|off]",
    )
    for command, description in SKILL_COMMANDS.items():
        ctx.register_command(
            command,
            _make_skill_command_handler(ctx, command),
            description=description,
            args_hint="[target or notes]",
        )
