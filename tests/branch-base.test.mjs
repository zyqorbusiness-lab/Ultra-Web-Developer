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

// The stale-ref shape (A794): on 25 Dec 2026 this step passed a branch that had fallen behind main, because the clone's
// origin/main still pointed at the commit the branch was cut from. The assertion was right and its input was old, which
// is the NOTRUN shape. These two cases prove the hole and the refresh that closes it, against a real remote rather than a
// hand-set ref, so the fetch is exercised rather than assumed.
const withRemote = () => {
  const root = mkdtempSync(join(tmpdir(), 'branch-base-remote-'));
  const remote = join(root, 'remote.git');
  const work = join(root, 'work');
  git(root, 'init', '-q', '--bare', remote);
  git(root, 'clone', '-q', remote, 'work');
  git(work, 'checkout', '-q', '-B', 'main');
  git(work, 'config', 'user.email', 'gate@example.test');
  git(work, 'config', 'user.name', 'gate');
  writeFileSync(join(work, 'a.txt'), 'one\n');
  git(work, 'add', '.');
  git(work, 'commit', '-qm', 'first');
  git(work, 'push', '-q', 'origin', 'main');
  git(work, 'fetch', '-q', 'origin');
  const first = git(work, 'rev-parse', 'HEAD');
  git(work, 'checkout', '-qb', 'topic');
  git(work, 'checkout', '-q', 'main');
  writeFileSync(join(work, 'c.txt'), 'three\n');
  git(work, 'add', '.');
  git(work, 'commit', '-qm', 'main work');
  git(work, 'push', '-q', 'origin', 'main');
  // the clone has not fetched since: origin/main still points at the commit the topic branch was cut from
  git(work, 'update-ref', 'refs/remotes/origin/main', first);
  git(work, 'checkout', '-q', 'topic');
  return { root, work };
};

test('a stale origin/main passes the ancestry check, and the refresh is what closes it', () => {
  const { root, work } = withRemote();
  try {
    assert.equal(checkBranchBase(work).ok, true, 'the stale ref says the branch contains origin/main: this is the hole');
    const fresh = checkBranchBase(work, 'origin/main', { refresh: true });
    assert.equal(fresh.ok, false, 'after the fetch the branch really is behind, and the step must say so');
    assert.match(fresh.reason, /predates origin\/main/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('a configured remote that will not answer fails instead of passing on an unconfirmed ref', () => {
  const dir = behind();
  try {
    // a remote that exists as a name but cannot be fetched from: the ref may be stale, and the step must not guess
    git(dir, 'remote', 'add', 'origin', join(dir, 'not-a-remote.git'));
    const r = checkBranchBase(dir, 'origin/main', { refresh: true });
    assert.equal(r.ok, false, 'the base could not be confirmed against the remote, so this cannot be a pass');
    assert.match(r.reason, /could not be refreshed/);
    assert.match(r.fix, /git fetch origin main/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('a clone with no origin remote says which truth it read instead of failing', () => {
  const dir = behind();
  try {
    git(dir, 'merge', '-q', '--no-edit', 'origin/main');
    const r = checkBranchBase(dir, 'origin/main', { refresh: true });
    assert.equal(r.ok, true, 'there is no remote to be stale against: the local ref is the whole truth');
    assert.match(r.note, /no origin remote/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
