// R-10: the route-cost figures in docs/ENFORCEMENT.md were hand-typed on 9 Dec 2026 and the skills kept changing
// under them, so the table measured a tree that no longer existed. tools/route-cost.mjs measures the tree; this
// test recomputes and fails when the paragraph and the skills disagree, with the fix in the message.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { allRouteCosts } from '../tools/route-cost.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const num = (n) => n.toLocaleString('en-US');

test('the ENFORCEMENT route-cost paragraph matches the tree', () => {
  const doc = fs.readFileSync(path.join(ROOT, 'docs/ENFORCEMENT.md'), 'utf8');
  const stale = [];
  for (const c of allRouteCosts()) {
    const claim = `${c.tier} ${num(c.lines)} lines, ${num(c.characters)} characters (about ${num(c.tokens)} tokens`;
    if (!doc.includes(claim)) stale.push(`${c.tier}: doc does not carry "${claim}"`);
  }
  assert.deepEqual(stale, [], 'route-cost figures drifted from the tree; run `node tools/route-cost.mjs` and update docs/ENFORCEMENT.md:\n' + stale.join('\n'));
});
