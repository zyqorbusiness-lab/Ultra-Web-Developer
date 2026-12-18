import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

test('the pack file count and tarball size quoted in README are computed, not typed', () => {
  const pack = spawnSync('npm', ['pack', '--dry-run', '--json'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  assert.equal(pack.status, 0, pack.stderr);
  const j = JSON.parse(pack.stdout)[0];
  const mb = (j.size / 1e6).toFixed(1);
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  assert.ok(readme.includes(`${j.files.length.toLocaleString('en-US')} files as a ${mb} MB tarball`),
    `README must quote the computed values: ${j.files.length} files, ${mb} MB`);
});

test('the pack contains no local test artifacts (__pycache__, .taste-skill screenshots)', () => {
  const pack = spawnSync('npm', ['pack', '--dry-run', '--json'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  assert.equal(pack.status, 0, pack.stderr);
  const paths = JSON.parse(pack.stdout)[0].files.map((f) => f.path);
  const junk = paths.filter((p) => p.includes('__pycache__') || p.includes('/.taste-skill/'));
  assert.deepEqual(junk, [], `local artifacts would be packed: ${junk.join(', ')}`);
});

// A number in prose has no owner, which is how the register drifted three times while README and the bullets moved
// with the tree. Any thousands-separated file count in the register is a package count, so it is checked the same way
// the README's is - against npm pack's own output (C331).
test('every thousands-separated file count in docs/ISSUE-REGISTER.md is the pack count', () => {
  const pack = spawnSync('npm', ['pack', '--dry-run', '--json'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  assert.equal(pack.status, 0, pack.stderr);
  const j = JSON.parse(pack.stdout)[0];
  const register = readFileSync(join(ROOT, 'docs/ISSUE-REGISTER.md'), 'utf8');
  const quoted = [...register.matchAll(/(\d{1,3}(?:,\d{3})+) files/g)].map((m) => m[1]);
  assert.ok(quoted.length > 0, 'the register quotes the pack count somewhere');
  for (const q of quoted) {
    assert.equal(Number(q.replace(/,/g, '')), j.files.length, `docs/ISSUE-REGISTER.md says ${q} files; npm pack reports ${j.files.length}`);
  }
});
