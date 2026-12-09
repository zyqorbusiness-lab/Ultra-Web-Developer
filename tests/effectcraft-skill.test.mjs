import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const skillDir = join(ROOT, 'skills/effectcraft-compositing');
const skill = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
const comp = readFileSync(join(skillDir, 'scripts/comp.jsx'), 'utf8');

test('the working script exists and its glow values match the recipe table', () => {
  assert.match(comp, /"Glow Threshold"\)\.setValue\(96\)/, 'comp.jsx glow threshold changed');
  assert.match(comp, /"Glow Radius"\)\.setValue\(18\)/, 'comp.jsx glow radius changed');
  assert.match(comp, /"Glow Intensity"\)\.setValue\(0\.25\)/, 'comp.jsx glow intensity changed');
  assert.match(skill, /threshold \*\*96\*\*, radius 18, intensity 0\.25/, 'recipe table glow values changed');
});

test('the gbrp warning and ffmpeg-first rule stay', () => {
  assert.match(skill, /Blend filters must run in RGB \(`format=gbrp`\)/, 'gbrp warning lost');
  assert.match(skill, /Start with ffmpeg/, 'ffmpeg-first rule lost');
  assert.match(skill, /judged by eye, not only by exit code/, 'eye-judged honesty line lost');
  assert.match(skill, /-pix_fmt yuv420p/, 'finish pixel format lost');
});

test('the EffectCraft honesty lines stay (young tool, measured version, fallback)', () => {
  assert.match(skill, /measured on `effectcraft-cli` v0\.19/, 'version note lost');
  assert.match(skill, /has not been re-run since/, 'not-rerun honesty line lost');
  assert.match(skill, /keep section 1 as the fallback/, 'fallback rule lost');
  assert.match(skill, /Apache-2\.0, https:\/\/github\.com\/storytold\/effectcraft/, 'licence or repo URL changed');
  assert.match(skill, /cannot open `\.aep` files/, 'aep limitation lost');
});

test('the glow threshold story agrees with motion-graphics-blender', () => {
  const blender = readFileSync(join(ROOT, 'skills/motion-graphics-blender/SKILL.md'), 'utf8');
  assert.match(skill, /threshold 78 washed a white UI out|threshold 78 washed/, 'skill lost the 78-percent lesson');
  assert.match(blender, /threshold 96 %/, 'blender skill lost its 96 percent rule');
  assert.match(blender, /78 %/, 'blender skill lost its 78 percent lesson');
});

test('every linked skill and the reels-only scope stay', () => {
  assert.match(skill, /Reels only, not for website builds/, 'reels-only scope lost');
  for (const p of ['skills/video-editing-reels/SKILL.md', 'skills/reference-to-video/SKILL.md', 'skills/motion-graphics-blender/SKILL.md', 'skills/effectcraft-compositing/scripts/comp.jsx']) {
    assert.ok(existsSync(join(ROOT, p)), `missing ${p}`);
  }
});
