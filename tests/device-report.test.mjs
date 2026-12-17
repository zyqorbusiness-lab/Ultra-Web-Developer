import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOOL = join(ROOT, 'tools/device-report.mjs');
const run = (p) => spawnSync(process.execPath, [TOOL, p], { encoding: 'utf8' });
const file = (body) => { const d = mkdtempSync(join(tmpdir(), 'device-report-')); const p = join(d, 'report.md'); writeFileSync(p, body); return p; };

// A full report is the only thing that may claim a physical run. Every field the protocol asks for is here with a
// measured value, so this is what PASS means.
const FULL = [
  ['Physical device', 'yes'], ['Device model', 'Pixel 7a'], ['Browser and version', 'Chrome 141.0.7390.78'],
  ['Display resolution', '412 x 915'], ['Refresh rate', '90 Hz'], ['Device pixel ratio', '2.625'],
  ['Cold load', '1840 ms'], ['Warm load', '620 ms'], ['Frame time p50', '16.7 ms'], ['Frame time p95', '19.2 ms'],
  ['Frame time p99', '41.5 ms'], ['Long tasks', '3 over 50 ms'], ['WebGL context loss', 'forced once, recovered in 240 ms'],
  ['Scroll performance', 'no long task during the pass, felt smooth'], ['Thermal', '31.5 C to 38.1 C, no throttle'],
  ['Memory', 'not measurable'], ['Battery', 'not measurable'],
];
const report = (rows) => file('# Device report\n\n| Field | Value |\n| --- | --- |\n' + rows.map(([k, v]) => `| ${k} | ${v} |`).join('\n') + '\n');

test('a report that carries every measured field passes', () => {
  const r = run(report(FULL));
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /device-report: PASS/);
});

// The point of the tool: a physical claim without the numbers is the false claim the protocol forbids.
test('a physical claim with a field missing fails and names the field', () => {
  const r = run(report(FULL.filter(([k]) => k !== 'Device pixel ratio')));
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /device-report: FAIL/);
  assert.match(r.stdout, /missing device pixel ratio/);
});

test('a placeholder is not a measurement', () => {
  const r = run(report(FULL.map(([k, v]) => [k, k === 'Refresh rate' ? '<Hz>' : v])));
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /missing refresh rate/);
  const dash = run(report(FULL.map(([k, v]) => [k, k === 'Long tasks' ? '-' : v])));
  assert.equal(dash.status, 1, dash.stdout);
});

// "Not measurable" is an honest answer only where the protocol says so, and the tool accepts it there and nowhere else.
test('not measurable is an answer for memory and battery, and not for a frame time', () => {
  assert.equal(run(report(FULL)).status, 0);
  const bad = run(report(FULL.map(([k, v]) => [k, k === 'Frame time p99' ? 'not measurable' : v])));
  assert.equal(bad.status, 1, bad.stdout);
  assert.match(bad.stdout, /missing frame time p99/);
});

test('no physical device is NOT RUN, and the exit code says so rather than failing', () => {
  const r = run(report(FULL.map(([k, v]) => [k, k === 'Physical device' ? 'no' : v])));
  assert.equal(r.status, 3, r.stdout);
  assert.match(r.stdout, /device-report: NOT RUN/);
  // a report that does not mention the field at all is the same answer, not a pass
  const silent = run(report(FULL.filter(([k]) => k !== 'Physical device')));
  assert.equal(silent.status, 3, silent.stdout);
});

// The shipped template must stay NOT RUN: if a filled example ever lands in its place, the tool would pass a report
// nobody made.
test('the shipped template and the protocol are both NOT RUN', () => {
  for (const p of ['docs/DEVICE-REPORT-TEMPLATE.md', 'docs/DEVICE-TESTING-PROTOCOL.md']) {
    const r = run(join(ROOT, p));
    assert.equal(r.status, 3, `${p}: ${r.stdout}`);
    assert.match(r.stdout, /NOT RUN/);
  }
});

test('bad input exits 2', () => {
  const r = run(join(tmpdir(), 'no-such-report-' + process.pid + '.md'));
  assert.equal(r.status, 2);
  assert.match(r.stderr, /usage: node device-report\.mjs/);
});
