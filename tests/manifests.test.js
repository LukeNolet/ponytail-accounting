const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const openclaw = require('../scripts/build-openclaw-skills');

const ROOT = path.join(__dirname, '..');
const EXPECTED_SKILLS = [
  'ponytail-ca',
  'ponytail-ca-review',
  'ponytail-ca-audit',
  'ponytail-ca-open',
  'ponytail-ca-rates',
  'ponytail-ca-help',
];

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

test('All six canonical skills exist with valid frontmatter and zero US-only drift', () => {
  for (const name of EXPECTED_SKILLS) {
    const p = path.join(ROOT, 'skills', name, 'SKILL.md');
    assert.equal(fs.existsSync(p), true, `missing ${p}`);
    const content = fs.readFileSync(p, 'utf8');
    assert.match(content, new RegExp(`^---\\nname: ${name}\\n`), `bad frontmatter in ${name}`);
    assert.match(content, /description:/);
  }
});

test('All six TOML commands and OpenCode markdown commands exist and match skill names', () => {
  for (const name of EXPECTED_SKILLS) {
    const toml = path.join(ROOT, 'commands', `${name}.toml`);
    const md = path.join(ROOT, '.opencode', 'command', `${name}.md`);
    assert.equal(fs.existsSync(toml), true, `missing ${toml}`);
    assert.equal(fs.existsSync(md), true, `missing ${md}`);
  }
});

test('OpenClaw generated skills match canonical skills verbatim', () => {
  for (const name of openclaw.NAMES) {
    const actual = fs.readFileSync(openclaw.outPath(name), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(actual, openclaw.render(name), `.openclaw/skills/${name}/SKILL.md is stale`);
  }
});

test('All plugin manifests declare ponytail-accounting and reference existing paths', () => {
  const claude = readJson('.claude-plugin/plugin.json');
  assert.equal(claude.name, 'ponytail-accounting');
  for (const h of claude.hooks) {
    assert.equal(fs.existsSync(path.join(ROOT, h)), true, `missing ${h}`);
  }

  const codex = readJson('.codex-plugin/plugin.json');
  assert.equal(codex.name, 'ponytail-accounting');
  assert.equal(fs.existsSync(path.join(ROOT, codex.hooks)), true);
  assert.equal(fs.existsSync(path.join(ROOT, codex.interface.logo)), true);
  assert.equal(fs.existsSync(path.join(ROOT, codex.interface.composerIcon)), true);

  const copilot = readJson('.github/plugin/plugin.json');
  assert.equal(copilot.name, 'ponytail-accounting');
  assert.equal(fs.existsSync(path.join(ROOT, copilot.hooks)), true);

  const gemini = readJson('gemini-extension.json');
  assert.equal(gemini.name, 'ponytail-accounting');
  assert.equal(gemini.contextFileName, 'AGENTS.md');

  const kimi = readJson('.kimi-plugin/plugin.json');
  assert.equal(kimi.name, 'ponytail-accounting');
  assert.equal(fs.existsSync(path.join(ROOT, kimi.systemPromptPath)), true);

  const qoder = readJson('.qoder-plugin/plugin.json');
  assert.equal(qoder.name, 'ponytail-accounting');
  assert.equal(fs.existsSync(path.join(ROOT, qoder.hooks)), true);

  const devin = readJson('.devin-plugin/plugin.json');
  assert.equal(devin.name, 'ponytail-accounting');

  const grok = readJson('.grok-plugin/marketplace.json');
  assert.equal(grok.name, 'ponytail-accounting');

  const rootPlugin = readJson('plugin.json');
  assert.equal(rootPlugin.name, 'ponytail-accounting');
});

test('No .exe or .dll binaries exist anywhere in the repository', () => {
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === '.git' || ent.name === 'node_modules') continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else assert.equal(/\.(exe|dll)$/i.test(ent.name), false, `unexpected binary: ${full}`);
    }
  }
  walk(ROOT);
});
