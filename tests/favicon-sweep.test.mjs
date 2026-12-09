// Every full HTML page (has a <head>) in examples, components, showcase, starters and demos
// declares a favicon link, so none logs a 404 for /favicon.ico on a plain static server.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const SKIP = new Set(['.git', 'node_modules', 'court']);
const missing = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!e.name.endsWith('.html')) continue;
    const rel = path.relative(root, p);
    if (/qa-harness\/example\/report/.test(rel)) continue; // generated reports, not served pages
    const t = fs.readFileSync(p, 'utf8');
    if (/<head[\s>]/i.test(t) && !/rel=["']?(shortcut )?icon/i.test(t)) missing.push(rel);
  }
})(root);
test('every full html page declares a favicon link', () => assert.deepEqual(missing, []));
