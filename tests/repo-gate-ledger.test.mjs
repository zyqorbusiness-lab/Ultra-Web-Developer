// The resume ledger is only safe if its key changes whenever the tree changes, and the tree includes files git has not
// been told about yet. Two holes are closed here with a fixture rather than by argument: an untracked file must change
// the key, or a recorded pass is reused on a tree that was never tested, and an untracked test file must reach a shard,
// or it never runs at all. The fixture is a throwaway git repo with the gate's real source and stub steps, so the whole
// file costs a couple of seconds and no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const GATE = fs.readFileSync(path.join(ROOT, 'tools', 'repo-gate.mjs'), 'utf8');
// node:test refuses to run a test file from inside a test file, and it says so through NODE_TEST_CONTEXT. The gate
// is being tested, so its child runs in a clean environment rather than as a nested test run.
const baseEnv = { ...process.env };
delete baseEnv.NODE_TEST_CONTEXT; delete baseEnv.NODE_OPTIONS;
const sh = (cwd, cmd, args, env) => spawnSync(cmd, args, { cwd, encoding: 'utf8', env: env ? { ...baseEnv, ...env } : baseEnv });

const fixture = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-ledger-'));
  fs.mkdirSync(path.join(dir, 'tools'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'tests'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'tools', 'repo-gate.mjs'), GATE);
  fs.writeFileSync(path.join(dir, 'tools', 'build-llms.mjs'), "console.log('llms built');\n");
  fs.writeFileSync(path.join(dir, 'tools', 'changelog-claim.mjs'), "console.log('changelog-claim: PASS (0 bullets)');\n");
  // the claim step imports this module, so the fixture needs it too: a fixture that carries the gate's source but not its
  // imports tests a gate that does not exist
  fs.writeFileSync(path.join(dir, 'tools', 'claim-range.mjs'), fs.readFileSync(path.join(ROOT, 'tools', 'claim-range.mjs')));
  // The gate imports its shard plan as well, and a fixture carrying the gate without its imports tests a gate that
  // does not exist (A245 learned this for claim-range).
  fs.writeFileSync(path.join(dir, 'tools', 'shard-plan.mjs'), fs.readFileSync(path.join(ROOT, 'tools', 'shard-plan.mjs')));
  fs.writeFileSync(path.join(dir, 'tools', 'branch-base.mjs'), fs.readFileSync(path.join(ROOT, 'tools', 'branch-base.mjs')));
  fs.writeFileSync(path.join(dir, 'tools', 'test-summary.mjs'), fs.readFileSync(path.join(ROOT, 'tools', 'test-summary.mjs')));
  fs.writeFileSync(path.join(dir, 'tools', 'cross-platform.mjs'), fs.readFileSync(path.join(ROOT, 'tools', 'cross-platform.mjs')));
  // The shard step runs node --test with the temp-dir preload, so the fixture carries it for the same reason it carries the
  // gate's imports: without it the shard fails on a missing file and the fixture tests a gate that does not exist.
  fs.writeFileSync(path.join(dir, 'tests', '_tmp-clean.mjs'), fs.readFileSync(path.join(ROOT, 'tests', '_tmp-clean.mjs')));
  // The type check step runs `npm run typecheck`, so the fixture carries a stub script for it: the step fails rather
  // than skipping when the tooling is missing, which is the behaviour the real gate wants and the fixture must mirror.
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'gate-fixture', private: true, scripts: { validate: 'node -e "console.log(\'validate: PASS\')"', typecheck: 'node -e "0"' } }, null, 1));
  fs.writeFileSync(path.join(dir, 'tests', 'a.test.mjs'), "import test from 'node:test';\ntest('a passes', () => {});\n");
  for (const a of [['init', '-q'], ['config', 'user.email', 'fixture@example.invalid'], ['config', 'user.name', 'fixture'], ['add', '-A'], ['commit', '-qm', 'fixture']]) sh(dir, 'git', a);
  // R-372: the gate now refuses a branch that does not contain its base, so the fixture carries one.
  sh(dir, 'git', ['update-ref', 'refs/remotes/origin/main', 'HEAD']);
  // the ledger lives outside the fixture: a ledger file inside the tree is itself an untracked file, so it would
  // change the key on every run and no pass would ever be reused
  return { dir, ledger: path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'gate-ledger-out-')), 'ledger.json') };
};
const gate = ({ dir, ledger }) => sh(dir, process.execPath, ['tools/repo-gate.mjs'], { GATE_LEDGER: ledger });

test('a pass is recorded, then reused only while the tree is unchanged', () => {
  const f = fixture();
  const first = gate(f);
  assert.equal(first.status, 0, `first run should pass:\n${first.stdout}\n${first.stderr}`);
  // the step total is not pinned: a step added to the gate must not fail this test, only the first step's own line
  assert.match(first.stderr, /\[1\/\d+\] build-llms: PASS/);
  const again = gate(f);
  assert.equal(again.status, 0);
  assert.match(again.stderr, /already passed for this tree, skipping/, 'a second run on the same tree skips what passed');
});

test('an untracked test file stops the gate at tree-clean, and reaches a shard once committed', () => {
  const f = fixture();
  assert.equal(gate(f).status, 0);
  // Two rules now meet here, and both are deliberate. The ledger's key hashes untracked content, so an untracked test file
  // would change the key; and tree-clean refuses a tree a commit cannot carry, so the run stops before any shard
  // (A266, C307). The result is the stronger guarantee: an untracked test file cannot reach the suite at all. Once it is
  // committed, it reaches a shard and its failure is named.
  fs.writeFileSync(path.join(f.dir, 'tests', 'b.test.mjs'), "import test from 'node:test';\ntest('b fails', () => { throw new Error('deliberate'); });\n");
  const untracked = gate(f);
  assert.notEqual(untracked.status, 0, 'an untracked failing test must not be skipped');
  assert.match(untracked.stderr, /tree-clean: FAIL/);
  assert.match(untracked.stderr, /b\.test\.mjs/, 'and the path must be named');
  sh(f.dir, 'git', ['add', '-A']); sh(f.dir, 'git', ['commit', '-qm', 'add b']);
  const committed = gate(f);
  assert.notEqual(committed.status, 0, 'a committed failing test must fail the gate');
  assert.match(committed.stderr + committed.stdout, /b fails/, 'and the failure must name the test');
});



