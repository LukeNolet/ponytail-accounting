const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { pathToFileURL } = require('node:url');

const ROOT = path.join(__dirname, '..');

test('OpenCode plugin registers all 6 Canadian accounting commands & skills (V1 & V2)', async () => {
  const mod = await import(pathToFileURL(path.join(ROOT, '.opencode', 'plugins', 'ponytail-ca.mjs')).href);
  const plugin = mod.default;
  assert.equal(plugin.id, 'ponytail-accounting');

  const addedSkills = [];
  const addedCommands = [];
  const hooks = {};

  await plugin.setup({
    skill: { transform: async (fn) => fn({ add: (s) => addedSkills.push(s) }) },
    command: { transform: async (fn) => fn({ add: (c) => addedCommands.push(c) }) },
    session: { hook: async (name, fn) => { hooks[name] = fn; }, prompt: async () => {} },
  });

  assert.equal(addedSkills.length, 6);
  assert.equal(addedCommands.length, 6);
  assert.ok(addedSkills.some((s) => s.id === 'ponytail-ca'));
  assert.ok(addedSkills.some((s) => s.id === 'ponytail-ca-rates'));
  assert.ok(addedCommands.some((c) => c.name === 'ponytail-ca-review'));

  const ctxEvent = { system: [] };
  hooks.context(ctxEvent);
  assert.equal(ctxEvent.system.length, 1);
  assert.match(ctxEvent.system[0].text, /PONYTAIL-CA ACCOUNTING MODE ACTIVE/);

  const v1 = await plugin.server({});
  const cfg = {};
  await v1.config(cfg);
  assert.ok(cfg.command['ponytail-ca']);
  assert.ok(cfg.command['ponytail-ca-audit']);
});

test('Pi extension parses commands, completes provinces/entities, and injects instructions', async () => {
  const mod = await import(pathToFileURL(path.join(ROOT, 'pi-extension', 'index.js')).href);
  assert.deepEqual(mod.parsePonytailCommand('ultra', 'full', 'full'), { type: 'set-mode', mode: 'ultra' });
  assert.deepEqual(mod.parsePonytailCommand('province NS', 'full', 'full'), { type: 'set-province', value: 'NS' });
  assert.deepEqual(mod.parsePonytailCommand('entity ccpc', 'full', 'full'), { type: 'set-entity', value: 'ccpc' });
  assert.deepEqual(mod.parsePonytailCommand('', 'full', 'full'), { type: 'status' });
  assert.deepEqual(mod.parsePonytailCommand('', 'full', 'off'), { type: 'set-mode', mode: 'full' });

  const provComp = mod.completePonytailArgs('province N');
  assert.ok(provComp.some((c) => c.value === 'province NS'));
  assert.ok(provComp.some((c) => c.value === 'province NB'));

  const registered = {};
  const handlers = {};
  mod.default({
    registerCommand: (name, def) => { registered[name] = def; },
    on: (ev, fn) => { handlers[ev] = fn; },
    appendEntry: () => {},
    sendUserMessage: () => {},
  });
  assert.ok(registered['ponytail-ca']);
  assert.ok(registered['ponytail-ca-rates']);
  assert.ok(registered['ponytail-ca-open']);

  const ev = { systemPromptOptions: { sections: {} } };
  await handlers.before_agent_start(ev);
  assert.match(ev.systemPromptOptions.sections['ponytail-ca'], /PONYTAIL-CA ACCOUNTING MODE ACTIVE/);
});

test('Hermes Python plugin registers skills, injects context, and rewrites /ponytail-ca-* commands', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pt-ca-hermes-'));
  try {
    const pyCode = `
import importlib.util, os, sys
spec = importlib.util.spec_from_file_location("ponytail_accounting", ${JSON.stringify(path.join(ROOT, '__init__.py'))})
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

ctx_str = mod.build_injected_context("full")
assert "PONYTAIL-CA ACCOUNTING MODE ACTIVE" in ctx_str
assert "Nova Scotia" in ctx_str
assert "Default home province: BC" in ctx_str

class FakeEvent:
    text = "/ponytail-ca-review Q2 GST return"
rewritten = mod.rewrite_gateway_command(FakeEvent())
assert rewritten["action"] == "rewrite"
assert "ponytail-accounting:ponytail-ca-review" in rewritten["text"]
assert "Q2 GST return" in rewritten["text"]

assert mod._handle_mode_command("ultra") == "Ponytail-CA mode set to ultra."
assert mod._handle_mode_command("off") == "Ponytail-CA mode set to off."
print("HERMES_OK")
`;
    const out = execFileSync('python3', ['-c', pyCode], {
      encoding: 'utf8',
      env: { ...process.env, HOME: tmp, XDG_CONFIG_HOME: path.join(tmp, '.config'), PONYTAIL_CA_PROVINCE: 'BC' },
    });
    assert.match(out, /HERMES_OK/);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
