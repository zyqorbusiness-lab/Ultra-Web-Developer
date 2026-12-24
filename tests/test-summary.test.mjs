import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTestSummary } from '../tools/test-summary.mjs';

// A303: the gate parsed only TAP summaries, so Node 24's spec reporter made
// every shard NaN and a green suite failed the gate.
test('parses the TAP summary shape', () => {
  const out = 'ok 1 - x\n# tests 43\n# pass 43\n# fail 0\n# skipped 0\n';
  assert.deepEqual(parseTestSummary(out), { tests: 43, pass: 43, fail: 0, skipped: 0 });
});

test('parses the spec summary shape', () => {
  const out = '✔ x\nℹ tests 43\nℹ suites 0\nℹ pass 42\nℹ fail 0\nℹ cancelled 0\nℹ skipped 1\nℹ todo 0\n';
  assert.deepEqual(parseTestSummary(out), { tests: 43, pass: 42, fail: 0, skipped: 1 });
});

test('no summary is NaN, never zero', () => {
  const s = parseTestSummary('the process died before printing anything');
  assert.ok(Number.isNaN(s.tests) && Number.isNaN(s.fail) && Number.isNaN(s.skipped));
});

// R-25: a green shard that says it did not check something must reach the gate's own output.
import { parseNotRun } from '../tools/test-summary.mjs';

test("R-25: NOTRUN lines are pulled out of a shard's output, deduped, and nothing else is", () => {
  const out = [
    '# tests 5',
    '# pass 5',
    '# fail 0',
    '# NOTRUN: remote previews not checked - https://example.invalid/a.webp: ENOTFOUND. Re-run: node --test tests/component-previews.test.mjs',
    'ok 1 - something',
    '# NOTRUN: remote previews not checked - https://example.invalid/a.webp: ENOTFOUND. Re-run: node --test tests/component-previews.test.mjs',
  ].join('\n');
  const lines = parseNotRun(out);
  assert.equal(lines.length, 1, 'the same NOTRUN twice is one line');
  assert.match(lines[0], /^remote previews not checked/);
  assert.match(lines[0], /example\.invalid\/a\.webp/);
  assert.deepEqual(parseNotRun(''), []);
  assert.deepEqual(parseNotRun('# pass 5\n# fail 0'), [], 'a clean shard adds nothing');
});

test('R-25: the escaped shape is the same line, and is counted', () => {
  // Node escapes the leading hash, so the same diagnostic arrives as `# \# NOTRUN: ...`. A parser that matches only the
  // first shape counts nothing, the gate goes green, and a test that said it checked nothing is invisible - the exact
  // hiding route this rule exists to close.
  assert.deepEqual(parseNotRun('# \\# NOTRUN: remote previews not checked - https://example.invalid/a.webp: ENOTFOUND'), [
    'remote previews not checked - https://example.invalid/a.webp: ENOTFOUND',
  ]);
  assert.deepEqual(parseNotRun('# NOTRUN: plain'), ['plain'], 'the unescaped shape still matches');
  assert.equal(parseNotRun(['# NOTRUN: one', '# \\# NOTRUN: two'].join('\n')).length, 2, 'both shapes count');
  assert.deepEqual(parseNotRun('# \\# NOT RUN: not this'), [], 'only the NOTRUN key counts');
});
