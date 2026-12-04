import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const {
  DEFAULT_MODE,
  RUNTIME_MODES,
  PROVINCE_NAMES,
  ENTITY_LABELS,
  getDefaultMode,
  getDefaultProvince,
  getDefaultEntity,
  getQuietStartup,
  getHideStatus,
  normalizeMode,
  normalizePersistedMode,
  isDeactivationCommand,
  writeDefaultMode,
  writeDefaultProvince,
  writeDefaultEntity,
} = require("../hooks/ponytail-ca-config.js");
const { getPonytailInstructions, filterSkillBodyForMode } = require("../hooks/ponytail-ca-instructions.js");

export { filterSkillBodyForMode, writeDefaultMode, writeDefaultProvince, writeDefaultEntity };
export const readDefaultMode = getDefaultMode;
export const readQuietStartup = getQuietStartup;

const RUNTIME_MODE_LIST = RUNTIME_MODES.join("|");
const COMMAND_DESCRIPTION = `Set Canadian accounting mode: ${RUNTIME_MODE_LIST}. Commands: status, default <mode>, province <XX|clear>, entity <sole-prop|ccpc|partnership|npo|clear>`;

export function completePonytailArgs(prefix) {
  const typed = String(prefix || "").trimStart();
  const values = [
    ...RUNTIME_MODES,
    "status",
    ...RUNTIME_MODES.map((m) => `default ${m}`),
    ...Object.keys(PROVINCE_NAMES).map((p) => `province ${p}`),
    "province clear",
    ...Object.keys(ENTITY_LABELS).map((e) => `entity ${e}`),
    "entity clear",
  ].filter((v) => v.toLowerCase().startsWith(typed.toLowerCase()));
  return values.length ? values.map((value) => ({ value, label: value })) : null;
}

export function resolveSessionMode(entries, fallbackMode = DEFAULT_MODE) {
  const fallback = normalizePersistedMode(fallbackMode) || DEFAULT_MODE;
  if (!Array.isArray(entries)) return fallback;

  for (let i = entries.length - 1; i >= 0; i -= 1) {
    const entry = entries[i];
    if (entry?.type !== "custom" || entry?.customType !== "ponytail-ca-mode") continue;

    const mode = normalizePersistedMode(entry?.data?.mode);
    if (mode) return mode;
  }

  return fallback;
}

export function parsePonytailCommand(text, defaultMode = DEFAULT_MODE, currentMode = null) {
  const fallback = normalizePersistedMode(defaultMode) || DEFAULT_MODE;
  const trimmed = String(text || "").trim();
  const normalizedText = trimmed.toLowerCase();

  if (!normalizedText) {
    if (currentMode && currentMode !== "off") return { type: "status" };
    return { type: "set-mode", mode: fallback === "off" ? "full" : fallback };
  }

  const parts = trimmed.split(/\s+/);
  const primary = parts[0].toLowerCase();
  const rest = parts.slice(1).join(" ");

  if (primary === "status") return { type: "status" };

  if (primary === "default") {
    const mode = normalizeMode(rest);
    return mode ? { type: "set-default", mode } : { type: "invalid", reason: "invalid-default-mode" };
  }

  if (primary === "province") {
    return rest ? { type: "set-province", value: rest } : { type: "invalid", reason: "missing-province" };
  }

  if (primary === "entity") {
    return rest ? { type: "set-entity", value: rest } : { type: "invalid", reason: "missing-entity" };
  }

  const mode = normalizeMode(primary);
  return mode ? { type: "set-mode", mode } : { type: "invalid", reason: "invalid-mode", mode: primary };
}

