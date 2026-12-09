import test from 'node:test';
import assert from 'node:assert';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const TOOL = fileURLToPath(new URL('../tools/measure-bundle.mjs', import.meta.url));

// The tool must resolve its dependency check against the repo root, not the
// caller's working directory. A foreign CWD that fakes the dependencies must
// not make the tool proceed; the repo root has no esbuild/three installed, so
// the expected outcome is the clean exit-2 "run first" message.
test('dependency check anchors to the repo root, not the CWD', () => {
  const d = mkdtempSync(join(tmpdir(), 'mb-'));
  mkdirSync(join(d, 'node_modules/esbuild'), { recursive: true });
  mkdirSync(join(d, 'node_modules/three/build'), { recursive: true });
  writeFileSync(join(d, 'node_modules/three/build/three.module.js'), 'export {}\n');
  const r = spawnSync('node', [TOOL], { cwd: d, encoding: 'utf8' });
  assert.equal(r.status, 2, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /run first: npm i --no-save esbuild three@0\.187\.0/);
});
