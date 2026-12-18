#!/usr/bin/env node
/* device-report.mjs: reads a filled physical-device report and refuses to let it claim a measurement it does not carry.
   Usage: node tools/device-report.mjs <report.md> [--json]
   The report is the markdown template in docs/DEVICE-REPORT-TEMPLATE.md: one table of `| Field | Value |` rows. A report
   that says the physical device is yes must fill every field the protocol asks for; a report that says no - or leaves the
   field out - is NOT RUN, which is the status this repo uses instead of a guess (docs/DEVICE-TESTING-PROTOCOL.md,
   R-28 in docs/ISSUE-REGISTER.md). A placeholder is not a measurement: empty, `-`, `TBD`, `TODO`, and anything in angle
   brackets all count as unfilled, and "not measurable" is an answer only for the fields the protocol says are measured
   where possible (memory, battery).
   Exit 0 PASS (a complete physical report), 1 FAIL (it claims a physical measurement it cannot show), 2 bad input,
   3 NOT RUN (no physical device evidence). MIT, Zyqor Studio (Sujon Hoque) 2026. */
import fs from 'node:fs';

const REQUIRED = [
  ['device model', 'the physical device, by model'],
  ['browser and version', 'the browser build that was tested'],
  ['display resolution', 'the panel resolution'],
  ['refresh rate', 'the panel refresh rate in Hz'],
  ['device pixel ratio', 'the DPR the page rendered at'],
  ['cold load', 'first load with an empty cache'],
  ['warm load', 'a reload with the cache warm'],
  ['frame time p50', 'median frame time in ms'],
  ['frame time p95', '95th percentile frame time in ms'],
  ['frame time p99', '99th percentile frame time in ms'],
  ['long tasks', 'count of tasks over 50 ms'],
  ['webgl context loss', 'whether the context was lost and recovered'],
  ['scroll performance', 'what the scroll pass measured'],
  ['thermal', 'whether the device throttled during the run'],
];
// Measured where the platform allows it, so an explicit "not measurable" is an answer rather than a hole.
const OPTIONAL = [
  ['memory', 'peak JS heap, where the browser exposes it'],
  ['battery', 'drain over the run, where the platform exposes it'],
];
const PLACEHOLDER = /^(|[-—–]+|tbd|todo|\.\.\.|n\/?a\?)$/i;

const args = process.argv.slice(2), JSON_OUT = args.includes('--json');
const target = args.find((a) => !a.startsWith('--'));
if (!target || !fs.existsSync(target)) { console.error('usage: node device-report.mjs <report.md> [--json]'); process.exit(2); }

// One row per field. The template writes them as `| Field | Value |`, and a second pipe-delimited cell is the value; a
// report that is not a table at all yields no rows, which is NOT RUN rather than a pass.
const rows = new Map();
for (const line of fs.readFileSync(target, 'utf8').split('\n')) {
  const m = line.match(/^\s*\|\s*([^|]+?)\s*\|\s*(.*?)\s*\|\s*$/);
  if (!m) continue;
  const key = m[1].toLowerCase().replace(/\*\*|`/g, '').trim();
  if (/^-+$/.test(key)) continue;                       // the separator row
  if (!rows.has(key)) rows.set(key, m[2].replace(/\*\*|`/g, '').trim());
}
// "Not measurable" is an answer for the two optional fields and a hole everywhere else: a frame time the tester did not
// measure is not a frame time the page can be judged on.
const filled = (v, optional = false) => !!v && !PLACEHOLDER.test(v) && !/^<.*>$/.test(v) && (optional || !/^not measurable/i.test(v));
const missing = [];
for (const [key, what] of REQUIRED) if (!filled(rows.get(key))) missing.push(`${key} (${what})`);
for (const [key, what] of OPTIONAL) if (!filled(rows.get(key), true)) missing.push(`${key} (${what}) - write "not measurable" if the browser or the platform does not expose it`);

const claim = (rows.get('physical device') || '').toLowerCase();
const saysYes = /^(yes|y|true|done|tested)\b/.test(claim);
const out = { report: target, physical: saysYes, fields: rows.size, missing };
if (!saysYes) {
  out.status = 'NOT RUN';
  out.reason = claim ? `the report says the physical device is "${rows.get('physical device')}"` : 'the report does not say a physical device was used';
} else if (missing.length) {
  out.status = 'FAIL';
  out.reason = `${missing.length} field(s) a physical report has to carry are empty or a placeholder`;
} else {
  out.status = 'PASS';
  out.reason = 'every field the protocol asks for is filled';
}
if (JSON_OUT) console.log(JSON.stringify(out, null, 1));
else {
  console.log(`device-report: ${out.status} (${out.reason})`);
  // The missing list is only meaningful for a report that claims a physical run; a NOT RUN report is not failing, it is
  // a report that was never made, and printing sixteen missing fields at it would teach people to ignore the output.
  if (out.status === 'FAIL') for (const m of missing) console.log('  missing ' + m);
}
process.exit(out.status === 'PASS' ? 0 : out.status === 'FAIL' ? 1 : 3);
