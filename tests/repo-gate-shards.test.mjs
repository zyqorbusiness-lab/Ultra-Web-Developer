import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { planShards, BROWSER_HEAVY, COST_HEAVY, SHARD_FILE_CAP, SHARD_MEASURED_MS, SPLIT_SHARDS, corpusSlice, stepBudgetMs, updateMeasuredTable, STEP_ALLOWANCE_MS, STEP_CEILING_MS, STEP_HEADROOM, STEP_STARTUP_MS, STEP_BROWSER_LAUNCH_MS } from '../tools/shard-plan.mjs';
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
      // The binding's value is often a join() of segments, so the segments are reassembled into candidate paths rather
      // than read as a basename that resolves nowhere (C359).
      const parts = [...m[2].matchAll(/['"`]([^'"`\n]{1,120})['"`]/g)].map((x) => x[1]);
      const script = parts.find((x) => /\.(?:mjs|js)$/.test(x));
      if (!script) continue;
      bindings.set(m[1], script);
      for (const o of parts) if (o !== script && !/\.(?:mjs|js)$/.test(o)) bindings.set(`${m[1]}|${o}`, `${o.replace(/\/$/, '')}/${script}`);
    }
    const found = [];
    for (const call of text.matchAll(SPAWN)) {
      const body = text.slice(call.index, call.index + 500);
      // Segments joined inside the call (join(ROOT, 'skills', 'x', 'scripts', 'y.mjs')) are reassembled here, so a path
      // spelled that way is resolved rather than slipping past as a basename (C359).
      const segs = [...body.matchAll(/['"`]([^'"`\n]{1,120})['"`]/g)].map((m) => m[1]);
      const candidates = segs.filter((x) => /\.(?:mjs|js)$/.test(x));
      for (const sc of [...candidates]) for (const o of segs) if (o !== sc && !/\.(?:mjs|js)$/.test(o)) candidates.push(`${o.replace(/\/$/, '')}/${sc}`);
      for (const [name, target] of bindings) {
        const key = name.split('|')[0];
        if (new RegExp(`\\b${key}\\b`).test(body)) candidates.push(target);
      }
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

// C359: static resolution cannot see a path built at runtime - joined segment by segment, concatenated, read from a
// variable - so a rule that parses literals will always have a spelling it misses. The rule here is the measurement
// instead: every test that spawns a process appears in the 2026-12-20 marker run, either as launching a browser or as
// measured-not-launching. A new spawning test reds this until it is measured or recorded, and the gate reads the
// committed lists, so it never re-measures.
test('every spawning test is measured as launching or as measured-not-launching', async () => {
  const mod = await import('../tools/shard-plan.mjs');
  const MEASURED = mod.BROWSER_MEASURED || {};
  const NOT_LAUNCHING = mod.SPAWN_MEASURED_NOT_BROWSER || {};
  const NOT_BROWSER = mod.NOT_BROWSER || {};
  const SPAWN = /\b(?:spawnSync|spawn|execFileSync|execFile|execSync)\s*\(/;
  // A test spawns if its own text does, or if a local module it imports does - cross-platform-tools goes through runSync
  // in tools/cross-platform.mjs and label-floor through labelFloor in tools/label-floor.mjs. Without this a helper that
  // launched a browser would be invisible to the drift test, one indirection out (C359 follow-up).
  const spawnsViaImport = (f) => {
    const text = fs.readFileSync(join(ROOT, f), 'utf8');
    for (const m of text.matchAll(/from\s+['"]([^'"]+\.mjs)['"]/g)) {
      const rel = m[1];
      for (const cand of [join(ROOT, dirname(f), rel), join(ROOT, rel)]) {
        try { if (fs.statSync(cand).isFile() && SPAWN.test(fs.readFileSync(cand, 'utf8'))) return true; } catch {}
      }
    }
    return false;
  };
  const spawning = files.filter((f) => SPAWN.test(fs.readFileSync(join(ROOT, f), 'utf8')) || spawnsViaImport(f));
  const unmeasured = spawning.filter((f) => !(f in MEASURED) && !(f in NOT_LAUNCHING) && !(f in NOT_BROWSER));
  assert.deepEqual(unmeasured, [], `these tests spawn a process and the marker run does not cover them, so nothing here knows whether they start a browser: ${unmeasured.join(', ')}`);
  const stale = [...Object.keys(MEASURED), ...Object.keys(NOT_LAUNCHING)].filter((f) => !spawning.includes(f));
  assert.deepEqual(stale, [], `measured as spawning but no longer spawns anything: ${stale.join(', ')}`);
  const both = Object.keys(MEASURED).filter((f) => f in NOT_LAUNCHING);
  assert.deepEqual(both, [], `measured as both launching and not launching: ${both.join(', ')}`);
  for (const f of Object.keys(MEASURED)) assert.ok(BROWSER_HEAVY.has(f), `${f} was measured as launching a browser, so it must be in BROWSER_HEAVY`);
});

// R-25, the measured half: the cost of a file is recorded, and the two files that ran past a minute are split. Both are
// claims that go stale the moment a file is added or renamed, so both are held here: a browser-heavy or cost-heavy file
// with no recorded seconds is an unmeasured claim, and a split named for a file that is not browser-heavy is a split that
// would quietly stop applying.
test('every browser-heavy and cost-heavy file carries its measured seconds', () => {
  const missing = [...BROWSER_HEAVY, ...Object.keys(COST_HEAVY)].filter((f) => !(f in SHARD_MEASURED_MS));
  assert.deepEqual(missing, [], `no measured seconds recorded for: ${missing.join(', ')}`);
  for (const [f, ms] of Object.entries(SHARD_MEASURED_MS)) {
    assert.equal(typeof ms, 'number', `${f} carries ${typeof ms}, not a number of milliseconds`);
    assert.ok(ms > 0, `${f} records ${ms}ms`);
  }
});

test('a split shard is a browser-heavy file split into two or more named parts', () => {
  for (const [f, split] of Object.entries(SPLIT_SHARDS)) {
    assert.ok(BROWSER_HEAVY.has(f), `${f} is split but is not browser-heavy, so the split never applies`);
    assert.ok(split.measured, `${f} is split with no recorded measurement behind the split`);
    assert.ok(split.parts.length >= 2, `${f} is split into ${split.parts.length} part(s)`);
    const labels = split.parts.map((p) => p.label);
    assert.equal(new Set(labels).size, labels.length, `${f} repeats a part label: ${labels.join(', ')}`);
    for (const part of split.parts) {
      assert.ok(part.env || part.args, `${f} part ${part.label} carries no env or args`);
      // A part that does not say how many tests it must report cannot notice its filter has stopped applying: a name
      // pattern that matches nothing still reports a passing test, and a part letter past the number of parts takes an
      // empty slice and passes over nothing. Both are green without this number.
      assert.ok(Number.isInteger(part.expectTests) && part.expectTests > 0, `${f} part ${part.label} declares expectTests ${part.expectTests}`);
    }
  }
});

test('the gate emits one step per split part, and the parts replace the whole-shard step', () => {
  const r = spawnSync(process.execPath, ['tools/repo-gate.mjs', '--list'], { cwd: ROOT, encoding: 'utf8' });
  const ids = (r.stdout || '').split('\n').map((l) => l.trim()).filter((l) => /^test-\d+[a-z]?$/.test(l));
  for (const split of Object.values(SPLIT_SHARDS)) {
    for (const part of split.parts) {
      assert.ok(ids.some((id) => id.endsWith(part.label)), `no step ends with part ${part.label}: ${ids.join(', ')}`);
    }
  }
  const shards = planShards(files);
  const splitIndexes = Object.keys(SPLIT_SHARDS).map((f) => shards.findIndex((s) => s.includes(f)));
  for (const i of splitIndexes) {
    assert.ok(i >= 0, 'a split file is not in any shard');
    assert.ok(!ids.includes(`test-${i + 1}`), `shard test-${i + 1} still runs as one whole step`);
  }
  assert.equal(ids.filter((id) => /^test-/.test(id)).length, shards.length + [...Object.values(SPLIT_SHARDS)].reduce((n, s) => n + s.parts.length - 1, 0));
});
// Court's finding on the corpus split: a part can carry its sibling's slice and run green, because expectTests proves a
// count, not an identity. The table is typed once, so the typing is what gets checked: the CORPUS_PART values in label
// order are exactly 1..N, CORPUS_PARTS is the number of parts, and the slices the parts declare cover every page of the
// corpus exactly once - so a typo in the table is a red test instead of a quiet hole in the coverage.
test('a split part declares the slice its label names, and the parts cover the corpus', () => {
  for (const [f, split] of Object.entries(SPLIT_SHARDS)) {
    const byLabel = [...split.parts].sort((a, b) => a.label.localeCompare(b.label));
    const numbered = byLabel.filter((p) => p.env && 'CORPUS_PART' in p.env);
    if (!numbered.length) continue;
    assert.equal(numbered.length, split.parts.length, `${f}: some parts carry CORPUS_PART and some do not`);
    assert.deepEqual(
      byLabel.map((p) => Number(p.env.CORPUS_PART)),
      byLabel.map((_, i) => i + 1),
      `${f}: the CORPUS_PART values in label order are not 1..${byLabel.length}`,
    );
    for (const p of byLabel) {
      assert.equal(Number(p.env.CORPUS_PARTS), split.parts.length, `${f} part ${p.label}: CORPUS_PARTS is not the number of parts`);
    }
    // Any corpus length, not just today's: the rule is a modulo, so a length that does not divide evenly is the case that
    // would drop a page if the rule were wrong.
    for (const size of [16, 17, 21]) {
      const corpus = Array.from({ length: size }, (_, i) => `page-${i}`);
      const union = byLabel.flatMap((p) => corpusSlice(corpus, Number(p.env.CORPUS_PART), Number(p.env.CORPUS_PARTS)));
      assert.equal(new Set(union).size, size, `${f}: ${size} pages, the parts cover ${new Set(union).size} of them`);
      assert.equal(union.length, size, `${f}: ${size} pages, the parts run ${union.length} - a page is in more than one part`);
    }
  }
});

// A828: the gate's per-step budget is derived from the plan's measured costs rather than one flat cap, so a slow browser
// test is slow rather than red, and a runaway still has a ceiling.
test('a step budget comes from the measured costs, with headroom', () => {
  const b = stepBudgetMs(['tests/taste-smoke.test.mjs']); // 42800 measured
  assert.equal(b.ms, Math.round(42800 * STEP_HEADROOM) + b.startupMs);
  assert.deepEqual(b.unmeasured, []);
  assert.equal(b.ceiling, false);
});

test('a file nobody has measured gets the flat allowance, and the budget says which file that was', () => {
  const b = stepBudgetMs(['tests/some-new-file.test.mjs']);
  assert.equal(b.ms, Math.round(STEP_ALLOWANCE_MS * STEP_HEADROOM) + b.startupMs);
  assert.deepEqual(b.unmeasured, ['tests/some-new-file.test.mjs']);
  assert.deepEqual(b.measured, [{ file: 'tests/some-new-file.test.mjs', ms: null }]);
});

test('a step of many measured files adds up, and the ceiling stops a runaway holding a slice for ever', () => {
  const many = Object.keys(SHARD_MEASURED_MS).slice(0, 40);
  const b = stepBudgetMs(many);
  assert.ok(b.measured.every((m) => typeof m.ms === 'number'));
  const sum = many.reduce((t, f) => t + SHARD_MEASURED_MS[f], 0);
  assert.equal(b.ms, Math.min(Math.round(sum * STEP_HEADROOM) + b.startupMs, STEP_CEILING_MS), 'the budget is the measured sum with headroom plus the fixed startup, capped');
  assert.equal(b.ceiling, Math.round(sum * STEP_HEADROOM) > STEP_CEILING_MS, 'and it says when the ceiling is what limited it');
});

// R-25's last structural piece: the cost table is written by hand, so the gate now writes what it measures back into it.
// These hold the two ways that rewrite could lie - by silently changing nothing, or by inventing an entry that has no
// reason beside it.
const TABLE = `export const SHARD_MEASURED_MS = {
  'tests/a.test.mjs': 1000,
  // measured 27 Dec 2026: a comment that must survive the rewrite
  'tests/b.test.mjs': 2000,
};`;

test('a recorded cost replaces the number on an entry that already exists, and leaves the rest of the file alone', () => {
  const { text, updated, added } = updateMeasuredTable(TABLE, { 'tests/a.test.mjs': 4321 });
  assert.deepEqual(updated, ['tests/a.test.mjs 1000 -> 4321']);
  assert.deepEqual(added, []);
  assert.match(text, /'tests\/a\.test\.mjs': 4321,/);
  assert.match(text, /'tests\/b\.test\.mjs': 2000,/, 'a file the run did not measure keeps its recorded cost');
  assert.match(text, /\/\/ measured 27 Dec 2026: a comment that must survive the rewrite/);
});

test('a file with no table entry is reported rather than invented, because a number without a reason is what R-25 is about', () => {
  const { text, updated, added } = updateMeasuredTable(TABLE, { 'tests/new.test.mjs': 5000 });
  assert.deepEqual(updated, []);
  assert.deepEqual(added, ['tests/new.test.mjs']);
  assert.doesNotMatch(text, /tests\/new\.test\.mjs/, 'the rewrite does not add a line nobody wrote a reason for');
});

test('a table it cannot find is an error, not a silent no-op that reports success', () => {
  assert.throws(() => updateMeasuredTable('export const SOMETHING_ELSE = {};', { 'tests/a.test.mjs': 1 }), /SHARD_MEASURED_MS not found/);
  assert.throws(() => updateMeasuredTable('export const SHARD_MEASURED_MS = {', { 'tests/a.test.mjs': 1 }), /no closing brace/);
});

test('a nonsense measurement is not written, and is reported as a miss rather than a quiet no-op', () => {
  const { text, updated, ignored } = updateMeasuredTable(TABLE, { 'tests/a.test.mjs': Number.NaN, 'tests/b.test.mjs': 0 });
  assert.deepEqual(updated, []);
  assert.equal(text, TABLE);
  assert.deepEqual(ignored, ['tests/a.test.mjs (NaN)', 'tests/b.test.mjs (0)'], 'a cost it was given and did not write is a miss');
});

test('the last entry in the table has no trailing comma, and it is still an entry rather than a missing line', () => {
  const NO_COMMA = `export const SHARD_MEASURED_MS = {
  'tests/a.test.mjs': 1000,
  'tests/last.test.mjs': 2000
};`;
  const writable = updateMeasuredTable(NO_COMMA, { 'tests/last.test.mjs': 3000 });
  assert.deepEqual(writable.updated, ['tests/last.test.mjs 2000 -> 3000']);
  assert.deepEqual(writable.added, [], 'it is in the table, so it is not a line to add');
  assert.match(writable.text, /'tests\/last\.test\.mjs': 3000\n};/, 'the missing comma stays missing');
  const unwritable = updateMeasuredTable(NO_COMMA, { 'tests/last.test.mjs': Number.NaN });
  assert.deepEqual(unwritable.ignored, ['tests/last.test.mjs (NaN)'], 'named in the table but not writable is a miss, not an addition');
  assert.deepEqual(unwritable.added, []);
});

test('a cost for an entry that is written is not reported as a miss, and one for an entry with no line is added, not ignored', () => {
  const { updated, ignored, added } = updateMeasuredTable(TABLE, { 'tests/a.test.mjs': 5000, 'tests/new.test.mjs': 7000 });
  assert.deepEqual(updated, ['tests/a.test.mjs 1000 -> 5000']);
  assert.deepEqual(ignored, []);
  assert.deepEqual(added, ['tests/new.test.mjs']);
});

// R-397: the measured work times 1.5 left no room for the fixed cost every step pays before it does any work, and the
// shards that failed were the small browser ones, where that fixed cost is most of the budget. Two measured numbers,
// each paid only by the step that pays it: 80 ms of runner overhead everywhere, 1,500 ms of browser launch only on a
// step that carries a file BROWSER_HEAVY already marks. The 80 was the slowest of five gate-shaped runs of a trivial
// test file (79, 77, 76, 77, 78); the 1,500 is the slowest warm headless-chrome launch (1,673, 1,452, 1,422, 1,477),
// not the 3,098 ms cold one, because a cold launch is a one-time cost per machine rather than a budget for every step.
test('a step that launches no browser pays the runner overhead and nothing else', () => {
  const b = stepBudgetMs(['tests/some-new-file.test.mjs']);
  assert.equal(b.launchesBrowser, false);
  assert.equal(b.startupMs, STEP_STARTUP_MS, '80 ms of runner overhead');
  assert.equal(b.ms, Math.round(STEP_ALLOWANCE_MS * STEP_HEADROOM) + STEP_STARTUP_MS);
});

test('a step that launches a browser pays the launch as well, and says so', () => {
  // Any measured browser-heavy file will do; take the cheapest so the arithmetic is obvious and the test does not pin a
  // number that other branches are actively correcting (marquee-keyboard's own cost moved three times on 31 Dec).
  const file = [...BROWSER_HEAVY].filter((f) => typeof SHARD_MEASURED_MS[f] === 'number').sort((a, c) => SHARD_MEASURED_MS[a] - SHARD_MEASURED_MS[c])[0];
  const b = stepBudgetMs([file]);
  assert.equal(b.launchesBrowser, true);
  assert.equal(b.startupMs, STEP_STARTUP_MS + STEP_BROWSER_LAUNCH_MS, '80 ms of overhead plus the 1,500 ms launch');
  assert.equal(b.workMs, Math.round(SHARD_MEASURED_MS[file] * STEP_HEADROOM), 'the launch is added to the headroom, never multiplied by it');
  assert.equal(b.ms, b.workMs + b.startupMs);
  assert.ok(SHARD_MEASURED_MS[file] >= STEP_BROWSER_LAUNCH_MS, `${file} is browser-heavy and must cost more than the launch it pays for`);
});

// The two ends Main asked to see proved, through the same primitive the gate uses: a child process with a timeout set
// to the budget the plan computes. A fixture that sleeps past measured x 1.5 plus the allowance must fail; one that
// finishes inside it must pass. This is arithmetic and a spawn, not a claim about the gate's code path - the gate calls
// the same stepBudgetMs and passes the same kind of timeout, and the full gate run in the branch is the end-to-end half.
test('a fixture that sleeps past its budget still fails, and one inside it still passes', async () => {
  const { mkdtempSync, writeFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const { spawnSync } = await import('node:child_process');
  const dir = mkdtempSync(join(tmpdir(), 'r397-'));
  try {
    const fixture = (name, ms) => {
      const file = join(dir, `${name}.test.mjs`);
      writeFileSync(file, `import test from 'node:test'; import assert from 'node:assert/strict';\n` +
        `test('${name}', async () => { const t = Date.now(); while (Date.now() - t < ${ms}) {} assert.ok(true); });\n`);
      return file;
    };
    // A step whose only file is recorded at 100 ms: 100 x 1.5 + 80 = 230 ms of budget, no browser.
    // A browser-marked step pays the launch on top of the same arithmetic.
    const browserFile = [...BROWSER_HEAVY].filter((f) => typeof SHARD_MEASURED_MS[f] === 'number').sort((a, c) => SHARD_MEASURED_MS[a] - SHARD_MEASURED_MS[c])[0];
    const browserBudget = stepBudgetMs([browserFile]).ms;
    assert.equal(browserBudget, Math.round(SHARD_MEASURED_MS[browserFile] * STEP_HEADROOM) + STEP_STARTUP_MS + STEP_BROWSER_LAUNCH_MS,
      'a browser-marked step pays the launch as well as the overhead');
    const small = 100 * STEP_HEADROOM + STEP_STARTUP_MS; // what a non-browser 100 ms file gets: 230 ms
    const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;   // a nested node --test exits at once under the runner's own context
    const slow = spawnSync(process.execPath, ['--test', fixture('slow', 1500)], { timeout: small, encoding: 'utf8', env });
    // The property is that it does not pass: whether the kill is reported as ETIMEDOUT or as a non-zero exit depends on
    // how far the child got inside 230 ms on a loaded machine, and both mean the same thing to a gate.
    assert.notEqual(slow.status, 0, 'a test that sleeps 1,500 ms does not pass a 230 ms budget');
    const fast = spawnSync(process.execPath, ['--test', fixture('fast', 1)], { timeout: small, encoding: 'utf8', env });
    assert.equal(fast.status, 0, 'and a test that finishes inside it still passes');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// The trade, as a number rather than a paragraph. With the allowance in place, a regression on the smallest shard is
// caught only once it is this many times the recorded cost - so the reader can see what the allowance buys and what it
// costs, instead of finding out the afternoon a real slowdown walks through.
test('the smallest shard still catches a regression at the factor named here', () => {
  const nonBrowser = Math.round(100 * STEP_HEADROOM) + STEP_STARTUP_MS; // 230 ms
  const browserMarked = nonBrowser + STEP_BROWSER_LAUNCH_MS;            // 1,730 ms
  assert.equal((nonBrowser / 100).toFixed(1), '2.3', 'a 100 ms non-browser file is caught at 2.3x');
  assert.equal((browserMarked / 100).toFixed(1), '17.3', 'a 100 ms file marked browser-heavy is caught only at 17.3x');
});

// R-399: BROWSER_HEAVY decides which steps pay the 1,500 ms launch allowance, so a file in that set whose recorded cost is
// below a measured launch is either mis-marked or mis-costed - and either way the budget it produces hides a regression
// behind the allowance. Two files sat in that position (gravitas-thinking and vendored-skills, both 100 ms, both with no
// browser reference in them at all), which is what this test now refuses to let happen quietly.
test('every file marked browser-heavy costs more than the launch the set makes it pay for', () => {
  const wrong = [...BROWSER_HEAVY]
    .map((file) => ({ file, ms: SHARD_MEASURED_MS[file] }))
    .filter((r) => r.ms === undefined || r.ms < STEP_BROWSER_LAUNCH_MS);
  assert.deepEqual(wrong, [],
    `a browser-heavy file recorded under the ${STEP_BROWSER_LAUNCH_MS} ms launch is mis-marked or mis-costed: ` +
    wrong.map((r) => `${r.file} ${r.ms === undefined ? 'has no recorded cost' : `${r.ms} ms`}`).join(', '));
});
