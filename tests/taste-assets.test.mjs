// The taste-skill assets keep gradient-clipped type rare and reasoned: exactly the two known blocks
// (giant-type-pass, fx-stat --fade), each carrying its "off by default; cite colour-systems R7" note.
// A new background-clip:text block anywhere in the assets fails this test until it carries the same note.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ASSETS = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'taste-skill', 'assets');
const walk = (d, out = []) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(css|html)$/.test(e.name)) out.push(p);
  }
  return out;
};
const hits = walk(ASSETS).map((f) => [f, readFileSync(f, 'utf8')])
  .filter(([, t]) => /(?<!-webkit-)background-clip\s*:\s*text/.test(t));

test('gradient-clipped type stays at the two reasoned blocks, each citing R7 and off-by-default', () => {
  const total = hits.reduce((n, [, t]) => n + (t.match(/(?<!-webkit-)background-clip\s*:\s*text/g) || []).length, 0);
  assert.equal(total, 2, `expected 2 background-clip:text blocks, files: ${hits.map(([f]) => f).join(', ')}`);
  for (const [f, t] of hits) {
    assert.match(t, /R7/, `${f}: gradient-clipped type without the colour-systems R7 reason`);
    assert.match(t, /off by default/i, `${f}: gradient-clipped type without the off-by-default note`);
  }
});

test('the slop-check counts quoted in UPSTREAM-ASSETS.md are computed, not hardcoded', () => {
  const SLOP = join(ASSETS, '..', '..', 'anti-ui-slop', 'scripts', 'slop-check.mjs');
  const UPSTREAM = join(ASSETS, '..', 'UPSTREAM-ASSETS.md');
  const r = spawnSync(process.execPath, [SLOP, ASSETS, '--json'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  assert.equal(r.status, 0, r.stderr);
  const j = JSON.parse(r.stdout);
  const per = {}; for (const x of j.results) per[x.rule] = (per[x.rule] || 0) + 1;
  const computed = `FAIL ${j.fails}, warn ${j.results.length - j.fails}; ` + Object.entries(per).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${k} ${v}`).join(', ');
  const quoted = (readFileSync(UPSTREAM, 'utf8').match(/Current counts \(computed[^\n]*\): ([^\n]+)/) || [])[1];
  assert.ok(quoted, 'UPSTREAM-ASSETS.md carries a Current counts line');
  assert.equal(quoted.replace(/\.$/, ''), computed);
});
