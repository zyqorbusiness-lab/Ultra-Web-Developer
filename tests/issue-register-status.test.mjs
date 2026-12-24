// A register entry that carries two status lines reads as whichever comes first, and one that carries none reads as
// nothing at all. Both happened: R-09 had an OPEN line above its FIXED line after two passes touched it, R-21 had
// PARTIALLY FIXED above FIXED, and R-28 kept its status under another key ("Status of the measurements themselves")
// beside no canonical one. So the count matches any bold Status key, not only `Status:` - a check that misses the
// shape it was written for is worse than no check, and the court proved that by injecting the variant and staying green.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOC = readFileSync(join(ROOT, 'docs', 'ISSUE-REGISTER.md'), 'utf8');

// Any line that opens with a bold Status key counts: `- **Status: FIXED ...`, `- **Status of the measurements: NOT RUN.**`,
// `- **Status (24 Dec): ...`. The key is the words up to the first colon, with no other bold marker inside it.
const STATUS_KEY = /^- \*\*Status\b[^*]*:/;

function parseEntries(doc) {
  const out = [];
  let cur = null;
  for (const line of doc.split('\n')) {
    if (/^## R-\d+/.test(line)) { if (cur) out.push(cur); cur = { head: line.slice(3), statuses: [] }; }
    else if (cur && STATUS_KEY.test(line)) cur.statuses.push(line);
  }
  if (cur) out.push(cur);
  return out;
}

const entries = parseEntries(DOC);

test('R-09/R-21/R-28: every register entry carries exactly one Status line, under any Status key', () => {
  const none = entries.filter((e) => e.statuses.length === 0).map((e) => e.head.split(' ')[0]);
  const many = entries.filter((e) => e.statuses.length > 1).map((e) => `${e.head.split(' ')[0]} (${e.statuses.length})`);
  assert.deepEqual(many, [], 'an entry with two status lines reads as whichever comes first');
  assert.deepEqual(none, [], 'an entry with no status line reads as nothing rather than as open');
  assert.ok(entries.length > 40, `only ${entries.length} entries parsed, the split is probably wrong`);
});

test('R-28: a status under a variant key is counted, so it cannot hide beside a canonical one', () => {
  // The exact shape the court injected: a real status line plus a variant key underneath it. The old pattern matched
  // only `- **Status:` and saw one line; this one sees two and fails, which is the whole point of the check.
  const injected = [
    '## R-99 — fixture',
    '',
    '- **Status: FIXED (24 Dec 2026).** the canonical line',
    '- **Status of the measurements: NOT RUN.** the variant that used to be invisible',
    '',
  ].join('\n');
  const parsed = parseEntries(injected);
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].statuses.length, 2, 'both lines are status lines');
  assert.deepEqual(entries.filter((e) => e.statuses.length !== 1), []);
});

test('R-09/R-21/R-28: the canonical Status line names a state, not a paragraph', () => {
  const STATES = /^- \*\*Status:?\s+(FIXED|OPEN|PARTIALLY FIXED|RECORDED|PARKED|SHIPPED|SUPERSEDED|REQUIRES OWNER ACTION)/;
  const bad = entries.filter((e) => !STATES.test(e.statuses[0] || '')).map((e) => e.head.split(' ')[0]);
  assert.deepEqual(bad, [], 'the first status line of every entry starts with one of the known states');
  // A variant key alone is not a canonical status: it has to be fixed into one.
  const onlyVariant = parseEntries('## R-99 — fixture\n\n- **Status of the measurements: NOT RUN.** nothing else\n');
  assert.equal(onlyVariant[0].statuses.length, 1);
  assert.equal(STATES.test(onlyVariant[0].statuses[0]), false, 'a variant key is caught by the state check');
});
