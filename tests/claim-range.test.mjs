// R-20 in ISSUE-REGISTER.md. The local claim check must judge the range CI will judge, and the case that used to slip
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
