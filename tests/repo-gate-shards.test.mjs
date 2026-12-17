import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { planShards, BROWSER_HEAVY, SHARD_FILE_CAP } from '../tools/shard-plan.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const files = (spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'tests'], { cwd: ROOT, encoding: 'utf8' }).stdout || '').split('\n').filter((f) => f.endsWith('.test.mjs'));

// The invariant R-25 exists for: no shard can outgrow the window the gate is given, and the way that is held is that a
// browser-heavy file is never sharing a window and no other window carries more than the cap. Checked against the real
// test list rather than a fixture, because the list is what changes.
test('every test file is in exactly one shard', () => {
  const all = planShards(files).flat();
  assert.deepEqual(all.slice().sort(), files.slice().sort());
});

test('every browser-heavy file has a window of its own', () => {
  for (const g of planShards(files)) {
    const heavy = g.filter((f) => BROWSER_HEAVY.has(f));
    if (heavy.length) assert.equal(g.length, 1, `${heavy[0]} shares a shard with ${g.filter((f) => f !== heavy[0]).join(', ')}`);
  }
});

test('no shard carries more than the file cap', () => {
  for (const g of planShards(files)) assert.ok(g.length <= SHARD_FILE_CAP, `shard of ${g.length} files: ${g.join(' ')}`);
});

// The plan is a function of the list, not of the clock or of file order, so the ledger's step ids stay stable between
// runs on the same tree.
test('the plan is deterministic and order-independent', () => {
  assert.deepEqual(planShards(files), planShards([...files].reverse()));
});

test('a list of only heavy files still gives each one its own shard, and an empty list gives no shard', () => {
  const heavy = [...BROWSER_HEAVY].filter((f) => files.includes(f));
  assert.equal(planShards(heavy).length, heavy.length);
  assert.deepEqual(planShards([]), []);
});
