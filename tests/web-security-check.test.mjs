// Behavioral fixture test for skills/web-security/check.mjs (A36): the deploy gate must exit 1 on HIGH and 0 when clean.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const run = (dir) => spawnSync(process.execPath, ['skills/web-security/check.mjs', dir], { cwd: ROOT, encoding: 'utf8' });

test('a folder with a secret, an http form and a noopener-less blank link fails with exit 1', () => {
  const d = mkdtempSync(join(tmpdir(), 'ws-dirty-'));
  const KEY = 'AKIA' + 'J7K3LMNOPQ2RSTUV';   // built at run time: no key-shaped literal is committed (C261)
  writeFileSync(join(d, 'a.html'), `<script>const apiKey = "${KEY}";</script>`);
  writeFileSync(join(d, 'b.html'), '<a href="https://x.invalid" target="_blank">y</a>');
  writeFileSync(join(d, 'c.html'), '<form action="http://f.invalid/post"></form>');
  const r = run(d);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /Possible secret: AWS access key/);
  assert.match(r.stdout, /Form posts over http/);
  assert.match(r.stdout, /target=_blank without rel="noopener"/);
  assert.match(r.stdout, /FAIL/);
});

test('a key string containing "example" is treated as a placeholder, not a finding', () => {
  const d = mkdtempSync(join(tmpdir(), 'ws-placeholder-'));
  writeFileSync(join(d, 'a.html'), `<script>const apiKey = "${'AKIA' + 'IOSFODNN7EXAMPLE'}";</script>`);
  const r = run(d);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(!/Possible secret/.test(r.stdout), 'placeholder key must not be flagged');
});

test("the skill's own examples folder scans clean (exit 0, no findings)", () => {
  const r = run('skills/web-security/examples');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /No findings/);
});

test('a real key with "example" only in the surrounding text is still flagged (C261)', () => {
  const d = mkdtempSync(join(tmpdir(), 'ws-surround-'));
  const KEY = 'AKIA' + 'Q8W2ER5TY9UIOP1ZXC';
  writeFileSync(join(d, 'a.html'), `<script>// example of a leak:\nconst apiKey = "${KEY}";</script>`);
  const r = run(d);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /Possible secret: AWS access key/);
});
