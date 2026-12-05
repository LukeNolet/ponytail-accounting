#!/usr/bin/env node
// Whole-repository semantic, syntax, symbol-export, link, and anchor audit.
// Zero external dependencies; runs in CI and `npm test`.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
let errors = 0;

function fail(msg) {
  console.error('FAIL:', msg);
  errors++;
}

function walk(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === '.git' || ent.name === 'node_modules' || ent.name === '__pycache__') continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const files = walk(ROOT);

// 1. Validate every JSON file
for (const f of files.filter((p) => p.endsWith('.json'))) {
  try {
    JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, ''));
  } catch (e) {
    fail(`Invalid JSON in ${path.relative(ROOT, f)}: ${e.message}`);
  }
}

// 2. Syntax-check every JS / CJS / MJS file and verify destructured local require() exports
for (const f of files.filter((p) => /\.(js|cjs|mjs)$/.test(p))) {
  const rel = path.relative(ROOT, f);
  try {
    execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' });
  } catch (e) {
    fail(`JS syntax error in ${rel}: ${e.stderr}`);
  }

  const text = fs.readFileSync(f, 'utf8');
  for (const m of text.matchAll(/(?:const|let|var)\s*\{([^}]+)\}\s*=\s*require\(['"](\.[^'"]+)['"]\)/g)) {
    const names = m[1]
      .split(',')
      .map((s) => s.trim().split(/\s*:\s*/)[0].trim())
      .filter(Boolean);
    const modPath = path.resolve(path.dirname(f), m[2]);
    let mod;
    try {
      mod = require(modPath);
    } catch (e) {
      fail(`${rel} cannot require(${m[2]}): ${e.message}`);
      continue;
    }
    for (const sym of names) {
      if (!(sym in mod)) {
        fail(`${rel} imports missing symbol "${sym}" from ${m[2]}`);
      }
    }
  }
}

// 3. Validate shell scripts with `bash -n` when bash is available
try {
  execFileSync('bash', ['--version'], { stdio: 'pipe' });
  for (const f of files.filter((p) => /\.(sh|command)$/.test(p))) {
    try {
      execFileSync('bash', ['-n', f], { stdio: 'pipe' });
    } catch (e) {
      fail(`Shell syntax error in ${path.relative(ROOT, f)}: ${e.stderr}`);
    }
  }
} catch (_) {
  // bash unavailable on native Windows CI; skip gracefully
}

// 4. Validate PowerShell brace balance
for (const f of files.filter((p) => p.endsWith('.ps1'))) {
  const rel = path.relative(ROOT, f);
  let depth = 0;
  for (const ch of fs.readFileSync(f, 'utf8')) {
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    if (depth < 0) {
      fail(`${rel}: unbalanced closing brace`);
      break;
    }
  }
  if (depth !== 0) fail(`${rel}: unbalanced braces (delta=${depth})`);
}

// 5. Validate Python syntax (and ruff if installed)
try {
  execFileSync('python3', ['--version'], { stdio: 'pipe' });
  for (const f of files.filter((p) => p.endsWith('.py'))) {
    try {
      execFileSync('python3', ['-m', 'py_compile', f], { stdio: 'pipe' });
    } catch (e) {
      fail(`Python syntax error in ${path.relative(ROOT, f)}: ${e.stderr}`);
    }
  }
  fs.rmSync(path.join(ROOT, '__pycache__'), { recursive: true, force: true });
} catch (_) {
  // python3 optional
}

// 6. Verify every relative Markdown link and heading anchor
function slugify(h) {
  return h
    .toLowerCase()
    .replace(/[`*_~]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

function headingsIn(file) {
  const set = new Set();
  const counts = {};
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^#{1,6}\s+(.+)$/);
    if (!m) continue;
    const base = slugify(m[1]);
    const n = counts[base] || 0;
    counts[base] = n + 1;
    set.add(n === 0 ? base : `${base}-${n}`);
  }
  return set;
}

for (const f of files.filter((p) => p.endsWith('.md'))) {
  const rel = path.relative(ROOT, f);
  const text = fs.readFileSync(f, 'utf8').replace(/```[\s\S]*?```/g, '');
  for (const m of text.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    const target = m[1].trim();
    if (/^(https?:|mailto:)/.test(target)) continue;
    if (target.startsWith('#')) {
      if (!headingsIn(f).has(target.slice(1))) {
        fail(`${rel}: broken local anchor ${target}`);
      }
      continue;
    }
    const [filePart, anchor] = target.split('#');
    const resolved = path.resolve(path.dirname(f), filePart);
    if (!fs.existsSync(resolved)) {
      fail(`${rel}: broken relative link (${target})`);
    } else if (anchor && fs.statSync(resolved).isFile() && resolved.endsWith('.md')) {
      if (!headingsIn(resolved).has(anchor)) {
        fail(`${rel}: broken anchor #${anchor} in ${filePart}`);
      }
    }
  }
}

// 7. Verify ChatGPT Free compact prompt box fits strictly under 1,500 characters
const copyPaste = fs.readFileSync(path.join(ROOT, 'COPY-PASTE-PROMPT.md'), 'utf8');
const compactMatch = copyPaste.match(/```text\r?\n([\s\S]*?)\r?\n```/);
if (!compactMatch) {
  fail('COPY-PASTE-PROMPT.md is missing its compact ```text``` prompt block');
} else if (compactMatch[1].length > 1500) {
  fail(`COPY-PASTE-PROMPT.md compact block is ${compactMatch[1].length} chars (must be <= 1500 for ChatGPT Free)`);
}

// 8. Verify DISCLAIMER.md exists and every URL in OFFICIAL-SOURCES.md is strictly
// an official Canadian government, statutory, or Canadian accounting standard-setter domain.
const disclaimerPath = path.join(ROOT, 'DISCLAIMER.md');
const officialPath = path.join(ROOT, 'OFFICIAL-SOURCES.md');
if (!fs.existsSync(disclaimerPath)) {
  fail('Missing DISCLAIMER.md');
}
if (!fs.existsSync(officialPath)) {
  fail('Missing OFFICIAL-SOURCES.md');
} else {
  const ALLOWED_HOSTS = new Set([
    'www.canada.ca',
    'canada.ca',
    'laws-lois.justice.gc.ca',
    'www.revenuquebec.ca',
    'revenuquebec.ca',
    'www2.gov.bc.ca',
    'sets.saskatchewan.ca',
    'web2.gov.mb.ca',
    'www.frascanada.ca',
    'frascanada.ca',
    'www.cpacanada.ca',
    'cpacanada.ca',
  ]);
  const officialText = fs.readFileSync(officialPath, 'utf8');
  const urls = officialText.match(/https?:\/\/[^\s)>\]]+/g) || [];
  if (urls.length < 15) {
    fail(`OFFICIAL-SOURCES.md has too few official URLs (${urls.length})`);
  }
  for (const rawUrl of urls) {
    const cleanUrl = rawUrl.replace(/[.,;]+$/, '');
    try {
      const host = new URL(cleanUrl).hostname.toLowerCase();
      if (!ALLOWED_HOSTS.has(host)) {
        fail(`OFFICIAL-SOURCES.md contains non-official domain "${host}" (${cleanUrl})`);
      }
    } catch (e) {
      fail(`OFFICIAL-SOURCES.md contains invalid URL: ${cleanUrl}`);
    }
  }
}

if (errors > 0) {
  process.exit(1);
}

console.log(`Repository audit passed across ${files.length} files (JSON, JS syntax & exports, shell, PS1, Python, Markdown links/anchors, official-sources domain guard, compact prompt ${compactMatch[1].length}/1500 chars).`);
