import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = readFileSync(join(ROOT, 'skills/premium-website-playbook/SKILL.md'), 'utf8');

test('the order table keeps the pinned nine rows in order', () => {
  const sec = skill.split('## The order and the job of each section')[1].split('\n## ')[0];
  const rows = [...sec.matchAll(/^\| (\d) \| ([^|]+) \|/gm)].map((m) => [Number(m[1]), m[2].trim()]);
  const want = ['Hero', 'Social proof + visuals', 'Problem', 'Solution / value', 'Features', 'How it works', 'FAQ', 'Final CTA', 'Footer'];
  assert.deepEqual(rows.map((r) => r[0]), [1, 2, 3, 4, 5, 6, 7, 8, 9], 'row numbering changed');
  assert.deepEqual(rows.map((r) => r[1]), want, 'section order changed - the order is the claim of this skill');
});

test('the taught ranges and the reel-count claim stay as stated', () => {
  assert.match(skill, /5 to 8 as taught/, 'features range changed');
  assert.match(skill, /3 to 4 steps at most, as taught/, 'steps range changed');
  assert.match(skill, /names seven/, 'reel-count claim changed');
  assert.match(skill, /Section count is 4 to 12/, 'section-count range changed');
  const seven = skill.match(/The reel calls the first seven "([^"]+)"/);
  assert.ok(seven, 'the seven named items paragraph missing');
  for (const item of ['hero', 'social proof', 'problem', 'solution', 'how it works', 'FAQs', 'CTA']) {
    assert.ok(seven[1].toLowerCase().includes(item.toLowerCase()), `seven-item list lost "${item}"`);
  }
});

test('pre-ship check keeps the features-after-problem rule and the honesty rule', () => {
  assert.match(skill, /Nothing about features appears before the problem is stated/, 'order rule lost');
  assert.match(skill, /Every claim and number is true and sourced/, 'honesty check lost');
  assert.match(skill, /Never invent logos or counts/, 'proof honesty rule lost');
});
