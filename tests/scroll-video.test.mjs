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

test('the QA text and the example page agree on four beats', () => {
  const example = readFileSync(join(ROOT, SKILL, 'example/index.html'), 'utf8');
  const beats = (example.match(/<div class="sv-beat /g) || []).length;
  assert.equal(beats, 4, `example has ${beats} beats`);
  assert.ok(skill.includes('all four beats'), 'QA text lost the four-beat claim');
});
