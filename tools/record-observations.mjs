// Turns a committed gate log into the `OBSERVED_MS` table, so no observation is typed by hand.
//
// Every observation in that table sets a step's budget, and a number a person types is a number a person can mistype or
// backdate - which is the shape of every defect this table has produced (R-406, R-409). So the log a measure-only run
// produced is committed under `docs/gate-runs/<date>-<sha>-<tree>.log`, this script reads it, and a test re-reads it: an
// entry edited by hand after generation goes red instead of quietly moving a budget.
//
// Only single-file shards can be attributed. A multi-file shard's duration is the sum of its files, and the runner reports
// per test rather than per file. A step killed at its budget is NOT an observation of the row's cost - it is an observation
// of the cap, and pricing from it would ratchet the whole table upward 25% a run - so those are skipped and named.
//
// The step id is the join key, not the shard number: a shard split into parts runs the same file twice and shifts every later
// shard number, so matching on the shard index attributed one file's duration to another the first two times this ran.
//
// usage: node tools/record-observations.mjs docs/gate-runs/<log> [--write]
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { planShards } from './shard-plan.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// The same file list the gate builds, in the same order: `git ls-files` over tests/, filtered to test files. A different
// list here produces different step ids and attributes one file's duration to another.
export const gateTestFiles = () =>
  execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'tests'], { cwd: ROOT, encoding: 'utf8' })
    .split('\n').filter((f) => f.endsWith('.test.mjs'));

/**
 * Parse a measure-only log into file -> ms, skipping multi-file shards, split parts and capped steps.
 * @param {string} text the log
 * @param {string[]} testFiles the gate's own file list
 * @returns {{ rows: Map<string, { ms: number, kind: string }>, capped: string[], tree: string | undefined, measureOnly: boolean }}
 */
export function observationsFrom(text, testFiles) {
  const tree = /^repo-gate: \d+ step\(s\) on tree ([0-9a-f]+)/m.exec(text)?.[1];
  const measureOnly = /MEASURE-ONLY RUN/.test(text);
  const steps = planShards([...testFiles].sort()).map((g, i) => ({ id: `test-${i + 1}`, files: g }));
  const byId = new Map(steps.map((s) => [s.id, s.files]));
  // kind is the difference between a measurement and a cap: a row the gate killed at its budget tells you the row needed
  // at least that long, which is evidence, but it is evidence of a different kind and it may only be superseded by a real
  // measurement (A934).
  /** @type {Map<string, { ms: number, kind: string }>} */
  const rows = new Map();
  const capped = [];
  for (const m of text.matchAll(/\[\d+\/\d+\] (test-\d+)([a-z]?): (?:PASS|FAIL) [\d.]+s \((\d+) ms\)/g)) {
    const [, id, part, ms] = m;
    if (part) continue;                       // a split part runs the same file a second time
    const stepFiles = byId.get(id);
    if (!stepFiles || stepFiles.length !== 1) continue; // a multi-file shard's duration is not a file's
    rows.set(stepFiles[0], { ms: Number(ms), kind: 'measured' });
  }
  // A normal gate's timeout line names the file outright, so a capped row is taken from it directly: `test-37: TIMEOUT after
  // 12052 ms against a budget of 12036 ms (...): tests/parity-resource-errors.test.mjs 7946 ms measured`.
  for (const m of text.matchAll(/^(test-\d+)([a-z]?): TIMEOUT after (\d+) ms against a budget of \d+ ms[^:]*: (tests\/[^ ]+) /gm)) {
    if (m[2]) continue;
    // The line lists every file in the step, and the parser reads the first one. On a multi-file shard that is the shard's
    // cap wearing a file's name: it lands on whichever file the plan happens to put first, so adding a test file moves the
    // wrong row, and it prices that file at 1.25 x the shard's budget while printing "capped, a lower bound" - a lower bound
    // on the wrong file, labelled like the right one. A TIMEOUT line yields a file only when the step carries one file
    // (A936). The step is still recorded as capped, because it was.
    const stepFiles = byId.get(m[1]);
    if (!stepFiles || stepFiles.length !== 1) { capped.push(m[1]); continue; }
    rows.set(stepFiles[0], { ms: Number(m[3]), kind: 'capped' });
    capped.push(m[1]);
  }
  for (const m of text.matchAll(/\[\d+\/\d+\] (test-\d+)([a-z]?): OVER BUDGET (\d+) ms/g)) {
    if (m[2]) continue;
    const stepFiles = byId.get(m[1]);
    if (!stepFiles || stepFiles.length !== 1) { capped.push(m[1]); continue; }
    // The killed duration is a lower bound, so it is recorded as a cap rather than as a measurement.
    rows.set(stepFiles[0], { ms: Number(m[3]), kind: 'capped' });
    capped.push(m[1]);
  }
  return { rows, capped, tree, measureOnly };
}

