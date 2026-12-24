// A register entry that carries two status lines reads as whichever comes first, and one that carries none reads as
// nothing at all. Both happened: R-09 had an OPEN line above its FIXED line after two passes touched it, R-21 had
// PARTIALLY FIXED above FIXED, and R-28 kept its status under another key. This is the check that catches that shape.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOC = readFileSync(join(ROOT, 'docs', 'ISSUE-REGISTER.md'), 'utf8');

const entries = (() => {
  const out = [];
  let cur = null;
  for (const line of DOC.split('\n')) {
    if (/^## R-\d+/.test(line)) { if (cur) out.push(cur); cur = { head: line.slice(3), statuses: [] }; }
    else if (cur && /^- \*\*Status:/.test(line)) cur.statuses.push(line);
  }
  if (cur) out.push(cur);
  return out;
})();

test('R-09/R-21/R-28: every register entry carries exactly one Status line', () => {
  const none = entries.filter((e) => e.statuses.length === 0).map((e) => e.head.split(' ')[0]);
  const many = entries.filter((e) => e.statuses.length > 1).map((e) => `${e.head.split(' ')[0]} (${e.statuses.length})`);
  assert.deepEqual(many, [], 'an entry with two status lines reads as whichever comes first');
  assert.deepEqual(none, [], 'an entry with no status line reads as nothing rather than as open');
  assert.ok(entries.length > 40, `only ${entries.length} entries parsed, the split is probably wrong`);
});

test('R-09/R-21/R-28: a status line names a state, not a paragraph', () => {
  const STATES = /^- \*\*Status:?\s+(FIXED|OPEN|PARTIALLY FIXED|RECORDED|PARKED|SHIPPED|SUPERSEDED|REQUIRES OWNER ACTION)/;
  const bad = entries.filter((e) => !STATES.test(e.statuses[0] || '')).map((e) => e.head.split(' ')[0]);
  assert.deepEqual(bad, [], 'every status line starts with one of the known states, so it can be counted');
});
