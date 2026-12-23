// A700 C370 and A701: containment is a path boundary, not a string prefix, and the fallback roots a checker serves from are
// clamped to the repository. Both are one predicate, exported by the QA harness's server and imported by a11y-check, so this
// test pins the rule rather than a copy of it: a prefix check reads `/repo/components/target-evil` as inside
// `/repo/components/target`, and with the target set to the repository root an unclamped fallback served a file from outside
// the repository - `/../outside/secret.txt` answered 200 with its contents.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { inside } from '../skills/qa-harness/lib/server.mjs';

const REPO = path.resolve('/repo');

test('a path is inside a root only across a real separator', () => {
  assert.equal(inside(REPO, path.join(REPO, 'components/target')), true, 'a child is inside');
  assert.equal(inside(REPO, REPO), true, 'the root itself is inside');
  assert.equal(inside(path.join(REPO, 'components/target'), path.join(REPO, 'components/target-evil/x')), false, 'a sibling whose name starts with the same text is not inside (C370)');
  assert.equal(inside(path.join(REPO, 'components/target'), path.join(REPO, 'components')), false, 'the parent is not inside the child');
  assert.equal(inside(path.join(REPO, 'components/target'), path.join(REPO, 'components/target/x/../../other')), false, 'a path that walks out is not inside');
  assert.equal(inside(path.join(REPO, 'components'), path.resolve('/etc/passwd')), false, 'an absolute path elsewhere is not inside');
});

test('the clamp keeps the intended fallback roots and drops the one that points outside', () => {
  // The two cases the checker needs: a demo folder falls back to its parent, then to the repository root.
  const demo = path.join(REPO, 'components/marquee');
  const kept = [path.dirname(demo), REPO].filter((d) => d !== demo && inside(REPO, d));
  assert.deepEqual(kept, [path.join(REPO, 'components'), REPO], 'the parent and the repository root survive the clamp');
  // The case it must drop: the target is the repository root, so its parent is outside.
  const atRoot = REPO;
  const dropped = [path.dirname(atRoot), REPO].filter((d) => d !== atRoot && inside(REPO, d));
  assert.deepEqual(dropped, [], 'nothing outside the repository is kept when the target is the repository root');
});
