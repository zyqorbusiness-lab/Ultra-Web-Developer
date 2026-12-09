import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

test('no skill doc shows a bare gltf-transform optimize command (model-optimisation-phone bans its defaults)', () => {
  const bad = [];
  for (const f of walk(join(ROOT, 'skills')).filter((x) => x.endsWith('.md'))) {
    readFileSync(f, 'utf8').split('\n').forEach((l, i) => {
      if (/@gltf-transform\/cli optimize\s+\S+\s+\S+/.test(l) && !l.includes('--simplify false')) bad.push(`${f.replace(ROOT + '/', '')}:${i + 1}: ${l.trim().slice(0, 90)}`);
    });
  }
  assert.deepEqual(bad, []);
});

test('the threejs example loads the vendored three r187 and the shared CC0 HDRI it credits', () => {
  const html = readFileSync(join(ROOT, 'skills/threejs-3d-premium/examples/index.html'), 'utf8');
  assert.match(html, /vendor\/three\/three\.module\.min\.js/);
  assert.ok(existsSync(join(ROOT, 'vendor/three/three.module.min.js')));
  assert.match(html, /model-optimisation-phone\/starter\/studio_1k\.hdr/);
  assert.ok(existsSync(join(ROOT, 'skills/model-optimisation-phone/starter/studio_1k.hdr')));
  assert.match(html, /Sergej Majboroda, Poly Haven, CC0 1\.0/);
  // the vendored build carries the release number in its banner (node_modules is gitignored; CI has no install step)
  assert.match(readFileSync(join(ROOT, 'vendor/three/three.core.min.js'), 'utf8'), /"187"/);
});

test('the threejs optimisation section points at the owning skill recipe and keeps the inspect step', () => {
  const s = readFileSync(join(ROOT, 'skills/threejs-3d-premium/SKILL.md'), 'utf8');
  assert.match(s, /model-optimisation-phone\/starter\/recipe\.sh/);
  assert.match(s, /gltf-transform\/cli inspect/);
});
