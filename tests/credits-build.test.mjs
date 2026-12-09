import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(mkdtempSync(join(tmpdir(), 'cb-')), 'credits.md');
execFileSync(process.execPath, [join(ROOT, 'tools', 'credits-build.mjs'), '--out', out], { cwd: ROOT, stdio: 'pipe' });
const md = readFileSync(out, 'utf8');

test('the generated header names only folders that exist', () => {
  const m = md.match(/Covers every credit file under (.+?) and the repo root files/);
  assert.ok(m, 'header does not state the walked folders');
  for (const d of m[1].split(', ')) {
    const name = d.replace(/\/$/, '');
    assert.ok(existsSync(join(ROOT, name)), `header names ${name}/ but it does not exist`);
  }
  assert.ok(!/under[^\n]*\bsite\//.test(m[0]), 'header still names the removed site/ tree');
});

test('the root favicon credit lands in a real Repo root group', () => {
  assert.match(md, /^## Repo root$/m);
  assert.ok(md.includes('favicon.svg'), 'favicon.svg missing from the generated credits');
});

test('component and showcase credits land in their own groups, not a leftover group', () => {
  assert.match(md, /^## Components$/m);
  assert.match(md, /^## Showcase$/m);
  assert.ok(!md.includes('Home page'), 'leftover "Home page" group present');
});
