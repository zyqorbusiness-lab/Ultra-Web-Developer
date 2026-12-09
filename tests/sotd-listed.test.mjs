import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'docs/featured-site-coverage/awwwards-sotd');
const sites = readdirSync(DIR, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
test('owner cap: exactly 10 SOTD sites (quality only, no 50/100/all)', () => { assert.equal(sites.length, 10); });
test('START-HERE and INDEX list every SOTD site folder', () => {
  const sh = readFileSync(join(ROOT, 'START-HERE.md'), 'utf8'), idx = readFileSync(join(DIR, 'INDEX.md'), 'utf8');
  for (const s of sites) { assert.ok(sh.includes(`awwwards-sotd/${s}/COVERAGE.md`), 'START-HERE: ' + s); assert.ok(idx.includes(`(${s}/COVERAGE.md)`), 'INDEX: ' + s); }
});
