// The suite creates a temp directory per test and, before this, removed none of them: a full run left thousands behind
// and eventually the machine ran out of inodes, which then looked like an unrelated random test failure. The fix is a
// preload (tests/_tmp-clean.mjs) rather than 184 call sites, so what these tests assert is that the preload is actually
// wired in and that a process which throws still leaves nothing behind - the two ways a monkey-patch fails silently.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const PRELOAD = join(ROOT, 'tests/_tmp-clean.mjs');

// A child spawned from inside `node --test` inherits NODE_TEST_CONTEXT, which changes how it reports and makes it exit 0
// even when its own file failed. Dropping it is what makes these children behave like a real test run.
const childEnv = (tmpRoot) => {
  const env = { ...process.env, TMPDIR: tmpRoot };
  delete env.NODE_TEST_CONTEXT;
  return env;
};

test('a test process that throws still removes the temp directories it made', () => {
  const root = mkdtempSync(join(tmpdir(), 'tempclean-root-'));
  const script = mkdtempSync(join(tmpdir(), 'tempclean-script-'));
  try {
    const child = join(script, 'child.mjs');
    writeFileSync(child, [
      "import { mkdtempSync } from 'node:fs';",
      "import { join } from 'node:path';",
      "import { tmpdir } from 'node:os';",
      "const d = mkdtempSync(join(tmpdir(), 'tempclean-probe-'));",
      "console.log('made ' + d);",
      "throw new Error('boom');",
      '',
    ].join('\n'));
    const r = spawnSync(process.execPath, ['--import', PRELOAD, child], {
      encoding: 'utf8', env: childEnv(root),
    });
    assert.match(r.stdout, /made /, 'the child should have created a temp directory');
    assert.notEqual(r.status, 0, 'the child threw, so it should exit non-zero');
    assert.match(r.stderr, /boom/, 'the child should have failed on the thrown error, not on the preload');
    assert.deepEqual(readdirSync(root), [], 'the temp root should be empty after the child exits');
  } finally {
    rmSync(root, { recursive: true, force: true });
    rmSync(script, { recursive: true, force: true });
  }
});

test('a describe-level hook that throws still leaves nothing behind', () => {
  const root = mkdtempSync(join(tmpdir(), 'tempclean-hookroot-'));
  const script = mkdtempSync(join(tmpdir(), 'tempclean-hookscript-'));
  try {
    const child = join(script, 'hook.test.mjs');
    writeFileSync(child, [
      "import { test, before } from 'node:test';",
      "import { mkdtempSync } from 'node:fs';",
      "import { join } from 'node:path';",
      "import { tmpdir } from 'node:os';",
      "before(() => {",
      "  mkdtempSync(join(tmpdir(), 'tempclean-hook-'));",
      "  throw new Error('hook boom');",
      "});",
      "test('never runs', () => {});",
      '',
    ].join('\n'));
    const r = spawnSync(process.execPath, ['--import', PRELOAD, '--test', child], {
      encoding: 'utf8', env: childEnv(root),
    });
    assert.notEqual(r.status, 0, 'the hook threw, so the child should exit non-zero');
    assert.match(r.stderr + r.stdout, /hook boom/, 'the child should have failed on the hook');
    assert.deepEqual(readdirSync(root), [], 'a throw in a before() hook must not skip the cleanup');
  } finally {
    rmSync(root, { recursive: true, force: true });
    rmSync(script, { recursive: true, force: true });
  }
});

test('a child spawned by a test inherits the preload through NODE_OPTIONS', () => {
  const root = mkdtempSync(join(tmpdir(), 'tempclean-inherit-'));
  const script = mkdtempSync(join(tmpdir(), 'tempclean-inheritscript-'));
  try {
    const grandchild = join(script, 'grandchild.mjs');
    writeFileSync(grandchild, [
      "import { mkdtempSync } from 'node:fs';",
      "import { join } from 'node:path';",
      "import { tmpdir } from 'node:os';",
      "console.log('made ' + mkdtempSync(join(tmpdir(), 'tempclean-grandchild-')));",
      '',
    ].join('\n'));
    const child = join(script, 'child.mjs');
    writeFileSync(child, [
      "import { spawnSync } from 'node:child_process';",
      `const r = spawnSync(process.execPath, [${JSON.stringify(grandchild)}], { encoding: 'utf8' });`,
      "console.log('nodeOptions ' + (process.env.NODE_OPTIONS || ''));",
      "console.log(r.stdout.trim());",
      "if (r.status !== 0) { console.error(r.stderr); process.exit(1); }",
      '',
    ].join('\n'));
    const r = spawnSync(process.execPath, ['--import', PRELOAD, child], { encoding: 'utf8', env: childEnv(root) });
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /nodeOptions .*_tmp-clean/, 'the preload must put itself in NODE_OPTIONS, or children are not covered');
    assert.match(r.stdout, /made /, 'the grandchild should have created a temp directory');
    assert.deepEqual(readdirSync(root), [], 'a grandchild that mkdtemps must not leave its directory behind');
  } finally {
    rmSync(root, { recursive: true, force: true });
    rmSync(script, { recursive: true, force: true });
  }
});

