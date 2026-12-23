// A704 passed the local gate and failed the claim check on CI, on the same tree. The gate judged origin/main..HEAD and CI
// judged a221198..59d5fa4: the branch had no upstream, so tools/claim-range.mjs fell back to the wide range, in which A703's
// bullet already named the file A704 forgot. A706 makes the first push set the upstream, so both judge <upstream>..HEAD from
// then on. This pins both halves: the fallback is what it says it is, and push.sh sets the upstream on the first push.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { claimRange } from '../tools/claim-range.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// A stand-in for the gate's run(): answers the four git questions claimRange asks, and records them so the test can see which
// range was chosen rather than only the answer.
const fake = ({ upstream, resolve = () => true, ahead = 2 }) => {
  const calls = [];
  const run = (cmd, args) => {
    calls.push([cmd, ...args].join(' '));
    const a = args.join(' ');
    if (a.includes('@{u}')) return upstream ? { status: 0, stdout: upstream + '\n' } : { status: 128, stdout: '' };
    if (a.startsWith('fetch')) return { status: 0, stdout: '' };
    if (a.startsWith('rev-parse --verify')) return resolve() ? { status: 0, stdout: '' } : { status: 1, stdout: '' };
    if (a.startsWith('rev-list --count')) return { status: 0, stdout: String(ahead) + '\n' };
    return { status: 0, stdout: '' };
  };
  return { run, calls };
};

test('a branch with no upstream is judged against origin/main, and says so', () => {
  const { run } = fake({ upstream: '' });
  const pick = claimRange({ run });
  assert.equal(pick.range, 'origin/main..HEAD', 'the fallback range is the wide one');
  assert.match(pick.why, /no upstream yet/, 'and the answer says why: ' + pick.why);
});

test('a branch with an upstream is judged against the upstream, which is the range a push will be judged on', () => {
  const { run, calls } = fake({ upstream: 'origin/repair/example', ahead: 1 });
  const pick = claimRange({ run });
  assert.equal(pick.range, 'origin/repair/example..HEAD', 'the push range, not the branch range');
  assert.match(pick.why, /1 commit\(s\) ahead of the upstream/, 'and the answer says which base it used: ' + pick.why);
  assert.ok(calls.some((c) => c === 'git fetch --quiet origin repair/example'), 'the upstream is refreshed before it is trusted: ' + calls.join(' | '));
});

test('nothing to push means no range at all, not an empty one', () => {
  const { run } = fake({ upstream: 'origin/repair/example', ahead: 0 });
  const pick = claimRange({ run });
  assert.equal(pick.range, null, 'no commits ahead is no range');
  assert.match(pick.why, /nothing to push/, pick.why);
});

test('push.sh sets the upstream on the first push, so the two ranges are the same from then on', () => {
  const script = readFileSync(path.join(ROOT, 'tools/push.sh'), 'utf8');
  assert.match(script, /--set-upstream-to="origin\/\$DEST_BRANCH" "\$CURRENT_BRANCH"/, 'push.sh sets the upstream');
  assert.match(script, /\[ "\$DEST_BRANCH" = "\$CURRENT_BRANCH" \]/, 'and only when the branch it moved is the branch checked out');
  assert.match(script, /git rev-parse --abbrev-ref '@\{u\}'/, 'and only when there is no upstream yet, so a later push does not move one the user set');
});
