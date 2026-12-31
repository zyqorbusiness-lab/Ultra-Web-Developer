// R-402: a number in a bullet names the commit it was read at.
//
// Three times in one afternoon a figure written into prose went stale against a table that moved under it - a 1,080,000 ms
// budget that was really 1,080,080, a 49 that was really 47 test steps, and a "230 ms" that described a single-file step
// while the two files it named sat in shared shards. Each was caught by a person reading it, not by the repository. This
// asks the question for the figures that come from the shard table, and only for bullets added in the range being pushed:
// the 19 bullets already in CHANGELOG.md that would fail are history, and rewriting them would be a different change.
import test from 'node:test'; import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const MS = /\b\d[\d,]*\s*ms\b/;
const TABLE_WORD = /\b(budget|recorded cost|step)\b/i;
const COMMIT = /\b[0-9a-f]{7,40}\b/;

/** A bullet that quotes a shard-table figure must say which commit it was read at. */
export const violations = (bullets) => bullets.filter((b) => MS.test(b) && TABLE_WORD.test(b) && !COMMIT.test(b));

test('a bullet quoting a budget or a cost names the commit it was read at', () => {
  assert.equal(violations(['- A1 x: the budget is 5,900 ms']).length, 1, 'a figure with no commit fails');
  assert.equal(violations(['- A1 x: the budget is 5,900 ms, computed at 64225cd']).length, 0, 'the same figure with a commit passes');
  assert.equal(violations(['- A1 x: 3 tests and two files']).length, 0, 'a bullet with no table figure is not this rule\'s business');
  assert.equal(violations(['- A1 x: the recorded cost is 43,589 ms at 8ad9c58']).length, 0, 'recorded cost is covered too');
});

test('no bullet added in this range quotes a shard-table figure without a commit', () => {
  const diff = spawnSync('git', ['diff', 'origin/main...HEAD', '--', 'CHANGELOG.md'], { encoding: 'utf8' });
  if (diff.status !== 0) return;   // no origin/main to compare against: the gate's claim step covers that case
  const added = diff.stdout.split('\n').filter((l) => l.startsWith('+- A')).map((l) => l.slice(1));
  assert.deepEqual(violations(added), [], 'these bullets quote a figure from the shard table without naming the commit it came from');
});
