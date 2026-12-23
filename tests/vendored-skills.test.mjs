import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

test('vercel guidelines: bundled snapshot matches its pinned SHA-256', () => {
  const skill = readFileSync(join(ROOT, 'skills/accessibility-and-reduced-motion/SKILL.md'), 'utf8');
  const m = skill.match(/SHA-256: `([0-9a-f]{64})`/);
  assert.ok(m, 'pinned SHA-256 line lost');
  const actual = createHash('sha256').update(readFileSync(join(ROOT, 'skills/accessibility-and-reduced-motion/references/command.md'))).digest('hex');
  assert.equal(actual, m[1], 'bundled command.md no longer matches its pinned SHA-256');
  assert.match(skill, /the repo rules win and\s+the conflict is reported[\s\S]*?not silently resolved/, 'conflict-precedence note lost');
  assert.ok(!/web-design-guidelines\.zip/.test(skill), 'the zip step is back (the zip is not tracked in this repo)');
});

test('emil wrapper: three kept sub-skills exist and the upstream note stays dated', () => {
  const skill = readFileSync(join(ROOT, 'skills/emil-design-engineering/SKILL.md'), 'utf8');
  for (const d of ['emil-design-eng', 'animation-performance', 'fix-layout-shift']) {
    assert.ok(existsSync(join(ROOT, 'skills/emil-design-engineering/skills', d, 'SKILL.md')), `missing sub-skill ${d}`);
  }
  assert.ok(existsSync(join(ROOT, 'skills/emil-design-engineering/skills/fix-layout-shift/scripts/shifts.cjs')), 'shifts.cjs missing');
  assert.ok(existsSync(join(ROOT, 'skills/emil-design-engineering/ui-cheatsheet.md')), 'ui-cheatsheet missing');
  assert.match(skill, /HEAD on 8 Dec 2026 was f2a50de/, 'dated upstream pin lost');
  assert.match(skill, /22nd, interrupt-ui/, 'upstream-moved note lost');
  assert.match(skill, /The other 18/, 'not-carried count changed - re-check upstream sub-skill count');
});

test('taste-skill: the loop exception note and house rules stay', () => {
  const skill = readFileSync(join(ROOT, 'skills/taste-skill/SKILL.md'), 'utf8');
  assert.match(skill, /sanctioned exception to/, 'loop-exception repo note lost');
  assert.match(skill, /MO-R7/, 'note lost its pointer to the motion rule');
  assert.match(skill, /360x740 is the repo's required weak width/, 'house rule 2 weak-width note lost');
  assert.match(skill, /pause button/, 'pause-button rule lost');
  for (const s of ['start.mjs', 'moments.mjs', 'consistency.mjs', 'gate.mjs', 'copy-lint.mjs']) {
    assert.ok(existsSync(join(ROOT, 'skills/taste-skill/scripts', s)), `missing script ${s}`);
  }
});
