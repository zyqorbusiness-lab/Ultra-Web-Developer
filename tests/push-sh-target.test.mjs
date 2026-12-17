// A push that cannot name the branch it moved is observed, not verified. This script once hard-set HEAD:main inside its
// --push-only path, so a caller passing REFSPEC=repair/... moved main and the only line saying so was cut off by a tail.
// These tests ask the caller's questions: which branch would this command move, and does it refuse when the answer is
// one nobody asked for. They run with --dry-run, which resolves and prints the target without touching the remote.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SCRIPT = path.join(ROOT, 'tools', 'push.sh');
const current = () => spawnSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const run = (args, env = {}) => spawnSync('bash', [SCRIPT, ...args], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, ...env } });

test('--push-only with no REFSPEC targets the branch checked out, not main', () => {
  const r = run(['--push-only', '--dry-run']);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, new RegExp(`push target: refs/heads/${current().replace(/[/.]/g, '\\$&')}\\b`));
  assert.doesNotMatch(r.stdout, /push target: refs\/heads\/main/);
});

// The case that bit us: a caller passing REFSPEC to --push-only must reach that ref, not main.
test('--push-only honours REFSPEC', () => {
  const r = run(['--push-only', '--dry-run'], { REFSPEC: current() });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, new RegExp(`push target: refs/heads/${current().replace(/[/.]/g, '\\$&')}\\b`));
  assert.doesNotMatch(r.stdout, /refs\/heads\/main/);
});

test('main is refused without --allow-main, whichever path asks', () => {
  for (const args of [['--push-only', '--dry-run'], ['msg', 'tools/push.sh', '--dry-run']]) {
    const r = run(args, { REFSPEC: 'main' });
    assert.notEqual(r.status, 0, `expected a refusal for ${args.join(' ')}`);
    assert.match(r.stderr, /would move main/);
  }
});

test('a branch other than the checked-out one is refused without --allow-branch-mismatch', () => {
  const r = run(['--push-only', '--dry-run'], { REFSPEC: 'some-other-branch' });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /would move some-other-branch while .* is checked out/);
});

test('the explicit flags let a deliberate push through, and it names the ref it would move', () => {
  const allowedMain = run(['--push-only', '--dry-run', '--allow-main', '--allow-branch-mismatch'], { REFSPEC: 'main' });
  assert.equal(allowedMain.status, 0, allowedMain.stderr);
  assert.match(allowedMain.stdout, /push target: refs\/heads\/main/);
  assert.match(allowedMain.stdout, /nothing was pushed/);
});
