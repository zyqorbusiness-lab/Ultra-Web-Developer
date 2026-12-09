import test from 'node:test';
import assert from 'node:assert';
import { mkdtempSync, mkdirSync, writeFileSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const TOOL = fileURLToPath(new URL('../tools/measure-bundle.mjs', import.meta.url));

// The tool must resolve its dependency check against its own repo root (the
// parent of its tools/ folder), not the caller's working directory. Run a
// copy of the tool from <tmp>/tools/ so the result does not depend on whether
// esbuild/three happen to be installed in this checkout: the copy's root has
// no node_modules, and a foreign CWD faking the dependencies must not make it
// proceed. Expected: clean exit 2 with the "run first" message, either way.
test('dependency check anchors to the tool root, not the CWD', () => {
  const d = mkdtempSync(join(tmpdir(), 'mb-'));
  mkdirSync(join(d, 'tools'), { recursive: true });
  cpSync(TOOL, join(d, 'tools/measure-bundle.mjs'));
  const cwd = mkdtempSync(join(tmpdir(), 'mb-cwd-'));
  mkdirSync(join(cwd, 'node_modules/esbuild'), { recursive: true });
  mkdirSync(join(cwd, 'node_modules/three/build'), { recursive: true });
  writeFileSync(join(cwd, 'node_modules/three/build/three.module.js'), 'export {}\n');
  const r = spawnSync('node', [join(d, 'tools/measure-bundle.mjs')], { cwd, encoding: 'utf8' });
  assert.equal(r.status, 2, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /run first: npm i --no-save esbuild three@0\.187\.0/);
});
