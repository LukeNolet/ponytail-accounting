#!/usr/bin/env node
// ponytail-accounting — shared configuration resolver
//
// Resolution order for default mode:
//   1. PONYTAIL_CA_DEFAULT_MODE environment variable
//   2. Config file defaultMode field:
//      - $XDG_CONFIG_HOME/ponytail-accounting/config.json (any platform, if set)
//      - ~/.config/ponytail-accounting/config.json (macOS / Linux fallback)
//      - %APPDATA%\ponytail-accounting\config.json (Windows fallback)
//   3. 'full'
//
// Optional defaults (never required):
//   - province: PONYTAIL_CA_PROVINCE > config.province (AB/BC/MB/NB/NL/NS/NT/NU/ON/PE/QC/SK/YT)
//   - entity:   PONYTAIL_CA_ENTITY   > config.entity   (sole-prop/ccpc/partnership/npo)

const fs = require('fs');
const path = require('path');
const os = require('os');

const DEFAULT_MODE = 'full';
const VALID_MODES = ['off', 'lite', 'full', 'ultra', 'review'];
const RUNTIME_MODES = ['off', 'lite', 'full', 'ultra'];

const PROVINCE_NAMES = {
  AB: 'Alberta (5% GST)',
  BC: 'British Columbia (5% GST + 7% PST)',
  MB: 'Manitoba (5% GST + 7% RST)',
  NB: 'New Brunswick (15% HST)',
  NL: 'Newfoundland and Labrador (15% HST)',
  NS: 'Nova Scotia (14% HST effective Apr 1, 2025)',
  NT: 'Northwest Territories (5% GST)',
  NU: 'Nunavut (5% GST)',
  ON: 'Ontario (13% HST)',
  PE: 'Prince Edward Island (15% HST)',
  QC: 'Quebec (5% GST + 9.975% QST via Revenu Québec)',
  SK: 'Saskatchewan (5% GST + 6% PST)',
  YT: 'Yukon (5% GST)',
};

const PROVINCE_ALIASES = {
  alberta: 'AB',
  'british columbia': 'BC',
  manitoba: 'MB',
  'new brunswick': 'NB',
  'newfoundland': 'NL',
  'newfoundland and labrador': 'NL',
  'nova scotia': 'NS',
  'northwest territories': 'NT',
  nwt: 'NT',
  nunavut: 'NU',
  ontario: 'ON',
  pei: 'PE',
  'prince edward island': 'PE',
  quebec: 'QC',
  'québec': 'QC',
  saskatchewan: 'SK',
  yukon: 'YT',
};

const ENTITY_LABELS = {
  'sole-prop': 'Sole proprietorship (T1 / Form T2125)',
  ccpc: 'Canadian-controlled private corporation — CCPC (T2 / GIFI)',
  partnership: 'Partnership (T5013)',
  npo: 'Non-profit organization / registered charity (ASNPO / T3010)',
};

const ENTITY_ALIASES = {
  'sole-prop': 'sole-prop',
  soleprop: 'sole-prop',
  sole: 'sole-prop',
  'sole-proprietorship': 'sole-prop',
  'self-employed': 'sole-prop',
  t2125: 'sole-prop',
  ccpc: 'ccpc',
  corp: 'ccpc',
  corporation: 'ccpc',
  inc: 'ccpc',
  t2: 'ccpc',
  partnership: 'partnership',
  t5013: 'partnership',
  npo: 'npo',
  charity: 'npo',
  asnpo: 'npo',
  nonprofit: 'npo',
  'non-profit': 'npo',
};

function normalizeMode(mode) {
  if (typeof mode !== 'string') return null;
  const normalized = mode.trim().toLowerCase();
  return RUNTIME_MODES.includes(normalized) ? normalized : null;
}

function normalizeConfigMode(mode) {
  if (typeof mode !== 'string') return null;
  const normalized = mode.trim().toLowerCase();
  return VALID_MODES.includes(normalized) ? normalized : null;
}

function normalizePersistedMode(mode) {
  return normalizeMode(mode) || normalizeConfigMode(mode);
}

function normalizeProvince(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const upper = trimmed.toUpperCase();
  if (PROVINCE_NAMES[upper]) return upper;
  return PROVINCE_ALIASES[trimmed.toLowerCase()] || null;
}

function normalizeEntity(value) {
  if (typeof value !== 'string') return null;
  const key = value.trim().toLowerCase().replace(/\s+/g, '-');
  return ENTITY_ALIASES[key] || null;
}

