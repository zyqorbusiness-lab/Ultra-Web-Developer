#!/usr/bin/env node
/* repo-gate: the one command to run before every push. Runs build-llms, validate, the full test suite and the changelog
   claim check, and fails on a validate that is not PASS, any failing test, any SKIPPED test, or a claim the change set
   does not support. Browser tests skip when Chromium is missing, so a machine without it cannot pass the gate: install
   it (`npx playwright install chromium`) rather than accept skips.

   The steps are build-llms, tree-clean, validate, typecheck (dev-only tsc over tools/ and bin/, R-17), the test shards
   and the changelog claim check. tree-clean is the one that makes a generator's output part of the commit: after the
   generators run, nothing may be unstaged (`git diff --name-only`) and nothing may be untracked
   (`git ls-files --others --exclude-standard`), so a file a generator rewrote or created and nobody staged fails the step
   and is named. A manual run therefore stages the files it changed, by path; tools/push.sh stages and then refuses a staged symlink (C354). Every step prints a line when it starts and when it ends, with its own duration, so a run that is killed on a time
   limit shows which step it was in rather than nothing. The steps that passed are recorded against the tree they ran
   on, so a run killed part way can be started again and picks up where it stopped instead of repeating ninety seconds
   of tests. A different tree starts from the first step: the record is keyed by the tree, not by the clock.

   Usage: node tools/repo-gate.mjs            (also wired as .githooks/pre-push; enable with `npm run hooks`)
          node tools/repo-gate.mjs --list     steps and their ids, then exit
          node tools/repo-gate.mjs --only test-1  one step, no ledger, for measuring a step on its own
          node tools/repo-gate.mjs --skip tests/slow.test.mjs --skip-reason "..."   a step this machine cannot run, named
                                                   by the file it carries rather than by a step number that renumbers
          node tools/repo-gate.mjs --shards     the shard split, printed
          node tools/repo-gate.mjs --force    ignore the ledger and run everything */
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { claimRange } from './claim-range.mjs';
import { npmInvocation, runSync } from './cross-platform.mjs';
import { planShards, SPLIT_SHARDS, stepBudgetMs, partBudgetMs, SHARD_MEASURED_MS, updateMeasuredTable } from './shard-plan.mjs';
import { checkBranchBase } from './branch-base.mjs';
import { parseTestSummary, parseNotRun } from './test-summary.mjs';
// The preload is resolved from this file, not from the working directory: it removes the temp directories a test process
// creates, and a gate run from any directory has to load it or the suite leaks again (A416).
const TMP_PRELOAD = join(import.meta.dirname, '..', 'tests', '_tmp-clean.mjs');
// Every shard runs in a temp root of its own, so what the suite leaves behind is something the gate checks rather than
// something the changelog claims: a directory still there after a shard fails that shard (A416).
const TMP_ROOT = mkdtempSync(join(tmpdir(), 'repo-gate-tmp-'));
process.on('exit', () => { try { rmSync(TMP_ROOT, { recursive: true, force: true }); } catch { /* already gone */ } });
const run = (cmd, args, opts = {}) => runSync(cmd, args, { maxBuffer: 1 << 28, ...opts });
const runNpm = (args) => { const inv = npmInvocation(args); return run(inv.command, inv.args); };
const say = (line) => { process.stderr.write(line + '\n'); };
const argv = process.argv.slice(2);
const flag = (name) => argv.includes(name);
// A measure-only run: every step runs to the end, every step's duration is recorded, and a budget overrun is reported and
// passed over instead of fatal. It exists because a normal gate stops at the first overrun, so the steps after it never
// produce an observation and the table can only be priced one failing row per run (R-406). It is deliberately awkward to
// type, it refuses to run where a gate verdict could be taken from it, and it stamps the log so push.sh can refuse that log.
const MEASURE_ONLY = flag('--i-am-measuring-not-gating');
if (MEASURE_ONLY) {
  const where = process.env.GATE_LOG ? `GATE_LOG is set (${process.env.GATE_LOG})` : process.env.CI || process.env.GITHUB_ACTIONS ? 'CI is present' : '';
  if (where) { say(`repo-gate: refusing a measure-only run because ${where}; it produces no verdict and must never be the log a push reads`); process.exit(2); }
}
const value = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : null; };

