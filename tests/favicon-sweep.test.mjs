// Every full HTML page (has a <head>) in examples, components, showcase, starters and demos
// declares a favicon link, so none logs a 404 for /favicon.ico on a plain static server.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
// .build is the ship gate's output folder (its report, QA screenshots and receipts); git ignores it, so a
// generated report.html must not be read as a page anyone ships. A fresh clone has none, which is why this
// only ever went red on a working tree where the gate had been run.
const SKIP = new Set(['.git', 'node_modules', 'court', '.build']);
export function scan(dir, base = dir) {
  const missing = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (SKIP.has(e.name)) continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) { walk(p); continue; }
      if (!e.name.endsWith('.html')) continue;
      const rel = path.relative(base, p);
      if (/qa-harness\/example\/report/.test(rel)) continue; // generated reports, not served pages
      const t = fs.readFileSync(p, 'utf8');
      if (/<head[\s>]/i.test(t) && !/rel=["']?(shortcut )?icon/i.test(t)) missing.push(rel);
    }
  })(dir);
  return missing;
}
test('every full html page declares a favicon link', () => assert.deepEqual(scan(root), []));
test('the sweep reads a page that ships and skips the gate\'s build output', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'favicon-sweep-'));
  const page = (extra) => `<!doctype html><html><head>${extra}</head><body>ok</body></html>`;
  fs.mkdirSync(path.join(tmp, 'showcase/site/.build/qa-report'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'showcase/site/index.html'), page('<link rel="icon" href="favicon.svg">'));
  fs.writeFileSync(path.join(tmp, 'showcase/site/.build/qa-report/report.html'), page(''));
  assert.deepEqual(scan(tmp), [], 'build output must not be read as a shipped page');
  fs.writeFileSync(path.join(tmp, 'showcase/site/about.html'), page(''));
  assert.deepEqual(scan(tmp), ['showcase/site/about.html'], 'a shipped page without a favicon must still fail');
});
