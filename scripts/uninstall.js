#!/usr/bin/env node
// ponytail-accounting — removes state ponytail-accounting wrote outside the
// plugin's own files, without touching original DietrichGebert/ponytail files.

const fs = require('fs');
const os = require('os');
const path = require('path');
const { getConfigPath, getClaudeDir, getQoderDir } = require('../hooks/ponytail-ca-config');
const cursorHooks = require('./cursor-hooks');

const STATUSLINE_SCRIPT = /(?:^|[\s"'\\/])ponytail-ca-statusline\.(?:sh|ps1)(?=$|[\s"'])/;

function removeIfExists(filePath, label) {
  try {
    fs.unlinkSync(filePath);
    console.log(`Removed ${label}: ${filePath}`);
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
}

removeIfExists(path.join(getClaudeDir(), '.ponytail-ca-active'), 'mode flag');
removeIfExists(path.join(getClaudeDir(), '.ponytail-ca-statusline-nudged'), 'statusline nudge flag');
removeIfExists(path.join(os.homedir(), '.cursor', '.ponytail-ca-active'), 'Cursor mode flag');
removeIfExists(path.join(getQoderDir(), '.ponytail-ca-active'), 'Qoder mode flag');

for (const dir of [
  path.join(getClaudeDir(), 'ponytail-ca-modes'),
  path.join(os.homedir(), '.cursor', 'ponytail-ca-modes'),
  path.join(process.env.CODEBUDDY_CONFIG_DIR || path.join(os.homedir(), '.codebuddy'), 'ponytail-ca-modes'),
]) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true });
    console.log(`Removed per-project mode flags: ${dir}`);
  }
}

removeIfExists(path.join(process.env.CODEBUDDY_CONFIG_DIR || path.join(os.homedir(), '.codebuddy'), '.ponytail-ca-active'), 'CodeBuddy mode flag');
removeIfExists(path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'), 'opencode', '.ponytail-ca-active'), 'OpenCode mode flag');
removeIfExists(getConfigPath(), 'config file');

for (const name of ['ponytail-ca-statusline.sh', 'ponytail-ca-statusline.ps1']) {
  removeIfExists(path.join(getClaudeDir(), name), 'statusline script');
}

try {
  const hooksFile = cursorHooks.uninstall('user');
  if (hooksFile) console.log(`Removed ponytail-accounting hooks from ${hooksFile}`);
} catch (e) {
  if (e instanceof SyntaxError) {
    console.warn(`~/.cursor/hooks.json is malformed — could not remove ponytail-accounting entries (${e.message})`);
  } else {
    throw e;
  }
}

const settingsPath = path.join(getClaudeDir(), 'settings.json');
try {
  const raw = fs.readFileSync(settingsPath, 'utf8').replace(/^\uFEFF/, '');
  const settings = JSON.parse(raw);
  const cmd = settings.statusLine && settings.statusLine.command;
  if (typeof cmd === 'string' && STATUSLINE_SCRIPT.test(cmd)) {
    const parts = cmd
      .split(/&&|;/)
      .map((s) => s.trim())
      .filter(Boolean);
    const others = parts.filter((s) => !STATUSLINE_SCRIPT.test(s));
    if (others.length === 0) {
      delete settings.statusLine;
      fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + '\n', 'utf8');
      console.log(`Removed ponytail-accounting statusLine entry from ${settingsPath}`);
    } else {
      settings.statusLine.command = others.join(' && ');
      fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + '\n', 'utf8');
      console.log(`Removed ponytail-accounting statusLine segment from ${settingsPath}`);
    }
  }
} catch (e) {
  if (e.code === 'ENOENT') {
    // no settings.json
  } else if (e instanceof SyntaxError) {
    console.warn(`settings.json is malformed — could not remove ponytail-accounting statusLine entry (${e.message})`);
  } else {
    throw e;
  }
}
