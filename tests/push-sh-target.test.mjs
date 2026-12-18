// A push that cannot name the branch it moved is observed, not verified. This script once hard-set HEAD:main inside its
// --push-only path, so a caller passing REFSPEC=repair/... moved main and the only line saying so was cut off by a tail.
// These tests ask the caller's questions: which branch would this command move, and does it refuse when the answer is
// one nobody asked for. They run with --dry-run, which resolves and prints the target without touching the remote.
//
// They run in throwaway repositories whose checked-out branch the fixture names, because the script's answer depends on
// the branch that is checked out: run in this clone, the expected answer was "whatever branch CI happened to check out",
// and on main the first two tests went red for a defect that was the fixture's, not the script's.
//
// The main guard is tested in a repository where main is checked out, so it is the only guard that can fire. In a fixture
// on another branch REFSPEC=main trips the mismatch guard instead, and both messages contain "would move main", so the
// main guard could be deleted with this suite green (C321). The assertions here check which guard spoke, not just that
// something refused.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SCRIPT = path.join(ROOT, 'tools', 'push.sh');
const BRANCH = 'repair/fixture-branch';

function fixture(branch) {
  const d = mkdtempSync(path.join(tmpdir(), 'pushsh-'));
  mkdirSync(path.join(d, 'tools'), { recursive: true });
  copyFileSync(SCRIPT, path.join(d, 'tools', 'push.sh'));
  const git = (...a) => spawnSync('git', a, { cwd: d, encoding: 'utf8' });
  const init = git('init', '-q', '-b', branch);
  assert.equal(init.status, 0, init.stderr);
  git('add', '-A');
  const commit = git('-c', 'user.email=fixture@example.invalid', '-c', 'user.name=fixture', 'commit', '-qm', 'fixture');
  assert.equal(commit.status, 0, commit.stderr);
  return d;
}

const DIR = fixture(BRANCH);
const DIR_MAIN = fixture('main');
// REFSPEC is cleared so a value in the ambient environment cannot decide what these tests measure.
const run = (args, env = {}, dir = DIR) =>
  spawnSync('bash', [path.join(dir, 'tools', 'push.sh'), ...args], {
    cwd: dir,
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

// Both paths, both ways of naming main, in the repository where main is checked out and the mismatch guard cannot fire.
test('main is refused without --allow-main, in a repository where main is checked out', () => {
  const cases = [
    ['--push-only with no REFSPEC, main checked out', ['--push-only', '--dry-run'], ''],
    ['--push-only with REFSPEC=main', ['--push-only', '--dry-run'], 'main'],
    ['the commit path with REFSPEC=main', ['msg', 'tools/push.sh', '--dry-run'], 'main']
  ];
  for (const [name, args, refspec] of cases) {
    const r = run(args, { REFSPEC: refspec }, DIR_MAIN);
    assert.notEqual(r.status, 0, `${name}: expected a refusal`);
    assert.match(r.stderr, /would move main/, `${name}: the refusal does not name main`);
    assert.doesNotMatch(
      r.stderr,
      /while .* is checked out/,
      `${name}: the mismatch guard answered for the main guard, so deleting the main guard would go unnoticed`
    );
  }
});

test('a branch other than the checked-out one is refused without --allow-branch-mismatch', () => {
  const r = run(['--push-only', '--dry-run'], { REFSPEC: 'some-other-branch' });
  assert.notEqual(r.status, 0);
  assert.match(r.stderr, /would move some-other-branch while .* is checked out/);
});

test('the explicit flags let a deliberate push through, and it names the ref it would move', () => {
  const allowedMain = run(['--push-only', '--dry-run', '--allow-main', '--allow-branch-mismatch'], { REFSPEC: 'main' }, DIR_MAIN);
  assert.equal(allowedMain.status, 0, allowedMain.stderr);
  assert.match(allowedMain.stdout, /push target: refs\/heads\/main/);
  assert.match(allowedMain.stdout, /nothing was pushed/);
});
