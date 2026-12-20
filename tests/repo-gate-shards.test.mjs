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

// C357/C358: the header promised BROWSER_HEAVY was the grep's output and it was not, the grep was case-sensitive, and it
// read a file's text rather than its calls. So this starts from evidence: a test's own text naming a browser in any case,
// or a script it actually SPAWNS whose source launches one. A string literal that is only data - a compile target, an
// allowlist, a fixture - is not evidence, because nothing is spawned (C358: typecheck-ratchet was mislabelled by exactly
// that). Every file with evidence is either in BROWSER_HEAVY or recorded in NOT_BROWSER with a reason; a reason for a file
// with no evidence fails; and a cost claim on a file that does show browser evidence fails, so COST_HEAVY cannot park a
// browser test out of the way.
test('every test with browser evidence gets a window or a recorded reason, and cost claims are not browser claims', async () => {
  const mod = await import('../tools/shard-plan.mjs');
  const NOT_BROWSER = mod.NOT_BROWSER || {};
  const COST_HEAVY = mod.COST_HEAVY || {};
  // Browser words only. The old grep's path patterns (browser.mjs, qa.mjs, consistency.mjs) were proxies for an import
  // and they misfire on data: a ratchet table that names consistency.mjs is not a browser test (C358).
  const EVIDENCE = /playwright|chromium|puppeteer|launchBrowser/i;
  const LAUNCHES = /chromium\s*\.\s*launch|puppeteer\s*\.\s*launch|launchBrowser|\blaunch\s*\(/;
  const SPAWN = /\b(?:spawnSync|spawn|execFileSync|execFile|execSync)\s*\(/g;
  const spawnedScripts = (text, testFile) => {
    // A spawn's argument is often a name bound above it (a11y-check.test.mjs spawns A11Y, bound to a join() of the
    // script's path), so bindings are resolved first; a literal that is only data still spawns nothing.
    const bindings = new Map();
    for (const m of text.matchAll(/const\s+([A-Za-z_$][\w$]*)\s*=\s*([^;\n]*)/g)) {
      const lit = /['"`]([^'"`\n]*\.(?:mjs|js))['"`]/.exec(m[2]);
      if (lit) bindings.set(m[1], lit[1]);
    }
    const found = [];
    for (const call of text.matchAll(SPAWN)) {
      const body = text.slice(call.index, call.index + 500);
      const candidates = [...body.matchAll(/['"`]([^'"`\n]*\.(?:mjs|js))['"`]/g)].map((m) => m[1]);
      for (const [name, target] of bindings) if (new RegExp(`\\b${name}\\b`).test(body)) candidates.push(target);
      for (const c of candidates) {
        for (const cand of [join(ROOT, dirname(testFile), c), join(ROOT, c)]) {
          try { if (fs.statSync(cand).isFile()) { found.push(cand); break; } } catch {}
        }
      }
    }
    return [...new Set(found)];
  };
  const evidence = new Map();
  for (const f of files) {
    const text = fs.readFileSync(join(ROOT, f), 'utf8');
    const launchers = spawnedScripts(text, f).filter((p) => LAUNCHES.test(fs.readFileSync(p, 'utf8')));
    const launchInText = /chromium\s*\.\s*launch|puppeteer\s*\.\s*launch|launchBrowser|\blaunch\s*\(/.test(text);
    if (EVIDENCE.test(text) || launchers.length) evidence.set(f, { self: EVIDENCE.test(text), launchers, launch: launchInText || launchers.length > 0 });
  }
  const unaccounted = [...evidence.keys()].filter((f) => !BROWSER_HEAVY.has(f) && !(f in NOT_BROWSER));
  assert.deepEqual(unaccounted, [], `browser evidence but neither in BROWSER_HEAVY nor recorded in NOT_BROWSER: ${unaccounted.join(', ')}`);
  const stale = Object.keys(NOT_BROWSER).filter((f) => !evidence.has(f));
  assert.deepEqual(stale, [], `NOT_BROWSER records a reason for a file with no browser evidence: ${stale.join(', ')}`);
  for (const [f, why] of Object.entries(NOT_BROWSER)) {
    assert.ok(!BROWSER_HEAVY.has(f), `${f} is in BROWSER_HEAVY and also recorded as not browser-heavy`);
    assert.ok(typeof why === 'string' && why.length > 20, `${f} needs a reason a reader can check, not "${why}"`);
  }
  for (const [f, why] of Object.entries(COST_HEAVY)) {
    assert.ok(BROWSER_HEAVY.has(f), `${f} claims a cost window, so it must be in BROWSER_HEAVY`);
    assert.ok(!(evidence.get(f) || {}).launch, `${f} claims a cost window but launches a browser - a cost claim must not hide a browser test`);
    assert.match(why, /\d[\d,]*\s*ms/, `${f} needs its measured time in the reason: "${why}"`);
  }
});
