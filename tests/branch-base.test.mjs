// The check behind R-372: a branch that predates main merges cleanly and can silently take the older content of every
// file it shares with main. Three cases, each a real state a branch can be in: behind main, level with it, and a clone
// that cannot see main at all (which must fail rather than pass, because a gate that cannot answer has not answered).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkBranchBase } from '../tools/branch-base.mjs';

const git = (cwd, ...args) => {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8' });
  assert.equal(r.status, 0, `git ${args.join(' ')}: ${r.stderr}`);
  return r.stdout.trim();
};

// A repository with main at one commit and a branch one commit behind it, which is the shape court found.
const behind = () => {
  const dir = mkdtempSync(join(tmpdir(), 'branch-base-'));
  git(dir, 'init', '-q', '-b', 'main');
  git(dir, 'config', 'user.email', 'gate@example.test');
  git(dir, 'config', 'user.name', 'gate');
  writeFileSync(join(dir, 'a.txt'), 'one\n');
  git(dir, 'add', '.');
  git(dir, 'commit', '-qm', 'first');
  git(dir, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  git(dir, 'checkout', '-qb', 'topic');
  writeFileSync(join(dir, 'b.txt'), 'two\n');
  git(dir, 'add', '.');
  git(dir, 'commit', '-qm', 'topic work');
  // main moves on after the branch was cut: the branch no longer contains it.
  git(dir, 'checkout', '-q', 'main');
  writeFileSync(join(dir, 'c.txt'), 'three\n');
  git(dir, 'add', '.');
  git(dir, 'commit', '-qm', 'main work');
  git(dir, 'update-ref', 'refs/remotes/origin/main', 'HEAD');
  git(dir, 'checkout', '-q', 'topic');
  return dir;
};

test('a branch behind origin/main fails, and the fix names the merge rather than a rebase', () => {
  const dir = behind();
  try {
    const r = checkBranchBase(dir);
    assert.equal(r.ok, false);
    assert.match(r.reason, /predates origin\/main/);
    assert.match(r.fix, /git merge origin\/main/);
    assert.match(r.fix, /do not rebase/, 'the fix has to forbid the rebase, not leave it as an option');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('a branch level with origin/main passes, and so does main itself', () => {
  const dir = behind();
  try {
    git(dir, 'merge', '-q', '--no-edit', 'origin/main');
    assert.equal(checkBranchBase(dir).ok, true, 'after merging main in, the branch contains it');
    git(dir, 'checkout', '-q', 'main');
    assert.equal(checkBranchBase(dir).ok, true, 'main contains itself');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('a clone that cannot see origin/main fails instead of passing', () => {
  const dir = behind();
  try {
    git(dir, 'update-ref', '-d', 'refs/remotes/origin/main');
    const r = checkBranchBase(dir);
    assert.equal(r.ok, false, 'no origin/main means the question cannot be answered, which is not a pass');
    assert.match(r.reason, /not a commit this clone can see/);
    assert.match(r.fix, /git fetch origin main/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the base is configurable, and a configured base that is missing is named in the failure', () => {
  const dir = behind();
  try {
    // A clone that tracks main as something else: the step has to compare against the ref it was given, not a hardcoded one.
    git(dir, 'update-ref', 'refs/remotes/origin/release', 'refs/remotes/origin/main');
    git(dir, 'merge', '-q', '--no-edit', 'origin/release');
    assert.equal(checkBranchBase(dir, 'origin/release').ok, true);
    const missing = checkBranchBase(dir, 'origin/does-not-exist');
    assert.equal(missing.ok, false);
    assert.equal(missing.base, 'origin/does-not-exist', 'the failure names the base it used');
    assert.match(missing.fix, /git fetch origin does-not-exist/, 'and the fetch it names is for that base, not for main');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