/** The commit a log was taken at, from `docs/gate-runs/<date>-<sha>-<tree>.log`. */
export const shaFromLogName = (logName) => /-([0-9a-f]{7,40})-/.exec(basename(logName))?.[1];

/** The generated table text for one log, with rows whose recorded cost changed after the run dropped. */
export function tableFor(logName, text, testFiles, measured = {}, existing = {}) {
  const sha = shaFromLogName(logName);
  if (!sha) throw new Error(`${logName} does not name a commit; name it <date>-<sha>-<tree>.log so the observation can cite it`);
  const { rows } = observationsFrom(text, testFiles);
  /** @type {[string, number, string][]} */
  const kept = [];
  const dropped = [];
  for (const [file, entry] of rows) {
    const ms = entry.ms;
    // An observation of a row whose recorded cost has changed since is evidence about a different version of that file. It is
    // dropped, not re-dated: a budget that only ever rises eventually stops meaning anything (A931).
    const recorded = measured[file];
    if (recorded == null) { dropped.push(`${file} (no recorded cost)`); continue; }
    let last = '';
    try { last = execFileSync('git', ['log', '-1', '--format=%H', '-S', `'${file}': ${recorded}`, '--', 'tools/shard-plan.mjs'], { cwd: ROOT, encoding: 'utf8' }).trim(); } catch { last = ''; }
    let stale = false;
    if (last) { try { execFileSync('git', ['merge-base', '--is-ancestor', last, sha], { cwd: ROOT, stdio: 'ignore' }); } catch { stale = true; } }
    if (stale) { dropped.push(`${file} (recorded cost changed after ${sha})`); continue; }
    // A cap may set a budget - it is evidence that the row needed at least that long in the conditions the gate runs in - but
    // a measurement from a later run supersedes it, which is the path back down that stops the ratchet (A934). A cap never
    // replaces a larger entry, and a measurement never replaces a larger measurement.
    const prev = existing[file];
    const prevKind = prev?.kind ?? 'measured';
    if (prev) {
      const supersedes = entry.kind === 'capped' ? entry.ms > prev.ms : prevKind === 'capped' || entry.ms > prev.ms;
      if (!supersedes) { dropped.push(`${file} (kept the ${prev.ms} ms ${prevKind} entry)`); continue; }
    }
    kept.push([file, entry.ms, entry.kind]);
  }
  const merged = { ...existing };
  for (const [file, ms, kind] of kept) merged[file] = { ms, at: sha, from: basename(logName), kind };
  const entries = Object.entries(merged).sort(([a], [b]) => a.localeCompare(b))
    .map(([file, o]) => `  '${file}': { ms: ${o.ms}, at: '${o.at}', from: '${o.from}', kind: '${o.kind}' },`);
  return { block: `export const OBSERVED_MS = {\n${entries.join('\n')}\n};`, kept: kept.length, dropped };
}

const isMain = process.argv[1] && process.argv[1].endsWith('record-observations.mjs');
if (isMain) {
  const logPath = process.argv[2];
  if (!logPath) { console.error('usage: node tools/record-observations.mjs docs/gate-runs/<log> [--write]'); process.exit(2); }
  const text = readFileSync(join(ROOT, logPath), 'utf8');
  const { rows, capped, tree, measureOnly } = observationsFrom(text, gateTestFiles());
  if (!tree) { console.error(`${logPath} names no tree key, so nothing in it can be tied to a commit`); process.exit(2); }
  if (!measureOnly) console.log('  note: a normal gate stops at the first overrun, so this log prices only the rows before it, and a row it killed is recorded as a cap');
  console.log(`run ${basename(logPath)}: tree ${tree}, ${rows.size} single-file row(s), ${capped.length} capped step(s) skipped`);
  if (capped.length) console.log(`  skipped because the step was killed at its budget, not measured: ${capped.join(', ')}`);
  const { SHARD_MEASURED_MS, OBSERVED_MS } = await import('./shard-plan.mjs');
  const { block, dropped } = tableFor(logPath, text, gateTestFiles(), SHARD_MEASURED_MS, OBSERVED_MS);
  if (dropped.length) console.log(`  dropped ${dropped.length} row(s) whose recorded cost changed after this run: ${dropped.join(', ')}`);
  if (process.argv.includes('--write')) {
    const src = readFileSync(join(ROOT, 'tools', 'shard-plan.mjs'), 'utf8');
    const start = src.indexOf('export const OBSERVED_MS = {');
    const end = src.indexOf('\n};', start);
    if (start < 0 || end < 0) { console.error('OBSERVED_MS not found: the table was renamed, so this rewrite would change nothing'); process.exit(2); }
    writeFileSync(join(ROOT, 'tools', 'shard-plan.mjs'), src.slice(0, start) + block + src.slice(end + 3));
    console.log(`wrote ${rows.size} observation(s) into tools/shard-plan.mjs`);
  } else {
    console.log(block);
  }
}
