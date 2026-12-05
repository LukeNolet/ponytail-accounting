const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync, spawnSync } = require('node:child_process');

const ROOT = path.join(__dirname, '..');

function runGit(cwd, args) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      GIT_AUTHOR_NAME: 'Test',
      GIT_AUTHOR_EMAIL: 'test@example.com',
      GIT_COMMITTER_NAME: 'Test',
      GIT_COMMITTER_EMAIL: 'test@example.com',
    },
  });
}

test('Antigravity plugin manifest (.antigravity-plugin/plugin.json) and rules/AGENTS.md are valid', () => {
  const manifestPath = path.join(ROOT, '.antigravity-plugin', 'plugin.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.name, 'ponytail-accounting');
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.match(manifest.repository, /^https:\/\/github\.com\/LukeNolet\/ponytail-accounting/);
  assert.equal(fs.existsSync(path.join(ROOT, manifest.logo)), true, `missing logo ${manifest.logo}`);
  assert.equal(fs.existsSync(path.join(ROOT, 'rules', 'AGENTS.md')), true, 'missing rules/AGENTS.md');
});

test('update.ps1 defines required PowerShell parameters and opt-in auto-update flags', () => {
  const ps1 = fs.readFileSync(path.join(ROOT, 'update.ps1'), 'utf8');
  for (const flag of [
    '[switch]$CheckOnly',
    '[switch]$Auto',
    '[switch]$Force',
    '[switch]$Json',
    '[switch]$Quiet',
    '[switch]$InstallAutoUpdate',
    '[switch]$UninstallAutoUpdate',
    '[switch]$AutoUpdateStatus',
    'agy plugin update',
    'agy plugin install',
    'SecurityProtocolType]::Tls12',
  ]) {
    assert.ok(ps1.includes(flag), `update.ps1 missing expected construct: ${flag}`);
  }
});

test('update.sh checks, fast-forwards from git remote, refuses dirty tree, and calls agy plugin manager', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-ca-upd-'));
  const bare = path.join(tmp, 'remote.git');
  const seed = path.join(tmp, 'seed');
  const clone = path.join(tmp, 'clone');
  const fakeBin = path.join(tmp, 'bin');
  const fakeHome = path.join(tmp, 'home');
  const agyLog = path.join(tmp, 'agy.log');

  try {
    fs.mkdirSync(bare, { recursive: true });
    fs.mkdirSync(seed, { recursive: true });
    fs.mkdirSync(fakeBin, { recursive: true });
    fs.mkdirSync(fakeHome, { recursive: true });

    // Create a local bare remote and seed commit with update.sh + manifest
    runGit(bare, ['init', '--bare', '-b', 'main']);
    runGit(seed, ['init', '-b', 'main']);
    runGit(seed, ['remote', 'add', 'origin', bare]);
    fs.mkdirSync(path.join(seed, '.antigravity-plugin'), { recursive: true });
    fs.writeFileSync(path.join(seed, 'AGENTS.md'), '# test v1\n');
    fs.writeFileSync(path.join(seed, '.antigravity-plugin', 'plugin.json'), JSON.stringify({ name: 'ponytail-accounting', version: '1.0.0' }));
    fs.copyFileSync(path.join(ROOT, 'update.sh'), path.join(seed, 'update.sh'));
    fs.chmodSync(path.join(seed, 'update.sh'), 0o755);
    runGit(seed, ['add', '.']);
    runGit(seed, ['commit', '-m', 'v1.0.0']);
    runGit(seed, ['push', '-u', 'origin', 'main']);

    // Clone working copy
    runGit(tmp, ['clone', bare, clone]);

    // 1. Up-to-date check returns exit 0 and JSON status "up-to-date"
    const baseEnv = { ...process.env, HOME: fakeHome, PATH: `${fakeBin}:${process.env.PATH}` };
    let res = spawnSync('bash', [path.join(clone, 'update.sh'), '--check', '--json', '--branch', 'main'], {
      cwd: clone,
      encoding: 'utf8',
      env: baseEnv,
    });
    assert.equal(res.status, 0, res.stderr);
    assert.equal(JSON.parse(res.stdout).status, 'up-to-date');

    // Push a v1.1.0 commit to bare remote
    fs.writeFileSync(path.join(seed, '.antigravity-plugin', 'plugin.json'), JSON.stringify({ name: 'ponytail-accounting', version: '1.1.0' }));
    runGit(seed, ['add', '.']);
    runGit(seed, ['commit', '-m', 'v1.1.0']);
    runGit(seed, ['push', 'origin', 'main']);

    // 2. --check detects update and exits with code 10 ("update-available") without modifying working copy
    res = spawnSync('bash', [path.join(clone, 'update.sh'), '--check', '--json', '--branch', 'main'], {
      cwd: clone,
      encoding: 'utf8',
      env: baseEnv,
    });
    assert.equal(res.status, 10, `expected exit 10, got ${res.status}: ${res.stdout} ${res.stderr}`);
    assert.equal(JSON.parse(res.stdout).status, 'update-available');

    // 3. Refuses to pull over uncommitted local changes without --force
    fs.writeFileSync(path.join(clone, 'AGENTS.md'), '# dirty local edit\n');
    res = spawnSync('bash', [path.join(clone, 'update.sh'), '--auto', '--json', '--branch', 'main'], {
      cwd: clone,
      encoding: 'utf8',
      env: baseEnv,
    });
    assert.equal(res.status, 1);
    assert.match(JSON.parse(res.stdout).error, /uncommitted changes/);
    runGit(clone, ['checkout', '--', 'AGENTS.md']);

    // 4. Fake `agy` CLI (supporting install + validate, no built-in `update`) refreshes via agy plugin install
    const fakeAgy = path.join(fakeBin, 'agy');
    fs.writeFileSync(fakeAgy, `#!/usr/bin/env bash
echo "$*" >> ${JSON.stringify(agyLog)}
if [ "$1" = "plugin" ] && [ "$2" = "--help" ]; then
  echo "Commands:"
  echo "  install"
  echo "  validate"
  echo "  list"
  exit 0
fi
if [ "$1" = "plugin" ] && [ "$2" = "list" ]; then
  echo '[{"name":"ponytail-accounting"}]'
  exit 0
fi
exit 0
`, { mode: 0o755 });

    res = spawnSync('bash', [path.join(clone, 'update.sh'), '--auto', '--json', '--branch', 'main'], {
      cwd: clone,
      encoding: 'utf8',
      env: baseEnv,
    });
    assert.equal(res.status, 0, res.stderr);
    const out = JSON.parse(res.stdout);
    assert.equal(out.status, 'updated');
    assert.equal(out.beforeVersion, '1.0.0');
    assert.equal(out.localVersion, '1.1.0');
    assert.equal(out.agyMethod, 'agy-plugin-install');
    const agyCalls = fs.readFileSync(agyLog, 'utf8');
    assert.match(agyCalls, /plugin validate/);
    assert.match(agyCalls, /plugin install/);

    // 5. Fake `agy` CLI WITH built-in `agy plugin update` uses built-in update directly!
    fs.writeFileSync(agyLog, '');
    fs.writeFileSync(fakeAgy, `#!/usr/bin/env bash
echo "$*" >> ${JSON.stringify(agyLog)}
if [ "$1" = "plugin" ] && [ "$2" = "--help" ]; then
  echo "Commands:"
  echo "  install"
  echo "  update"
  echo "  list"
  exit 0
fi
exit 0
`, { mode: 0o755 });

    res = spawnSync('bash', [path.join(clone, 'update.sh'), '--auto', '--json', '--target', 'antigravity', '--branch', 'main'], {
      cwd: clone,
      encoding: 'utf8',
      env: baseEnv,
    });
    assert.equal(res.status, 0, res.stderr);
    const agyNativeOut = JSON.parse(res.stdout);
    assert.equal(agyNativeOut.agyMethod, 'agy-plugin-update');
    assert.match(fs.readFileSync(agyLog, 'utf8'), /plugin update ponytail-accounting/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
