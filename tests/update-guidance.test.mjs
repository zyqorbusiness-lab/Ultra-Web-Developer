import test from 'node:test';
import assert from 'node:assert';
import { mkdtempSync, mkdirSync, writeFileSync, chmodSync, existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../tools/update-guidance.mjs', import.meta.url));
const { indexGap, buildVendored, resolveVersion, packArgs, extractArgs } = await import(SCRIPT);

function dest(guides, indexedIds) {
  const d = mkdtempSync(join(tmpdir(), 'ug-'));
  const base = join(d, 'skills/modern-web-guidance');
  mkdirSync(join(base, 'gen'), { recursive: true });
  writeFileSync(join(base, 'gen/guides.json'), JSON.stringify(indexedIds.map((id) => ({ id }))));
  for (const rel of guides) {
    mkdirSync(join(base, 'guides', rel.split('/')[0]), { recursive: true });
    writeFileSync(join(base, 'guides', rel), '# guide\n');
  }
  return d;
}

test('indexGap names the on-disk guide missing from the index', () => {
  const d = dest(['css/a.md', 'forms/b.md'], ['a']);
  assert.deepEqual(indexGap(d), ['forms/b.md']);
});

test('buildVendored records the gap, and omits the key when the index is complete', () => {
  const withGap = buildVendored({ npmVersion: '1.0.0', build: 'b', tgz: 'x.tgz', gap: ['forms/b.md'] });
  assert.match(withGap.known_upstream_index_gap || '', /forms\/b\.md/);
  const complete = buildVendored({ npmVersion: '1.0.0', build: 'b', tgz: 'x.tgz', gap: indexGap(dest(['css/a.md'], ['a'])) });
  assert.equal('known_upstream_index_gap' in complete, false);
});

// R-44. The version argument used to be interpolated into a shell command
// (`npm pack modern-web-guidance@${version}`), so a version carrying a `;` was
// a second command. These tests pin the guard and the argument-array shape.
test('resolveVersion accepts "latest" and plain semver, and refuses anything a shell would act on', () => {
  assert.equal(resolveVersion(undefined), 'latest');
  assert.equal(resolveVersion(''), 'latest');
  assert.equal(resolveVersion('latest'), 'latest');
  assert.equal(resolveVersion('1.2.3'), '1.2.3');
  assert.equal(resolveVersion('0.0.1'), '0.0.1');
  assert.equal(resolveVersion('1.0.0-beta.2'), '1.0.0-beta.2');
  assert.equal(resolveVersion('1.0.0+build.5'), '1.0.0+build.5');
  for (const bad of [
    '1.2',
    'v1.2.3',
    '01.2.3',
    '1.2.3; touch /tmp/pwned',
    '1.2.3 && touch /tmp/pwned',
    '1.2.3 | tee /tmp/pwned',
    '$(id)',
    '`id`',
    '1.2.3\ntouch /tmp/pwned',
    '../1.2.3',
    'next'
  ]) {
    assert.throws(() => resolveVersion(bad), /refusing version/, `expected ${JSON.stringify(bad)} to be refused`);
  }
});

test('packArgs is an argument array, not a command string', () => {
  assert.deepEqual(packArgs('1.2.3'), ['pack', 'modern-web-guidance@1.2.3']);
  assert.deepEqual(packArgs(undefined), ['pack', 'modern-web-guidance@latest']);
  // every element is passed to the child verbatim; none of them can open a shell
  for (const a of packArgs('1.2.3')) assert.equal(typeof a, 'string');
});

test('extractArgs refuses a tarball name that is not a bare <name>.tgz', () => {
  assert.deepEqual(extractArgs(['modern-web-guidance-1.2.3.tgz']), ['xzf', 'modern-web-guidance-1.2.3.tgz']);
  assert.throws(() => extractArgs(['other.txt']), /no tarball/);
  for (const bad of ['a;b.tgz', '-rf.tgz', '../a.tgz', 'sub/a.tgz', 'a b.tgz', 'a$(id).tgz']) {
    assert.throws(() => extractArgs([bad]), /refusing tarball name/, `expected ${JSON.stringify(bad)} to be refused`);
  }
});

// The regression that matters: run the script the way a user would, with a
// hostile version, and prove no child process ran at all. `npm` on PATH is a
// shim that records that it was called, and the payload would leave a marker.
// On the pre-fix code the shell ran the shim and then `touch <marker>`, and the
// script exited 0, so this test fails there.
test('a version carrying a shell metacharacter is refused before any child process runs', () => {
  const d = mkdtempSync(join(tmpdir(), 'ug-inj-'));
  const bin = join(d, 'bin');
  mkdirSync(bin, { recursive: true });
  const npmLog = join(d, 'npm-was-called');
  const marker = join(d, 'pwned');
  const shim = join(bin, 'npm');
  writeFileSync(shim, `#!/bin/sh\necho "$@" >> ${JSON.stringify(npmLog)}\nexit 0\n`);
  chmodSync(shim, 0o755);

  const r = spawnSync(process.execPath, [SCRIPT, `1.2.3; touch ${marker}`], {
    encoding: 'utf8',
    env: { ...process.env, PATH: `${bin}:${process.env.PATH}` }
  });

  assert.notEqual(r.status, 0, `expected a non-zero exit, got ${r.status} (stdout: ${r.stdout})`);
  assert.equal(existsSync(marker), false, 'the payload ran: a marker file was created');
  assert.equal(existsSync(npmLog), false, 'a child process ran before the argument was validated');
  assert.match(r.stderr, /refusing version/);
  assert.equal(readFileSync(SCRIPT, 'utf8').includes('execSync('), false, 'the script must not build shell strings');
});
