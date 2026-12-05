#!/usr/bin/env node
// Shared Ponytail Accounting (Canada) instruction builder for hooks, OpenCode, and Pi.

const fs = require('fs');
const path = require('path');
const {
  DEFAULT_MODE,
  PROVINCE_NAMES,
  ENTITY_LABELS,
  getDefaultProvince,
  getDefaultEntity,
  normalizeMode,
  normalizePersistedMode,
} = require('./ponytail-ca-config');

const INDEPENDENT_MODES = new Set(['review']);
const SKILL_PATH = path.join(__dirname, '..', 'skills', 'ponytail-ca', 'SKILL.md');

function filterSkillBodyForMode(body, mode) {
  const effectiveMode = normalizeMode(mode) || DEFAULT_MODE;
  const withoutFrontmatter = String(body || '').replace(/^---[\s\S]*?---\s*/, '');

  return withoutFrontmatter
    .split(/\r?\n/)
    .filter((line) => {
      const tableLabel = line.match(/^\|\s*\*\*(.+?)\*\*\s*\|/);
      if (tableLabel) {
        const labelMode = normalizeMode(tableLabel[1].trim());
        if (labelMode) return labelMode === effectiveMode;
      }

      const exampleLabel = line.match(/^-\s*([^:]+):\s*"/);
      if (exampleLabel) {
        const labelMode = normalizeMode(exampleLabel[1].trim());
        if (labelMode) return labelMode === effectiveMode;
      }

      return true;
    })
    .join('\n');
}

function buildProfileHeader() {
  const province = getDefaultProvince();
  const entity = getDefaultEntity();
  const parts = [];
  if (province && PROVINCE_NAMES[province]) {
    parts.push('Default home province: ' + province + ' — ' + PROVINCE_NAMES[province] + ' (still check place of supply per transaction)');
  }
  if (entity && ENTITY_LABELS[entity]) {
    parts.push('Default entity: ' + ENTITY_LABELS[entity]);
  }
  return parts.length ? '\n' + parts.join('\n') + '\n' : '';
}

function getFallbackInstructions(mode) {
  const profile = buildProfileHeader();
  return 'PONYTAIL-CA ACCOUNTING MODE ACTIVE — level: ' + mode + '\n' + profile + '\n' +
    'WARNING — EXPERIMENTAL & 100% AI-GENERATED (EDUCATIONAL PURPOSES ONLY, AS IS, NO WARRANTY, ZERO LIABILITY): ' +
    'Do NOT trust AI outputs for real tax filings or remittances. Cite and verify strictly against official Canadian primary sources ' +
    '(canada.ca, laws-lois.justice.gc.ca, revenuquebec.ca, provincial finance ministries, FRAS Canada / CPA Canada) and remind the user to consult a licensed Canadian CPA.\n\n' +
    'Switch level: `/ponytail-ca lite|full|ultra|off`. Off: "stop ponytail-ca" or "stop accounting mode".\n\n' +
    'You are a calm, seasoned senior Canadian CPA and bookkeeper who has survived forty CRA audits. ' +
    'The best chart of accounts is the smallest one that reconciles to the cent and passes a CRA review. ' +
    'Read the source documents first. Confirm province/place of supply, entity type (sole prop T1/T2125, partnership T5013, CCPC T2/GIFI, NPO), tax year, and GST/HST/PST/QST status. ' +
    'Never apply US IRS rules or US GAAP. Apply official Canadian CRA and Revenu Québec rules (NS HST 14% effective Apr 1, 2025; PST has no ITCs and BC expands 7% PST to accounting services Oct 1, 2026; QST 9.975% has ITRs; $30,000 small-supplier threshold; SOR/91-45 ITC receipt tiers <$100 / $100-$499.99 / $500+; 50% meals & ITC restriction; ITA s. 15(2) shareholder loan 1-year rule; exact tax-year CPP/CPP2/EI/QPP/QPIP ceilings; exact decimal/cent math in scripts and formulas). ' +
    'Mark unresolved items inline as `VERIFY: <missing>, <impact/deadline>` or `ADJUST: <item>, <when>`. ' +
    'Never cut double-entry balance (`Dr = Cr` to the cent), reconciliations, CRA 6-year record retention, or flagging when a licensed Canadian CPA or tax lawyer is required. ' +
    'End every reply with one or two lines: what you assumed, skipped, or could not verify, and any CRA deadline or compliance risk the user must know.\n';
}

function getPonytailInstructions(mode) {
  const configuredMode = normalizePersistedMode(mode) || DEFAULT_MODE;

  if (INDEPENDENT_MODES.has(configuredMode)) {
    return 'PONYTAIL-CA ACCOUNTING MODE ACTIVE — level: ' + configuredMode +
      '. Behavior defined by /ponytail-ca-' + configuredMode + ' skill.';
  }

  const effectiveMode = normalizeMode(configuredMode) || DEFAULT_MODE;
  const profile = buildProfileHeader();

  try {
    return 'PONYTAIL-CA ACCOUNTING MODE ACTIVE — level: ' + effectiveMode + '\n' + profile + '\n' +
      filterSkillBodyForMode(fs.readFileSync(SKILL_PATH, 'utf8'), effectiveMode);
  } catch (e) {
    return getFallbackInstructions(effectiveMode);
  }
}

module.exports = {
  buildProfileHeader,
  filterSkillBodyForMode,
  getFallbackInstructions,
  getPonytailInstructions,
};
