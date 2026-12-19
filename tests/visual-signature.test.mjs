// Visual regression gate: every component demo render must match its recorded
// signature in docs/visual-baselines.json (tools/visual-signature.mjs --check).
// This test is the wiring: `npm test` is what CI runs on every push and what
// the repo gate runs in shards before a push, so a layout shift, a vanished
// section or colour drift in any of the 20 demos fails both. The four demos
// that arrived with the ecosystem round (bento-feature-grid, bottom-nav,
// floating-glass-cards, stat-chips-row) are covered like the original sixteen.
// Browser: playwright-core from skills/qa-harness, installed by CI before
// `npm test`. Without it the live check skips with the install message, the
// same pattern as tests/components-smoke.test.mjs; the coverage assertions
// below never skip, so a missing baseline fails even on a browserless box.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { componentDemos, compare } from '../tools/visual-signature.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const baselines = JSON.parse(readFileSync(join(ROOT, 'docs', 'visual-baselines.json'), 'utf8'));

test('visual baselines cover every component demo, imported four included', () => {
  const demos = componentDemos();
  assert.equal(demos.length, 20, `expected 20 component demos, found ${demos.length}: ${demos.join(', ')}`);
  for (const name of ['bento-feature-grid', 'bottom-nav', 'floating-glass-cards', 'stat-chips-row'])
    assert.ok(demos.includes(name), `${name} must be in the visual check, not excluded`);
  assert.deepEqual(Object.keys(baselines).sort(), demos,
    'baseline keys and rendered demos must match in both directions');
  for (const [name, b] of Object.entries(baselines)) {
    assert.equal(b.values.length, 16 * 16 * 3, `${name}: baseline grid must be 16x16 RGB`);
    assert.ok(b.values.every((v) => Number.isInteger(v) && v >= 0 && v <= 255), `${name}: grid values are bytes`);
  }
});

test('visual compare passes an identical grid and fails a shifted one', () => {
  const base = baselines.marquee.values;
  assert.equal(compare(base, [...base]).ok, true, 'identical grid must pass');
  const shifted = base.map((v) => Math.min(255, v + 60));
  assert.equal(compare(base, shifted).ok, false, 'a grid shifted by 60 per channel must fail');
  assert.equal(compare(base, base.slice(3)).ok, false, 'a short grid must fail, not compare a prefix');
});

test('visual-signature --check passes for all 20 demos (CI + repo-gate wiring)', { timeout: 300000 }, (t) => {
  const r = spawnSync(process.execPath, ['tools/visual-signature.mjs', '--check'],
    { cwd: ROOT, encoding: 'utf8', timeout: 280000, env: process.env });
  const out = `${r.stdout || ''}${r.stderr || ''}`;
  if (r.status === 2 && /playwright-core not found/.test(out)) {
    t.skip('browser not available: playwright-core not found (install: npm install + npx playwright install chromium in skills/qa-harness)');
    return;
  }
  assert.equal(r.status, 0, `visual-signature --check must exit 0:\n${out}`);
  assert.match(out, /visual-signature: PASS \(20 component\(s\)\)/);
  assert.equal((out.match(/^ok\s+/gm) || []).length, 20, 'one ok line per component, counted not just present');
});
