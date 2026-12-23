// R-20 in docs/ISSUE-REGISTER.md. The local claim check must judge the range CI will judge, and the case that used to slip
// through is the branch with no upstream yet: that is the state every new branch is in, and a local branch carrying several
// commits is exactly where the wide origin/main..HEAD range hides a bullet that does not name the files it changed.
//
// A704 passed the local gate and failed the claim check on CI, on the same tree. The gate judged origin/main..HEAD and CI
// judged a221198..59d5fa4: the branch had no upstream, so tools/claim-range.mjs fell back to the wide range, in which A703's
// bullet already named the file A704 forgot. A706 made the first push set the upstream, so both judge <upstream>..HEAD from
// then on. The first six tests below pin the range tool, including the two answers an earlier rewrite of this file dropped.
//
// A707: the upstream step is tools/upstream.sh now, and the tests after those RUN it against a temp repo and ask git what
// the upstream is afterwards. The version they replace read tools/push.sh's text, which passes with the guard inverted
// inside the line it greps.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { claimRange } from '../tools/claim-range.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

const fake = (table) => ({ run: (cmd, args) => table[args.join(' ')] ?? { status: 1, stdout: '' } });

test('a branch with an upstream is judged against the upstream, not against origin/main', () => {
  const pick = claimRange(fake({
    'rev-parse --abbrev-ref --symbolic-full-name @{u}': { status: 0, stdout: 'origin/repair/2026-12-17\n' },
    'rev-parse --verify -q origin/repair/2026-12-17': { status: 0, stdout: '' },
    'rev-list --count origin/repair/2026-12-17..HEAD': { status: 0, stdout: '1\n' },
  }));
  assert.equal(pick.range, 'origin/repair/2026-12-17..HEAD');
});

test('a branch with no upstream is judged against origin/main explicitly, not with no range at all', () => {
  const pick = claimRange(fake({
    'rev-parse --abbrev-ref --symbolic-full-name @{u}': { status: 1, stdout: '' },
    'rev-parse --verify -q origin/main': { status: 0, stdout: '' },
    'rev-list --count origin/main..HEAD': { status: 0, stdout: '3\n' },
  }));
  assert.equal(pick.range, 'origin/main..HEAD', 'no upstream must still produce an explicit range, or the tool falls back to the same wide default');
  assert.match(pick.why, /no upstream yet/);
});

test('nothing to push leaves the tool its own default rather than inventing a range', () => {
  const pick = claimRange(fake({
    'rev-parse --abbrev-ref --symbolic-full-name @{u}': { status: 0, stdout: 'origin/repair/2026-12-17\n' },
    'rev-parse --verify -q origin/repair/2026-12-17': { status: 0, stdout: '' },
    'rev-list --count origin/repair/2026-12-17..HEAD': { status: 0, stdout: '0\n' },
  }));
  assert.equal(pick.range, null);
});

test('a base that does not resolve is reported, not silently replaced', () => {
  const pick = claimRange(fake({
    'rev-parse --abbrev-ref --symbolic-full-name @{u}': { status: 1, stdout: '' },
    'rev-parse --verify -q origin/main': { status: 1, stdout: '' },
  }));
  assert.equal(pick.range, null);
  assert.match(pick.why, /does not resolve/);
});

test('the upstream is refreshed before the range is computed, because a stale ref is how the wide range came back', () => {
  const calls = [];
  const pick = claimRange({ run: (cmd, args) => {
    calls.push(args.join(' '));
    const t = {
      'rev-parse --abbrev-ref --symbolic-full-name @{u}': { status: 0, stdout: 'origin/repair/2026-12-17\n' },
      'fetch --quiet origin repair/2026-12-17': { status: 0, stdout: '' },
      'rev-parse --verify -q origin/repair/2026-12-17': { status: 0, stdout: '' },
      'rev-list --count origin/repair/2026-12-17..HEAD': { status: 0, stdout: '1\n' },
    };
    return t[args.join(' ')] ?? { status: 1, stdout: '', stderr: '' };
  } });
  assert.ok(calls.includes('fetch --quiet origin repair/2026-12-17'), 'the upstream must be fetched before the range is decided');
  assert.equal(pick.range, 'origin/repair/2026-12-17..HEAD');
  assert.equal(pick.refreshed, 'refreshed');
});

