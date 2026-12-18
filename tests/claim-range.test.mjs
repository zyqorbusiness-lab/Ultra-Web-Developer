// R-20 in docs/ISSUE-REGISTER.md. The local claim check must judge the range CI will judge, and the case that used to slip
// through is the branch with no upstream yet: that is the state every new branch is in, and a local branch carrying several
// commits is exactly where the wide origin/main..HEAD range hides a bullet that does not name the files it changed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { claimRange } from '../tools/claim-range.mjs';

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
