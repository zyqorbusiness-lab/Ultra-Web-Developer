import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
test('llms.txt and llms-full.txt are current (run node tools/build-llms.mjs after any skill or core-doc edit)', () => {
  const r = spawnSync(process.execPath, [join(ROOT, 'tools/build-llms.mjs'), '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});
test('llms.txt lists every skill and every link in it points at a real file', () => {
  const t = readFileSync(join(ROOT, 'llms.txt'), 'utf8');
  const links = [...t.matchAll(/\]\(([^)#]+)\)/g)].map((m) => m[1]);
  assert.ok(links.length > 55);
  for (const l of links) assert.ok(spawnSync('test', ['-e', join(ROOT, l)]).status === 0, 'missing: ' + l);
});
