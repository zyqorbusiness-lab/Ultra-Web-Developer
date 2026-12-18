// A push that cannot name the branch it moved is observed, not verified. This script once hard-set HEAD:main inside its
// --push-only path, so a caller passing REFSPEC=repair/... moved main and the only line saying so was cut off by a tail.
// These tests ask the caller's questions: which branch would this command move, and does it refuse when the answer is
// one nobody asked for. They run with --dry-run, which resolves and prints the target without touching the remote.
//
// They run in a throwaway repository whose checked-out branch the fixture names. Running them in this clone made the
// expected answer "whatever branch CI happened to check out": on main the script correctly refused to move main and
// the first two tests went red for a defect that was the fixture's, not the script's.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SCRIPT = path.join(ROOT, 'tools', 'push.sh');
const BRANCH = 'repair/fixture-branch';

function fixture() {
  const d = mkdtempSync(path.join(tmpdir(), 'pushsh-'));
  mkdirSync(path.join(d, 'tools'), { recursive: true });
  copyFileSync(SCRIPT, path.join(d, 'tools', 'push.sh'));
  const git = (...a) => spawnSync('git', a, { cwd: d, encoding: 'utf8' });
  const init = git('init', '-q', '-b', BRANCH);
  assert.equal(init.status, 0, init.stderr);
  git('add', '-A');
  const commit = git('-c', 'user.email=fixture@example.invalid', '-c', 'user.name=fixture', 'commit', '-qm', 'fixture');
  assert.equal(commit.status, 0, commit.stderr);
  return d;
}

const DIR = fixture();
// REFSPEC is cleared so a value in the ambient environment cannot decide what these tests measure.
const run = (args, env = {}) =>
  spawnSync('bash', [path.join(DIR, 'tools', 'push.sh'), ...args], {
    cwd: DIR,
    encoding: 'utf8',
    env: { ...process.env, REFSPEC: '', ...env }
  });

test('--push-only with no REFSPEC targets the branch checked out, not main', () => {
  const r = run(['--push-only', '--dry-run']);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, new RegExp(`push target: refs/heads/${BRANCH.replace(/[/.]/g, '\\$&')}\\b`));
  assert.doesNotMatch(r.stdout, /push target: refs\/heads\/main/);
});

// The case that bit us: a caller passing REFSPEC to --push-only must reach that ref, not main.
test('--push-only honours REFSPEC', () => {
  const r = run(['--push-only', '--dry-run'], { REFSPEC: BRANCH });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, new RegExp(`push target: refs/heads/${BRANCH.replace(/[/.]/g, '\\$&')}\\b`));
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
