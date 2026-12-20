import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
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

// C357/C358: the header promised BROWSER_HEAVY was the grep's output and it was not, and the grep itself was
// case-sensitive and blind to a browser started through a spawned script. So this starts from evidence rather than from a
// pattern in the file: a test carries browser evidence if its own text names a browser in any case, or if it spawns a
// script whose source launches one. Every file with evidence is either in BROWSER_HEAVY or recorded in NOT_BROWSER with a
// reason a reader can check, and a reason for a file with no evidence fails too, so the record cannot rot either way.
test('every test with browser evidence is heavy or carries a recorded reason', async () => {
  const mod = await import('../tools/shard-plan.mjs');
  const NOT_BROWSER = mod.NOT_BROWSER || {};
  const EVIDENCE = /playwright|chromium|puppeteer|launchBrowser|browser\.mjs|parity-site|qa\.mjs|consistency\.mjs/i;
  const LAUNCHES = /chromium\s*\.\s*launch|puppeteer\s*\.\s*launch|launchBrowser|\blaunch\s*\(/;
  const evidence = new Map();
  for (const f of files) {
    const text = fs.readFileSync(join(ROOT, f), 'utf8');
    const spawned = [];
    for (const m of text.matchAll(/['"`]([^'"`\n]*\.(?:mjs|js))['"`]/g)) {
      for (const cand of [join(ROOT, dirname(f), m[1]), join(ROOT, m[1])]) {
        try { if (fs.statSync(cand).isFile() && LAUNCHES.test(fs.readFileSync(cand, 'utf8'))) spawned.push(cand); } catch {}
      }
    }
    if (EVIDENCE.test(text) || spawned.length) evidence.set(f, { self: EVIDENCE.test(text), spawned });
  }
  const unaccounted = [...evidence.keys()].filter((f) => !BROWSER_HEAVY.has(f) && !(f in NOT_BROWSER));
  assert.deepEqual(unaccounted, [], `browser evidence but neither in BROWSER_HEAVY nor recorded in NOT_BROWSER: ${unaccounted.join(', ')}`);
  const stale = Object.keys(NOT_BROWSER).filter((f) => !evidence.has(f));
  assert.deepEqual(stale, [], `NOT_BROWSER records a reason for a file with no browser evidence: ${stale.join(', ')}`);
  for (const [f, why] of Object.entries(NOT_BROWSER)) {
    assert.ok(!BROWSER_HEAVY.has(f), `${f} is in BROWSER_HEAVY and also recorded as not browser-heavy`);
    assert.ok(typeof why === 'string' && why.length > 20, `${f} needs a reason a reader can check, not "${why}"`);
  }
});
