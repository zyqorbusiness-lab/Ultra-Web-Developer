// Written from the caller's side: what a person actually does at a terminal, not what the step's function does.
//
// The check exists because A263 pushed a commit that did not carry the file its own generator wrote: locally build-llms
// rewrote llms-full.txt, the suite passed against the rewrite, and CI - which regenerates nothing before testing - went
// red. The first version of the step asked whether the tree was clean, which fails on tools/push.sh's own path because it
// stages everything first (C305). The second version compared against a snapshot taken at startup, which could be beaten
// by pressing up-arrow: the first run's rewrite became the second run's baseline, so run 2 passed and the ledger then
// skipped the step for that tree forever (C306). The step is now `git diff --name-only` after the generators - unstaged
// worktree changes - which is repeat-safe and needs no generator list.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const GATE = fs.readFileSync(path.join(ROOT, 'tools', 'repo-gate.mjs'), 'utf8');
const baseEnv = { ...process.env };
delete baseEnv.NODE_TEST_CONTEXT; delete baseEnv.NODE_OPTIONS;
const sh = (cwd, cmd, args, env) => spawnSync(cmd, args, { cwd, encoding: 'utf8', env: env ? { ...baseEnv, ...env } : baseEnv });

const fixture = (llmsBody) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-tree-clean-'));
  fs.mkdirSync(path.join(dir, 'tools'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'tests'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'tools', 'repo-gate.mjs'), GATE);
  fs.writeFileSync(path.join(dir, 'tools', 'build-llms.mjs'), llmsBody);
  fs.writeFileSync(path.join(dir, 'tools', 'changelog-claim.mjs'), "console.log('changelog-claim: PASS (0 bullets)');\n");
  fs.writeFileSync(path.join(dir, 'tools', 'claim-range.mjs'), fs.readFileSync(path.join(ROOT, 'tools', 'claim-range.mjs')));
  fs.writeFileSync(path.join(dir, 'tools', 'shard-plan.mjs'), fs.readFileSync(path.join(ROOT, 'tools', 'shard-plan.mjs')));
  fs.writeFileSync(path.join(dir, 'tools', 'branch-base.mjs'), fs.readFileSync(path.join(ROOT, 'tools', 'branch-base.mjs')));
  fs.writeFileSync(path.join(dir, 'tools', 'test-summary.mjs'), fs.readFileSync(path.join(ROOT, 'tools', 'test-summary.mjs')));
  fs.writeFileSync(path.join(dir, 'tools', 'cross-platform.mjs'), fs.readFileSync(path.join(ROOT, 'tools', 'cross-platform.mjs')));
  // The shard step runs node --test with the temp-dir preload (A416), so the fixture carries it for the same reason it
  // carries the gate's imports: without it the shard fails on a missing file and the fixture tests a gate that does not exist.
  fs.writeFileSync(path.join(dir, 'tests', '_tmp-clean.mjs'), fs.readFileSync(path.join(ROOT, 'tests', '_tmp-clean.mjs')));
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'gate-fixture', private: true, scripts: { validate: 'node -e "console.log(\'validate: PASS\')"', typecheck: 'node -e "0"' } }, null, 1));
  fs.writeFileSync(path.join(dir, 'tests', 'a.test.mjs'), "import test from 'node:test';\ntest('a passes', () => {});\n");
  fs.writeFileSync(path.join(dir, 'llms-full.txt'), 'generated\n');
  fs.writeFileSync(path.join(dir, 'README.md'), '# fixture\n');
  for (const a of [['init', '-q'], ['config', 'user.email', 'fixture@example.invalid'], ['config', 'user.name', 'fixture'], ['add', '-A'], ['commit', '-qm', 'fixture']]) sh(dir, 'git', a);
  // R-372: the gate now refuses a branch that does not contain its base, so the fixture carries one.
  sh(dir, 'git', ['update-ref', 'refs/remotes/origin/main', 'HEAD']);
  return { dir, ledger: path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'gate-tree-clean-out-')), 'ledger.json') };
};
const gate = ({ dir, ledger }) => sh(dir, process.execPath, ['tools/repo-gate.mjs'], { GATE_LEDGER: ledger });
// The rewrite a doc edit causes: the generator writes a tracked file and nobody stages it.
const REWRITES = "import fs from 'node:fs'; fs.writeFileSync('llms-full.txt', 'regenerated'); console.log('llms built');";

