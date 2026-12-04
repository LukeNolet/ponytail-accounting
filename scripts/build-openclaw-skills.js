#!/usr/bin/env node
// Generate the OpenClaw / ClawHub skill package (.openclaw/skills/) from the
// canonical skills/. Each OpenClaw SKILL.md requires a single-line description
// under 160 chars; the body is copied verbatim from skills/<name>/SKILL.md.

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const HOMEPAGE = 'https://github.com/LukeNolet/ponytail-accounting';

const DESCRIPTIONS = {
  'ponytail-ca': 'Senior Canadian CPA & bookkeeper mode: balanced entries to the cent, CRA/Revenu Quebec accuracy, zero US tax bleed, plain-English risk notes.',
  'ponytail-ca-review': 'Canadian CPA quality review of an entry, GST/HST return, payroll run, reconciliation, spreadsheet, or script. Plain-English findings, edits nothing.',
  'ponytail-ca-audit': 'Full-books and CRA audit-readiness scan of a client folder, trial balance, or workspace, ranked most urgent first. One-shot report.',
  'ponytail-ca-open': 'Harvest VERIFY:, ADJUST:, MISSING:, CRA:, and shortcut: accounting markers into one working-paper Open Items Ledger. One-shot report.',
  'ponytail-ca-rates': '2026 Canadian GST/HST/PST/QST rates, CPP/CPP2/EI/QPP/QPIP maximums, CRA deadlines, and compliance limits cheat sheet. One-shot display.',
  'ponytail-ca-help': 'Quick reference for ponytail-accounting levels, commands, and province/entity configuration. One-shot display.',
};

const NAMES = Object.keys(DESCRIPTIONS);

function sourceBody(name) {
  const src = fs.readFileSync(path.join(ROOT, 'skills', name, 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
  const fm = src.match(/^---\n[\s\S]*?\n---\n?/);
  if (!fm) throw new Error(`skills/${name}/SKILL.md has no frontmatter`);
  return src.slice(fm[0].length);
}

function render(name) {
  const desc = DESCRIPTIONS[name];
  if (desc.length > 160 || desc.includes('\n') || desc.includes('"')) {
    throw new Error(`description for ${name} must be one line, no quotes, under 160 chars`);
  }
  const frontmatter =
    `---\nname: ${name}\ndescription: "${desc}"\nhomepage: ${HOMEPAGE}\nlicense: MIT\n---\n`;
  return frontmatter + sourceBody(name);
}

function outPath(name) {
  return path.join(ROOT, '.openclaw', 'skills', name, 'SKILL.md');
}

module.exports = { DESCRIPTIONS, NAMES, render, outPath, sourceBody };

if (require.main === module) {
  for (const name of NAMES) {
    const p = outPath(name);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, render(name), 'utf8');
    console.log('wrote', path.relative(ROOT, p).replace(/\\/g, '/'));
  }
}
