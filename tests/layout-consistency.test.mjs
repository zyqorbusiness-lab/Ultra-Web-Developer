import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const layout = readFileSync(join(ROOT, 'skills/layout-grid-spacing/SKILL.md'), 'utf8');
const typo = readFileSync(join(ROOT, 'skills/typography-premium/SKILL.md'), 'utf8');
const audit = readFileSync(join(ROOT, 'skills/layout-grid-spacing/scripts/layout-audit.js'), 'utf8');
const slop = readFileSync(join(ROOT, 'skills/anti-ui-slop/scripts/slop-rules.mjs'), 'utf8');

test('no sentence repeats verbatim back to back in layout-grid-spacing', () => {
  const sentences = layout.split(/(?<=[.!?]) /).map((s) => s.trim()).filter((s) => s.length > 60);
  const seen = new Set();
  for (const s of sentences) {
    assert.ok(!seen.has(s), `duplicated sentence: ${s.slice(0, 80)}`);
    seen.add(s);
  }
});

test('line-length limit agrees: audit script default = typography T-R7 maximum = the checklist text', () => {
  const max = typo.match(/Body measure 45-(\d+) characters/);
  assert.ok(max, 'T-R7 range not found');
  assert.ok(audit.includes(`opts.maxChars || ${max[1]}`), `layout-audit.js default is not ${max[1]}`);
  assert.ok(layout.includes(`no paragraph over ${max[1]} characters a line`), 'checklist text disagrees');
});

test('slop-check long-lines rule uses the same maximum (typography T-R7)', () => {
  const max = typo.match(/Body measure 45-(\d+) characters/);
  assert.ok(max, 'T-R7 range not found');
  const th = slop.match(/long-lines[\s\S]*?threshold: 'max-width over (\d+)ch/);
  assert.ok(th, 'long-lines threshold not found');
  assert.equal(th[1], max[1], 'slop-rules.mjs long-lines ch cap disagrees with T-R7');
  assert.ok(slop.includes(`+m[1] > ${max[1]}`), 'long-lines check comparison disagrees with its threshold');
});
