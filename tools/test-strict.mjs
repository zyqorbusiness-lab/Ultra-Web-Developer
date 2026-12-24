#!/usr/bin/env node
// test-strict.mjs: run the test suite and fail on a skip, the way the repo gate already does for a shard.
//   node tools/test-strict.mjs                 # runs `npm test`
//   node tools/test-strict.mjs -- <cmd> [args] # runs any command that prints a node --test summary
// Why this exists (R-06): `node --test` exits 0 when a test is skipped, so `npm test` in CI was green on a suite where
// a browser test had quietly not run - a skip is an unmeasured check, and this repo's rule is that an unmeasured check
// never reads as a pass. The repo gate has always failed a shard on `skipped !== 0`; CI ran the suite directly, so the
// rule only held on a developer's machine. The summary is parsed by tools/test-summary.mjs, which reads both reporter
// shapes, and the skip names are printed so the log says what did not run rather than only that something did not.
// Exit 0 only when the summary is present, nothing failed and nothing was skipped.
import { spawnSync } from 'node:child_process';
import { parseTestSummary } from './test-summary.mjs';

const argv = process.argv.slice(2);
const split = argv.indexOf('--');
const [cmd, ...args] = split >= 0 ? argv.slice(split + 1) : ['npm', 'test'];
if (!cmd) { console.error('usage: node tools/test-strict.mjs [-- <command> [args...]]'); process.exit(2); }

// NODE_TEST_CONTEXT is what tells a child it is already inside a test run, and node refuses to start a nested one:
// "run() is being called recursively within a test file, skipping running files". It is dropped here so this command
// behaves the same whether a person, CI or a test starts it.
const env = { ...process.env }; delete env.NODE_TEST_CONTEXT;
const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 1 << 28, shell: process.platform === 'win32', env });
const out = (r.stdout || '') + (r.stderr || '');
process.stdout.write(out);
if (r.error) { console.error(`test-strict: could not run ${cmd}: ${r.error.message}`); process.exit(2); }

const { tests, pass, fail, skipped } = parseTestSummary(out);
const skips = [...new Set([
  ...[...out.matchAll(/^ok \d+ - (.*?) # SKIP (.*)$/gm)].map((m) => `  SKIPPED ${m[1]}: ${m[2]}`),
  ...[...out.matchAll(/^﹣ (.*?) \([\d.]+ms\) # (.*)$/gm)].map((m) => `  SKIPPED ${m[1]}: ${m[2]}`),
])];
const bad = [...new Set([
  ...[...out.matchAll(/^not ok \d+ - (.*)$/gm)].map((m) => `  FAILED ${m[1]}`),
  ...[...out.matchAll(/^✖ (.*?) \([\d.]+ms\)$/gm)].map((m) => `  FAILED ${m[1]}`),
])];

if (Number.isNaN(tests)) { console.error('test-strict: no test summary in the output, so nothing here knows what ran. FAIL.'); process.exit(1); }
if (fail > 0) { if (bad.length) console.error(bad.slice(0, 20).join('\n')); console.error(`test-strict: FAIL (${fail} failing of ${tests})`); process.exit(1); }
if (skipped > 0) {
  if (skips.length) console.error(skips.slice(0, 20).join('\n'));
  console.error(`test-strict: FAIL (${skipped} skipped of ${tests}): a skipped test is an unmeasured check, not a pass`);
  process.exit(1);
}
console.log(`test-strict: PASS (${tests} tests, ${pass} pass, 0 skipped)`);
