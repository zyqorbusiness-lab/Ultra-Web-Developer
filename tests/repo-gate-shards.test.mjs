import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { planShards, BROWSER_HEAVY, COST_HEAVY, SHARD_FILE_CAP, SHARD_MEASURED_MS, SPLIT_SHARDS, corpusSlice, stepBudgetMs, updateMeasuredTable, STEP_ALLOWANCE_MS, STEP_CEILING_MS, STEP_HEADROOM, STEP_PAD_MS } from '../tools/shard-plan.mjs';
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
test('a step budget comes from the measured costs, with headroom', async () => {
  const b = stepBudgetMs(['tests/taste-smoke.test.mjs']); // 42800 measured
  // R-408: the per-file budget plus one pad, added once per step - and the larger of the recorded and observation rules.
  const observed = (await import('../tools/shard-plan.mjs')).OBSERVED_MS['tests/taste-smoke.test.mjs']?.ms ?? 0;
  assert.equal(b.ms, Math.max(Math.round(42800 * STEP_HEADROOM), Math.round(observed * 1.25)) + STEP_PAD_MS);
  assert.match(b.rule, / ms pad$/, 'the rule string must say the pad was added');
  assert.deepEqual(b.unmeasured, []);
  assert.equal(b.ceiling, false);
});

test('a file nobody has measured gets the flat allowance, and the budget says which file that was', () => {
  const b = stepBudgetMs(['tests/some-new-file.test.mjs']);
  assert.equal(b.ms, Math.round(STEP_ALLOWANCE_MS * STEP_HEADROOM) + STEP_PAD_MS);
  assert.deepEqual(b.unmeasured, ['tests/some-new-file.test.mjs']);
  assert.deepEqual(b.measured, [{ file: 'tests/some-new-file.test.mjs', ms: null }]);
});

