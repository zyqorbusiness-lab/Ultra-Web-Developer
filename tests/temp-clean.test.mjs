// The suite creates a temp directory per test and, before this, removed none of them: a full run left thousands behind
// and eventually the machine ran out of inodes, which then looked like an unrelated random test failure. The fix is a
// preload (tests/_tmp-clean.mjs) rather than 184 call sites, so what these tests assert is that the preload is actually
// wired in and that a process which throws still leaves nothing behind - the two ways a monkey-patch fails silently.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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

test('the preload is wired into both ways the suite is run', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  assert.match(pkg.scripts.test, /--import \.\/tests\/_tmp-clean\.mjs/, 'npm test must load the preload');
  const gate = readFileSync(join(ROOT, 'tools/repo-gate.mjs'), 'utf8');
  assert.match(gate, /_tmp-clean\.mjs/, 'the gate runs shards itself, so it needs the preload too');
  const ci = readFileSync(join(ROOT, '.github/workflows/ci.yml'), 'utf8');
  assert.match(ci, /npm test/, 'CI runs npm test, which is where the preload reaches CI');
});
