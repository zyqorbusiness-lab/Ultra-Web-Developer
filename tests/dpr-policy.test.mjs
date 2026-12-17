// Phase 7 item 7 asks for adaptive DPR "based on measured device capability". The scene had a static cap, so the
// decision now lives in one pure function and this tests the decisions a device would drive it through - slow, fast,
// and the case that matters most, a single fast frame, which must not raise the ratio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { nextDpr, STEPS } from '../showcase/humdinger/js/dpr-policy.js';

test('a sustained slow run steps the ratio down, and keeps stepping until the floor', () => {
  let s = { dpr: 2, good: 0 };
  const seen = [];
  for (let i = 0; i < 24; i++) { s = nextDpr(s, 200); seen.push(s.dpr); }
  assert.equal(seen[0], 2, 'one slow frame does not move it');
  assert.equal(seen[1], 2, 'nor two');
  assert.equal(seen[2], 1.75, 'the third consecutive miss steps down');
  assert.equal(seen[seen.length - 1], 1, 'and it stops at the floor');
  assert.ok(seen.every((v) => STEPS.includes(v)), 'every step is one of the declared steps');
});

test('it cannot flap: an up step needs a dwell since the last change', () => {
  // Down to 1.5, then a long run of fast frames. The up step may only happen once the dwell has elapsed, so the
  // shortest flap period is dwell + goodNeeded frames rather than one frame.
  let s = { dpr: 1.75, good: 0 };
  for (let i = 0; i < 3; i++) s = nextDpr(s, 200);          // 1.5
  assert.equal(s.dpr, 1.5);
  let ups = 0, frames = 0;
  for (; frames < 400; frames++) { const before = s.dpr; s = nextDpr(s, 8); if (s.dpr !== before) ups++; }
  assert.equal(ups, 2, 'it climbs 1.5 -> 1.75 -> 2 over 400 fast frames, not on every frame');
  assert.equal(s.dpr, 2);
});

test('one fast frame does not raise the ratio', () => {
  const s = nextDpr({ dpr: 1.25, good: 0, dwell: 500 }, 8);
  assert.equal(s.dpr, 1.25);
  assert.equal(s.changed, false);
  assert.equal(s.good, 1);
});

test('a sustained fast run steps the ratio up, and the ceiling holds', () => {
  let s = { dpr: 1.25, good: 0, dwell: 500 };
  for (let i = 0; i < 90; i++) s = nextDpr(s, 8);
  assert.equal(s.dpr, 1.5);
  let t = { dpr: 2, good: 0, dwell: 500 };
  for (let i = 0; i < 200; i++) t = nextDpr(t, 8);
  assert.equal(t.dpr, 2, 'never above the ceiling');
});

test('a frame inside the budget band holds, and resets the good streak', () => {
  const s = nextDpr({ dpr: 1.5, good: 50, dwell: 500 }, 22);
  assert.equal(s.dpr, 1.5);
  assert.equal(s.good, 0);
  assert.equal(s.changed, false);
});

test('the phone floor is honoured when it is passed in', () => {
  let s = { dpr: 1.25, good: 0 };
  for (let i = 0; i < 40; i++) s = nextDpr(s, 200, { floor: 1.25 });
  assert.equal(s.dpr, 1.25);
});
