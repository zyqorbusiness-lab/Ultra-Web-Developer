import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = readFileSync(join(ROOT, 'skills/sound-design/SKILL.md'), 'utf8');
const qc = readFileSync(join(ROOT, 'skills/reference-to-video/kit/qc.py'), 'utf8');

test('the -14 LUFS / -1 dBTP claim matches the reel QC source (F8)', () => {
  assert.match(skill, /Master -14 LUFS integrated \(this skill owns the number; reel QC F8 allows ±1\), true peak -1 dBTP/, 'loudness rule changed');
  assert.match(qc, /F8 loudness outside -14 \+\/-1 LUFS or true peak above -1 dBTP/, 'qc.py F8 changed');
});

test('the F15 18 dB claim matches qc.py', () => {
  assert.match(skill, /reel QC F15 fails when sfx are more than 18 dB under the voice/, 'F15 claim changed');
  assert.match(qc, /sfx are more than 18 dB under the voice/, 'qc.py F15 changed');
});

test('every script the Files section names exists', () => {
  for (const f of ['sfx_mix.py', 'master_mix.sh', 'audio_gap.py', 'clean_voice.sh']) {
    assert.ok(skill.includes(`\`${f}\``), `skill lost ${f}`);
    assert.ok(existsSync(join(ROOT, 'skills/sound-design/scripts', f)), `missing scripts/${f}`);
  }
});

test('the density conflict note and the muted-autoplay pointer stay', () => {
  assert.match(skill, /Conflict to know about/, 'conflict note removed');
  assert.match(skill, /muted-autoplay only/, 'accessibility pointer drifted');
  assert.ok(!skill.includes('sound off by default'), 'stale "sound off by default" claim is back');
});