test('a step of many measured files adds up, and the ceiling stops a runaway holding a slice for ever', () => {
  const many = Object.keys(SHARD_MEASURED_MS).slice(0, 40);
  const b = stepBudgetMs(many);
  assert.ok(b.measured.every((m) => typeof m.ms === 'number'));
  const sum = many.reduce((t, f) => t + SHARD_MEASURED_MS[f], 0);
  assert.equal(b.ms, Math.min(Math.round(sum * STEP_HEADROOM), STEP_CEILING_MS) + STEP_PAD_MS, 'the budget is the measured sum with headroom, capped, plus one pad');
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

test('a row with an observation wider than its headroom gets the observation-based budget', async () => {
  const mod = await import('../tools/shard-plan.mjs');
  // Find a row where the observation rule actually wins, rather than naming one whose numbers can change under the test.
  const winner = Object.entries(mod.OBSERVED_MS)
    .map(([file, o]) => ({ file, obs: o.ms, rec: mod.SHARD_MEASURED_MS[file] }))
    .find((r) => r.rec != null && r.obs * mod.OBSERVED_HEADROOM > r.rec * mod.STEP_HEADROOM);
  if (winner) {
    const b = mod.stepBudgetMs([winner.file]);
    assert.match(b.rule, new RegExp(`^worst observation x ${mod.OBSERVED_HEADROOM}`), `the observation must win for ${winner.file}`);
    assert.equal(b.ms, Math.round(winner.obs * mod.OBSERVED_HEADROOM) + mod.STEP_PAD_MS);
  }
  // And a row with no observation keeps the recorded rule rather than an invented number.
  const plain = mod.stepBudgetMs(['tests/slop-check.test.mjs']);
  assert.match(plain.rule, new RegExp(`^recorded x ${mod.STEP_HEADROOM}`), 'a row with no observation keeps the recorded rule');
});

test('a split shard shares one budget across its parts, and the share is not the whole', async () => {
  const mod = await import('../tools/shard-plan.mjs');
  const whole = 100500;
  assert.equal(mod.partBudgetMs(whole, 1), whole, 'a single part keeps the whole budget');
  assert.equal(mod.partBudgetMs(whole, 2), 50250, 'two parts get half each');
  assert.equal(mod.partBudgetMs(whole, 2) * 2, whole, 'the parts sum to the file budget, not to a multiple of it');
  // The mutation the court made was in the gate, not in this function: it handed each part the whole budget. So the check
  // has to be on the gate's own text, or a revert of the one line that uses the share passes every test here.
  const gate = fs.readFileSync(join(ROOT, 'tools/repo-gate.mjs'), 'utf8');
  assert.match(gate, /partBudgetMs\(fileBudget\.ms, parts\.length\)/, 'the gate must share the file budget across its parts; giving each part the whole budget is R-407');
  assert.doesNotMatch(gate, /const partBudget = \(ms\) =>/, 'the inline share that was never a function, and so could not be tested, must not come back');
  // The timeout line names the step, and a split step's id carries the part label, so a part that hangs is named (test-19a).
  assert.match(gate, /test-\$\{i \+ 1\}: TIMEOUT/, 'the timeout line must name the step, which is how a part is identified');
  const split = Object.keys(mod.SPLIT_SHARDS)[0];
  assert.ok(split, 'there is a split shard to check');
  const parts = mod.SPLIT_SHARDS[split].parts.length;
  const fileBudget = mod.stepBudgetMs([split]).ms;
  assert.equal(mod.partBudgetMs(fileBudget, parts) * parts >= fileBudget, true, `${split} split into ${parts} parts must not be allotted more than its budget`);
});

test('the startup pad matches its own measurement and cannot grow into slack', async () => {
  const mod = await import('../tools/shard-plan.mjs');
  const measured = [...mod.STEP_PAD_MEASURED_MS.warmIdle, ...mod.STEP_PAD_MEASURED_MS.warmWithGate];
  assert.ok(measured.length >= 6, 'the pad is derived from at least six runs, not from one');
  assert.equal(mod.STEP_PAD_MS, Math.max(...measured), 'the pad must be the slower observed value, not a number beside it');
  assert.ok(mod.STEP_PAD_MS <= mod.STEP_PAD_MAX_MS, `a ${mod.STEP_PAD_MS} ms pad is not a pad; ${mod.STEP_PAD_MAX_MS} ms is the ceiling`);
  // And the failure the guard exists for: raising the constant alone must fail here rather than widening every budget silently.
  const inflated = 3000;
  assert.notEqual(inflated, mod.STEP_PAD_MS, 'a 3,000 ms pad would be slack, not startup');
  assert.ok(inflated > mod.STEP_PAD_MAX_MS, 'and the ceiling must be what refuses it');
});

test('an observation that predates a change to its recorded cost is stale and must be dropped', async () => {
  const mod = await import('../tools/shard-plan.mjs');
  const stale = [];
  for (const [file, obs] of Object.entries(mod.OBSERVED_MS)) {
    const ms = mod.SHARD_MEASURED_MS[file];
    if (ms == null) { stale.push(`${file}: observed but has no recorded cost`); continue; }
    let last = '';
    try {
      last = execFileSync('git', ['log', '-1', '--format=%H', '-S', `'${file}': ${ms}`, '--', 'tools/shard-plan.mjs'], { cwd: ROOT, encoding: 'utf8' }).trim();
    } catch { last = ''; }
    if (!last) continue; // no history to compare against is not evidence of staleness
    try { execFileSync('git', ['merge-base', '--is-ancestor', last, obs.at], { cwd: ROOT, stdio: 'ignore' }); }
    catch { stale.push(`${file}: observed at ${obs.at.slice(0, 7)} but its recorded cost changed in ${last.slice(0, 7)} - re-measure it or drop it`); }
  }
  assert.deepEqual(stale, [], `stale observations:\n  ${stale.join('\n  ')}`);
});

test('every observation is what its committed log says it is', async () => {
  const mod = await import('../tools/shard-plan.mjs');
  const rec = await import('../tools/record-observations.mjs');
  const { readFileSync } = await import('node:fs');
  const files = rec.gateTestFiles();
  const wrong = [];
  for (const [file, obs] of Object.entries(mod.OBSERVED_MS)) {
    let text;
    try { text = readFileSync(join(ROOT, 'docs', 'gate-runs', obs.from), 'utf8'); }
    catch { wrong.push(`${file}: names ${obs.from}, which is not in docs/gate-runs/`); continue; }
    const { rows } = rec.observationsFrom(text, files);
    const fromLog = rows.get(file)?.ms;
    if (fromLog !== obs.ms) wrong.push(`${file}: table says ${obs.ms} ms, ${obs.from} says ${fromLog ?? 'nothing'} for that file`);
    if (rec.shaFromLogName(obs.from) !== obs.at) wrong.push(`${file}: cites ${obs.at} but ${obs.from} names ${rec.shaFromLogName(obs.from)}`);
  }
  assert.deepEqual(wrong, [], `observations that do not match their own log (regenerate with tools/record-observations.mjs):\n  ${wrong.join('\n  ')}`);
});

test('a multi-file timeout yields no file, and a single-file timeout still does', async () => {
  const rec = await import('../tools/record-observations.mjs');
  const plan = planShards([...files].sort());
  const multiAt = plan.findIndex((g) => g.length > 1);
  assert.ok(multiAt >= 0, 'the plan has a multi-file shard to test');
  const multi = plan[multiAt];
  // The line the gate prints for a timed-out step: every file in it, with its cost, so the first name is only ever the first.
  const costs = multi.map((f) => `${f} 100 ms measured`).join('; ');
  const multiLog = `repo-gate: 57 step(s) on tree ${'a'.repeat(7)}\n`
    + `[${multiAt + 1}/57] test-${multiAt + 1}: FAIL 60.0s (60000 ms)\n`
    + `test-${multiAt + 1}: TIMEOUT after 60000 ms against a budget of 1000 ms (recorded x 1.5): ${costs} \n`;
  const m = rec.observationsFrom(multiLog, files);
  for (const f of multi) assert.equal(m.rows.has(f), false, `${f} must not take the shard's cap as its own cost`);
  assert.ok(m.capped.includes(`test-${multiAt + 1}`), 'the step is still recorded as capped, because it was');
  // And the case the guard has to let through: one file, named, with nothing else on the line.
  const single = 'tests/only-one-in-this-shard.test.mjs';
  const singleLog = `repo-gate: 1 step(s) on tree ${'b'.repeat(7)}\n`
    + `test-1: TIMEOUT after 4200 ms against a budget of 4000 ms (recorded x 1.5): ${single} 100 ms measured \n`;
  const one = rec.observationsFrom(singleLog, [single]);
  assert.deepEqual(one.rows.get(single), { ms: 4200, kind: 'capped' }, 'a one-file step keeps its cap, and keeps the file it named');
});

test('a capped observation sets a budget, says so, and is superseded by a later measurement', async () => {
  const mod = await import('../tools/shard-plan.mjs');
  const capped = Object.entries(mod.OBSERVED_MS).find(([, o]) => o.kind === 'capped');
  assert.ok(capped, 'at least one capped observation exists');
  const [file] = capped;
  const b = mod.stepBudgetMs([file]);
  if (b.rule.startsWith('worst observation')) assert.match(b.rule, /capped, a lower bound/, 'a budget set from a cap must say it is a lower bound');
  // The path back down: a measurement from a later run replaces the cap rather than losing to it.
  const rec = await import('../tools/record-observations.mjs');
  const log = `2027-01-01-${'f'.repeat(7)}-${'e'.repeat(7)}.log`;
  const text = `repo-gate: 1 step(s) on tree eeeeeee\nrepo-gate: MEASURE-ONLY RUN - x\n[1/1] test-1: PASS 0.1s (500 ms)\n`;
  const table = rec.tableFor(log, text, [file], { [file]: 400 }, { [file]: { ms: 12052, at: '3c758e3', from: 'x.log', kind: 'capped' } });
  assert.match(table.block, new RegExp(`'${file}': \\{ ms: 500,`), 'a later measurement must replace the cap');
  assert.match(table.block, /kind: 'measured'/);
});
