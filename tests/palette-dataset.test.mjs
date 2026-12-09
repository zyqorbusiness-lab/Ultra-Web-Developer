import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const S = join(ROOT, 'skills/colour-systems/scripts');
const data = JSON.parse(readFileSync(join(ROOT, 'skills/colour-systems/examples/combinations.json'), 'utf8'));
const md = readFileSync(join(ROOT, 'skills/colour-systems/examples/combinations.md'), 'utf8');
const node = (f, args) => spawnSync(process.execPath, [join(S, f), ...args], { encoding: 'utf8' });

test('every dataset palette passes palette.mjs --check (exit 0)', () => {
  assert.ok(data.length >= 7);
  for (const p of data) { const r = node('palette.mjs', ['--check', `${p.canvas},${p.ink},${p.accent}`]); assert.equal(r.status, 0, `${p.name}: ${r.stdout}`); }
});
test('the JSON dataset and the markdown table list the same names and colours', () => {
  for (const p of data) for (const v of [p.name, p.canvas, p.ink, p.accent]) assert.ok(md.includes(v), `${v} missing from combinations.md`);
  assert.equal((md.match(/^\| \d \|/gm) || []).length, data.length);
});
test('palette-search finds by word and by mode, and exits 1 with a hint when nothing matches', () => {
  assert.match(node('palette-search.mjs', ['bars']).stdout, /Cellar Vault/);
  assert.equal(node('palette-search.mjs', ['--mode', 'light']).stdout.trim().split('\n').length, data.filter((p) => p.mode === 'light').length);
  const none = node('palette-search.mjs', ['zzzz']); assert.equal(none.status, 1); assert.match(none.stdout, /palette\.mjs --seed/);
});
