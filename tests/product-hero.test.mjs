import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = readFileSync(join(ROOT, 'skills/product-hero-system/SKILL.md'), 'utf8');

test('every pattern row names a component that exists on disk', () => {
  const sec = skill.split('## 2. The five patterns')[1].split('\n## ')[0];
  const paths = [...sec.matchAll(/`(components\/[a-z-]+)`/g)].map((m) => m[1]);
  assert.equal(paths.length, 6, `expected 6 component references, got ${paths.length}`);
  for (const p of paths) assert.ok(existsSync(join(ROOT, p)), `missing ${p}`);
  assert.match(sec, /Pick \*\*two per hero\*\*/, 'the two-per-hero rule changed');
});

test('the owner table references resolve in the owning skills', () => {
  const colour = readFileSync(join(ROOT, 'skills/colour-systems/SKILL.md'), 'utf8');
  const motion = readFileSync(join(ROOT, 'skills/motion-and-scroll-storytelling/SKILL.md'), 'utf8');
  assert.match(colour, /## 9\. Colour flood on a variant switch/, 'colour-systems section 9 renamed');
  assert.match(motion, /## 2\. Motion tokens/, 'motion section 2 renamed');
  assert.match(skill, /colour-systems` \(procedure and section 9\)/, 'owner table lost the colour-systems row');
});

test('the honesty note about unverified lineage stays', () => {
  assert.match(skill, /Lineage, unverified/, 'lineage disclaimer removed');
  assert.match(skill, /No live-site examples were verified/, 'verification disclaimer removed');
});
