import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'skills', 'liquid-glass-ui');
const SKILL = readFileSync(join(DIR, 'SKILL.md'), 'utf8');

test('the Files table kit sizes are the recomputed sizes, not typed guesses', () => {
  for (const f of ['liquid-glass.css', 'liquid-glass.js']) {
    const buf = readFileSync(join(DIR, 'kit', f));
    const kb = `${Math.round(buf.length / 1024)} KB`;
    const gkb = `${(gzipSync(buf).length / 1024).toFixed(1)} KB gzip`;
    assert.ok(SKILL.includes(`${f}`), `${f} not named in SKILL.md`);
    const line = SKILL.split('\n').find((l) => l.startsWith(`kit/${f} `) || l.startsWith(`kit/${f}\t`));
    assert.ok(line && line.includes(`(${kb}, ${gkb})`), `${f}: table says "${line}", computed (${kb}, ${gkb})`);
  }
});

test('section numbering has no letter-suffixed sections', () => {
  const bad = SKILL.match(/^## \d+[a-z]\./m);
  assert.ok(!bad, `letter-suffixed section heading: ${bad && bad[0]}`);
});

test('checklist.md section references point at sections that exist', () => {
  const checklist = readFileSync(join(DIR, 'checklist.md'), 'utf8');
  for (const m of checklist.matchAll(/SKILL\.md §(\d+)/g)) {
    assert.ok(new RegExp(`^## ${m[1]}[. ]`, 'm').test(SKILL), `checklist references §${m[1]}, which does not exist`);
  }
});

test('every skill that quotes the glass ceiling quotes the same number and the same unit', () => {
  const rules = readFileSync(join(ROOT, 'skills', 'anti-ui-slop', 'scripts', 'slop-rules.mjs'), 'utf8');
  const n = rules.match(/id: 'glass-overuse'.*threshold: 'more than (\d+) backdrop-filter/s)[1];
  for (const f of ['skills/liquid-glass-ui/SKILL.md', 'skills/premium-tiers-normal-advanced-premium/SKILL.md']) {
    const t = readFileSync(join(ROOT, f), 'utf8');
    assert.ok(t.includes(`above ${n} \`backdrop-filter\` rules`), `${f} must quote "above ${n} backdrop-filter rules" so the unit matches the checker, not declarations`);
  }
});

test('the quoted slop-check glass-overuse ceiling matches the checker threshold', () => {
  const rules = readFileSync(join(ROOT, 'skills', 'anti-ui-slop', 'scripts', 'slop-rules.mjs'), 'utf8');
  const t = rules.match(/id: 'glass-overuse'.*threshold: 'more than (\d+) backdrop-filter/s);
  assert.ok(t, 'glass-overuse threshold not found in slop-rules.mjs');
  assert.ok(SKILL.includes(`above ${t[1]} `), `SKILL.md quotes a different ceiling than the checker's ${t[1]}`);
});
