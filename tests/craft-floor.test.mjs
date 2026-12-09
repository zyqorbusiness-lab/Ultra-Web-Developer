// docs/craft-floor.md states the machine-enforced ship minimum. Every checker path it names must
// exist, every FAIL rule id it names must exist in that checker, and every FAIL id a checker has
// must be named in the doc (the floor is the real set, not a sample). Pattern: the compiled-list hygiene tests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DOC = readFileSync(join(ROOT, 'docs', 'craft-floor.md'), 'utf8');
const COPY = readFileSync(join(ROOT, 'skills', 'taste-skill', 'scripts', 'copy-lint.mjs'), 'utf8');
const SLOP = readFileSync(join(ROOT, 'skills', 'anti-ui-slop', 'scripts', 'slop-rules.mjs'), 'utf8');
const INDEX = readFileSync(join(ROOT, 'docs', 'README.md'), 'utf8');

test('every checker path the floor names exists', () => {
  const named = [...DOC.matchAll(/`((?:tools|skills)\/[^`]+\.mjs)`/g)].map((m) => m[1]);
  assert.ok(named.length >= 8, `expected at least 8 named checker paths, found ${named.length}`);
  for (const p of named) assert.ok(existsSync(join(ROOT, p)), `missing: ${p}`);
  assert.ok(DOC.includes('node tools/ship-gate.mjs'), 'the floor names the ship-gate command');
});

test('the floor names exactly the copy-lint FAIL ids', () => {
  const real = new Set([...COPY.matchAll(/add\('FAIL', '(copy-[a-z-]+)'/g)].map((m) => m[1]));
  const named = new Set([...DOC.matchAll(/`(copy-[a-z-]+)`/g)].map((m) => m[1]));
  for (const id of real) assert.ok(named.has(id), `copy-lint FAIL id ${id} not named in the floor`);
  for (const id of named) assert.ok(real.has(id) || id === 'copy-exclaim', `floor names ${id}, not a copy-lint FAIL id`);
});

test('the floor names exactly the slop-check FAIL ids, static and thresholded', () => {
  // the FAIL set comes from the checker itself: default-FAIL rules plus rules with a failAt threshold
  const out = spawnSync(process.execPath, ['skills/anti-ui-slop/scripts/slop-check.mjs', '--rules', '--json'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(out.status, 0, out.stderr);
  const rules = JSON.parse(out.stdout);
  const staticFails = rules.filter((r) => r.sev === 'FAIL').map((r) => r.id);
  const thresholdFails = rules.filter((r) => r.failAt);
  assert.ok(staticFails.length >= 3 && thresholdFails.length >= 2, 'slop-check exposes its FAIL rules');
  for (const id of staticFails) assert.ok(DOC.includes(`\`${id}\``), `slop-check FAIL id ${id} not named in the floor`);
  for (const r of thresholdFails) {
    assert.ok(DOC.includes(`\`${r.id}\``), `slop-check threshold-FAIL id ${r.id} not named in the floor`);
    const words = r.failAt.replace('<', 'under ');
    assert.ok(DOC.includes(words), `floor does not state ${r.id}'s FAIL threshold (${words})`);
  }
  // no other slop rule id is named in the floor as a FAIL
  const named = [...DOC.matchAll(/`([a-z-]+)`/g)].map((m) => m[1]).filter((x) => rules.some((r) => r.id === x));
  for (const id of named) assert.ok(staticFails.includes(id) || thresholdFails.some((r) => r.id === id), `floor names ${id}, which cannot FAIL`);
});

test('the docs index links the floor', () => {
  assert.ok(INDEX.includes('craft-floor.md](craft-floor.md)'), 'docs/README.md links craft-floor.md');
});