export default function ponytailAccountingExtension(pi) {
  let currentMode = DEFAULT_MODE;
  let configuredDefaultMode = getDefaultMode();
  let hideStatus = getHideStatus();
  let isActive = false;
  let lastCtx = null;

  function syncStatus(ctx) {
    if (ctx) lastCtx = ctx;
    const c = ctx || lastCtx;
    if (hideStatus) return;
    if (!c?.ui?.setStatus) return;
    let theme;
    try { theme = c.ui.theme; if (!theme?.fg) return; } catch { return; }
    if (currentMode === "off") {
      c.ui.setStatus("ponytail-ca", undefined);
      return;
    }
    const levelIcons = { lite: "🍁", full: "📊", ultra: "🔎" };
    const icon = levelIcons[currentMode] || "";
    const prov = getDefaultProvince();
    const label = currentMode.toUpperCase() + (prov ? `/${prov}` : "");
    const indicator = isActive ? theme.fg("accent", "●") : theme.fg("dim", "○");
    c.ui.setStatus("ponytail-ca", indicator + " 🍁 " + theme.fg("muted", "ponytail-ca: ") + theme.fg("text", icon + " " + label));
  }

  const setMode = (mode, ctx) => {
    const normalized = normalizePersistedMode(mode);
    if (!normalized) return;

    currentMode = normalized;
    pi.appendEntry("ponytail-ca-mode", { mode: normalized });
    syncStatus(ctx);
    ctx?.ui?.notify?.(`Ponytail Accounting (CA) mode set to ${normalized}.`, "info");
  };

  const sendAlias = (skillName, args, ctx) => {
    const normalized = String(args || "").trim();
    const message = normalized ? `${skillName} ${normalized}` : skillName;

    if (ctx?.isIdle?.() === false) {
      pi.sendUserMessage(message, { expandPromptTemplates: true, deliverAs: "followUp" });
      ctx?.ui?.notify?.(`${skillName} queued as follow-up.`, "info");
      return;
    }

    pi.sendUserMessage(message, { expandPromptTemplates: true });
  };

  pi.registerCommand("ponytail-ca", {
    description: COMMAND_DESCRIPTION,
    getArgumentCompletions: (prefix) => completePonytailArgs(prefix),
    handler: async (args, ctx) => {
      const parsed = parsePonytailCommand(args, configuredDefaultMode, currentMode);

      if (parsed.type === "status") {
        const prov = getDefaultProvince() || "all Canada";
        const ent = getDefaultEntity() || "any";
        ctx?.ui?.notify?.(`Ponytail-CA: ${currentMode} • default ${configuredDefaultMode} • province ${prov} • entity ${ent}`, "info");
        return;
      }

      if (parsed.type === "set-default") {
        try {
          const written = writeDefaultMode(parsed.mode);
          if (written) {
            configuredDefaultMode = getDefaultMode();
            const message = configuredDefaultMode === written
              ? `Default Ponytail-CA mode set to ${written}.`
              : `Saved default ${written}, but env override keeps default at ${configuredDefaultMode}.`;
            ctx?.ui?.notify?.(message, "info");
          }
        } catch (e) {
          ctx?.ui?.notify?.(`Failed to save default mode: ${e.message}`, "error");
        }
        return;
      }

      if (parsed.type === "set-province") {
        const saved = writeDefaultProvince(parsed.value);
        if (saved === null) {
          ctx?.ui?.notify?.("Unknown Canadian province/territory code.", "warning");
        } else {
          syncStatus(ctx);
          ctx?.ui?.notify?.(saved ? `Default province set to ${saved}.` : "Default province cleared (all of Canada).", "info");
        }
        return;
      }

      if (parsed.type === "set-entity") {
        const saved = writeDefaultEntity(parsed.value);
        if (saved === null) {
          ctx?.ui?.notify?.("Unknown entity. Use sole-prop, ccpc, partnership, npo, or clear.", "warning");
        } else {
          ctx?.ui?.notify?.(saved ? `Default entity set to ${saved}.` : "Default entity cleared.", "info");
        }
        return;
      }

      if (parsed.type === "set-mode") {
        setMode(parsed.mode, ctx);
        return;
      }

      ctx?.ui?.notify?.("Unknown or unsupported /ponytail-ca argument.", "warning");
    },
  });

  for (const name of ["ponytail-ca-review", "ponytail-ca-audit", "ponytail-ca-open", "ponytail-ca-rates", "ponytail-ca-help"]) {
    pi.registerCommand(name, {
      description: `Run /skill:${name}`,
      handler: (args, ctx) => sendAlias(`/skill:${name}`, args, ctx),
    });
  }

  pi.on("input", async (event, ctx) => {
    if (event?.source === "extension") return;

    const text = String(event?.text || "");
    if (currentMode !== "off" && isDeactivationCommand(text)) {
      setMode("off", ctx);
    }
  });

  const restoreSessionMode = (ctx) => {
    const entries = ctx?.sessionManager?.getBranch?.() || ctx?.sessionManager?.getEntries?.() || [];
    currentMode = resolveSessionMode(entries, configuredDefaultMode);
    syncStatus(ctx);
  };

  pi.on("session_start", async (_event, ctx) => {
    configuredDefaultMode = getDefaultMode();
    hideStatus = getHideStatus();
    restoreSessionMode(ctx);
    if (!getQuietStartup()) {
      ctx?.ui?.notify?.(`Ponytail Accounting (CA) loaded: ${currentMode}`, "info");
    }
  });

  for (const eventName of ["session_tree", "session_switch", "session_branch"]) {
    pi.on(eventName, async (_event, ctx) => {
      restoreSessionMode(ctx);
    });
  }

  pi.on("agent_start", async (_event, ctx) => {
    isActive = true;
    syncStatus(ctx);
  });

  pi.on("agent_end", async (_event, ctx) => {
    isActive = false;
    syncStatus(ctx);
  });

  pi.on("before_agent_start", async (event) => {
    if (!currentMode || currentMode === "off") {
      if (event?.systemPromptOptions?.sections) delete event.systemPromptOptions.sections["ponytail-ca"];
      return;
    }
    const instructions = getPonytailInstructions(currentMode);
    const sections = event?.systemPromptOptions?.sections;
    if (sections && typeof sections === "object") {
      sections["ponytail-ca"] = instructions;
      return;
    }
    if (Array.isArray(event?.systemPrompt)) {
      return { systemPrompt: [...event.systemPrompt, instructions] };
    }
    const base = event?.systemPrompt ? `${event.systemPrompt}\n\n` : "";
    return { systemPrompt: `${base}${instructions}` };
  });
}
