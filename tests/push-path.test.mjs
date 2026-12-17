// A rule that only lives in AGENTS.md is not a gate. The push path is the last thing between a red suite and main,
// and it is skippable two ways: a bare `git push` on a clone that never ran `npm run hooks`, or a hook that warns
// instead of failing. A151 lost two CI runs to the first. This pins both: push.sh runs repo-gate after the
// claimed-path loop and before the commit, the hook fails the push rather than printing advice, and push.sh keeps
// set -euo pipefail so a failed edit earlier in an invoking line aborts before any push. Text only, no git, no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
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


// The court found the mode's banner printed twice, from two different echoes, which a presence check cannot see: the
// same double print passes a grep for one of them. This counts occurrences instead. It is a PROXY - it counts the source,
// not what the script prints, because this harness refuses `git remote add`, so the mode cannot be driven to a push here.
// The name says so; replace it with a driven test the moment a scratch remote is possible.
test('--push-only prints its banner once (proxy: counts the source, a scratch remote is blocked here)', () => {
  assert.equal((push.match(/push-only: tree/g) || []).length, 1, 'the banner must exist once in the script, not twice');
  assert.match(push, /pushing \$BRANCH -> \$TARGET_BRANCH/, 'the one banner names the branch it pushes, resolved rather than hard-coded');
});

test('the push happens only after the gate, and the result is read back', () => {
  assert.ok(at('push -q origin "$REFSPEC"') > at('tools/repo-gate.mjs'));
  assert.ok(at('MOVED BRANCH:') > at('push -q origin "$REFSPEC"'), 'the last line names the branch that moved');
  assert.ok(at('destination ref:') > at('push -q origin "$REFSPEC"'), 'and the destination is printed with the remote value for it');
  assert.ok(at('[ "$AFTER" = "$LOCAL" ]') > at('push -q origin "$REFSPEC"'), 'a remote value that is not the local HEAD fails the push');
});

test('the pre-push hook fails the push instead of advising', () => {
  assert.match(hook, /repo-gate\.mjs/);
  assert.match(hook, /^exec /m, 'the hook must exec repo-gate so its exit code is the push decision');
});

test('the token never reaches a command line', () => {
  assert.ok(!push.includes('http.extraheader'), 'the token must not travel in argv: http.extraheader is gone');
  assert.match(push, /credential\.helper="\$CRED"/, 'git must read the token through the helper');
  const helperBlock = push.slice(push.indexOf('echo \'#!/bin/sh\''), push.indexOf('chmod 700 "$CRED"'));
  assert.match(helperBlock, /\$\(cat "\$GH_TOKEN_FILE"\)/, 'the helper cats the token file; the script never expands it');
  assert.ok(!/\$TOKEN\)/.test(push), 'no TOKEN variable holding the secret');
  assert.match(push, /trap 'rm -f \$CLEANUP' EXIT/, 'the helper is removed even when the push fails');
  assert.match(push, /ls-remote origin "refs\/heads\/\$DEST_BRANCH"/, 'the read-back still runs, for the branch being pushed');
  assert.ok(push.indexOf('-c credential.helper="$CRED" ls-remote') > 0, 'ls-remote authenticates through the helper too');
});

test('push.sh repairs the hook path so a later bare push is gated too', () => {
  const i = push.indexOf('git config core.hooksPath .githooks');
  assert.ok(i > 0, 'push.sh must set core.hooksPath to .githooks');
  assert.ok(i < at('commit -qm'), 'and before the commit, so the hook is live for the push it makes');
});

test('push.sh judges the commit it will push, and undoes it when the check fails', () => {
  const claim = push.lastIndexOf('node tools/changelog-claim.mjs');
  assert.ok(claim > at('commit -qm'), 'the claim check runs again after the commit, on the range CI will judge');
  assert.ok(claim < at('push -q origin "$REFSPEC"'), 'and before the push');
  const block = push.slice(claim);
  assert.match(block, /git reset --soft HEAD~1/, 'a failed post-commit check undoes the commit instead of shipping it');
});
