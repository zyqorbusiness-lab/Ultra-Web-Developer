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
