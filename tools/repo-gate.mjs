#!/usr/bin/env node
/* repo-gate: the one command to run before every push. Runs build-llms, validate, the full test suite and the changelog
   claim check, and fails on a validate that is not PASS, any failing test, any SKIPPED test, or a claim the change set
   does not support. Browser tests skip when Chromium is missing, so a machine without it cannot pass the gate: install
   it (`npx playwright install chromium`) rather than accept skips.

   Every step prints a line when it starts and when it ends, with its own duration, so a run that is killed on a time
   limit shows which step it was in rather than nothing. The steps that passed are recorded against the tree they ran
   on, so a run killed part way can be started again and picks up where it stopped instead of repeating ninety seconds
   of tests. A different tree starts from the first step: the record is keyed by the tree, not by the clock.

   Usage: node tools/repo-gate.mjs            (also wired as .githooks/pre-push; enable with `npm run hooks`)
          node tools/repo-gate.mjs --list     steps and their ids, then exit
          node tools/repo-gate.mjs --only test-1  one step, no ledger, for measuring a step on its own
          node tools/repo-gate.mjs --force    ignore the ledger and run everything */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28, ...opts });
const say = (line) => { process.stderr.write(line + '\n'); };
const argv = process.argv.slice(2);
const flag = (name) => argv.includes(name);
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
const LEDGER = process.env.GATE_LEDGER || '/tmp/repo-gate-ledger.json';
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
// cannot be a gate. Sharded round-robin by file, each shard recorded separately, so a run that is cut short resumes
// with the shards it has not done. The shard count is fixed so the ledger's ids are stable between runs.
const SHARDS = 8;
const totals = { tests: 0, pass: 0, fail: 0, skipped: 0 };
const shards = (() => {
  // untracked test files are listed too, or a test that has never been staged would not run at all
  const files = (run('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'tests']).stdout || '').split('\n').filter((f) => f.endsWith('.test.mjs')).sort();
  const g = Array.from({ length: SHARDS }, () => []);
  // Keep the two full-browser CLI runs in their own windows; a file-count split can stack both on one CPU.
  const long = new Set(['tests/consistency-focus-cover.test.mjs', 'tests/taste-smoke.test.mjs']);
  files.filter((f) => !long.has(f)).forEach((f, i) => g[i % SHARDS].push(f));
  return [...g.filter((x) => x.length), ...files.filter((f) => long.has(f)).map((f) => [f])];
})();
const steps = [
  { id: 'build-llms', run: () => run('node', ['tools/build-llms.mjs']) },
  {
    id: 'validate',
    run: () => {
      const v = run('npm', ['run', 'validate', '--silent']);
      const ok = /validate: PASS/.test(v.stdout + v.stderr);
      say(`validate: ${ok ? 'PASS' : 'NOT PASS'}`);
      return { status: ok ? 0 : 1, out: (v.stdout || '') + (v.stderr || '') };
    },
  },
  ...shards.map((files, i) => ({
    id: `test-${i + 1}`,
    run: () => {
      const t = run(process.execPath, ['--test', ...files]); const out = t.stdout + t.stderr;
      const n = (k) => Number((out.match(new RegExp('^# ' + k + ' (\\d+)', 'm')) || [])[1] ?? NaN);
      const [tests, pass, fail, skipped] = ['tests', 'pass', 'fail', 'skipped'].map(n);
      totals.tests += tests || 0; totals.pass += pass || 0; totals.fail += fail || 0; totals.skipped += skipped || 0;
      say(`shard ${i + 1}/${shards.length}: ${files.length} file(s), tests ${tests}, pass ${pass}, fail ${fail}, skipped ${skipped}`);
      if (Number.isNaN(tests)) say('shard produced no test summary; last output:\n' + out.trim().split('\n').slice(-12).join('\n'));
      if (fail !== 0 || skipped !== 0 || Number.isNaN(tests)) {
        const skips = [...out.matchAll(/^ok \d+ - (.*?) # SKIP (.*)$/gm)].map((m) => `  SKIPPED ${m[1]}: ${m[2]}`);
        if (skips.length) say(skips.join('\n'));
        const bad = [...out.matchAll(/^not ok \d+ - (.*)$/gm)].map((m) => `  FAILED ${m[1]}`);
        if (bad.length) say(bad.slice(0, 20).join('\n'));
        return { status: 1, out };
      }
      return { status: 0, out };
    },
  })),
  {
    id: 'claim',
    run: () => {
      // The claim check has to run over the range this push will actually be judged on, not over the whole branch.
      // CI passes the push range (github.event.before..after); when a branch has been pushed before, that range starts at
      // the last pushed commit, which is narrower than origin/main..HEAD. A240 was pushed alone and CI failed it for a path
      // an earlier commit's bullet had already named, while this step passed on the wider range (R-20 in ISSUE-REGISTER.md).
      const up = run('git', ['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}']);
      const upstream = up.status === 0 ? (up.stdout || '').trim() : '';
      const useUpstream = upstream && upstream !== 'origin/main'
        && Number((run('git', ['rev-list', '--count', `${upstream}..HEAD`]).stdout || '0').trim() || '0') > 0;
      const c = run('node', ['tools/changelog-claim.mjs', ...(useUpstream ? ['--range', `${upstream}..HEAD`] : [])]);
      const co = ((c.stdout || '') + (c.stderr || '')).trim();
      if (co) say(co);
      return { status: c.status === 0 ? 0 : 1, out: co };
    },
  },
];

if (flag('--list')) { for (const s of steps) console.log(s.id); process.exit(0); }
const only = value('--only');
const chosen = only ? steps.filter((s) => s.id === only) : steps;
if (only && !chosen.length) { say(`repo-gate: no step called '${only}'; steps are ${steps.map((s) => s.id).join(', ')}`); process.exit(2); }

const t0 = Date.now();
const ranIds = [];
if (process.argv.includes('--print-tree')) { console.log(treeKey); process.exit(0); }
say(`repo-gate: ${chosen.length} step(s) on tree ${treeKey}${only ? ' (--only)' : ''}`);
for (const [i, step] of chosen.entries()) {
  const at = `[${i + 1}/${chosen.length}] ${step.id}`;
  if (!only && !flag('--force') && ledger.passed.includes(step.id)) { say(`${at}: already passed for this tree, skipping`); continue; }
  say(`${at}: start`); ranIds.push(step.id);
  const s = Date.now();
  const r = step.run() || { status: 0 };
  const took = ((Date.now() - s) / 1000).toFixed(1);
  if (r.status !== 0) { say(`${at}: FAIL after ${took}s`); say('repo-gate: FAIL. Do not push.'); process.exit(1); }
  if (!only) record(step.id);
  say(`${at}: PASS ${took}s`);
}
// The counts below are for the steps this invocation actually ran, which on a resumed run is not the whole suite.
// Saying "tests 147" for a tree whose suite is 537 is the sort of number that gets quoted later, so the line names
// what it covered.
say(`repo-gate: PASS (${((Date.now() - t0) / 1000).toFixed(1)}s) - this run covered ${ranIds.length} of ${steps.length} step(s): ${ranIds.join(', ') || 'none'}; test counts here are for this run only (tests ${totals.tests}, pass ${totals.pass}, fail ${totals.fail}, skipped ${totals.skipped}). The steps already recorded for this tree were checked in an earlier invocation.`);
