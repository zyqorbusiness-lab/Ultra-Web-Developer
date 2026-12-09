import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = 'skills/scroll-video-hero';
const skill = readFileSync(join(ROOT, SKILL, 'SKILL.md'), 'utf8');
const kb = Math.round(statSync(join(ROOT, SKILL, 'scroll-video.js')).size / 1024);

test('the engine size claims match the file on disk', () => {
  const desc = skill.match(/a (\d+) KB vanilla engine/);
  const files = skill.match(/`scroll-video\.js` \((\d+) KB\)/);
  assert.ok(desc && files, 'size claims not found');
  assert.equal(+desc[1], kb, `description says ${desc[1]} KB, disk says ${kb} KB`);
  assert.equal(+files[1], kb, `Files list says ${files[1]} KB, disk says ${kb} KB`);
});

test('the shipped clips match the quoted sizes (within 1 KB) and stay inside the budgets', () => {
  const d = Math.round(statSync(join(ROOT, SKILL, 'example/clip-d.mp4')).size / 1024);
  const m = Math.round(statSync(join(ROOT, SKILL, 'example/clip-m.mp4')).size / 1024);
  const q = skill.match(/(\d+) KB and (\d+) KB/);
  assert.ok(q, 'clip size claim not found');
  assert.ok(Math.abs(+q[1] - d) <= 1 && Math.abs(+q[2] - m) <= 1, `text ${q[1]}/${q[2]} KB vs disk ${d}/${m} KB`);
  assert.ok(statSync(join(ROOT, SKILL, 'example/clip-d.mp4')).size < 2 * 1024 * 1024, 'desktop clip over 2 MB budget');
  assert.ok(statSync(join(ROOT, SKILL, 'example/clip-m.mp4')).size < 1.2 * 1024 * 1024, 'phone clip over 1.2 MB budget');
  for (const p of ['poster-d.webp', 'poster-m.webp']) {
    assert.ok(statSync(join(ROOT, SKILL, 'example', p)).size < 60 * 1024, `${p} over 60 KB budget`);
  }
});

test('the QA text and the example page agree on four beats', () => {
  const example = readFileSync(join(ROOT, SKILL, 'example/index.html'), 'utf8');
  const beats = (example.match(/<div class="sv-beat /g) || []).length;
  assert.equal(beats, 4, `example has ${beats} beats`);
  assert.ok(skill.includes('all four beats'), 'QA text lost the four-beat claim');
});
