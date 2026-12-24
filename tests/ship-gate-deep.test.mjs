// The kill test runs a whole gate with a wedged sweep, the slowest single gate test here; it gets its own file so its
// window is its own (A738: a shard that cannot finish in the window it is given is the R-25 class).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { GATE, budgetSkip, goodSite, readAndAck, read } from './_gate-fixture.mjs';

test('R-12: a sweep that never exits is killed and recorded, not waited on', { skip: budgetSkip }, () => {
  const d = goodSite(); readAndAck(d);
  // A sweep that wedges is not hypothetical: a real --deep run on a showcase had not finished after 110 seconds here.
  const sleeper = join(d, 'wedged-sweep.mjs');
  writeFileSync(sleeper, 'setInterval(() => {}, 1000);\n');
  const r = spawnSync(process.execPath, [GATE, d, '--tier', 'normal', '--deep', '--deep-timeout', '2'], {
    encoding: 'utf8', timeout: 120000, maxBuffer: 64 * 1024 * 1024,
    env: { ...process.env, SHIP_GATE_DEEP_SCRIPT: sleeper },
  });
  const rep = read(d);
  assert.equal(rep.deep.status, 'RECORDED-TIMEOUT', r.stdout + r.stderr);
  assert.equal(rep.deep.timeoutSeconds, 2);
  assert.match(rep.deep.command, /consistency\.mjs/, 'the report still names the real command to run by hand');
  assert.match(r.stdout, /RECORDED-TIMEOUT/, 'and the run says so rather than going quiet');
});
