import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, existsSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const run = (...a) => spawnSync(process.execPath, [join(ROOT, 'tools/skills-add.mjs'), ...a], { encoding: 'utf8' });
test('copies one skill, skips an existing one, refuses unknown names and repo targets', () => {
  const d = mkdtempSync(join(tmpdir(), 'sa-'));
  assert.equal(run(d, 'seo-and-meta').status, 0); assert.ok(existsSync(join(d, 'seo-and-meta/SKILL.md')));
  assert.match(run(d, 'seo-and-meta').stdout, /skip seo-and-meta/);
  assert.equal(run(d, 'no-such-skill').status, 2);
  assert.equal(run(join(ROOT, 'skills'), 'seo-and-meta').status, 2);
  assert.deepEqual(readdirSync(d), ['seo-and-meta']);
});
test('--dry-run writes nothing; --list matches the skill count; package is publish-ready', async () => {
  const d = mkdtempSync(join(tmpdir(), 'sa-')); assert.match(run(d, '--dry-run').stdout, /43 to copy/); assert.deepEqual(readdirSync(d), []);
  assert.equal(run('--list').stdout.trim().split('\n').length, 43);
  const pkg = JSON.parse((await import('node:fs')).readFileSync(join(ROOT, 'package.json'), 'utf8'));
  assert.notEqual(pkg.private, true, 'the owner approved npm publish (9 Dec 2026); private must stay off');
  assert.equal(pkg.license, 'MIT');
  assert.equal(pkg.bin?.ultra, 'bin/ultra.mjs');
  assert.ok(pkg.files?.includes('bin') && pkg.files?.includes('skills'), 'files whitelist must ship bin and skills only');
  assert.ok(pkg.files?.some((f) => f.startsWith('!') && f.includes('product_podium')), 'the all-rights-reserved podium render must stay out of the package');
});
test('every skill whose SKILL.md links outside its folder gets the "linked outside the skill" warning on copy', () => {
  const d = mkdtempSync(join(tmpdir(), 'sa-')); let n = 0;
  for (const name of readdirSync(join(ROOT, 'skills'))) {
    const f = join(ROOT, 'skills', name, 'SKILL.md'); if (!existsSync(f) || !/\.\.\/\.\.\/[A-Za-z]/.test(readFileSync(f, 'utf8'))) continue;
    n++; assert.match(run(d, name, '--dry-run').stdout, /linked outside the skill: \S+/, name);
  }
  assert.ok(n >= 1);
});
