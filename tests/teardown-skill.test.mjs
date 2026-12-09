import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = readFileSync(join(ROOT, 'skills/award-site-teardown-method/SKILL.md'), 'utf8');

test('the jury lens weights stay as sourced (awwwards.com/about-evaluation)', () => {
  assert.match(skill, /Design 40%, Usability 30%, Creativity 20%, Content 10%/, 'jury weights changed - re-check the source before editing');
  assert.match(skill, /about-evaluation/, 'source URL dropped');
});

test('the honesty rules stay: measured vs inference, no award claims, no never-take content', () => {
  assert.match(skill, /Write the result as \*measured\* only when it came from frames; otherwise \*inference\*/, 'measured/inference rule changed');
  assert.match(skill, /No "award-level" claim about our own site/, 'no-award-claim rule lost');
  assert.match(skill, /minified site code is not open source/, 'code licence note lost');
});

test('the Files section paths exist', () => {
  for (const p of ['scripts/teardown.mjs', 'examples/floema-com.md', 'CREDITS.md']) {
    assert.ok(existsSync(join(ROOT, 'skills/award-site-teardown-method', p)), `missing ${p}`);
  }
  assert.ok(existsSync(join(ROOT, 'docs/research-playbook.md')), 'route-map doc missing');
  assert.ok(existsSync(join(ROOT, 'docs/owner-rules.md')), 'house rules doc missing');
});
