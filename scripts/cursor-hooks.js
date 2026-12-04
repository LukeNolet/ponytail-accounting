#!/usr/bin/env node
// ponytail-accounting — install or remove Cursor hooks (hooks/cursor-hooks.json)
// in ~/.cursor/hooks.json (default) or <cwd>/.cursor/hooks.json (--project),
// preserving unrelated hooks (including original DietrichGebert/ponytail hooks).
//
//   node scripts/cursor-hooks.js install [--project]
//   node scripts/cursor-hooks.js uninstall [--project]

const fs = require('fs');
const os = require('os');
const path = require('path');
const { isShellSafe } = require('../hooks/ponytail-ca-config');

const ROOT = path.join(__dirname, '..');
const TEMPLATE = path.join(ROOT, 'hooks', 'cursor-hooks.json');
const PONYTAIL_CA_HOOK = /[\\/]hooks[\\/]ponytail-ca-[\w-]+\.js(?=["'\s]|$)/;

function isPonytailCaHook(entry) {
  return Boolean(entry && typeof entry.command === 'string' && PONYTAIL_CA_HOOK.test(entry.command));
}

function hooksPath(scope) {
  return scope === 'project'
    ? path.join(process.cwd(), '.cursor', 'hooks.json')
    : path.join(os.homedir(), '.cursor', 'hooks.json');
}

function readConfig(file) {
  let config = {};
  try {
    config = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  if (!config || typeof config !== 'object' || Array.isArray(config)) {
    throw new Error(file + ' must contain a JSON object; nothing was changed');
  }
  if (config.hooks === undefined) config.hooks = {};
  if (!config.hooks || typeof config.hooks !== 'object' || Array.isArray(config.hooks)) {
    throw new Error(file + ': hooks must be an object; nothing was changed');
  }
  for (const [event, entries] of Object.entries(config.hooks)) {
    if (!Array.isArray(entries)) {
      throw new Error(file + ': hooks.' + event + ' must be an array; nothing was changed');
    }
  }
  return config;
}

function writeConfig(file, config) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(config, null, 2) + '\n', 'utf8');
}

function ponytailCaEntries() {
  const root = ROOT.replace(/\\/g, '/');
  if (!isShellSafe(root)) {
    throw new Error('ponytail-accounting is checked out at a path with shell metacharacters (' + ROOT +
      '); move it, or copy hooks/cursor-hooks.json by hand and quote the path for your shell');
  }
  const template = JSON.parse(fs.readFileSync(TEMPLATE, 'utf8'));
  const hooks = {};
  for (const [event, entries] of Object.entries(template.hooks)) {
    hooks[event] = entries.map((entry) => ({ ...entry, command: entry.command.replace(/PONYTAIL_CA_DIR/g, root) }));
  }
  return hooks;
}

function stripPonytailCa(config) {
  for (const [event, entries] of Object.entries(config.hooks)) {
    if (!Array.isArray(entries)) continue;
    const kept = entries.filter((entry) => !isPonytailCaHook(entry));
    if (kept.length) config.hooks[event] = kept;
    else delete config.hooks[event];
  }
}

function install(scope) {
  const file = hooksPath(scope);
  const config = readConfig(file);
  if (config.version === undefined) config.version = 1;
  stripPonytailCa(config);
  for (const [event, entries] of Object.entries(ponytailCaEntries())) {
    config.hooks[event] = [...(config.hooks[event] || []), ...entries];
  }
  writeConfig(file, config);
  return file;
}

function uninstall(scope) {
  const file = hooksPath(scope);
  if (!fs.existsSync(file)) return null;
  const config = readConfig(file);
  const before = JSON.stringify(config);
  stripPonytailCa(config);
  if (JSON.stringify(config) === before) return null;
  const otherKeys = Object.keys(config).filter((k) => k !== 'version' && k !== 'hooks');
  if (Object.keys(config.hooks).length === 0 && otherKeys.length === 0) {
    fs.unlinkSync(file);
  } else {
    writeConfig(file, config);
  }
  return file;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const action = args[0];
  const scope = args.includes('--project') ? 'project' : 'user';
  try {
    if (action === 'install') {
      const file = install(scope);
      console.log('Installed ponytail-accounting hooks in ' + file);
      console.log('Cursor reloads hooks.json on save; start a new chat to activate.');
    } else if (action === 'uninstall') {
      const file = uninstall(scope);
      console.log(file
        ? 'Removed ponytail-accounting hooks from ' + file
        : 'No ponytail-accounting hooks in ' + hooksPath(scope));
    } else {
      console.error('usage: node scripts/cursor-hooks.js install|uninstall [--project]');
      process.exit(1);
    }
  } catch (e) {
    if (e instanceof SyntaxError) {
      console.error(hooksPath(scope) + ' is not valid JSON; nothing was changed (' + e.message + ')');
    } else {
      console.error(e.message);
    }
    process.exit(1);
  }
}

module.exports = { hooksPath, install, isPonytailCaHook, uninstall };
