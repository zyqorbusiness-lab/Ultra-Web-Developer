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
  assert.match(push, /pushing \$\{REFSPEC%%:\*\} -> \$TARGET_BRANCH/, 'the one banner names the source it pushes from and the destination, both resolved');
});

test('the push happens only after the gate, and the result is read back', () => {
  assert.ok(at('push -q "$REMOTE" "$REFSPEC"') > at('tools/repo-gate.mjs'));
  assert.ok(at('MOVED BRANCH:') > at('push -q "$REMOTE" "$REFSPEC"'), 'the last line names the branch that moved');
  assert.ok(at('destination ref:') > at('push -q "$REMOTE" "$REFSPEC"'), 'and the destination is printed with the remote value for it');
  assert.ok(at('[ "$AFTER" = "$LOCAL" ]') > at('push -q "$REMOTE" "$REFSPEC"'), 'a remote value that is not the local HEAD fails the push');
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
  assert.match(push, /ls-remote "\$REMOTE" "refs\/heads\/\$DEST_BRANCH"/, 'the read-back still runs, for the branch being pushed');
  assert.ok(push.indexOf('-c credential.helper="$CRED" ls-remote') > 0, 'ls-remote authenticates through the helper too');
});

// R-19: where the environment forces core.hooksPath, the repair cannot take effect and the banner is the whole of what
// the script can offer - so the banner has to name the variable and say the bare push is not gated. Without this, the
// honest warning can be shortened into a claim that sounds like protection (A870).
test('the hooks banner names GIT_CONFIG_PARAMETERS and says the bare push is not gated', () => {
  const banner = push.slice(push.indexOf('hooks: WARNING'), push.indexOf('which branch actually moves'));
  assert.match(banner, /GIT_CONFIG_PARAMETERS/, 'the banner must name the variable that outranks the repo config');
  assert.match(banner, /GIT_CONFIG_COUNT/, 'and its sibling, since either can set it');
  assert.match(banner, /NOT gated/, 'and must say plainly that a bare push in this clone is not gated');
  assert.ok(!/hook is active/i.test(banner), 'the banner must not claim the hook is active when it is not');
});

test('push.sh repairs the hook path so a later bare push is gated too', () => {
  const i = push.indexOf('git config core.hooksPath .githooks');
  assert.ok(i > 0, 'push.sh must set core.hooksPath to .githooks');
  assert.ok(i < at('commit -qm'), 'and before the commit, so the hook is live for the push it makes');
});

test('push.sh judges the commit it will push, and undoes it when the check fails', () => {
  const claim = push.lastIndexOf('node tools/changelog-claim.mjs');
  assert.ok(claim > at('commit -qm'), 'the claim check runs again after the commit, on the range CI will judge');
  assert.ok(claim < at('push -q "$REMOTE" "$REFSPEC"'), 'and before the push');
  const block = push.slice(claim);
  assert.match(block, /git reset --soft HEAD~1/, 'a failed post-commit check undoes the commit instead of shipping it');
});

// C314 and C315 are two defects on the deliberate cross-branch path, and both need explicit flags, so they are cheap to
// get wrong and expensive to read afterwards: the push worked and the script said it had not. These are source
// assertions like the banner proxy above - a driven cross-branch push needs a scratch remote, which this harness
// refuses, and the court's clone is what drives it for real. The name says PROXY so nobody mistakes them for that.
test('PROXY: the read-back compares the destination to the refspec source, not to HEAD (C314)', () => {
  assert.match(push, /SRC="\$\{REFSPEC%%:\*\}"/, 'the source comes from the refspec, so a cross-branch push has a source that is not HEAD');
  assert.match(push, /\[ "\$SRC" = "\$REFSPEC" \] && SRC="HEAD"/, 'and a bare refspec means HEAD, which is the only case HEAD is right');
  assert.match(push, /LOCAL=\$\(git rev-parse --short "\$SRC"\)/, 'the local side is resolved from the source');
  assert.match(push, /\[ "\$AFTER" = "\$LOCAL" \]/, 'and the destination is compared to it');
  assert.match(push, /not the pushed source \$SRC/, 'the failure message names the source it compared against');
  assert.ok(!/not the local HEAD \$LOCAL/.test(push), 'the old HEAD-only message is gone');
});

test('PROXY: the banner names the source it pushes from (C315)', () => {
  assert.match(push, /pushing \$\{REFSPEC%%:\*\} -> \$TARGET_BRANCH/, 'the left side is the refspec source, not the checked-out branch');
  assert.ok(!/pushing \$BRANCH ->/.test(push), 'the checked-out branch is not used as the source');
});

// Found by running the script, not by reading it: the banner names ${REFSPEC%%:*}, and with `set -u` an unset REFSPEC
// there is an unbound variable, so the assignment has to come first. A --dry-run cannot reach this, because dry-run
// exits before the push-only block, which is exactly why the first version of these tests missed it.
test('PROXY: REFSPEC is resolved before the banner reads it', () => {
  assert.ok(at('REFSPEC="${REFSPEC:-$CURRENT_BRANCH}"') < at('pushing ${REFSPEC%%:*}'), 'the default must be set before the banner uses it');
});