test('a fetch that cannot reach the remote still yields a range, and says the ref was not refreshed', () => {
  const pick = claimRange({ run: (cmd, args) => {
    const t = {
      'rev-parse --abbrev-ref --symbolic-full-name @{u}': { status: 0, stdout: 'origin/repair/2026-12-17\n' },
      'fetch --quiet origin repair/2026-12-17': { status: 128, stdout: '', stderr: 'fatal: could not read Username\n' },
      'rev-parse --verify -q origin/repair/2026-12-17': { status: 0, stdout: '' },
      'rev-list --count origin/repair/2026-12-17..HEAD': { status: 0, stdout: '2\n' },
    };
    return t[args.join(' ')] ?? { status: 1, stdout: '', stderr: '' };
  } });
  assert.equal(pick.range, 'origin/repair/2026-12-17..HEAD');
  assert.match(pick.why, /not refreshed/);
});

// ---------------------------------------------------------------------------------------------------------------
// The upstream step, run rather than read. One limit, stated rather than hidden: a remote-tracking upstream cannot exist
// here, because git refuses `--set-upstream-to origin/<branch>` unless a remote named origin is configured, and
// tests/push-path.test.mjs:33 records that this harness refuses `git remote add`. So the success path is driven with a
// local branch as the tracking ref, which git honours as an upstream in the same way (`--set-upstream-to` accepts it and
// `git rev-parse @{u}` answers it), and the refused path is driven with the real origin/<branch> shape. Every case asks
// git for the upstream afterwards instead of trusting what the script printed.
const ENV = {
  ...process.env,
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_CONFIG_SYSTEM: '/dev/null',
  GIT_TERMINAL_PROMPT: '0',
  GIT_AUTHOR_NAME: 'Claim Range Test',
  GIT_AUTHOR_EMAIL: 'test@example.invalid',
  GIT_COMMITTER_NAME: 'Claim Range Test',
  GIT_COMMITTER_EMAIL: 'test@example.invalid',
};

const git = (cwd, ...args) => spawnSync('git', args, { cwd, encoding: 'utf8', env: ENV });

// A throwaway repo on one branch, one commit, plus the extra branches, remotes and remote-tracking refs a case needs.
// `remotes` configures remote.<name>.fetch, which is the whole of what git needs to accept <name>/<branch> as an upstream;
// no remote has to exist for it (A708, driven by the court).
const tempRepo = ({ branch = 'feature', branches = [], remotes = [], tracking = [] } = {}) => {
  const dir = mkdtempSync(path.join(tmpdir(), 'upstream-step-'));
  for (const args of [['init', '-q', '.'], ['checkout', '-q', '-b', branch]]) {
    const r = git(dir, ...args);
    assert.equal(r.status, 0, `git ${args.join(' ')} failed: ${r.stderr}`);
  }
  writeFileSync(path.join(dir, 'README.md'), '# temp\n');
  assert.equal(git(dir, 'add', 'README.md').status, 0);
  const commit = git(dir, 'commit', '-qm', 'first');
  assert.equal(commit.status, 0, commit.stderr);
  for (const name of branches) {
    const r = git(dir, 'branch', name);
    assert.equal(r.status, 0, `git branch ${name} failed: ${r.stderr}`);
  }
  for (const name of remotes) {
    const r = git(dir, 'config', `remote.${name}.fetch`, `+refs/heads/*:refs/remotes/${name}/*`);
    assert.equal(r.status, 0, `git config remote.${name}.fetch failed: ${r.stderr}`);
  }
  for (const ref of tracking) {
    const r = git(dir, 'update-ref', `refs/remotes/${ref}`, 'HEAD');
    assert.equal(r.status, 0, `update-ref ${ref} failed: ${r.stderr}`);
  }
  return dir;
};

const upstreamStep = (dir, ...args) => spawnSync('bash', [path.join(ROOT, 'tools', 'upstream.sh'), ...args], { cwd: dir, encoding: 'utf8', env: ENV });

// git's own answer, which is what the gate will ask: null means the branch has no upstream.
const upstreamOf = (dir) => {
  const r = git(dir, 'rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}');
  return r.status === 0 ? r.stdout.trim() : null;
};

