import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MT = join(ROOT, 'tools/measure-table.mjs');
const SLOP = join(ROOT, 'skills/anti-ui-slop/scripts/slop-check.mjs');
const GPU = join(ROOT, 'skills/anti-ui-slop/scripts/gpu-check.mjs');
const run = (args) => spawnSync(process.execPath, [MT, ...args], { encoding: 'utf8', cwd: ROOT });
const checker = (script, target) => JSON.parse(spawnSync(process.execPath, [script, target, '--json'], { encoding: 'utf8', cwd: ROOT }).stdout);

// The point of the tool is that a pasted number equals the checker's own number, so the first test is exactly that
// comparison rather than a snapshot of the table's formatting.
test('every number in the table is the number the checker reported', () => {
  const d = mkdtempSync(join(tmpdir(), 'measure-table-'));
  writeFileSync(join(d, 'index.html'), '<style>a{transition:all .3s ease}p{font-size:16px}</style><p>Plain copy.</p><video autoplay src="a.mp4"></video>');
  const j = checker(SLOP, d);
  const out = run(['--rule', 'transition-all', d]).stdout;
  const row = out.split('\n').find((l) => l.startsWith(`| \`${d}\``));
  assert.ok(row, out);
  const cells = row.split('|').map((c) => c.trim()).filter(Boolean);
  assert.equal(Number(cells[1]), j.files, 'files');
  assert.equal(Number(cells[2]), j.fails, 'fails');
  assert.equal(Number(cells[3]), j.results.filter((x) => x.sev === 'WARN').length, 'warns');
  assert.equal(Number(cells[4]), j.results.filter((x) => x.rule === 'transition-all').length, 'the rule column');
  assert.match(out, /Each row is one run of `node skills\/anti-ui-slop\/scripts\/slop-check\.mjs <target> --json`/, out);
});

// A checker that crashed, or one that prints prose instead of the contract, must not become a row of zeros: the entry
// would then carry a number nobody measured.
test('a target that cannot be measured is named as such, and the exit code says so', () => {
  const missing = join(tmpdir(), 'measure-table-nope-' + process.pid);
  const r = run([missing]);
  assert.equal(r.status, 1, r.stderr);
  assert.match(r.stdout, /cannot be measured/, r.stdout);
  assert.equal(/\| 0 \| 0 \|/.test(r.stdout), false, 'no zero row for a run that failed');
  const d = mkdtempSync(join(tmpdir(), 'measure-table-prose-'));
  const fake = join(d, 'prose.mjs');
  writeFileSync(fake, 'console.log("all good, nothing to report")\n');
  const p = run(['--script', fake, d]);
  assert.equal(p.status, 1);
  assert.match(p.stdout, /cannot be measured: all good, nothing to report/, p.stdout);
});

// The contract is shared, so the same tool generates the line for either checker.
test('--script takes the other checker, which emits the same contract', () => {
  const target = 'skills/anti-ui-slop/fixtures/gpu-resource-disposal-bad.js';
  const j = checker(GPU, target);
  const out = run(['--script', 'skills/anti-ui-slop/scripts/gpu-check.mjs', '--rule', 'gpu-resource-disposal', target]).stdout;
  const row = out.split('\n').find((l) => l.startsWith(`| \`${target}\``));
  assert.ok(row, out);
  assert.equal(Number(row.split('|').map((c) => c.trim()).filter(Boolean)[4]), j.results.filter((x) => x.rule === 'gpu-resource-disposal').length);
});

test('no targets prints the usage and exits 2', () => {
  const r = run([]);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /usage: node tools\/measure-table\.mjs/, r.stderr);
});
