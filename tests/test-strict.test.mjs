// R-06: `node --test` exits 0 with skips, so `npm test` in CI was green on a suite where a browser test had not run.
// tools/test-strict.mjs is the rule CI runs now; these fixtures prove it bites on a skip, bites on a failure, and stays
// quiet on a clean run - each one is a real node --test run in a temp directory, not a mock of the parser.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const STRICT = join(ROOT, 'tools', 'test-strict.mjs');

function fixture(files) {
  const d = mkdtempSync(join(tmpdir(), 'strict-'));
  const paths = Object.entries(files).map(([name, body]) => { const f = join(d, name); writeFileSync(f, body); return f; });
  return { dir: d, paths };
}
// node 22 wants a file (or a glob), not a directory, as a --test argument.
const run = ({ paths }) => spawnSync(process.execPath, [STRICT, '--', process.execPath, '--test', ...paths], { encoding: 'utf8', timeout: 120000 });

test('R-06: a skipped test fails the strict run and the log names it', () => {
  const d = fixture({
    'skip.test.mjs': "import test from 'node:test';\nimport assert from 'node:assert/strict';\ntest('a browser check', { skip: 'needs a browser' }, () => assert.ok(true));\n",
  });
  const r = run(d);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /1 skipped of 1/, r.stderr);
  assert.match(r.stderr, /SKIPPED a browser check: needs a browser/, 'the log says what did not run, not only that something did');
});

test('R-06: a failing test fails the strict run too, and names the test', () => {
  const d = fixture({
    'fail.test.mjs': "import test from 'node:test';\nimport assert from 'node:assert/strict';\ntest('a broken check', () => assert.equal(1, 2));\n",
  });
  const r = run(d);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /FAILED a broken check/, r.stderr);
});

test('R-06: a clean run passes and says so with its counts', () => {
  const d = fixture({
    'clean.test.mjs': "import test from 'node:test';\nimport assert from 'node:assert/strict';\ntest('a real check', () => assert.equal(1, 1));\n",
  });
  const r = run(d);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /test-strict: PASS \(1 tests, 1 pass, 0 skipped\)/, r.stdout);
});

test('R-06: a run that prints no summary fails rather than passing quietly', () => {
  // A command that prints no summary at all (no --test): the rule is that an unreadable run cannot pass.
  const d = fixture({ 'quiet.mjs': "console.log('this command runs no tests');\n" });
  const r = spawnSync(process.execPath, [STRICT, '--', process.execPath, d.paths[0]], { encoding: 'utf8', timeout: 120000 });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /no test summary/, r.stderr);
});