test('the upstream step sets it on a branch that has none, to the ref it was handed', () => {
  const dir = tempRepo({ branches: ['release-2026'] });
  const r = upstreamStep(dir, 'release-2026', 'feature', 'feature');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /now tracks release-2026/, 'the success line names the ref that was set: ' + r.stdout);
  assert.equal(upstreamOf(dir), 'release-2026', 'and git is the witness, not the script');
});

test('the upstream step never moves one that is already set', () => {
  const dir = tempRepo({ branches: ['base', 'release-2026'] });
  const set = git(dir, 'branch', '--set-upstream-to=base');
  assert.equal(set.status, 0, set.stderr);
  const r = upstreamStep(dir, 'release-2026', 'feature', 'feature');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(upstreamOf(dir), 'base', 'a deliberate upstream belongs to the owner, and a push does not move it');
  assert.doesNotMatch(r.stdout + r.stderr, /now tracks/, 'and it does not claim it did: ' + r.stdout + r.stderr);
});

test('the upstream step leaves the checked-out branch alone when the push moved a different ref', () => {
  const dir = tempRepo({ branches: ['release-2026'] });
  const r = upstreamStep(dir, 'origin/repair/other', 'repair/other', 'feature');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(upstreamOf(dir), null, 'a push of repair/other must not give feature an upstream');
  assert.doesNotMatch(r.stdout, /now tracks/, r.stdout);
  assert.match(r.stdout, /untouched/, r.stdout);
});

test('a set-upstream git refuses is reported as a failure, never as success', () => {
  const dir = tempRepo({ tracking: ['origin/feature'] }); // the ref exists, the remote it belongs to is not configured
  const r = upstreamStep(dir, 'origin/feature', 'feature', 'feature');
  assert.equal(r.status, 0, 'the push has already landed, so this step reports rather than failing the push');
  assert.doesNotMatch(r.stdout, /now tracks/, 'the success line must not be printed for a set-upstream that failed');
  assert.match(r.stderr, /WARNING/, r.stderr);
  assert.match(r.stderr, /does not track origin\/feature/, r.stderr);
  assert.match(r.stderr, /git said: \S/, 'the failure carries the words git used: ' + r.stderr);
  assert.equal(upstreamOf(dir), null);
});

test('the upstream step records a real remote-tracking ref, so @{u} answers origin/<branch>', () => {
  const dir = tempRepo({ remotes: ['origin'], tracking: ['origin/feature'] });
  const r = upstreamStep(dir, 'origin/feature', 'feature', 'feature');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /now tracks origin\/feature/, r.stdout);
  assert.equal(upstreamOf(dir), 'origin/feature', 'a remote-tracking upstream, set for real and read back from git');
});

test('the upstream step records the remote it was handed, not a literal origin', () => {
  const dir = tempRepo({ remotes: ['fork'], tracking: ['fork/feature'] });
  const r = upstreamStep(dir, 'fork/feature', 'feature', 'feature');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(upstreamOf(dir), 'fork/feature', 'the remote the caller composed into the ref is the one @{u} answers');
  assert.match(r.stdout, /now tracks fork\/feature/, r.stdout);
});

// C374: the producer side. The driven tests above call tools/upstream.sh directly, so they hold the consumer and nothing
// holds the handoff: edit this line back to a literal `origin/$DEST_BRANCH` and all twelve still pass, which is the exact
// C372 shape. Producer pinned as text, consumer driven as behaviour; neither alone covers the handoff.
test('push.sh hands the upstream step the ref composed from the remote it pushed to', () => {
  const push = readFileSync(path.join(ROOT, 'tools', 'push.sh'), 'utf8');
  assert.match(push, /bash tools\/upstream\.sh "\$REMOTE\/\$DEST_BRANCH" "\$DEST_BRANCH" "\$CURRENT_BRANCH"/, 'the ref comes from $REMOTE, the same variable the push uses');
  assert.match(push, /^  REMOTE="origin"$/m, 'the remote name lives in one variable, not in every command line');
  assert.ok(!/push -q origin|ls-remote origin|fetch -q origin/.test(push), 'no command line names a literal origin beside $REMOTE');
  assert.ok(!/set-upstream-to/.test(push), 'and push.sh does not set the upstream inline: that decision is tools/upstream.sh, where it can be run');
});