// the tree the gate is judging: HEAD plus whatever is staged and unstaged. Two runs on the same content share a key,
// so a resume cannot skip a step that a later edit invalidated.
// Untracked files count too: `git diff` and `git diff --cached` show neither, so a run that recorded a pass would
// skip its steps after someone added a new test file that has never been staged - a green gate on a tree it did not
// test. Each untracked path is hashed by content, so an edit to one also changes the key.
const treeKey = (() => {
  const parts = [run('git', ['rev-parse', 'HEAD']).stdout || '', run('git', ['diff', '--cached']).stdout || '', run('git', ['diff']).stdout || ''];
  const untracked = (run('git', ['ls-files', '--others', '--exclude-standard']).stdout || '').split('\n').filter(Boolean).sort();
  for (const f of untracked) parts.push(f + '\0' + (run('git', ['hash-object', '--', f]).stdout || '').trim());
  return createHash('sha256').update(parts.join('\0')).digest('hex').slice(0, 16);
})();
// The ledger must not live inside the repo: it would be an untracked file, so it would change the tree key on every
// run and no pass would ever be reused.
const LEDGER = process.env.GATE_LEDGER || join(tmpdir(), 'repo-gate-ledger.json');
const ledger = (() => { try { const j = JSON.parse(readFileSync(LEDGER, 'utf8')); return j && j.tree === treeKey && Array.isArray(j.passed) ? j : { tree: treeKey, passed: [] }; } catch { return { tree: treeKey, passed: [] }; } })();
const record = (id) => { if (!ledger.passed.includes(id)) ledger.passed.push(id); writeFileSync(LEDGER, JSON.stringify({ tree: treeKey, passed: ledger.passed, at: new Date().toISOString() }, null, 1)); };

{ // the pre-push hook is a local convenience only; CI (.github/workflows/ci.yml) is the real gate
  const inside = run('git', ['rev-parse', '--is-inside-work-tree']);
  if (inside.status === 0) {
    const hp = ((run('git', ['config', 'core.hooksPath']).stdout) || '').trim();
    if (hp !== '.githooks') say(`repo-gate: WARN core.hooksPath is ${hp ? `'${hp}'` : 'unset'} (expected .githooks); the local pre-push hook is disabled. Fix: npm run hooks. CI is the real gate.`);
  }
}

