import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const skillDir = join(ROOT, 'skills/motion-graphics-blender');
const skill = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
const mk3d = readFileSync(join(skillDir, 'scripts/mk3d.py'), 'utf8');
const softworld = readFileSync(join(skillDir, 'scripts/softworld.py'), 'utf8');
const banned = JSON.parse(readFileSync(join(ROOT, 'skills/reference-to-video/kit/zq_config.json'), 'utf8')).banned;

function hsv(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6; else if (max === g) h = (b - r) / d + 2; else h = (r - g) / d + 4;
    h *= 60; if (h < 0) h += 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}
function isBanned(hex) {
  const { h, s, v } = hsv(hex);
  return s >= banned.min_saturation && v >= banned.min_value && banned.hue_ranges_deg.some(([a, b]) => h >= a && h <= b);
}

test('every palette the skill and softworld.py ship stays outside the kit banned range', () => {
  const fromSkill = [...skill.matchAll(/--palette "([^"]+)"/g)].flatMap(m => m[1].split(','));
  const def = softworld.match(/palette="([^"]+)"/)[1].split(',');
  for (const hex of [...fromSkill, ...def]) {
    assert.ok(/^#[0-9a-f]{6}$/i.test(hex), `not a hex colour: ${hex}`);
    assert.ok(!isBanned(hex), `${hex} falls inside the kit's banned hue range (zq_config.json)`);
  }
});

test('the mk3d library table matches the code', () => {
  for (const fn of ['reset_scene', 'world_studio', 'studio_lights', 'candy_chrome', 'glossy_plastic', 'clay', 'frosted_glass', 'text_obj', 'to_mesh_split', 'device_card', 'camera', 'key']) {
    assert.match(mk3d, new RegExp(`def ${fn}\\(`), `mk3d.py lost ${fn}()`);
  }
  assert.match(mk3d, /metal=0\.75, coat=1\.0/, 'chrome preset numbers changed');
  assert.match(mk3d, /rough=0\.12/, 'chrome roughness changed');
  assert.match(mk3d, /def clay\(name, base\):\s+return mat\(name, base, rough=0\.55/, 'clay roughness changed');
  for (const ease of ['linear', 'ease', 'ease_out', 'expo', 'expo_out', 'quart', 'quart_out', 'back_out', 'elastic_out', 'bounce_out']) {
    assert.ok(mk3d.includes(`"${ease}"`), `ease "${ease}" lost from mk3d.py`);
  }
});

test('the v5 scope rule stays and the retired text template stays retired', () => {
  assert.match(skill, /Blender is for real 3D OBJECTS only/, 'v5 scope rule lost');
  assert.match(skill, /`text3d\.py` is retired for reels/, 'retirement note lost');
  assert.ok(!existsSync(join(skillDir, 'scripts/text3d.py')), 'text3d.py is back');
  assert.ok(existsSync(join(ROOT, 'skills/reference-to-video/kit/templates/ec_kinetic/zq_lib.jsx')), 'zq_lib.jsx missing');
});

test('the example render and font licensing stay honest', () => {
  assert.ok(existsSync(join(skillDir, 'examples/product_podium-blender-4.5.9.png')), 'podium example render missing');
  assert.ok(existsSync(join(skillDir, 'examples/credit.json')), 'example credit.json missing');
  const fonts = readdirSync(join(skillDir, 'scripts/fonts'));
  assert.ok(!fonts.some(f => f.endsWith('.ttf')), 'a TTF font file is committed (licence says fonts are not included)');
  assert.match(readFileSync(join(skillDir, 'CREDITS.md'), 'utf8'), /SIL OFL/, 'font licence line lost');
});

test('the Blender 5.x note matches the 5.0 release notes (deprecated, removal in 6.0)', () => {
  assert.match(skill, /5\.0 deprecates `use_nodes` for materials, worlds and scenes/, 'corrected use_nodes claim lost');
  assert.match(skill, /release_notes\/5\.0\/python_api\//, 'wrong release-notes page cited');
  assert.ok(!/5\.0 removed `use_nodes`/.test(skill), 'the old over-claim is back');
  assert.match(mk3d, /use_nodes = True/, 'mk3d.py use_nodes usage changed - re-check the 5.x note');
});
