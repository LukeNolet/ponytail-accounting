#!/usr/bin/env node
// ponytail-accounting — UserPromptSubmit hook to track active Canadian accounting mode
// Handles /ponytail-ca [lite|full|ultra|off|default <mode>|province <XX>|entity <type>]

const {
  PROVINCE_NAMES,
  ENTITY_LABELS,
  getDefaultMode,
  isDeactivationCommand,
  writeDefaultMode,
  writeDefaultProvince,
  writeDefaultEntity,
} = require('./ponytail-ca-config');
const {
  clearMode,
  cursorRuleNotice,
  cursorRulePath,
  isCodex,
  isCursor,
  isQoder,
  readMode,
  setMode,
  writeHookOutput,
} = require('./ponytail-ca-runtime');
const { getPonytailInstructions } = require('./ponytail-ca-instructions');

let input = '';
let done = false;

function finish() {
  if (done) return;
  done = true;
  try {
    const data = JSON.parse(input.replace(/^\uFEFF/, ''));
    const rawPrompt = (data.prompt || '').trim();
    const prompt = rawPrompt.toLowerCase();

    if (isCursor && (/^[/@$](ponytail-ca|ponytail-accounting:ponytail-ca)/.test(prompt) || isDeactivationCommand(prompt))) {
      const rule = cursorRulePath();
      if (rule) {
        writeHookOutput('UserPromptSubmit', readMode() || 'off', cursorRuleNotice(rule));
        return;
      }
    }

    let modeSwitched = false;
    let deactivated = false;
    let notice = '';

    if (/^[/@$](ponytail-ca|ponytail-accounting:ponytail-ca)(\s|$)/.test(prompt)) {
      const parts = rawPrompt.split(/\s+/);
      const cmd = parts[0].toLowerCase().replace(/^[@$]/, '/');
      const arg = (parts[1] || '').toLowerCase();
      const rest = parts.slice(2).join(' ').trim();

      let mode = null;
      let isReportOnly = false;

      if (cmd === '/ponytail-ca' || cmd === '/ponytail-accounting:ponytail-ca') {
        if (arg === 'default') {
          const dmode = (parts[2] || '').toLowerCase();
          if (dmode === 'off' || dmode === 'lite' || dmode === 'full' || dmode === 'ultra') {
            writeDefaultMode(dmode);
            notice = 'PONYTAIL-CA DEFAULT SET — new sessions start in ' + dmode + '.';
            if (!isQoder) writeHookOutput('UserPromptSubmit', dmode, notice);
          } else {
            notice = 'PONYTAIL-CA: unknown default mode "' + dmode + '". Use off, lite, full, or ultra.';
            if (!isQoder) writeHookOutput('UserPromptSubmit', readMode() || 'off', notice);
          }
          if (!isQoder) return;
        } else if (arg === 'province') {
          const saved = writeDefaultProvince(rest);
          if (saved === '') {
            notice = 'PONYTAIL-CA PROVINCE CLEARED — applies across all of Canada.';
          } else if (saved) {
            notice = 'PONYTAIL-CA PROVINCE SET — default home province: ' + saved + ' (' + PROVINCE_NAMES[saved] + ').';
          } else {
            notice = 'PONYTAIL-CA: unknown province "' + rest + '". Use AB, BC, MB, NB, NL, NS, NT, NU, ON, PE, QC, SK, YT, or clear.';
          }
          if (!isQoder) {
            writeHookOutput('UserPromptSubmit', readMode() || 'off', notice);
            return;
          }
        } else if (arg === 'entity') {
          const saved = writeDefaultEntity(rest);
          if (saved === '') {
            notice = 'PONYTAIL-CA ENTITY CLEARED — asks or infers per task.';
          } else if (saved) {
            notice = 'PONYTAIL-CA ENTITY SET — default entity: ' + ENTITY_LABELS[saved] + '.';
          } else {
            notice = 'PONYTAIL-CA: unknown entity "' + rest + '". Use sole-prop, ccpc, partnership, npo, or clear.';
          }
          if (!isQoder) {
            writeHookOutput('UserPromptSubmit', readMode() || 'off', notice);
            return;
          }
        } else if (arg === 'lite') mode = 'lite';
        else if (arg === 'full') mode = 'full';
        else if (arg === 'ultra') mode = 'ultra';
        else if (arg === 'off') mode = 'off';
        else if (arg === '') {
          const live = readMode();
          if (live && live !== 'off') {
            isReportOnly = true;
            mode = live;
          } else {
            mode = getDefaultMode() === 'off' ? 'full' : getDefaultMode();
          }
        }
      }

      if (isReportOnly) {
        if (!isQoder) {
          writeHookOutput(
            'UserPromptSubmit',
            mode,
            'PONYTAIL-CA ACCOUNTING MODE ACTIVE — level: ' + mode,
          );
        }
      } else if (mode && mode !== 'off') {
        setMode(mode);
        modeSwitched = true;
        if (!isQoder) {
          const header = 'PONYTAIL-CA ACCOUNTING MODE CHANGED — level: ' + mode;
          writeHookOutput(
            'UserPromptSubmit',
            mode,
            (isCodex || isCursor) ? header + '\n\n' + getPonytailInstructions(mode) : header,
          );
        }
      } else if (mode === 'off') {
        if (isQoder) setMode('off');
        else clearMode();

        deactivated = true;
        writeHookOutput('UserPromptSubmit', 'off', 'PONYTAIL-CA ACCOUNTING MODE OFF');
      }
    }

    if (!modeSwitched && !deactivated && isDeactivationCommand(prompt)) {
      if (isQoder) setMode('off');
      else clearMode();

      deactivated = true;
      writeHookOutput('UserPromptSubmit', 'off', 'PONYTAIL-CA ACCOUNTING MODE OFF');
    }

    if (isQoder && !deactivated) {
      let currentMode = readMode();
      if (!currentMode) {
        currentMode = getDefaultMode();
        if (currentMode !== 'off') {
          try { setMode(currentMode); } catch (e) {}
        }
      }
      if (currentMode && currentMode !== 'off') {
        const header = (notice ? notice + '\n\n' : '') + (modeSwitched
          ? 'PONYTAIL-CA ACCOUNTING MODE CHANGED — level: ' + currentMode + '\n\n'
          : '');
        writeHookOutput('UserPromptSubmit', currentMode, header + getPonytailInstructions(currentMode));
      } else if (notice) {
        writeHookOutput('UserPromptSubmit', currentMode || 'off', notice);
      }
    }
  } catch (e) {}
}

process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => { input += chunk; });
process.stdin.on('end', () => { finish(); process.exit(0); });
process.stdin.on('error', () => { finish(); process.exit(0); });
setTimeout(() => { finish(); process.exit(0); }, 1000);
