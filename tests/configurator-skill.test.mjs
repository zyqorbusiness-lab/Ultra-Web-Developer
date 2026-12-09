import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'skills', 'interactive-product-configurator');
const SKILL = readFileSync(join(DIR, 'SKILL.md'), 'utf8');
const CREDITS = readFileSync(join(DIR, 'CREDITS.md'), 'utf8');
const EXAMPLE = readFileSync(join(DIR, 'examples', 'index.html'), 'utf8');

const licenceSet = (text) => new Set([...text.matchAll(/\b(CC BY \d+\.\d+|CC0)(?:\s1\.0)?\b/g)].map((m) => m[1]));

test('the license field names every licence the credits table uses', () => {
  const field = SKILL.match(/^license: (.*)$/m)[1];
  assert.deepEqual([...licenceSet(field)].sort(), [...licenceSet(CREDITS)].sort());
});

test('the QA section quotes the shipped demo self-test numbers, not an unshipped build', () => {
  const total = EXAMPLE.match(/total'\)\.textContent === '([\d.]+)'/);
  const pieces = EXAMPLE.match(/data-z=pepperoni\] \.piece'\)\.length === (\d+)/);
  assert.ok(total && pieces, 'demo self-test assertions not found');
  const qa = SKILL.match(/## 11\. QA[\s\S]*?(?=## 12\.)/)[0];
  assert.ok(qa.includes(total[1]), `QA section does not quote the demo total ${total[1]}`);
  assert.ok(qa.includes(`${pieces[1]} pepperoni`), `QA section does not quote the demo piece count ${pieces[1]}`);
  assert.ok(!/32 pieces|\$20\.50/.test(qa), 'QA section still quotes the unshipped concept run');
});
