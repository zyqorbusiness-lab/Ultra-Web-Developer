// A848: --skip takes the file a step carries, not the step's number. The number renumbers whenever the shard plan
// changes, and that is not hypothetical: adding tests/cdp-recover-settle.test.mjs to the plan moved the refusal file
// from test-29 to test-30, so the gate spent two slices trying to run a 148 s file in a 115 s box while recording
// nothing - a skip that skipped the wrong step, and a step that looked covered and was not.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const GATE = fileURLToPath(new URL('../tools/repo-gate.mjs', import.meta.url));
// --print-tree resolves the arguments and prints the tree key without running a step, so these assertions cost nothing
// and still exercise the real resolution path.
const run = (...args) => spawnSync(process.execPath, [GATE, ...args, '--print-tree'], { encoding: 'utf8' });

test('--skip names the file a step carries', () => {
  const r = run('--skip', 'tests/hidden-walk-refusal.test.mjs', '--skip-reason', 'a test that needs a window this machine does not give');
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stdout, /^[0-9a-f]{16}$/m, 'the file resolves to the step that carries it and the gate carries on');
});

test('--skip accepts the id of a step that carries no files, because nothing else names it', () => {
  // the file-less steps in this gate are build-llms, tree-clean, branch-base, staged-symlinks, validate, typecheck and
  // claim; none of them is browser work, and the ship gate that IS browser work runs in CI rather than here - so this
  // test pins the rule (a step with no file is named by its id) on the steps that exist rather than on an example that
  // does not (A850)
  const r = run('--skip', 'claim', '--skip-reason', 'a step with no file to be named by');
  assert.equal(r.status, 0, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stdout, /^[0-9a-f]{16}$/m, 'a step that carries no files has nothing else to be named by');
});

test('--skip refuses the id of a step that carries files, because those ids renumber', () => {
  const r = run('--skip', 'test-29', '--skip-reason', 'x');
  assert.equal(r.status, 2, 'a number is refused rather than guessed at');
  assert.match(r.stdout + r.stderr, /ids renumber when the shard plan changes/);
});

test('--skip refuses a file no step carries, rather than skipping nothing', () => {
  const r = run('--skip', 'tests/invented.test.mjs', '--skip-reason', 'x');
  assert.equal(r.status, 2, 'a skip that matches nothing looks like a skip');
  assert.match(r.stdout + r.stderr, /is carried by no step/);
});
