import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = readFileSync(join(ROOT, 'skills/typography-premium/SKILL.md'), 'utf8');
const playbook = readFileSync(join(ROOT, 'skills/premium-website-playbook/SKILL.md'), 'utf8');

// typography-premium owns the numbers (START-HERE precedence: the skill is the repo standard);
// the playbook quotes them and must not drift.
test('body line-height range matches the owning skill', () => {
  const s = skill.match(/body (\d\.\d+)-(\d\.\d+)\./);
  const p = playbook.match(/body line-height (\d\.\d+)-(\d\.\d+)/);
  assert.ok(s && p, 'range not found in one of the files');
  assert.deepEqual(p.slice(1, 3), s.slice(1, 3));
});

test('body measure range matches the owning skill', () => {
  const s = skill.match(/measure (\d+)-(\d+) characters/);
  const p = playbook.match(/measure (\d+)-(\d+) characters/);
  assert.ok(s && p, 'range not found in one of the files');
  assert.deepEqual(p.slice(1, 3), s.slice(1, 3));
});

test('display tracking at 56-80px matches the owning skill table', () => {
  const s = skill.match(/\| 56-80px \| [\d.]+ \/ [\d.]+ \| (-0\.\d+em) \|/);
  assert.ok(s, 'tracking table row not found in typography-premium');
  assert.ok(playbook.includes(`${s[1]} at 56-80px`), `playbook does not quote ${s[1]} at 56-80px`);
});

test('T-R4 tracking values match type-scale.mjs tracking() at the band edges', async () => {
  const { tracking } = await import('../skills/typography-premium/scripts/type-scale.mjs');
  const t = skill;
  assert.equal(tracking(80), '-0.04em');
  assert.equal(tracking(56), '-0.035em');
  assert.match(t, /T-R4 \|[^\n]*-0\.04em at 80px\+, -0\.035em at 56-80px/);
  assert.match(t, /56-80px[^\n]*-0\.035em/); // the by-size table row agrees
});
