#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

function read(relPath) {
  return fs.readFileSync(path.join(root, relPath), 'utf8').replace(/\r\n/g, '\n').trim();
}

function stripFrontmatter(text) {
  return text.replace(/^---\n[\s\S]*?\n---\n*/, '').trim();
}

const agents = read('AGENTS.md');
const canonical = agents.replace(/\n\n\(Yes, this file also applies[\s\S]*?\)$/, '').trim();

const copies = [
  [
    '.cursor/rules/ponytail-ca.mdc',
    stripFrontmatter,
    `---\ndescription: Ponytail Accounting (Canada) — senior Canadian CPA & bookkeeper mode\nglobs:\nalwaysApply: true\n---\n\n${canonical}\n`,
  ],
  ['.windsurf/rules/ponytail-ca.md', text => text.trim(), `${canonical}\n`],
  ['.clinerules/ponytail-ca.md', text => text.trim(), `${canonical}\n`],
  ['.agents/rules/ponytail-ca.md', text => text.trim(), `${canonical}\n`],
  ['rules/AGENTS.md', text => text.trim(), `${canonical}\n`],
  ['.qoder/rules/ponytail-ca.md', text => text.trim(), `${canonical}\n`],
  ['.github/copilot-instructions.md', text => text.trim(), `${canonical}\n`],
  [
    '.kiro/steering/ponytail-ca.md',
    stripFrontmatter,
    `---\ntitle: Ponytail Accounting (Canada)\ninclusion: always\n---\n\n${canonical}\n`,
  ],
];

if (process.argv.includes('--sync')) {
  for (const [relPath, , rendered] of copies) {
    const abs = path.join(root, relPath);
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, rendered, 'utf8');
    console.log(`synced ${relPath}`);
  }
  process.exit(0);
}

let failed = false;

for (const [relPath, normalize] of copies) {
  const actual = normalize(read(relPath));
  if (actual !== canonical) {
    console.error(`${relPath} drifted from AGENTS.md`);
    failed = true;
  }
}

// Assert load-bearing Canadian accounting invariants survive verbatim in
// SKILL.md, AGENTS.md, and COPY-PASTE-PROMPT.md.
const INVARIANTS = [
  'EXPERIMENTAL',
  '100% AI-GENERATED',
  'EDUCATIONAL PURPOSES ONLY',
  'NO WARRANTY',
  'canada.ca',
  'place of supply',
  '14%',
  'Revenu Québec',
  '$30,000',
  '50%',
  'ITA s. 15(2)',
  'T2 Schedule 1',
  'VERIFY:',
  'ADJUST:',
  'Dr = Cr',
  '6-year record retention',
  'licensed Canadian CPA',
];

const skill = read('skills/ponytail-ca/SKILL.md');
const copyPaste = read('COPY-PASTE-PROMPT.md');
const sources = [
  ['skills/ponytail-ca/SKILL.md', skill],
  ['AGENTS.md', agents],
  ['COPY-PASTE-PROMPT.md', copyPaste],
];

for (const phrase of INVARIANTS) {
  for (const [label, text] of sources) {
    if (!text.includes(phrase)) {
      console.error(`${label} is missing rule invariant: "${phrase}"`);
      failed = true;
    }
  }
}

if (failed) {
  console.error('Run `node scripts/check-rule-copies.js --sync` or update SKILL.md / AGENTS.md / COPY-PASTE-PROMPT.md.');
  process.exit(1);
}

console.log(`Rule copies match AGENTS.md; ${INVARIANTS.length} Canadian accounting invariants present in SKILL.md, AGENTS.md, and COPY-PASTE-PROMPT.md.`);