// The gate's own assertion, from the caller's side: a fixture repo whose single test leaves a directory in the temp root.
// If the gate cannot see that, then "a full run leaves /tmp as it found it" is a claim with nothing behind it.
test('the gate fails a shard that leaves a temp directory behind', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tempclean-gate-'));
  const ledger = join(mkdtempSync(join(tmpdir(), 'tempclean-gateledger-')), 'ledger.json');
  try {
    const root = dirname(dirname(fileURLToPath(import.meta.url)));
    const cp = (from, to) => writeFileSync(join(dir, to), readFileSync(join(root, from)));
    for (const d of ['tools', 'tests']) mkdirSync(join(dir, d), { recursive: true });
    cp('tools/repo-gate.mjs', 'tools/repo-gate.mjs');
    cp('tools/claim-range.mjs', 'tools/claim-range.mjs');
    cp('tools/shard-plan.mjs', 'tools/shard-plan.mjs');
    cp('tools/branch-base.mjs', 'tools/branch-base.mjs');
    cp('tools/test-summary.mjs', 'tools/test-summary.mjs');
    cp('tools/cross-platform.mjs', 'tools/cross-platform.mjs');
    cp('tests/_tmp-clean.mjs', 'tests/_tmp-clean.mjs');
    writeFileSync(join(dir, 'tools/build-llms.mjs'), "console.log('llms built');\n");
    writeFileSync(join(dir, 'tools/changelog-claim.mjs'), "console.log('changelog-claim: PASS (0 bullets)');\n");
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'fixture', private: true, scripts: { validate: "node -e \"console.log('validate: PASS')\"", typecheck: 'node -e "0"' } }));
    writeFileSync(join(dir, 'README.md'), '# fixture\n');
    writeFileSync(join(dir, 'llms-full.txt'), 'generated\n');
    // A test that leaves something in the temp root on purpose: this is the leak the gate has to name.
    writeFileSync(join(dir, 'tests', 'a.test.mjs'), [
      "import test from 'node:test';",
      "import { mkdirSync } from 'node:fs';",
      "import { join } from 'node:path';",
      "test('leaves directories behind', () => { for (let i = 0; i < 7; i++) mkdirSync(join(process.env.TMPDIR, `left-behind-${i}`)); });",
      '',
    ].join('\n'));
    const git = (args) => spawnSync('git', args, { cwd: dir, encoding: 'utf8' });
    git(['init', '-q']); git(['config', 'user.email', 'fixture@example.invalid']); git(['config', 'user.name', 'fixture']);
    git(['add', '-A']); git(['commit', '-qm', 'fixture']);
    // R-372: the gate refuses a branch that does not contain its base, so the fixture carries one.
    git(['update-ref', 'refs/remotes/origin/main', 'HEAD']);
    const env = { ...process.env, GATE_LEDGER: ledger };
    delete env.NODE_TEST_CONTEXT; delete env.NODE_OPTIONS;
    const r = spawnSync(process.execPath, ['tools/repo-gate.mjs'], { cwd: dir, encoding: 'utf8', env });
    assert.notEqual(r.status, 0, 'the gate must fail when a shard leaves a directory behind');
    // The count and the names, and the names it did not print: a list that stops at five without saying so is a line that
    // reads complete and is not (R-406's shape, on a different line).
    assert.match(r.stderr, /LEFT 7 temp directories behind: left-behind-0, left-behind-1, left-behind-2, left-behind-3, left-behind-4 \(and 2 more\)/, 'the gate must name the count, the names it printed and how many it did not');
  } finally {
    rmSync(dir, { recursive: true, force: true });
    rmSync(dirname(ledger), { recursive: true, force: true });
  }
});

test('the preload is wired into both ways the suite is run', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  assert.match(pkg.scripts.test, /--import \.\/tests\/_tmp-clean\.mjs/, 'npm test must load the preload');
  const gate = readFileSync(join(ROOT, 'tools/repo-gate.mjs'), 'utf8');
  assert.match(gate, /_tmp-clean\.mjs/, 'the gate runs shards itself, so it needs the preload too');
  // CI runs the suite through tools/test-strict.mjs so a skip fails the job (R-06); the preload still reaches CI because
  // that wrapper runs `npm test` itself, which is asserted here rather than assumed.
  const ci = readFileSync(join(ROOT, '.github/workflows/ci.yml'), 'utf8');
  assert.match(ci, /node tools\/test-strict\.mjs/, 'CI runs the strict wrapper');
  const strict = readFileSync(join(ROOT, 'tools', 'test-strict.mjs'), 'utf8');
  assert.match(strict, /\['npm', 'test'\]/, 'the wrapper runs npm test, which is where the preload reaches CI');
});
