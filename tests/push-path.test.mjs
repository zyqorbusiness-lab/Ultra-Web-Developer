// A rule that only lives in AGENTS.md is not a gate. The push path is the last thing between a red suite and main,
// and it is skippable two ways: a bare `git push` on a clone that never ran `npm run hooks`, or a hook that warns
// instead of failing. A151 lost two CI runs to the first. This pins both: push.sh runs repo-gate after the
// claimed-path loop and before the commit, the hook fails the push rather than printing advice, and push.sh keeps
// set -euo pipefail so a failed edit earlier in an invoking line aborts before any push. Text only, no git, no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const push = fs.readFileSync(path.join(ROOT, 'tools', 'push.sh'), 'utf8');
const hook = fs.readFileSync(path.join(ROOT, '.githooks', 'pre-push'), 'utf8');
const at = (needle) => { const i = push.indexOf(needle); assert.ok(i >= 0, `tools/push.sh lost: ${needle}`); return i; };

test('push.sh aborts on the first failure', () => {
  assert.match(push, /^set -euo pipefail$/m);
});

test('repo-gate runs after the claimed-path check and before the commit', () => {
  const gate = at('tools/repo-gate.mjs');
  assert.ok(gate > at('claimed path $p not in staged diff'), 'repo-gate must run after the claimed-path loop');
  assert.ok(gate < at('commit -qm'), 'repo-gate must run before the commit');
});

test('the push happens only after the gate, and the result is read back', () => {
  assert.ok(at('push -q origin main') > at('tools/repo-gate.mjs'));
  assert.ok(at('PUSHED ') > at('push -q origin main'));
});

test('the pre-push hook fails the push instead of advising', () => {
  assert.match(hook, /repo-gate\.mjs/);
  assert.match(hook, /^exec /m, 'the hook must exec repo-gate so its exit code is the push decision');
});
