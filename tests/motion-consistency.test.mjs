import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = 'skills/motion-and-scroll-storytelling';
const skill = readFileSync(join(ROOT, SKILL, 'SKILL.md'), 'utf8');

test('no pointer to the deleted featured-site-coverage LESSONS.md', () => {
  assert.ok(!skill.includes('featured-site-coverage/LESSONS.md'), 'stale LESSONS.md pointer (deleted in court batch-81)');
});

test('every file the section 14 table claims exists on disk', () => {
  const section = skill.slice(skill.indexOf('## 14. Files'));
  const paths = [...section.matchAll(/`((?:examples|components)\/[^`]+?)`/g)].map((m) => m[1]);
  assert.ok(paths.length >= 2, 'Files table paths not found');
  for (const p of paths) {
    assert.ok(existsSync(join(ROOT, SKILL, p)) || existsSync(join(ROOT, p)), `missing: ${p}`);
  }
  assert.ok(!section.includes('GSAP 3.15.1, ScrollTrigger'), 'Files table still claims GSAP inside examples/vendor (it loads from repo-root vendor/)');
});

test('vendor README claims match the files actually in examples/vendor/', () => {
  const readme = readFileSync(join(ROOT, SKILL, 'examples/vendor/README.md'), 'utf8');
  assert.ok(readme.includes('ScrollTrigger 3.15.1'), 'README lost the ScrollTrigger pin');
  assert.ok(!/Unmodified copies: GSAP/.test(readme), 'README still claims a GSAP copy in examples/vendor/');
});
