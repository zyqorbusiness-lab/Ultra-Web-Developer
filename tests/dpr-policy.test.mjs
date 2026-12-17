// Phase 7 item 7 asks for adaptive DPR "based on measured device capability". The scene had a static cap, so the
// decision now lives in one pure function and this tests the decisions a device would drive it through - slow, fast,
// and the case that matters most, a single fast frame, which must not raise the ratio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { nextDpr, STEPS } from '../showcase/humdinger/js/dpr-policy.js';

test('a slow frame steps the ratio down, and keeps stepping until the floor', () => {
  let s = { dpr: 2, good: 0 };
  const seen = [];
  for (let i = 0; i < 6; i++) { s = nextDpr(s, 200); seen.push(s.dpr); }
  assert.deepEqual(seen.slice(0, 4), [1.75, 1.5, 1.25, 1]);
  assert.equal(seen[5], 1, 'it stops at the floor and stays there');
  assert.ok(seen.every((v) => STEPS.includes(v)), 'every step is one of the declared steps');
});

test('one fast frame does not raise the ratio', () => {
  const s = nextDpr({ dpr: 1.25, good: 0 }, 8);
  assert.equal(s.dpr, 1.25);
  assert.equal(s.changed, false);
  assert.equal(s.good, 1);
});

test('a sustained fast run steps the ratio up, and the ceiling holds', () => {
  let s = { dpr: 1.25, good: 0 };
  for (let i = 0; i < 90; i++) s = nextDpr(s, 8);
  assert.equal(s.dpr, 1.5);
  let t = { dpr: 2, good: 0 };
  for (let i = 0; i < 200; i++) t = nextDpr(t, 8);
  assert.equal(t.dpr, 2, 'never above the ceiling');
});

test('a frame inside the budget band holds, and resets the good streak', () => {
  const s = nextDpr({ dpr: 1.5, good: 50 }, 22);
  assert.equal(s.dpr, 1.5);
  assert.equal(s.good, 0);
  assert.equal(s.changed, false);
});

test('the phone floor is honoured when it is passed in', () => {
  let s = { dpr: 1.25, good: 0 };
  for (let i = 0; i < 8; i++) s = nextDpr(s, 200, { floor: 1.25 });
  assert.equal(s.dpr, 1.25);
});
