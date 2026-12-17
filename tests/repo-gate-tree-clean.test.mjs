// A generator that rewrites a tracked file and leaves it uncommitted makes the gate pass on a tree that is not the tree
// being pushed: the tests read the regenerated copy, the commit does not carry it, and CI - which regenerates nothing
// before testing - goes red. That is how A263 reached CI. This fixture is the smallest version of it: a stub generator
// that appends to a tracked file must fail the gate and be named, and a generator that changes nothing must pass.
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
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'gate-fixture', private: true, scripts: { validate: 'node -e "console.log(\'validate: PASS\')"', typecheck: 'node -e "0"' } }, null, 1));
  fs.writeFileSync(path.join(dir, 'tests', 'a.test.mjs'), "import test from 'node:test';\ntest('a passes', () => {});\n");
  fs.writeFileSync(path.join(dir, 'llms-full.txt'), 'generated\n');
  for (const a of [['init', '-q'], ['config', 'user.email', 'fixture@example.invalid'], ['config', 'user.name', 'fixture'], ['add', '-A'], ['commit', '-qm', 'fixture']]) sh(dir, 'git', a);
  return { dir, ledger: path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'gate-tree-clean-out-')), 'ledger.json') };
};
const gate = ({ dir, ledger }) => sh(dir, process.execPath, ['tools/repo-gate.mjs'], { GATE_LEDGER: ledger });

test('a generator that leaves a tracked file changed fails the gate and names the file', () => {
  const f = fixture("import fs from 'node:fs'; fs.appendFileSync('llms-full.txt', 'generated'); console.log('llms built');" + '\n');
  const r = gate(f);
  assert.equal(r.status, 1, r.stderr);
  assert.match(r.stderr, /tree-clean: FAIL/);
  assert.match(r.stderr, /llms-full\.txt/);
  // and it stops there rather than running the suite against the regenerated file
  assert.doesNotMatch(r.stderr, /test-1: PASS/, r.stderr);
});

test('a generator that changes nothing passes, and the run goes on', () => {
  const f = fixture("console.log('llms built');\n");
  const r = gate(f);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /tree-clean: PASS/);
  assert.match(r.stderr, /test-1: PASS/);
});

// The case that broke it, and the one that matters: tools/push.sh runs `git add -A` and then this gate, so everything
// being pushed is staged when tree-clean looks. A staged change the generators do not touch must pass (C305).
test('a staged change plus a generator that changes nothing passes: the push path', () => {
  const f = fixture("console.log('llms built');\n");
  fs.appendFileSync(path.join(f.dir, 'llms-full.txt'), 'caller edit\n');
  sh(f.dir, 'git', ['add', '-A']);
  const r = gate(f);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stderr, /tree-clean: PASS/);
});

test('a staged change the generator also rewrites still fails, and the path is named', () => {
  const f = fixture("import fs from 'node:fs'; fs.appendFileSync('llms-full.txt', 'generated'); console.log('llms built');" + '\n');
  fs.appendFileSync(path.join(f.dir, 'llms-full.txt'), 'caller edit\n');
  sh(f.dir, 'git', ['add', '-A']);
  const r = gate(f);
  assert.equal(r.status, 1, r.stderr);
  assert.match(r.stderr, /tree-clean: FAIL/);
  assert.match(r.stderr, /llms-full\.txt/);
});
