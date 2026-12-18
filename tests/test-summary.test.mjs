import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTestSummary } from '../tools/test-summary.mjs';

// A320: the gate parsed only TAP summaries, so Node 24's spec reporter made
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
