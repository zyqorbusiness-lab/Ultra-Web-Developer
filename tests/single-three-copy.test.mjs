// Only one copy of three.js may live in the repo (vendor/three); examples point their import map at it.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
function walk(d, out = []) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === '.git' || e.name === 'node_modules') continue;
    const p = path.join(d, e.name);
    e.isDirectory() ? walk(p, out) : /^three\.module.*\.js$/.test(e.name) && out.push(path.relative(root, p));
  }
  return out;
}
test('exactly one three.module*.js exists, under vendor/three', () => {
  assert.deepEqual(walk(root), ['vendor/three/three.module.min.js']);
});
test('every import map that names three points at vendor/three', () => {
  const bad = [];
  (function scan(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === '.git' || e.name === 'node_modules' || (e.name === 'court' && d.endsWith('docs'))) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) { scan(p); continue; }
      if (!/\.html$/.test(e.name)) continue;
      const m = fs.readFileSync(p, 'utf8').match(/"three"\s*:\s*"([^"]+)"/);
      if (m && !/vendor\/three\/three\.module\.min\.js$/.test(m[1])) bad.push(path.relative(root, p) + ' -> ' + m[1]);
    }
  })(root);
  assert.deepEqual(bad, []);
});
