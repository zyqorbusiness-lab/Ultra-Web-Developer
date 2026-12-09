import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOOL = join(ROOT, 'skills/colour-systems/scripts/palette.mjs');

test('--check with bad argument shapes exits 2 with a usage line, never a stack trace', () => {
  for (const args of [
    ['--check', '#A87A33', '#F5EFE3'],   // colours as separate argv items
    ['--check', '#A87A33,#F5EFE3'],      // only two colours
    ['--check'],                          // no value at all
    ['--check', 'red,blue,green'],        // not hex
  ]) {
    const r = spawnSync('node', [TOOL, ...args], { encoding: 'utf8' });
    assert.equal(r.status, 2, `expected exit 2 for ${JSON.stringify(args)}`);
    assert.match(r.stderr, /usage: palette\.mjs --check/, 'usage line missing');
    assert.ok(!/TypeError|at \w+ \(file:/.test(r.stderr + r.stdout), 'stack trace leaked');
  }
});

test('--check with three valid hex colours runs the report (exit 0 or 1, no usage error)', () => {
  const r = spawnSync('node', [TOOL, '--check', '#F5EFE3,#26221C,#A87A33'], { encoding: 'utf8' });
  assert.ok(r.status === 0 || r.status === 1, `unexpected exit ${r.status}`);
  assert.match(r.stdout, /ink on canvas/);
  assert.ok(!r.stderr.includes('usage:'), 'valid input must not print the usage error');
});
