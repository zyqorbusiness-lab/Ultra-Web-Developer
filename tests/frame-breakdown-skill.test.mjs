import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = readFileSync(join(ROOT, 'skills/reference-to-video/SKILL.md'), 'utf8');
const kit = join(ROOT, 'skills/reference-to-video/kit');

test('the single owning tool exists and keeps the 8 Dec cut-threshold fix', () => {
  const script = readFileSync(join(kit, 'ref_breakdown.py'), 'utf8');
  assert.match(script, /min\(max\(18\.0, 6 \* med\), 40\.0\)/, 'cut threshold cap 40 lost (8 Dec 2026 regression fix)');
  assert.match(script, /HD\[i\] > 0\.28/, 'colour-histogram cut condition lost');
  assert.match(script, /--min-free-gb 1\.5/, 'free-disk guard changed');
  assert.match(skill, /Capped at 40/, 'skill text lost the cap note');
  assert.match(skill, /never trust "0 cuts" alone/i, 'skill lost the 0-cuts warning');
});

test('the ref8 worked example numbers match its own breakdown.json', () => {
  const json = JSON.parse(readFileSync(join(kit, 'examples/ref8_breakdown/breakdown.json'), 'utf8'));
  assert.equal(json.meta.source_fps, 30);
  assert.equal(json.meta.frames_sampled, 1968);
  assert.equal(json.meta.unique_frames, 926);
  assert.equal(json.meta.counts.cuts, 7);
  assert.equal(json.meta.counts.animations, 32);
  for (const n of ['30 fps', '1,968 frames', '926 real', '7 cuts', '32 animation segments']) {
    assert.ok(skill.includes(n), `skill lost the ref8 figure "${n}"`);
  }
});

test('the scene-change times cited in the skill exist in the worked example', () => {
  const md = readFileSync(join(kit, 'examples/ref8_breakdown/breakdown.md'), 'utf8');
  for (const t of ['5.05', '19.5', '23.7', '26.6']) {
    assert.ok(md.includes(t), `breakdown.md lost the ${t} s scene change`);
  }
});

test('the honesty and ship rules stay', () => {
  assert.match(skill, /Anything you\s+did not see move is labelled \*inference\*/, 'inference-labelling rule lost');
  assert.match(skill, /Animation is three facts, not one/, 'three-facts animation rule lost');
  assert.match(skill, /Ship breakdown\.md \+ breakdown\.json \+ motion_graph\.png; do not ship the sheets/, 'ship/no-sheets rule lost');
  assert.match(skill, /A breakdown whose viewing density was not recorded is shipped with that stated, never upgraded silently/, 'viewing-density honesty rule lost');
  assert.match(skill, /Raw frames never touch the disk/, 'raw-frames rule lost');
});

test('qc.py still gates the breakdown work (F11-F13)', () => {
  const qc = readFileSync(join(kit, 'qc.py'), 'utf8');
  assert.match(qc, /F11/, 'qc.py F11 (breakdown) lost');
  assert.match(qc, /F12/, 'qc.py F12 (pins per category) lost');
  assert.match(qc, /F13/, 'qc.py F13 (make_it_ours) lost');
  assert.ok(existsSync(join(kit, 'pin_download.py')), 'pin_download.py missing');
  assert.match(skill, /qc\.py F11-F13 check all of this/, 'skill pointer to F11-F13 lost');
});

test('R-90 merge: the old folder is a redirect stub, not a skill', () => {
  assert.ok(!existsSync(join(ROOT, 'skills/reference-frame-breakdown/SKILL.md')), 'stub regained a SKILL.md');
  const stub = readFileSync(join(ROOT, 'skills/reference-frame-breakdown/README.md'), 'utf8');
  assert.match(stub, /redirect stub/i);
  assert.match(stub, /reference-to-video/);
  assert.match(skill, /## Reference frame breakdown \(merged from reference-frame-breakdown, A431\)/);
});
