// A738: a child that never exits must be killed and reported, not waited on forever. These run real node processes: one
// that finishes, one that hangs, and one that cannot start.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runWithTimeout } from '../tools/run-with-timeout.mjs';

const dir = mkdtempSync(join(tmpdir(), 'rwt-'));
const script = (name, body) => { const f = join(dir, name); writeFileSync(f, body); return f; };

test('a command that finishes is returned with its output and exit code', async () => {
  const f = script('ok.mjs', "console.log('done'); process.exit(0);\n");
  const r = await runWithTimeout(process.execPath, [f], { timeoutMs: 10000 });
  assert.equal(r.code, 0);
  assert.equal(r.timedOut, false);
  assert.match(r.stdout, /done/);
});

test('a command that never exits is killed and reported as timed out, promptly', async () => {
  const f = script('hang.mjs', 'setInterval(() => {}, 1000);\n');
  const t0 = Date.now();
  const r = await runWithTimeout(process.execPath, [f], { timeoutMs: 600 });
  const ms = Date.now() - t0;
  assert.equal(r.timedOut, true);
  assert.equal(r.code, -1);
  assert.ok(ms < 8000, `returned in ${ms}ms, so it was killed rather than waited on`);
});

test('a command that cannot start is reported, not thrown', async () => {
  const r = await runWithTimeout(process.execPath, [join(dir, 'does-not-exist.mjs')], { timeoutMs: 5000 });
  assert.equal(r.timedOut, false, 'a missing script is a failure, not a timeout');
  assert.notEqual(r.code, 0);
  assert.ok(r.stderr.length > 0, 'the reason is in stderr');
});
