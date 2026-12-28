// A check that runs and finds nothing looks exactly like a check that passed (R-371 printed PASS on zero section-level
// declarations for weeks). These hold the rule that fixes it: every checker says what it read, a zero is a failure unless
// the author states it expected none, and the reason comes from a short vocabulary so the log stays countable.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inputsLine, reportInputs, WHY, PASSES_ON_ZERO } from '../tools/input-count.mjs';

test('the line says what was read, in the singular when there is one of it', () => {
  assert.equal(inputsLine({ what: 'file', n: 1 }), 'inputs: 1 file');
  assert.equal(inputsLine({ what: 'file', n: 0, why: 'none by design' }), 'inputs: 0 files - none by design');
  assert.equal(inputsLine({ what: 'source', n: 8 }), 'inputs: 8 sources');
});

test('a zero with no reason is refused rather than printed as a pass', () => {
  assert.throws(() => inputsLine({ what: 'page', n: 0 }), /no reason/);
});

test('a reason outside the vocabulary is refused, so the log cannot drift into four spellings of one fact', () => {
  assert.throws(() => inputsLine({ what: 'page', n: 0, why: 'nothing here' }), /not one of the reasons/);
  assert.deepEqual(Object.keys(WHY), ['no html', 'no files', 'no playwright', 'no url', 'no pages', 'none by design']);
});

test('zero with "no html" prints the sentence and fails, because nothing to read is not a pass', () => {
  const lines = [];
  let code = null;
  const r = reportInputs({ what: 'page', n: 0, why: 'no html', log: (l) => lines.push(l), exit: (c) => { code = c; } });
  assert.equal(r.exits, true);
  assert.equal(code, 2);
  assert.deepEqual(lines, ['inputs: 0 pages - no html']);
});

test('zero with "none by design" is the one zero that passes, and it still says so', () => {
  const lines = [];
  let code = null;
  const r = reportInputs({ what: 'page', n: 0, why: PASSES_ON_ZERO, log: (l) => lines.push(l), exit: (c) => { code = c; } });
  assert.equal(r.exits, false);
  assert.equal(code, null);
  assert.deepEqual(lines, ['inputs: 0 pages - none by design']);
});

test('a count that is not a number is refused instead of becoming a silent zero', () => {
  assert.throws(() => inputsLine({ what: 'file', n: Number.NaN }), /needs a count/);
  assert.throws(() => inputsLine({ what: 'file', n: -1 }), /needs a count/);
});
