const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const ACTIVATE = path.join(ROOT, 'hooks', 'ponytail-ca-activate.js');
const TRACKER = path.join(ROOT, 'hooks', 'ponytail-ca-mode-tracker.js');
const SUBAGENT = path.join(ROOT, 'hooks', 'ponytail-ca-subagent.js');

function mkEnv(tmpDir, extra = {}) {
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (
      key.startsWith('PONYTAIL_') ||
      key.startsWith('CLAUDE_') ||
      key.startsWith('COPILOT_') ||
      key.startsWith('CODEX_') ||
      key.startsWith('QODER_') ||
      key.startsWith('CODEBUDDY_') ||
      key.startsWith('CURSOR_') ||
      key === 'PLUGIN_DATA' ||
      key === 'PLUGIN_ROOT'
    ) {
      delete env[key];
    }
  }
  return {
    ...env,
    HOME: tmpDir,
    USERPROFILE: tmpDir,
    XDG_CONFIG_HOME: path.join(tmpDir, '.config'),
    APPDATA: path.join(tmpDir, 'AppData', 'Roaming'),
    CLAUDE_CONFIG_DIR: path.join(tmpDir, '.claude'),
    ...extra,
  };
}

function runHook(script, stdin, env) {
  return spawnSync(process.execPath, [script], {
    input: stdin,
    encoding: 'utf8',
    env,
    timeout: 5000,
  });
}

