// R-371, the wiring. The rule these tests hold is Main's condition on turning the checker on: a page that was never measured must
// not print the same line as a page that passed. So the WARN carries the file and the count, and a declared scale carries the
// verdict - FAIL naming the value, property and file, PASS naming the scale.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const site = (css) => {
  const dir = mkdtempSync(join(tmpdir(), 'ship-gate-spacing-'));
  writeFileSync(join(dir, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>t</title><style>\n${css}\n</style></head><body><main><h1>t</h1></main></body></html>`);
  return dir;
};
const gate = (dir) => {
  const r = spawnSync(process.execPath, [join(ROOT, 'tools', 'ship-gate.mjs'), dir, '--tier', 'normal', '--static-only'], { encoding: 'utf8', timeout: 120000 });
  const out = (r.stdout || '') + (r.stderr || '');
  const line = out.split('\n').find((l) => /^(PASS|WARN|FAIL|ERROR)\s+spacing-check/.test(l)) || '';
  return { out, line };
};
const withSite = (css, fn) => { const dir = site(css); try { fn(dir); } finally { rmSync(dir, { recursive: true, force: true }); } };

test('a page with no declared scale warns, and the line carries the count so it cannot read as a pass', () => {
  withSite('.x{margin:4px 13px;padding:16px}', (dir) => {
    const { line } = gate(dir);
    assert.match(line, /^WARN\s+spacing-check/, `expected a WARN line, got: ${line}`);
    assert.match(line, /no scale declared/, 'the line says why it is a warn');
    assert.match(line, /3 spacing declaration\(s\)/, 'and how many declarations went unjudged');
    assert.doesNotMatch(line, /^PASS/, 'a page nobody measured must not print PASS');
  });
});

test('a declared scale that a value breaks fails, naming the value, the property and the file', () => {
  withSite('/* spacing-check: scale 4px */\n.x{margin:4px 13px;padding:16px}', (dir) => {
    const { line } = gate(dir);
    assert.match(line, /^FAIL\s+spacing-check/, `expected a FAIL line, got: ${line}`);
    assert.match(line, /13px on margin/);
    assert.match(line, /index\.html/);
  });
});

test('a declared scale with every value on it passes, and names the scale', () => {
  withSite('/* spacing-check: scale 4px */\n.x{margin:4px 8px;padding:16px}', (dir) => {
    const { line } = gate(dir);
    assert.match(line, /^PASS\s+spacing-check/);
    assert.match(line, /declared 4px scale/);
  });
});
