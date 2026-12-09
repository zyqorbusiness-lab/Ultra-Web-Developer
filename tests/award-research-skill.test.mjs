import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = readFileSync(join(ROOT, 'skills/award-winning-reference-research/SKILL.md'), 'utf8');

test('the playbook step pointer matches the playbook itself', () => {
  const playbook = readFileSync(join(ROOT, 'skills/premium-website-playbook/SKILL.md'), 'utf8');
  const step = playbook.match(/### Step (\d+)\. Reference teardown\s+->\s+`award-winning-reference-research`/);
  assert.ok(step, 'playbook lost its reference-teardown step');
  assert.ok(skill.includes(`step ${step[1]} of the premium-website-playbook`), 'skill points at the wrong playbook step');
});

test('script identity and pacing stay honest (rule 7)', () => {
  const src = readFileSync(join(ROOT, 'skills/award-winning-reference-research/scripts/award-refs.mjs'), 'utf8');
  assert.match(src, /export const UA = 'award-refs\/1\.2/, 'honest UA string changed');
  assert.match(src, /val\('--delay', '1500'\)/, 'default delay changed');
  assert.match(skill, /never as a browser/, 'honest-UA rule text lost');
});

test('the verified example cards exist and the proof rules stay', () => {
  for (const f of ['floema.json', 'continuance.json']) {
    assert.ok(existsSync(join(ROOT, 'skills/award-winning-reference-research/examples/verified', f)), `missing ${f}`);
  }
  assert.match(skill, /Thumbnails, self-drawn badges, footers and snippets are leads/, 'leads-not-proof rule lost');
  assert.match(skill, /Curated" is not "award-winning/, 'curated rule lost');
  assert.match(skill, /Scores are quoted, not invented/, 'scores rule lost');
});
