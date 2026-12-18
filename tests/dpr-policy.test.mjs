// Phase 7 item 7 asks for adaptive DPR "based on measured device capability". The scene had a static cap, so the
// decision now lives in one pure function and this tests the decisions a device would drive it through - slow, fast,
// and the case that matters most, a single fast frame, which must not raise the ratio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { nextDpr, STEPS } from '../showcase/humdinger/js/dpr-policy.js';

test('a sustained slow run steps the ratio down, and keeps stepping until the floor', () => {
  let s = { dpr: 2, good: 0, dwell: 500 };
  const seen = [];
  for (let i = 0; i < 900; i++) { s = nextDpr(s, 200); seen.push(s.dpr); }
  assert.equal(seen[0], 2, 'one slow frame does not move it');
  assert.equal(seen[1], 2, 'nor two');
  assert.equal(seen[2], 1.75, 'the third consecutive miss steps down');
  assert.equal(seen[seen.length - 1], 1, 'and it stops at the floor');
  assert.ok(seen.every((v) => STEPS.includes(v)), 'every step is one of the declared steps');
});

test('it cannot flap: an up step needs a dwell since the last change', () => {
  // Down to 1.5, then a long run of fast frames. The up step may only happen once the dwell has elapsed, so the
  // shortest flap period is dwell + goodNeeded frames rather than one frame.
  let s = { dpr: 1.75, good: 0, dwell: 500 };
  for (let i = 0; i < 3; i++) s = nextDpr(s, 200);          // 1.5
  assert.equal(s.dpr, 1.5);
  let ups = 0;
  for (let frames = 0; frames < 400; frames++) { const before = s.dpr; s = nextDpr(s, 8); if (s.dpr !== before) ups++; }
  assert.ok(ups <= 2, `it climbs at most twice over 400 fast frames, got ${ups}`);
  assert.ok(s.dpr > 1.5, 'and it did climb');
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

// C316: a move that does not move must not report changed, because the caller pays for changed with a full renderer
// resize. At both ends the clamped target equals the current ratio.
test('no changed events when the ratio cannot move, at either end', () => {
  let s = { dpr: 1, good: 0, dwell: 500 };
  let changes = 0;
  for (let i = 0; i < 600; i++) { s = nextDpr(s, 200); if (s.changed) changes++; }
  assert.equal(changes, 0, 'pinned at the floor, every frame is a miss and none of them is a change');
  assert.equal(s.dpr, 1);
  let t = { dpr: 2, good: 0, dwell: 500 };
  let up = 0;
  for (let i = 0; i < 600; i++) { t = nextDpr(t, 5); if (t.changed) up++; }
  assert.equal(up, 0, 'pinned at the ceiling, every frame is fast and none of them is a change');
  assert.equal(t.dpr, 2);
});

test('the down path has its own short dwell: about half a second, not the up path\'s two', () => {
  let s = { dpr: 2, good: 0, dwell: 500 };
  const at = [];
  for (let i = 0; i < 120; i++) { const before = s.dpr; s = nextDpr(s, 40); if (s.dpr !== before) at.push(i); }
  assert.ok(at.length >= 3, `it keeps stepping down, got ${at.length} changes`);
  const gaps = at.slice(1).map((v, i) => v - at[i]);
  assert.ok(gaps.every((g) => g >= 12 && g <= 14), `each step waits its 12-frame dwell, got gaps ${gaps.join(',')}`);
  assert.equal(s.dpr, 1, 'and it reaches the floor quickly, not after nineteen seconds');
});

// C317: a cost model where the next ratio up misses and the current one recovers must settle, not cycle.
test('a non-monotonic cost model settles instead of cycling', () => {
  const cost = (dpr) => (dpr >= 1.75 ? 34 : 17); // 1.75 misses, 1.5 recovers
  let s = { dpr: 2, good: 0, dwell: 500 };
  let changes = 0, changesInLastThousand = 0;
  for (let i = 0; i < 4000; i++) {
    if (i % 1000 === 0) changesInLastThousand = 0;
    const before = s.dpr;
    s = nextDpr(s, cost(s.dpr));
    if (s.dpr !== before) { changes++; changesInLastThousand++; }
  }
  assert.ok(changes < 40, `bounded changes, got ${changes}`);
  assert.equal(changesInLastThousand, 0, 'and it is settled by the last thousand frames, not cycling');
});

test('a stable workload produces no changes at all once settled', () => {
  const cost = (dpr) => 60 * (dpr / 2) ** 2; // monotonic, and still slow at the floor (15ms) so holding is right
  let s = { dpr: 2, good: 0, dwell: 500 };
  let changes = 0;
  for (let i = 0; i < 4000; i++) { const before = s.dpr; s = nextDpr(s, cost(s.dpr)); if (s.dpr !== before) changes++; }
  assert.ok(changes <= 6, `it walks down until it fits and stops, got ${changes} changes`);
  assert.ok(s.dpr <= 1.5, `and it settled low, got ${s.dpr}`);
  const settled = changes;
  for (let i = 0; i < 2000; i++) { const before = s.dpr; s = nextDpr(s, cost(s.dpr)); if (s.dpr !== before) changes++; }
  assert.equal(changes, settled, 'nothing moves after it settles');
});

// The five models, as one test: every one must settle, and the trail is the evidence.
test('all five cost models settle, and none of them cycles', () => {
  const models = {
    'always-slow 40ms': () => 40,
    'slow at the floor': (d) => 60 * (d / 2) ** 2,
    'fast at the ceiling': () => 5,
    'limit cycle 1.75/1.5': (d) => (d >= 1.75 ? 34 : 17),
    'jank every 150 frames': (d, i) => (i % 150 < 3 ? 60 : 8),
  };
  for (const [name, cost] of Object.entries(models)) {
    let s = { dpr: 2, good: 0, dwell: 500 };
    const changes = [];
    for (let i = 0; i < 4000; i++) { const before = s.dpr; s = nextDpr(s, cost(s.dpr, i)); if (s.dpr !== before) changes.push(i); }
    const late = changes.filter((i) => i >= 3000);
    assert.equal(late.length, 0, `${name}: no change in the last thousand frames, trail ${changes.join(',')}`);
    assert.ok(changes.length <= 8, `${name}: bounded, got ${changes.length}`);
  }
});

// C318, the reviewer's model: a cost cliff between two adjacent notches - 10ms at 1.25, 34ms at 1.5 - which is the
// device sitting on a fill-rate boundary. Multiplying the climb requirement only lengthened the period; the abandoned
// ratio is now re-enterable once and excluded after a second abandonment, so the whole thing is bounded.
test('a cost cliff between adjacent notches is bounded, not periodic', () => {
  const cost = (d) => (d >= 1.5 ? 34 : 10);
  const drive = (start, frames = 6000) => {
    let s = { dpr: start, good: 0, dwell: 500 };
    const at = [];
    for (let i = 0; i < frames; i++) { const b = s.dpr; s = nextDpr(s, cost(s.dpr)); if (s.dpr !== b) at.push(i); }
    return { at, dpr: s.dpr };
  };
  const from15 = drive(1.5);
  assert.equal(from15.at.length, 3, `from 1.5 it is 3 changes, got ${from15.at.length}: ${from15.at.join(',')}`);
  assert.equal(from15.dpr, 1.25);
  const from2 = drive(2);
  assert.ok(from2.at.length <= 5, `from the ceiling it is the descent plus one climb-back, got ${from2.at.length}: ${from2.at.join(',')}`);
  assert.equal(from2.dpr, 1.25);
  const late = from2.at.filter((i) => i >= 3000);
  assert.equal(late.length, 0, `nothing after frame 3000, got ${late.join(',')}`);
});

test('the 12ms/40ms cliff behaves the same as 10ms/34ms', () => {
  const cost = (d) => (d >= 1.5 ? 40 : 12);
  let s = { dpr: 1.5, good: 0, dwell: 500 };
  const at = [];
  for (let i = 0; i < 6000; i++) { const b = s.dpr; s = nextDpr(s, cost(s.dpr)); if (s.dpr !== b) at.push(i); }
  assert.equal(at.length, 3, `3 changes, got ${at.length}: ${at.join(',')}`);
  assert.equal(s.dpr, 1.25);
});
