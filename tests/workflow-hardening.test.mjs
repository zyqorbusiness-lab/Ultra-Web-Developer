// R-231: the workflow is the thing that decides what CI can do, so its hardening is pinned here rather than left to a
// reader's memory. Each assertion is one line of the patch: least privilege, one run per ref, a bounded job, the
// committed lockfile, and evidence from the two desktop systems the repo does not develop on.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WF = readFileSync(join(ROOT, '.github/workflows/ci.yml'), 'utf8');
const WFCP = readFileSync(join(ROOT, '.github/workflows/cross-platform.yml'), 'utf8');
const jobIn = (text, name) => {
  const i = text.indexOf(`\n  ${name}:`);
  if (i < 0) return '';
  const rest = text.slice(i + 1);
  const next = rest.slice(1).search(/^  [a-z-]+:$/m);
  return next < 0 ? rest : rest.slice(0, next + 1);
};
const job = (name) => jobIn(WF, name) || jobIn(WFCP, name);

test('R-231: the token is read-only at the top of the workflow', () => {
  assert.match(WF, /^permissions:\n {2}contents: read$/m, 'permissions: contents: read, so no job carries a write token it never uses');
});

test('R-231: one run per ref cancels a superseded branch, and never cancels a run on main', () => {
  assert.match(WF, /^concurrency:\n {2}group: .*\n {2}cancel-in-progress: \$\{\{ github\.ref != 'refs\/heads\/main' \}\}$/m,
    'a cancelled run leaves a commit with no verdict, and every commit on main is meant to have one');
});

test('R-231: every job is bounded, and the full suite gets the longer bound', () => {
  assert.match(job('test'), /timeout-minutes: 30/);
  assert.match(job('cross-platform'), /timeout-minutes: 15/);
});

test('R-231: the qa-harness tree installs from the committed lockfile', () => {
  assert.ok(!/^\s+run: npm install$/m.test(WF), 'no bare npm install: it can rewrite the lockfile CI is meant to trust');
  const installs = [...WF.matchAll(/npm ci --no-audit --no-fund/g)].length;
  assert.ok(installs >= 2, `both install steps use npm ci, found ${installs}`);
});

test('R-231: the smoke job runs on Windows and macOS, and stays small on purpose', () => {
  const cp = job('cross-platform');
  assert.match(cp, /os: \[windows-latest, macos-latest\]/);
  assert.match(cp, /node tools\/validate\.mjs/);
  assert.match(cp, /npm run typecheck/);
  assert.match(cp, /node --test tests\/smoke\.test\.mjs/);
  assert.ok(!/npm test/.test(cp), 'the cross-platform job answers "does the tooling run here", not "is the suite green"');
});

test('R-231: a macOS infrastructure hang cannot redden the run, and Windows still can', () => {
  const cp = job('cross-platform');
  assert.match(cp, /continue-on-error: \$\{\{ matrix\.os == 'macos-latest' \}\}/,
    'macOS is evidence, not a gate: the same commit hung there on one run and passed in 23s on another');
  assert.ok(!/continue-on-error: (true|\$\{\{ *true *\}\})/.test(cp),
    'continue-on-error must be pinned to the macOS leg, so a Windows failure still fails the job');
  assert.match(cp, /timeout-minutes: 15/, 'a non-blocking leg still needs its bound, or a hang holds a runner');
});

test('R-231: the cross-platform job is its own workflow, so its verdict cannot reach ci.yml', () => {
  assert.ok(!/^  cross-platform:$/m.test(WF), 'ci.yml carries no cross-platform job: a cancelled macOS leg used to conclude the whole ci run as failure');
  assert.match(WFCP, /^name: cross-platform$/m);
  assert.match(WFCP, /^on:\n {2}push:\n {2}pull_request:$/m, 'the job still runs on every push and pull request, not only on a schedule');
  assert.match(WFCP, /^permissions:\n {2}contents: read$/m, 'the new file carries the same least-privilege token as ci.yml');
  assert.match(WFCP, /^concurrency:\n {2}group: .*\n {2}cancel-in-progress: \$\{\{ github\.ref != 'refs\/heads\/main' \}\}$/m,
    'the same rule as ci.yml: cancellation for branches, never for main');
  assert.match(WFCP, /os: \[windows-latest, macos-latest\]/, 'macOS is kept, not dropped');
  assert.match(WFCP, /timeout-minutes: 15/, 'the bound is kept, so a hang gives up its runner');
});
