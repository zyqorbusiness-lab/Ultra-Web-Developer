import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = readFileSync(join(ROOT, 'skills/video-editing-reels/SKILL.md'), 'utf8');
const rtv = readFileSync(join(ROOT, 'skills/reference-to-video/SKILL.md'), 'utf8');
const start = readFileSync(join(ROOT, 'skills/reference-to-video/kit/START.md'), 'utf8');
const qc = readFileSync(join(ROOT, 'skills/reference-to-video/kit/qc.py'), 'utf8');

test('the beat-change cadence matches the kit (video-editing-reels owns the beat plan)', () => {
  const m = skill.match(/every (\d+\.\d+-\d+\.\d+) s something changes/);
  assert.ok(m, 'beat-plan cadence lost from video-editing-reels');
  assert.ok(rtv.includes(`change every ${m[1]} s`), `kit edit step says a different cadence than the beat plan (${m[1]} s)`);
});

test('every qc.py F-code the skill cites exists in qc.py', () => {
  const rules = skill.split('## 2.')[1].split('## 3.')[0];
  const cited = [...new Set([...rules.matchAll(/\bF(\d+)\b/g)].map(m => Number(m[1])))].sort((a, b) => a - b);
  assert.ok(cited.length >= 8, 'expected the skill to cite many F-codes');
  for (const n of cited) {
    assert.match(qc, new RegExp(`[("']F${n}[",)]`), `skill cites F${n} but qc.py has no such check`);
  }
});

test('the WhatsApp size cap and safety target agree across the reel skills', () => {
  assert.match(skill, /16 MB media cap/, 'skill lost the 16 MB cap');
  assert.match(skill, /target 15 MB/, 'skill lost the 15 MB safety target');
  assert.match(start, /16 MB media cap \(target 15 MB/, 'kit START.md disagrees on the cap or target');
});

test('the caption size rule matches the kit', () => {
  assert.match(skill, /90 px or more/, 'caption size rule lost');
  assert.match(rtv, /≥ 90 px/, 'kit ref8 caption rule changed');
});

test('the honesty rules stay', () => {
  assert.match(skill, /A concept product says "concept" on screen/, 'concept-labelling rule lost');
  assert.match(skill, /No fake users, revenue, reviews or results/, 'no-fakes rule lost');
  assert.match(skill, /Real faces only with permission/, 'faces-permission rule lost');
  assert.match(skill, /Say plainly when the audio was not listened to/, 'audio honesty rule lost');
  assert.match(skill, /A failed render is never sent/, 'failed-render rule lost');
});

test('every sibling skill and kit path the skill points at exists', () => {
  for (const p of ['skills/reference-to-video/SKILL.md', 'skills/sound-design/SKILL.md', 'skills/motion-graphics-blender/SKILL.md', 'skills/reference-frame-breakdown/SKILL.md', 'skills/reference-to-video/kit/START.md', 'skills/reference-to-video/kit/qc.py', 'skills/reference-to-video/kit/ref_breakdown.py', 'skills/reference-to-video/kit/zq_config.json']) {
    assert.ok(existsSync(join(ROOT, p)), `missing ${p}`);
  }
});