// Standalone deactivation commands only so normal questions mentioning "normal mode"
// or "accounting" never silently disable Canadian CPA rules mid-session.
function isDeactivationCommand(text) {
  const t = String(text || '').trim().toLowerCase().replace(/[.!?\s]+$/, '');
  return (
    t === 'stop ponytail-ca' ||
    t === 'stop ponytail accounting' ||
    t === 'stop accounting mode' ||
    t === 'normal accounting mode'
  );
}

// Allowlist ordinary path characters before embedding in shell commands.
function isShellSafe(p) {
  return typeof p === 'string' && /^[A-Za-z0-9 _.\-:/\\~]+$/.test(p);
}

function getConfigDir() {
  if (process.env.XDG_CONFIG_HOME) {
    return path.join(process.env.XDG_CONFIG_HOME, 'ponytail-accounting');
  }
  if (process.platform === 'win32') {
    return path.join(
      process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming'),
      'ponytail-accounting'
    );
  }
  return path.join(os.homedir(), '.config', 'ponytail-accounting');
}

function getConfigPath() {
  return path.join(getConfigDir(), 'config.json');
}

function getClaudeDir() {
  return process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude');
}

function getQoderDir() {
  return process.env.QODER_CONFIG_DIR || path.join(os.homedir(), '.qoder');
}

function readConfigObject() {
  try {
    const raw = fs.readFileSync(getConfigPath(), 'utf8').replace(/^\uFEFF/, '');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (_) {
    return {};
  }
}

function writeConfigField(key, value) {
  const configPath = getConfigPath();
  fs.mkdirSync(path.dirname(configPath), { recursive: true });
  const config = readConfigObject();
  if (value === null || value === undefined) {
    delete config[key];
  } else {
    config[key] = value;
  }
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n', 'utf8');
  return config;
}

function getDefaultMode() {
  const envMode = normalizeMode(process.env.PONYTAIL_CA_DEFAULT_MODE);
  if (envMode) return envMode;

  const configMode = normalizeMode(readConfigObject().defaultMode);
  if (configMode) return configMode;

  return DEFAULT_MODE;
}

function getDefaultProvince() {
  const envProv = normalizeProvince(process.env.PONYTAIL_CA_PROVINCE);
  if (envProv) return envProv;
  return normalizeProvince(readConfigObject().province);
}

function getDefaultEntity() {
  const envEnt = normalizeEntity(process.env.PONYTAIL_CA_ENTITY);
  if (envEnt) return envEnt;
  return normalizeEntity(readConfigObject().entity);
}

function getQuietStartup() {
  const env = process.env.PONYTAIL_CA_QUIET_STARTUP;
  if (env !== undefined) {
    const v = env.trim().toLowerCase();
    return v !== '' && v !== '0' && v !== 'false' && v !== 'no';
  }
  return readConfigObject().quietStartup === true;
}

function getHideStatus() {
  const env = process.env.PONYTAIL_CA_HIDE_STATUS;
  if (env !== undefined) {
    const v = env.trim().toLowerCase();
    return v !== '' && v !== '0' && v !== 'false' && v !== 'no';
  }
  return readConfigObject().hideStatus === true;
}

function writeDefaultMode(mode) {
  const normalized = normalizeMode(mode);
  if (!normalized) return null;
  writeConfigField('defaultMode', normalized);
  return normalized;
}

function writeDefaultProvince(province) {
  if (typeof province === 'string' && /^(clear|none|all|reset)$/i.test(province.trim())) {
    writeConfigField('province', null);
    return '';
  }
  const normalized = normalizeProvince(province);
  if (!normalized) return null;
  writeConfigField('province', normalized);
  return normalized;
}

function writeDefaultEntity(entity) {
  if (typeof entity === 'string' && /^(clear|none|all|reset)$/i.test(entity.trim())) {
    writeConfigField('entity', null);
    return '';
  }
  const normalized = normalizeEntity(entity);
  if (!normalized) return null;
  writeConfigField('entity', normalized);
  return normalized;
}

module.exports = {
  DEFAULT_MODE,
  VALID_MODES,
  RUNTIME_MODES,
  PROVINCE_NAMES,
  ENTITY_LABELS,
  getDefaultMode,
  getDefaultProvince,
  getDefaultEntity,
  getConfigDir,
  getConfigPath,
  getClaudeDir,
  getQoderDir,
  getHideStatus,
  getQuietStartup,
  isShellSafe,
  normalizeMode,
  normalizeConfigMode,
  normalizePersistedMode,
  normalizeProvince,
  normalizeEntity,
  isDeactivationCommand,
  writeDefaultMode,
  writeDefaultProvince,
  writeDefaultEntity,
};