// The suite is one step only if it fits in the time a push is given; here it does not, and a step that cannot finish
// cannot be a gate. The split lives in tools/shard-plan.mjs so the rule is testable: browser-heavy files get a window of
// their own and the rest stay under a file cap (R-25 in docs/ISSUE-REGISTER.md - a count-balanced split let one shard grow
// past the window the gate is given, and the gate then could not finish a step). Each shard is recorded separately, so a
// run that is cut short resumes with the shards it has not done.
const totals = { tests: 0, pass: 0, fail: 0, skipped: 0, notrun: 0 };
const shards = planShards((run('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'tests']).stdout || '').split('\n').filter((f) => f.endsWith('.test.mjs')));

// One shard is one step, unless it is a recorded split shard: then it is one step per part, each running the same file
// with its own args or env, so no step can outgrow the window it is given (R-25). The parts carry the shard's id with a
// letter, so the ledger records them separately and a killed run resumes at the part it stopped on.
const shardSteps = (files, i) => {
  const split = files.length === 1 ? SPLIT_SHARDS[files[0]] : null;
  const parts = split ? split.parts : [{}];
  // A file split into parts runs once per part, so each part gets a share of the file's budget. `stepBudgetMs` was called
  // inside each part over the same one-file array, which gave every part the whole budget: `component-contrast-corpus` is
  // recorded at 67,000 ms and was allotted 100,500 ms twice, so every total computed from budgets was 3x wrong for it (R-407).
  const fileBudget = stepBudgetMs(files);
  return parts.map((part) => ({
    id: `test-${i + 1}${split ? part.label : ''}`,
    files,
    run: () => {
      // the budget comes from the plan's measured cost for these files, not one flat cap (A828)
      const budget = { ...fileBudget, ms: partBudgetMs(fileBudget.ms, parts.length) };
      const startedAt = Date.now();
      const t = run(process.execPath, ['--import', TMP_PRELOAD, '--test', ...(part.args || []), ...files], {
        env: { ...process.env, TMPDIR: TMP_ROOT, ...(part.env || {}) },
        timeout: budget.ms,
      });
      if (t.error && /** @type {any} */ (t.error).code === 'ETIMEDOUT' && MEASURE_ONLY) {
        // Recorded, not fatal: the step ran for its full budget and its duration is the observation this run exists for.
        const tookMs = Date.now() - startedAt;
        say(`test-${i + 1}${split ? part.label : ''}: OVER BUDGET ${tookMs} ms against ${budget.ms} ms (${budget.rule}) - MEASURE-ONLY, recorded and passed over`);
        return { status: 0 };
      }
      if (t.error && /** @type {any} */ (t.error).code === 'ETIMEDOUT') {
        // Milliseconds, not seconds: these two durations are read by comparing them, and rounding both to whole seconds
        // printed "TIMEOUT after 3 s against a budget of 3 s" for a 3,300 ms budget and a 3,300 ms runtime - a sentence
        // that cannot be read correctly, and that sent two people after a 10% overshoot and then a flake class when the
        // real fact was that the row sat exactly on the boundary (R-404).
        const tookMs = Date.now() - startedAt;
        const costs = budget.measured.map((m) => `${m.file} ${m.ms == null ? 'no measured cost (flat 60 s allowance)' : `${m.ms} ms measured`}`).join('; ');
        say(`test-${i + 1}: TIMEOUT after ${tookMs} ms against a budget of ${budget.ms} ms (${budget.rule})${budget.ceiling ? ' (at the ceiling)' : ''}: ${costs}`);
        say('  the budget is the sum of the measured costs in tools/shard-plan.mjs times 1.5, so a test that ran past it either hung or needs its measurement updated');
        // Which file, when the shard holds several: the budget cannot say, because a shard's duration is the sum of its files.
        // So the files are re-run one at a time, only here, only for a shard that has just timed out - the cost is paid on the
        // rare bad shard rather than on every run, and the numbers are diagnostic and never written into the plan (R-406).
        // Bounded twice over: a per-file cap and a total, so a hanging file stops the breakdown instead of walking the shard.
        if (files.length > 1) {
          const perFile = Math.min(60000, budget.ms);
          const totalCap = budget.ms * 2;
          say(`  breakdown (diagnostic, not recorded - do not copy these into the plan): ${files.length} file(s), ${perFile} ms each, ${totalCap} ms total`);
          let spent = 0;
          for (const f of files) {
            if (spent > totalCap) { say(`    ${f}: not run - the breakdown stopped after ${spent} ms`); break; }
            const bs = Date.now();
            const bt = run(process.execPath, ['--import', TMP_PRELOAD, '--test', f], { env: { ...process.env, TMPDIR: TMP_ROOT }, timeout: perFile });
            const bms = Date.now() - bs;
            spent += bms;
            const hung = bt.error && /** @type {any} */ (bt.error).code === 'ETIMEDOUT';
            say(`    ${f}: ${hung ? `HUNG, killed at ${perFile} ms` : `${bms} ms, exit ${bt.status}`}`);
          }
        }
        return { status: 1, out: String(t.stderr || '') };
      }
      const out = t.stdout + t.stderr;
      // Node itself keeps a compile cache in TMPDIR on this version, and removing it mid-run would defeat it; it is not a
      // test temp directory, so it is the one name the check ignores.
      const leftovers = readdirSync(TMP_ROOT).filter((name) => name !== 'node-compile-cache');
      for (const name of leftovers) rmSync(join(TMP_ROOT, name), { recursive: true, force: true });
      const { tests, pass, fail, skipped } = parseTestSummary(out);
      // A split part must report exactly the tests it was declared to run. A name pattern that stops matching, or a part
      // letter past the number of parts, does not fail on its own: node reports a pass over nothing, so the part would be
      // green while checking none of its half. That is the defect R-25 exists to remove, so it is a failure here.
      const wrongCount = split && part.expectTests !== undefined && tests !== part.expectTests;
      totals.tests += tests || 0; totals.pass += pass || 0; totals.fail += fail || 0; totals.skipped += skipped || 0;
      const label = `shard ${i + 1}/${shards.length}${split ? ` part ${part.label}` : ''}`;
      say(`${label}: ${files.length} file(s), tests ${tests}, pass ${pass}, fail ${fail}, skipped ${skipped}`);
      // A passing shard can still say it did not check something. Echo those lines beside the shard, so a green gate
      // carries the record of what it did not do instead of claiming it (R-25).
      const notrun = parseNotRun(out);
      totals.notrun += notrun.length;
      for (const line of notrun) say(`  NOTRUN ${line}`);
      if (Number.isNaN(tests)) say('shard produced no test summary; last output:\n' + out.trim().split('\n').slice(-12).join('\n'));
      if (leftovers.length) say(`${label}: LEFT ${leftovers.length} temp director${leftovers.length === 1 ? 'y' : 'ies'} behind: ${leftovers.slice(0, 5).join(', ')}${leftovers.length > 5 ? ` (and ${leftovers.length - 5} more)` : ''}`);
      if (wrongCount) say(`${label}: ran ${tests} test(s), expected ${part.expectTests} - the part's filter did not apply`);
      if (wrongCount || fail !== 0 || skipped !== 0 || Number.isNaN(tests) || leftovers.length) {
        // Name the failures and skips in either reporter shape (TAP and spec, A303);
        // the spec shape repeats a failure in its summary block, so dedupe by name.
        const skips = [...new Set([
          ...[...out.matchAll(/^ok \d+ - (.*?) # SKIP (.*)$/gm)].map((m) => `  SKIPPED ${m[1]}: ${m[2]}`),
          ...[...out.matchAll(/^﹣ (.*?) \([\d.]+ms\) # (.*)$/gm)].map((m) => `  SKIPPED ${m[1]}: ${m[2]}`),
        ])];
        if (skips.length) say(skips.join('\n'));
        const bad = [...new Set([
          ...[...out.matchAll(/^not ok \d+ - (.*)$/gm)].map((m) => `  FAILED ${m[1]}`),
          ...[...out.matchAll(/^✖ (.*?) \([\d.]+ms\)$/gm)].map((m) => `  FAILED ${m[1]}`),
        ])];
        if (bad.length) say(bad.slice(0, 20).join('\n'));
        return { status: 1, out };
      }
      return { status: 0, out };
    },
  }));
};

const steps = [
  { id: 'build-llms', run: () => run(process.execPath, ['tools/build-llms.mjs']) },
  {
    // A generator that writes anything a commit cannot carry makes the tests below pass on a tree that is not the tree
    // being pushed. That is how A263 reached CI red: build-llms rewrote llms-full.txt in the working tree, the suite passed
    // on the rewrite, and the commit did not carry it.
    // The question is what a commit would miss, which is two things and not one: an unstaged change to a tracked file
    // (`git diff --name-only`, worktree against index) and a file nobody added (`git ls-files --others`). An untracked file
    // is in neither side of the diff, so a generator that creates a file rather than rewriting one was invisible (C307).
    // Both are repeat-safe: nothing here is snapshotted, so a second run sees the same paths and fails again (C306).
    // tools/push.sh stages everything before running this, so the push path passes by construction; a manual run has to
    // its changed files staged by path first; tools/push.sh does that and refuses a staged symlink.
    // The message does not blame the generators for the caller's own unstaged edits, because the step cannot tell which
    // path came from where (C308).
    id: 'tree-clean',
    run: () => {
      const changed = (run('git', ['diff', '--name-only']).stdout || '').split('\n').filter(Boolean);
      const added = (run('git', ['ls-files', '--others', '--exclude-standard']).stdout || '').split('\n').filter(Boolean);
      const paths = [...new Set([...changed, ...added])];
      if (!paths.length) { say('tree-clean: PASS (every path the generators touched is staged, and nothing is untracked)'); return { status: 0, out: '' }; }
      const out = 'unstaged paths a commit cannot carry:\n' + paths.slice(0, 20).map((l) => '  ' + l).join('\n') + '\nstage them by path and run the gate again. tools/push.sh stages for you and refuses a staged symlink.';
      say('tree-clean: FAIL\n' + out);
      return { status: 1, out };
    },
  },
  {
    id: 'branch-base',
    run: () => {
      // R-372: a branch cut from an older main merges cleanly and takes the older content of every file it shares with
      // main, which is how a docs branch nearly removed a merged entry's closing status line on 25 Dec 2026.
      // The base is configurable because the gate does not know how a given clone names main: BRANCH_BASE_REF=origin/main
      // is the default, and the line says which base was used so a wrong base reads as a wrong base, not as a stale branch.
      // The ref itself is refreshed first (A794): a stale origin/main answers this question with an old fact, which is how
      // a branch that had fallen behind main passed this step on 25 Dec 2026 while the merge button said it was unsafe.
      const r = checkBranchBase(process.cwd(), process.env.BRANCH_BASE_REF || 'origin/main', { refresh: true });
      if (r.ok) {
        const at = String(r.baseSha || '').slice(0, 7);
        say(`branch-base: PASS (HEAD contains ${r.base} at ${at})${r.note ? ` - ${r.note}` : ''}`);
        return { status: 0, out: '' };
      }
      const out = `branch-base: FAIL (base ${r.base || 'origin/main'})\n  ${r.reason}\n  fix: ${r.fix}\n`;
      say(out.trimEnd());
      return { status: 1, out };
    },
  },
  {
    // C354: a symlink is not content this repo ships, and `git add -A` stages one without asking - a node_modules link
    // made to reuse an install reached a release branch that way. push.sh refuses it, but AGENTS.md also tells people to
    // run the gate by hand, so the refusal lives here too, where a manual run cannot miss it.
    id: 'staged-symlinks',
    run: () => {
      const raw = (run('git', ['diff', '--cached', '--raw']).stdout || '');
      const links = raw.split('\n').filter((l) => /^:120000 |^:[0-9]{6} 120000 /.test(l)).map((l) => l.split('\t').pop()).filter(Boolean);
      if (!links.length) { say('staged-symlinks: PASS (no staged path is a symlink)'); return { status: 0, out: '' }; }
      const out = 'staged symlink(s); a link is not content this repo ships:\n' + links.slice(0, 20).map((l) => '  ' + l).join('\n') + '\nremove the link (git rm --cached <path>) or exclude it, then run the gate again.';
      say('staged-symlinks: FAIL\n' + out);
      return { status: 1, out };
    },
  },
  {
    id: 'validate',
    run: () => {
      const v = runNpm(['run', 'validate', '--silent']);
      const ok = /validate: PASS/.test(v.stdout + v.stderr);
      say(`validate: ${ok ? 'PASS' : 'NOT PASS'}`);
      return { status: ok ? 0 : 1, out: (v.stdout || '') + (v.stderr || '') };
    },
  },
  {
    // Dev-only type check (R-17): tsc reads the JSDoc already in tools/ and bin/, checks it, and emits nothing. It is a
    // step here rather than a separate command because a check nobody runs before a push is not a gate, and it fails
    // when the dev tooling is missing rather than skipping, for the same reason a missing Chromium cannot pass: install
    // it with `npm install` and run the gate again.
    id: 'typecheck',
    run: () => {
      const t = runNpm(['run', 'typecheck', '--silent']);
      const out = ((t.stdout || '') + (t.stderr || '')).trim();
      if (t.status !== 0 && /not found|ENOENT|Cannot find module/.test(out)) say('typecheck: tsc is not installed here; run `npm install` at the repo root (dev tooling only, nothing ships)');
      else say(`typecheck: ${t.status === 0 ? 'PASS' : 'FAIL'}${out && t.status !== 0 ? '\n' + out.split('\n').slice(0, 20).join('\n') : ''}`);
      return { status: t.status === 0 ? 0 : 1, out };
    },
  },
  ...shards.flatMap((files, i) => shardSteps(files, i)),
  {
    id: 'claim',
    run: () => {
      // Judge the range this push will be judged on, not the whole branch. See tools/claim-range.mjs for the two ways the
      // old no-range call disagreed with CI, including the branch that has never been pushed (R-20 in docs/ISSUE-REGISTER.md).
      const pick = claimRange({ run });
      const c = run(process.execPath, ['tools/changelog-claim.mjs', ...(pick.range ? ['--range', pick.range] : [])]);
      if (pick.range) say(`claim range: ${pick.range} (${pick.why})`);
      else if (pick.refreshed && pick.refreshed !== 'refreshed') say(`claim range: ${pick.why}`);
      const co = ((c.stdout || '') + (c.stderr || '')).trim();
      if (co) say(co);
      return { status: c.status === 0 ? 0 : 1, out: co };
    },
  },
];

if (flag('--list')) { for (const s of steps) console.log(s.id); process.exit(0); }
if (flag('--shards')) { shards.forEach((g, i) => console.log(`shard ${i + 1} (${g.length} file(s)): ${g.join(' ')}`)); process.exit(0); }
const only = value('--only');
// --skip <step id> with --skip-reason "<why>": a step this machine cannot run is named and left out, and the PASS line
// carries the hole. It exists for a step whose own budget is longer than the window a caller gives the gate - the reason
// is printed, the step is not recorded as passed, and the log cannot be read as a clean PASS (A829).
// The argument is a FILE, not a step number (A848): adding a test file to the shard plan renumbers every step after it,
// so a number that skipped the refusal file on Monday skipped the settle file on Tuesday, and the gate spent two slices
// trying to run a 148 s file in a 115 s box while recording nothing. A number is refused rather than guessed at, and a
// file no shard carries is an error rather than a silent no-op, because a skip that matches nothing looks like a skip.
const skipArgs = [];
for (let i = 0; i < argv.length; i++) if (argv[i] === '--skip') skipArgs.push(argv[i + 1]);
const skipReason = value('--skip-reason') || 'no reason given';
const skipIds = [];
{
  const unresolved = [];
  for (const arg of skipArgs) {
    if (!arg) { unresolved.push('an empty argument'); continue; }
    const hits = arg.includes('/') ? steps.filter((s) => (s.files || []).includes(arg)) : [];
    if (hits.length) { for (const h of hits) skipIds.push(h.id); continue; }
    // A step that carries no files has nothing else to be named by, so its id is accepted - and only its id: the reason
    // ids are refused is that they renumber when the shard plan changes, and a step outside the plan does not renumber
    // with it. The ship gate is that step, and it is the one this flag exists for: minutes of browser work a slow machine
    // may not manage (A850).
    const bare = steps.filter((s) => !s.files && s.id === arg);
    if (bare.length) { for (const h of bare) skipIds.push(h.id); continue; }
    if (steps.some((s) => s.files && s.id === arg)) { unresolved.push(`${arg} is the id of a step that carries files, and those ids renumber when the shard plan changes; name the file it carries`); continue; }
    unresolved.push(arg.includes('/') ? `${arg} is carried by no step` : `${arg} is neither a file a step carries nor the id of a step that carries none`);
  }
  if (unresolved.length) { say(`repo-gate: --skip was not understood: ${unresolved.join('; ')}`); process.exit(2); }
}
const notRunSkips = [];
const chosen = only ? steps.filter((s) => s.id === only) : steps;
if (only && !chosen.length) { say(`repo-gate: no step called '${only}'; steps are ${steps.map((s) => s.id).join(', ')}`); process.exit(2); }

const t0 = Date.now();
const ranIds = [];
if (process.argv.includes('--print-tree')) { console.log(treeKey); process.exit(0); }
/** @type {Record<string, number>} */
const runCosts = {};   // file -> ms measured by this invocation, for --record-costs
/** @type {Record<string, number>} */
const stepMs = {};     // step id -> ms measured by this invocation, for every step, whatever it carries (R-406)
say(`repo-gate: ${chosen.length} step(s) on tree ${treeKey}${only ? ' (--only)' : ''}`);
if (MEASURE_ONLY) say('repo-gate: MEASURE-ONLY RUN - budgets are recorded and not enforced, this log is NOT a gate verdict and push.sh refuses it');
for (const [i, step] of chosen.entries()) {
  const at = `[${i + 1}/${chosen.length}] ${step.id}`;
  if (!only && !flag('--force') && ledger.passed.includes(step.id)) { say(`${at}: already passed for this tree, skipping`); continue; }
  if (skipIds.includes(step.id)) { say(`${at}: NOT RUN (--skip: ${skipReason})`); notRunSkips.push(step.id); continue; }
  say(`${at}: start`); ranIds.push(step.id);
  const s = Date.now();
  const r = step.run() || { status: 0 };
  const ms = Date.now() - s;
  const took = (ms / 1000).toFixed(1);
  // Every step's duration is written down, not just a single-file shard's: the number existed here and was thrown away
  // unless the step carried one file, which left the 12 multi-file rows with no right-hand side for any later check. A
  // step's observed duration is a fact about that shard whatever it carries, and the budget rule needs it (R-406).
  stepMs[step.id] = ms;
  // A step that carries exactly one file measured that file; a multi-file shard's total is not a per-file cost, so it is
  // not recorded. These are what `--record-costs` writes back into the plan's table (R-25).
  if (step.files?.length === 1) runCosts[step.files[0]] = ms;
  if (r.status !== 0) { say(`${at}: FAIL after ${took}s (${ms} ms)`); say(`repo-gate: step times so far (ms): ${Object.entries(stepMs).map(([id, v]) => `${id} ${v}`).join(', ')}`); say('repo-gate: FAIL. Do not push.'); process.exit(1); }
  if (!only) record(step.id);
  say(`${at}: PASS ${took}s (${ms} ms)`);
}
// The counts below are for the steps this invocation actually ran, which on a resumed run is not the whole suite.
// Saying "tests 147" for a tree whose suite is 537 is the sort of number that gets quoted later, so the line names
// what it covered.
// The table the step budgets are built from is hand-written, so it drifts as tests grow. Every run says which files it
// measured well away from their recorded cost, and `--record-costs` writes those back into tools/shard-plan.mjs, so the
// number beside a file comes from a run rather than from whoever last remembered to update it (R-25).
const drift = Object.entries(runCosts)
  .filter(([file, ms]) => Object.hasOwn(SHARD_MEASURED_MS, file) && Math.abs(ms - SHARD_MEASURED_MS[file]) / SHARD_MEASURED_MS[file] > 0.5)
  .map(([file, ms]) => `${file} ${SHARD_MEASURED_MS[file]} ms recorded, ${ms} ms measured`);
if (drift.length) say(`repo-gate: cost drift over 50% on ${drift.length} file(s): ${drift.join('; ')} - rerun with --record-costs to write these into tools/shard-plan.mjs`);
if (flag('--record-costs')) {
  const planPath = new URL('./shard-plan.mjs', import.meta.url);
  const { text, updated, added, ignored } = updateMeasuredTable(readFileSync(planPath, 'utf8'), runCosts);
  if (ignored.length) { say(`repo-gate: --record-costs was given a cost it cannot write: ${ignored.join('; ')} - a measurement it was handed and did not record is a miss, so this run does not report success`); process.exit(2); }
  if (updated.length) { writeFileSync(planPath, text); say(`repo-gate: recorded ${updated.length} cost(s) into tools/shard-plan.mjs: ${updated.join('; ')}`); }
  else say('repo-gate: --record-costs changed nothing; no single-file step differed from its recorded cost');
  if (added.length) say(`repo-gate: no table entry for ${added.join('; ')} - add it with its reason by hand, because a number without a reason is what this entry is about`);
}
if (notRunSkips.length) say(`repo-gate: NOT RUN by --skip (${skipReason}): ${notRunSkips.join(', ')} - these steps were not run on this tree and the PASS below is not a full pass`);
say(`${MEASURE_ONLY ? 'repo-gate: MEASURE-ONLY COMPLETE' : 'repo-gate: PASS'} (${((Date.now() - t0) / 1000).toFixed(1)}s)${notRunSkips.length ? ` (${notRunSkips.length} step(s) NOT RUN: ${notRunSkips.join(', ')})` : ''} - this run covered ${ranIds.length} of ${steps.length} step(s): ${ranIds.join(', ') || 'none'}; test counts here are for this run only (tests ${totals.tests}, pass ${totals.pass}, fail ${totals.fail}, skipped ${totals.skipped})${totals.notrun ? `, ${totals.notrun} NOTRUN item(s) named above - this run did not check them` : ''}. The steps already recorded for this tree were checked in an earlier invocation.`);
