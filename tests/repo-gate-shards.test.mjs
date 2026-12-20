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

// C357: the header promised BROWSER_HEAVY was the grep's output, and it was not - six files the grep yields were not in
// the list, so they never got the private window the rule promises. The shard tests above only checked files already in
// the list, which is why the drift was invisible. This one starts from the grep: every file it yields is either heavy or
// carries a recorded reason it is not, and a reason for a file the grep no longer yields fails too, so the record cannot
// rot in the other direction.
test('every file the browser grep yields is heavy or carries a recorded reason', async () => {
  const mod = await import('../tools/shard-plan.mjs');
  const NOT_BROWSER = mod.NOT_BROWSER || {};
  const r = spawnSync('sh', ['-c', `grep -lE "playwright|chromium|puppeteer|launchBrowser|browser\\.mjs|parity-site|qa\\.mjs|consistency\\.mjs" tests/*.test.mjs`], { cwd: ROOT, encoding: 'utf8' });
  const yielded = (r.stdout || '').split('\n').filter(Boolean);
  assert.ok(yielded.length > 0, 'the grep yields at least one file');
  const unaccounted = yielded.filter((f) => !BROWSER_HEAVY.has(f) && !(f in NOT_BROWSER));
  assert.deepEqual(unaccounted, [], `the grep yields these but BROWSER_HEAVY does not list them and NOT_BROWSER records no reason: ${unaccounted.join(', ')}`);
  const stale = Object.keys(NOT_BROWSER).filter((f) => !yielded.includes(f));
  assert.deepEqual(stale, [], `NOT_BROWSER records a reason for a file the grep no longer yields: ${stale.join(', ')}`);
  for (const [f, why] of Object.entries(NOT_BROWSER)) {
    assert.ok(BROWSER_HEAVY.has(f) === false, `${f} is in BROWSER_HEAVY and also recorded as not browser-heavy`);
    assert.ok(typeof why === 'string' && why.length > 20, `${f} needs a reason a reader can check, not "${why}"`);
  }
});