test('a manual run after a doc edit fails, and keeps failing on the second run: one PASS is not permanent', () => {
  const f = fixture(REWRITES);
  // what a person does: edit a doc, run the gate to see if it is clean
  fs.appendFileSync(path.join(f.dir, 'llms-full.txt'), 'a doc edit changed this\n');
  const first = gate(f);
  assert.equal(first.status, 1, first.stderr);
  assert.match(first.stderr, /tree-clean: FAIL/);
  assert.match(first.stderr, /llms-full\.txt/);
  // and the second run, with nothing touched in between: the first run's own rewrite must not become the baseline
  const second = gate(f);
  assert.equal(second.status, 1, 'a second run on the same tree must fail too, not pass on the first run\'s rewrite');
  assert.match(second.stderr, /tree-clean: FAIL/);
  // and the suite never ran against the regenerated copy on either attempt
  assert.doesNotMatch(first.stderr + second.stderr, /test-1: PASS/);
});

test('the push path passes: everything staged, and the generator changes nothing', () => {
  const f = fixture("console.log('llms built');\n");
  fs.appendFileSync(path.join(f.dir, 'llms-full.txt'), 'caller edit\n');
  sh(f.dir, 'git', ['add', '-A']);            // tools/push.sh does exactly this before the gate
  const r = gate(f);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /tree-clean: PASS/);
  assert.match(r.stderr, /test-1: PASS/);
});

test('the push path still fails when the generator rewrites a file after it was staged', () => {
  const f = fixture(REWRITES);
  fs.appendFileSync(path.join(f.dir, 'llms-full.txt'), 'caller edit\n');
  sh(f.dir, 'git', ['add', '-A']);
  const r = gate(f);
  assert.equal(r.status, 1, r.stderr);
  assert.match(r.stderr, /tree-clean: FAIL/);
  assert.match(r.stderr, /llms-full\.txt/);
});

test('an unstaged edit is the documented manual-run requirement, and the message says what to do without blaming the generators', () => {
  const f = fixture("console.log('llms built');\n");
  fs.appendFileSync(path.join(f.dir, 'README.md'), 'edit\n');
  const r = gate(f);
  assert.equal(r.status, 1, r.stderr);
  assert.match(r.stderr, /stage them by path/, 'the message must name the fix, because a manual run has to stage first');
  assert.doesNotMatch(r.stderr, /git add -A/, 'the message must not recommend a blanket stage: push.sh refuses a staged symlink for exactly that reason (C354)');
  // C308: the step cannot tell a generator's output from the caller's own edit, so it must not claim to.
  assert.match(r.stderr, /unstaged paths a commit cannot carry:/, r.stderr);
  assert.doesNotMatch(r.stderr, /the generators wrote these paths/, 'the step must not blame the generators for a path it cannot attribute');
});

// C307: `git diff --name-only` is worktree against index, so a file a generator CREATES is in neither side and the step
// was blind to it - the A263 shape for new output rather than rewritten output.
test('a generator that creates a new file fails, and keeps failing on the second run', () => {
  const f = fixture("import fs from 'node:fs'; fs.writeFileSync('llms-new.txt', 'brand new'); console.log('llms built');");
  const first = gate(f);
  assert.equal(first.status, 1, first.stderr);
  assert.match(first.stderr, /tree-clean: FAIL/);
  assert.match(first.stderr, /llms-new\.txt/, 'the new file must be named');
  const second = gate(f);
  assert.equal(second.status, 1, 'a second run must fail too: the file is still untracked');
  assert.match(second.stderr, /llms-new\.txt/);
});

// C354: a staged symlink is not content this repo ships, and `git add -A` stages one without asking. push.sh refuses it,
// but AGENTS.md also documents a manual gate run, so the gate refuses it too - and this drives the gate, not the step.
test('a staged symlink fails the gate and names the path', () => {
  const f = fixture("console.log('llms built');\n");
  fs.symlinkSync(os.tmpdir(), path.join(f.dir, 'link-probe'));
  sh(f.dir, 'git', ['add', 'link-probe']);
  const r = gate(f);
  assert.equal(r.status, 1, r.stderr);
  assert.match(r.stderr, /staged-symlinks: FAIL/);
  assert.match(r.stderr, /link-probe/, 'the failure must name the staged link');
  assert.doesNotMatch(r.stderr, /test-1: PASS/, 'the suite must not run on a tree carrying a staged symlink');
});

test('the same tree passes once the link is unstaged', () => {
  const f = fixture("console.log('llms built');\n");
  fs.symlinkSync(os.tmpdir(), path.join(f.dir, 'link-probe'));
  sh(f.dir, 'git', ['add', 'link-probe']);
  sh(f.dir, 'git', ['rm', '--cached', '-q', 'link-probe']);
  fs.unlinkSync(path.join(f.dir, 'link-probe'));
  const r = gate(f);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /staged-symlinks: PASS/);
});
