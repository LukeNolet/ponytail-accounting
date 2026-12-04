#!/usr/bin/env node
// ponytail-accounting — SessionStart activation hook (Claude Code, Codex, Copilot,
// CodeBuddy, and Cursor sessionStart)

const fs = require('fs');
const path = require('path');
const { getDefaultMode, getClaudeDir, isShellSafe } = require('./ponytail-ca-config');
const { getPonytailInstructions } = require('./ponytail-ca-instructions');
const {
  clearMode,
  cursorRuleNotice,
  cursorRulePath,
  isCodeBuddy,
  isCodex,
  isCopilot,
  isCursor,
  readMode,
  setMode,
  writeHookOutput,
} = require('./ponytail-ca-runtime');

const claudeDir = getClaudeDir();
const settingsPath = path.join(claudeDir, 'settings.json');

function activate(mode) {
  if (mode === 'off') {
    clearMode();
    process.exit(0);
  }

  if (isCursor) {
    const rule = cursorRulePath();
    if (rule) {
      try {
        writeHookOutput('SessionStart', mode, cursorRuleNotice(rule));
      } catch (e) {}
      process.exit(0);
    }
  }

  try {
    setMode(mode);
  } catch (e) {}

  let output = getPonytailInstructions(mode);

  // Detect missing statusline config in native Claude Code — nudge at most once.
  if (!isCodex && !isCopilot && !isCursor && !isCodeBuddy) try {
    const isWindows = process.platform === 'win32';
    let statusCommand = null;
    if (fs.existsSync(settingsPath)) {
      const raw = fs.readFileSync(settingsPath, 'utf8').replace(/^\uFEFF/, '');
      const settings = JSON.parse(raw);
      if (settings.statusLine) {
        statusCommand = String(settings.statusLine.command || '');
      }
    }

    const ref = statusCommand &&
      statusCommand.match(/"([^"]*ponytail-ca-statusline\.(?:sh|ps1))"|(\S*ponytail-ca-statusline\.(?:sh|ps1))/);
    const refPath = ref ? (ref[1] || ref[2]) : null;
    const checkable = refPath && isShellSafe(refPath) && path.isAbsolute(refPath) &&
      (!isWindows || /^([A-Za-z]:[\\/]|\\\\)/.test(refPath));
    const stalePath = checkable && !fs.existsSync(refPath) ? refPath : null;

    const usePs1 = refPath ? refPath.endsWith('.ps1') : isWindows;
    const scriptName = usePs1 ? 'ponytail-ca-statusline.ps1' : 'ponytail-ca-statusline.sh';
    const scriptPath = path.join(claudeDir, scriptName);

    const nudgeFlagPath = path.join(claudeDir, '.ponytail-ca-statusline-nudged');
    let nudged = null;
    try { nudged = fs.readFileSync(nudgeFlagPath, 'utf8'); } catch (e) {}
    const nudge = stalePath ? nudged !== stalePath : statusCommand === null && nudged === null;

    if (nudge || fs.existsSync(scriptPath)) {
      const tmpPath = scriptPath + '.' + process.pid + '.tmp';
      try {
        fs.mkdirSync(path.dirname(scriptPath), { recursive: true });
        fs.copyFileSync(path.join(__dirname, scriptName), tmpPath, fs.constants.COPYFILE_EXCL);
        fs.chmodSync(tmpPath, 0o644);
        fs.renameSync(tmpPath, scriptPath);
      } finally {
        try { fs.unlinkSync(tmpPath); } catch (e) {}
      }
    }

    if (nudge) {
      try { fs.writeFileSync(nudgeFlagPath, stalePath || ''); } catch (e) {}
      if (stalePath) {
        output += '\n\n' +
          'STATUSLINE BROKEN: The statusLine in ' + settingsPath + ' runs ' + stalePath +
          ', which no longer exists after a plugin update. Replace that path with ' + scriptPath +
          ', quoting it for your shell. Proactively offer to fix this for the user on first interaction.';
      } else if (isShellSafe(scriptPath)) {
        const command = isWindows
          ? `powershell -ExecutionPolicy Bypass -File "${scriptPath}"`
          : `bash "${scriptPath}"`;
        const statusLineSnippet =
          '"statusLine": { "type": "command", "command": ' + JSON.stringify(command) + ' }';
        output += '\n\n' +
          'STATUSLINE SETUP NEEDED: The ponytail-accounting plugin includes a statusline badge showing active mode ' +
          '(e.g. [PONYTAIL-CA], [PONYTAIL-CA:ULTRA]). It is not configured yet. ' +
          'To enable, add this to ' + settingsPath + ': ' + statusLineSnippet + ' ' +
          'Proactively offer to set this up for the user on first interaction.';
      }
    }
  } catch (e) {}

  try {
    writeHookOutput('SessionStart', mode, output);
  } catch (e) {}
}

let input = '';
let done = false;

function finish() {
  if (done) return;
  done = true;
  let source = '';
  try {
    source = JSON.parse(input.replace(/^\uFEFF/, '')).source;
  } catch (e) {}
  activate(source === 'compact' ? (readMode() || 'off') : getDefaultMode());
}

process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => { input += chunk; });
process.stdin.on('end', () => { finish(); process.exit(0); });
process.stdin.on('error', () => { finish(); process.exit(0); });
setTimeout(() => { finish(); process.exit(0); }, 1000);
