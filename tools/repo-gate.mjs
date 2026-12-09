#!/usr/bin/env node
/* repo-gate: the one command to run before every push. Runs build-llms, validate and the full test suite, and fails on
   a validate that is not PASS, any failing test, or any SKIPPED test. Browser tests skip when Chromium is missing, so a
   machine without it cannot pass the gate: install it (`npx playwright install chromium`) rather than accept skips.
   Usage: node tools/repo-gate.mjs   (also wired as .githooks/pre-push; enable with `npm run hooks`) */
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
const run = (cmd, args) => spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28 });
{ // the pre-push hook is a local convenience only; CI (.github/workflows/ci.yml) is the real gate
  const inside = run('git', ['rev-parse', '--is-inside-work-tree']);
  if (inside.status === 0) {
    const hp = ((run('git', ['config', 'core.hooksPath']).stdout) || '').trim();
    if (hp !== '.githooks') console.error(`repo-gate: WARN core.hooksPath is ${hp ? `'${hp}'` : 'unset'} (expected .githooks); the local pre-push hook is disabled. Fix: npm run hooks. CI is the real gate.`);
  }
}
run('node', ['tools/build-llms.mjs']);
const v = run('npm', ['run', 'validate', '--silent']);
const vOk = /validate: PASS/.test(v.stdout + v.stderr);
const t = run('npm', ['test', '--silent']); const out = t.stdout + t.stderr;
const n = (k) => Number((out.match(new RegExp('^# ' + k + ' (\\d+)', 'm')) || [])[1] ?? NaN);
const [tests, pass, fail, skipped] = ['tests', 'pass', 'fail', 'skipped'].map(n);
console.log(`validate: ${vOk ? 'PASS' : 'NOT PASS'}\ntests ${tests}, pass ${pass}, fail ${fail}, skipped ${skipped}`);
if (!vOk || fail !== 0 || skipped !== 0 || Number.isNaN(tests)) {
  const skips = [...out.matchAll(/^ok \d+ - (.*?) # SKIP (.*)$/gm)].map((m) => `  SKIPPED ${m[1]}: ${m[2]}`);
  if (skips.length) console.log(skips.join('\n'));
  console.error('repo-gate: FAIL. Do not push.'); process.exit(1);
}
{ // CHANGELOG bullets must name the paths their change touches (tools/changelog-claim.mjs; a SKIP line does not fail)
  const c = run('node', ['tools/changelog-claim.mjs']);
  const co = ((c.stdout || '') + (c.stderr || '')).trim();
  if (co) console.error(co);
  if (c.status !== 0) { console.error('repo-gate: FAIL. Do not push.'); process.exit(1); }
}
console.log('repo-gate: PASS');
