const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');

test('Cursor hooks installer/uninstaller preserves unrelated & original ponytail hooks', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-ca-cursor-'));
  try {
    const cursorDir = path.join(tmp, '.cursor');
    fs.mkdirSync(cursorDir, { recursive: true });
    const hooksFile = path.join(cursorDir, 'hooks.json');
    fs.writeFileSync(hooksFile, JSON.stringify({
      version: 1,
      hooks: {
        sessionStart: [{ command: 'node "/opt/ponytail/hooks/ponytail-activate.js"', timeout: 15 }],
      },
    }, null, 2));

    const env = { ...process.env, HOME: tmp, USERPROFILE: tmp };
    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'cursor-hooks.js'), 'install'], { env });

    let cfg = JSON.parse(fs.readFileSync(hooksFile, 'utf8'));
    assert.equal(cfg.hooks.sessionStart.length, 2);
    assert.equal(cfg.hooks.beforeSubmitPrompt.length, 1);
    assert.match(cfg.hooks.sessionStart[1].command, /ponytail-ca-activate\.js/);

    // Re-running install is idempotent (no duplicates)
    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'cursor-hooks.js'), 'install'], { env });
    cfg = JSON.parse(fs.readFileSync(hooksFile, 'utf8'));
    assert.equal(cfg.hooks.sessionStart.length, 2);

    // Uninstalling removes only ponytail-ca entries, keeping original ponytail intact
    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'cursor-hooks.js'), 'uninstall'], { env });
    cfg = JSON.parse(fs.readFileSync(hooksFile, 'utf8'));
    assert.equal(cfg.hooks.sessionStart.length, 1);
    assert.match(cfg.hooks.sessionStart[0].command, /ponytail-activate\.js/);
    assert.equal(cfg.hooks.beforeSubmitPrompt, undefined);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('install.sh non-interactive installs cleanly and uninstall.js cleans only ponytail-accounting state', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-ca-install-'));
  const proj = path.join(tmp, 'client-books');
  fs.mkdirSync(proj, { recursive: true });

  // Seed fake original ponytail state that must NEVER be deleted
  const claudeDir = path.join(tmp, '.claude');
  fs.mkdirSync(claudeDir, { recursive: true });
  fs.writeFileSync(path.join(claudeDir, '.ponytail-active'), 'full');
  fs.writeFileSync(path.join(claudeDir, '.ponytail-ca-active'), 'ultra');
  fs.writeFileSync(path.join(claudeDir, 'settings.json'), JSON.stringify({
    statusLine: {
      type: 'command',
      command: 'bash "/home/u/.claude/ponytail-statusline.sh" && bash "/home/u/.claude/ponytail-ca-statusline.sh"',
    },
  }, null, 2));

  try {
    const env = {
      ...process.env,
      HOME: tmp,
      XDG_CONFIG_HOME: path.join(tmp, '.config'),
      CLAUDE_CONFIG_DIR: claudeDir,
    };

    // Test project install via install.sh using full province name ("Nova Scotia")
    execFileSync('bash', [
      path.join(ROOT, 'install.sh'),
      '--target', 'project',
      '--province', 'Nova Scotia',
      '--entity', 'sole-prop',
      '--project-dir', proj,
      '--non-interactive',
    ], { env, encoding: 'utf8' });

    assert.equal(fs.existsSync(path.join(proj, 'AGENTS.md')), true);
    assert.equal(fs.existsSync(path.join(proj, '.agents', 'skills', 'ponytail-ca', 'SKILL.md')), true);
    assert.equal(fs.existsSync(path.join(proj, '.agents', 'skills', 'ponytail-ca-rates', 'SKILL.md')), true);
    let cfg = JSON.parse(fs.readFileSync(path.join(tmp, '.config', 'ponytail-accounting', 'config.json'), 'utf8'));
    assert.equal(cfg.province, 'NS');
    assert.equal(cfg.entity, 'sole-prop');

    // Re-running install.sh without --province/--entity must preserve existing config.json
    execFileSync('bash', [
      path.join(ROOT, 'install.sh'),
      '--target', 'claude',
      '--non-interactive',
    ], { env, encoding: 'utf8' });
    assert.equal(fs.existsSync(path.join(claudeDir, 'skills', 'ponytail-ca', 'SKILL.md')), true);
    cfg = JSON.parse(fs.readFileSync(path.join(tmp, '.config', 'ponytail-accounting', 'config.json'), 'utf8'));
    assert.equal(cfg.province, 'NS');
    assert.equal(cfg.entity, 'sole-prop');

    // Test uninstall.js: cleans ponytail-accounting state while preserving original ponytail!
    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'uninstall.js')], { env, encoding: 'utf8' });
    assert.equal(fs.existsSync(path.join(claudeDir, '.ponytail-ca-active')), false);
    assert.equal(fs.existsSync(path.join(tmp, '.config', 'ponytail-accounting', 'config.json')), false);
    // Original ponytail remains completely untouched!
    assert.equal(fs.existsSync(path.join(claudeDir, '.ponytail-active')), true);
    const settings = JSON.parse(fs.readFileSync(path.join(claudeDir, 'settings.json'), 'utf8'));
    assert.equal(settings.statusLine.command, 'bash "/home/u/.claude/ponytail-statusline.sh"');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