test('SessionStart activates Canadian CPA rules with default full mode', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-ca-'));
  try {
    const res = runHook(ACTIVATE, '{}', mkEnv(tmp));
    assert.equal(res.status, 0);
    assert.match(res.stdout, /PONYTAIL-CA ACCOUNTING MODE ACTIVE — level: full/);
    assert.match(res.stdout, /Nova Scotia/);
    assert.match(res.stdout, /ITA s\. 15\(2\)/);
    assert.equal(fs.readFileSync(path.join(tmp, '.claude', '.ponytail-ca-active'), 'utf8'), 'full');
    // Must not touch original ponytail flag file
    assert.equal(fs.existsSync(path.join(tmp, '.claude', '.ponytail-active')), false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('SessionStart respects PONYTAIL_CA_PROVINCE and PONYTAIL_CA_ENTITY', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-ca-'));
  try {
    const res = runHook(ACTIVATE, '{}', mkEnv(tmp, {
      PONYTAIL_CA_DEFAULT_MODE: 'ultra',
      PONYTAIL_CA_PROVINCE: 'NS',
      PONYTAIL_CA_ENTITY: 'ccpc',
    }));
    assert.equal(res.status, 0);
    assert.match(res.stdout, /level: ultra/);
    assert.match(res.stdout, /Default home province: NS — Nova Scotia \(14% HST/);
    assert.match(res.stdout, /Default entity: Canadian-controlled private corporation — CCPC/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('Mode tracker switches levels, sets province/entity, and deactivates cleanly', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-ca-'));
  try {
    const env = mkEnv(tmp);
    runHook(ACTIVATE, '{}', env);

    const switchRes = runHook(TRACKER, JSON.stringify({ prompt: '/ponytail-ca ultra' }), env);
    assert.equal(switchRes.status, 0);
    assert.match(switchRes.stdout, /PONYTAIL-CA ACCOUNTING MODE CHANGED — level: ultra/);
    assert.equal(fs.readFileSync(path.join(tmp, '.claude', '.ponytail-ca-active'), 'utf8'), 'ultra');

    const provRes = runHook(TRACKER, JSON.stringify({ prompt: '/ponytail-ca province QC' }), env);
    assert.equal(provRes.status, 0);
    assert.match(provRes.stdout, /PONYTAIL-CA PROVINCE SET.*QC.*Revenu Québec/);

    const entRes = runHook(TRACKER, JSON.stringify({ prompt: '/ponytail-ca entity sole-prop' }), env);
    assert.equal(entRes.status, 0);
    assert.match(entRes.stdout, /PONYTAIL-CA ENTITY SET.*Sole proprietorship/);

    const cfg = JSON.parse(fs.readFileSync(path.join(tmp, '.config', 'ponytail-accounting', 'config.json'), 'utf8'));
    assert.equal(cfg.province, 'QC');
    assert.equal(cfg.entity, 'sole-prop');

    // Invalid default mode gives clear usage feedback instead of silent no-op
    const badDefRes = runHook(TRACKER, JSON.stringify({ prompt: '/ponytail-ca default bogus' }), env);
    assert.equal(badDefRes.status, 0);
    assert.match(badDefRes.stdout, /unknown default mode "bogus"/);

    // Ordinary question containing "normal mode" must NOT disable Canadian accounting mode
    const safeRes = runHook(TRACKER, JSON.stringify({ prompt: 'Compare normal mode vs quick method for GST' }), env);
    assert.equal(safeRes.stdout, '');
    assert.equal(fs.readFileSync(path.join(tmp, '.claude', '.ponytail-ca-active'), 'utf8'), 'ultra');

    // Standalone deactivation command disables it
    const offRes = runHook(TRACKER, JSON.stringify({ prompt: 'stop ponytail-ca' }), env);
    assert.match(offRes.stdout, /PONYTAIL-CA ACCOUNTING MODE OFF/);
    assert.equal(fs.existsSync(path.join(tmp, '.claude', '.ponytail-ca-active')), false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('SubagentStart injects active Canadian accounting mode and respects PONYTAIL_CA_SUBAGENT_MATCHER', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-ca-'));
  try {
    const env = mkEnv(tmp);
    runHook(ACTIVATE, '{}', env);

    const res = runHook(SUBAGENT, '{}', env);
    assert.equal(res.status, 0);
    const parsed = JSON.parse(res.stdout);
    assert.equal(parsed.hookSpecificOutput.hookEventName, 'SubagentStart');
    assert.match(parsed.hookSpecificOutput.additionalContext, /PONYTAIL-CA ACCOUNTING MODE ACTIVE/);

    const scopedSkip = runHook(
      SUBAGENT,
      JSON.stringify({ agent_type: 'explore' }),
      mkEnv(tmp, { PONYTAIL_CA_SUBAGENT_MATCHER: '^accounting$' }),
    );
    assert.equal(scopedSkip.status, 0);
    assert.equal(scopedSkip.stdout, '');

    const scopedHit = runHook(
      SUBAGENT,
      JSON.stringify({ agent_type: 'accounting' }),
      mkEnv(tmp, { PONYTAIL_CA_SUBAGENT_MATCHER: '^accounting$' }),
    );
    assert.equal(scopedHit.status, 0);
    assert.match(scopedHit.stdout, /PONYTAIL-CA ACCOUNTING MODE ACTIVE/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('UTF-8 BOM and accented French characters (Revenu Québec) work cleanly in hooks', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-ca-'));
  try {
    const env = mkEnv(tmp);
    const bomPayload = '\uFEFF' + JSON.stringify({ prompt: '/ponytail-ca province Québec' });
    const res = runHook(TRACKER, bomPayload, env);
    assert.equal(res.status, 0);
    assert.match(res.stdout, /QC/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('Statusline script outputs [PONYTAIL-CA] badge when active', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-ca-'));
  try {
    const env = mkEnv(tmp);
    runHook(ACTIVATE, '{}', env);
    const out = execFileSync('bash', [path.join(ROOT, 'hooks', 'ponytail-ca-statusline.sh')], {
      encoding: 'utf8',
      env,
    });
    assert.match(out, /\[PONYTAIL-CA\]/);

    runHook(TRACKER, JSON.stringify({ prompt: '/ponytail-ca ultra' }), env);
    const outUltra = execFileSync('bash', [path.join(ROOT, 'hooks', 'ponytail-ca-statusline.sh')], {
      encoding: 'utf8',
      env,
    });
    assert.match(outUltra, /\[PONYTAIL-CA:ULTRA\]/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('Multi-word Canadian province names and compaction persistence work cleanly', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-ca-'));
  try {
    const env = mkEnv(tmp);
    runHook(ACTIVATE, '{}', env);

    const nsRes = runHook(TRACKER, JSON.stringify({ prompt: '/ponytail-ca province Nova Scotia' }), env);
    assert.match(nsRes.stdout, /NS \(Nova Scotia \(14% HST/);

    const nlRes = runHook(TRACKER, JSON.stringify({ prompt: '/ponytail-ca province Newfoundland and Labrador' }), env);
    assert.match(nlRes.stdout, /NL \(Newfoundland and Labrador/);

    runHook(TRACKER, JSON.stringify({ prompt: '/ponytail-ca lite' }), env);
    // Compaction re-runs SessionStart and must preserve live level (lite) instead of resetting to full
    const compactRes = runHook(ACTIVATE, JSON.stringify({ source: 'compact' }), env);
    assert.match(compactRes.stdout, /level: lite/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('Codex, Copilot, Cursor, and Qoder receive host-shaped JSON hook outputs', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-ca-hosts-'));
  try {
    const codexData = path.join(tmp, 'codex-data');
    const codexRes = runHook(ACTIVATE, '{}', mkEnv(tmp, { PLUGIN_DATA: codexData }));
    const codexJson = JSON.parse(codexRes.stdout);
    assert.equal(codexJson.hookSpecificOutput.hookEventName, 'SessionStart');
    assert.match(codexJson.hookSpecificOutput.additionalContext, /PONYTAIL-CA ACCOUNTING MODE ACTIVE/);

    const copilotData = path.join(tmp, 'copilot-data');
    const copilotRes = runHook(ACTIVATE, '{}', mkEnv(tmp, { COPILOT_PLUGIN_DATA: copilotData }));
    const copilotJson = JSON.parse(copilotRes.stdout);
    assert.match(copilotJson.additionalContext, /PONYTAIL-CA ACCOUNTING MODE ACTIVE/);

    const cursorRes = runHook(ACTIVATE, '{}', mkEnv(tmp, { CURSOR_VERSION: '3.20.17', CURSOR_PROJECT_DIR: tmp }));
    const cursorJson = JSON.parse(cursorRes.stdout);
    assert.match(cursorJson.additional_context, /PONYTAIL-CA ACCOUNTING MODE ACTIVE/);

    // Cursor workspace with .cursor/rules/ponytail-ca.mdc defers with notice instead of double-injecting
    fs.mkdirSync(path.join(tmp, '.cursor', 'rules'), { recursive: true });
    fs.writeFileSync(path.join(tmp, '.cursor', 'rules', 'ponytail-ca.mdc'), '# rule\n');
    const cursorNoticeRes = runHook(ACTIVATE, '{}', mkEnv(tmp, { CURSOR_VERSION: '3.20.17', CURSOR_PROJECT_DIR: tmp }));
    const cursorNoticeJson = JSON.parse(cursorNoticeRes.stdout);
    assert.match(cursorNoticeJson.additional_context, /always-on Cursor rule/);

    const qoderRes = runHook(
      TRACKER,
      JSON.stringify({ prompt: 'Calculate BC GST and PST' }),
      mkEnv(tmp, { QODER_SESSION_ID: 'q1', QODER_CONFIG_DIR: path.join(tmp, '.qoder') }),
    );
    const qoderJson = JSON.parse(qoderRes.stdout);
    assert.equal(qoderJson.hookSpecificOutput.hookEventName, 'UserPromptSubmit');
    assert.match(qoderJson.hookSpecificOutput.additionalContext, /PONYTAIL-CA ACCOUNTING MODE ACTIVE/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

