// The showcase step is the only place the site gate is enforced end to end, and since A890 it has two kinds of
// non-zero to tell apart: exit 1 is a FAIL and fails CI, exit 3 is INCOMPLETE - a check that did not run - and is a
// report rather than a failure, printed with its verdict so nobody reads the run as a pass. This runs the step's own
// shell against a mocked `node`, so what is tested is the script in ci.yml rather than a copy of it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const workflow = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
const step = workflow.split('- name: Ship gate on the showcases\n')[1];
const script = step?.match(/\n        run: \|\n((?: {10}[^\n]+\n)+)/)?.[1];
assert.ok(script, 'showcase run block missing');
const mock = `node() {
  [ "$1" = tools/ship-gate.mjs ] || return 2
  printf 'GATE: %s\\n' "$2"
  [ "$2" != "$FAIL_SITE" ] || return 1
  [ "$2" != "$INCOMPLETE_SITE" ] || return 3
  return 0
}`;
const sites = ['showcase/tidepool', 'showcase/humdinger', 'showcase/neel'];
const run = (env) => spawnSync('bash', ['--noprofile', '--norc', '-eo', 'pipefail', '-c', `${mock}\n${script}`], {
  encoding: 'utf8', env: { ...process.env, FAIL_SITE: '', INCOMPLETE_SITE: '', ...env },
});

test('every showcase is gated and a clean run passes', () => {
  const r = run({});
  assert.equal(r.status, 0, r.stderr);
  for (const s of sites) assert.match(r.stdout, new RegExp(`ship-gate: ${s} PASS`), `no verdict for ${s}:\n${r.stdout}`);
});

test('a FAIL fails CI and still gates every other site', () => {
  const r = run({ FAIL_SITE: 'showcase/humdinger' });
  assert.equal(r.status, 1, r.stdout);
  assert.match(r.stdout, /ship-gate: showcase\/humdinger FAILED \(exit 1\)/);
  for (const s of sites.filter((x) => x !== 'showcase/humdinger')) assert.match(r.stdout, new RegExp(`ship-gate: ${s} PASS`), r.stdout);
});

test('an INCOMPLETE gate is a report, not a failure, and says so in the log', () => {
  // A890: spacing-check is NOTRUN on every site until a scale is declared, so the gate says INCOMPLETE. CI has to stay
  // usable, and the run has to carry the verdict and the unjudged line rather than a green tick.
  const r = run({ INCOMPLETE_SITE: 'showcase/tidepool' });
  assert.equal(r.status, 0, `an INCOMPLETE site must not fail the job:\n${r.stdout}\n${r.stderr}`);
  assert.match(r.stdout, /GATE: showcase\/tidepool/);
  assert.match(r.stdout, /ship-gate: showcase\/tidepool INCOMPLETE \(a check did not run - a report, not a failure\)/);
  assert.match(r.stdout, /ship-gate: 1 site\(s\) INCOMPLETE - see the NOTRUN lines above/);
});
