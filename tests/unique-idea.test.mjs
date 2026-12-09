import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = readFileSync(join(ROOT, 'skills/unique-idea-and-concept/SKILL.md'), 'utf8');
const TOOL = join(ROOT, 'skills/unique-idea-and-concept/scripts/storyboard.mjs');

test('the quick-start commands behave as documented', () => {
  const bad = spawnSync('node', [TOOL, '--check', 'modern website for a bakery'], { encoding: 'utf8' });
  assert.equal(bad.status, 1, 'vague sentence must fail');
  assert.match(bad.stdout, /no metaphor/, 'failure must say why');
  const good = spawnSync('node', [TOOL, '--idea', 'a hi-fi shop as a tape deck that flips to side B', '--category', 'music', '--chapters', '5'], { encoding: 'utf8' });
  assert.equal(good.status, 0, good.stderr);
  assert.match(good.stdout, /Idea check: PASS/);
});

test('copy choreography numbers agree with the motion skill (both quote scroll-world)', () => {
  const motion = readFileSync(join(ROOT, 'skills/motion-and-scroll-storytelling/SKILL.md'), 'utf8');
  for (const fragment of ['62% of its segment', 'fades in by 40%', '4vh', 'more than half visible']) {
    assert.ok(skill.includes(fragment), `unique-idea lost "${fragment}"`);
    assert.ok(motion.includes(fragment), `motion lost "${fragment}"`);
  }
});

test('the six-step flow agrees with layout L-R3, and the brief budgets with premium-tiers', () => {
  const layout = readFileSync(join(ROOT, 'skills/layout-grid-spacing/SKILL.md'), 'utf8');
  const tiers = readFileSync(join(ROOT, 'skills/premium-tiers-normal-advanced-premium/SKILL.md'), 'utf8');
  for (const f of ['Problem', 'Product', 'How it works', 'Proof', 'Details', 'CTA']) {
    assert.ok(skill.includes(f) && layout.includes(f), `six-step flow lost "${f}"`);
  }
  assert.ok(skill.includes('[1.5 / 3 / 8] MB'), 'brief budget placeholders changed');
  for (const b of ['1.5', '3', '8']) assert.ok(tiers.includes(b), `premium-tiers lost the ${b} MB budget`);
});

test('section 12 Files table paths exist', () => {
  for (const p of ['scripts/storyboard.mjs', 'examples/storyboards.md']) {
    assert.ok(existsSync(join(ROOT, 'skills/unique-idea-and-concept', p)), `missing ${p}`);
  }
});
