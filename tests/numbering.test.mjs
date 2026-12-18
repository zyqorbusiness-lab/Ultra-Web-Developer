// C332: three workstreams wrote A-numbers into one changelog and collided three times. The allocator is
// NUMBERING.md at the repo root; this is the check that makes it binding rather than advisory.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const numbering = () => {
  const m = read('NUMBERING.md').match(/```json\n([\s\S]*?)```/);
  assert.ok(m, 'NUMBERING.md carries a machine-readable json block');
  return JSON.parse(m[1]);
};
// These three predate the allocator, measured from the file rather than assumed. They are listed so the check
// fails on the fourth rather than on the history.
const GRANDFATHERED = ['A118', 'A120', 'A234'];

test('no two changelog bullets carry the same A-number, beyond the three that predate the allocator', () => {
  const ids = [...read('CHANGELOG.md').matchAll(/^- (A\d+) /gm)].map((m) => m[1]);
  const seen = new Map();
  for (const id of ids) seen.set(id, (seen.get(id) || 0) + 1);
  const dupes = [...seen].filter(([, n]) => n > 1).map(([id]) => id).sort();
  assert.deepEqual(dupes, [...GRANDFATHERED].sort(), `duplicate A-numbers: ${dupes.join(', ')} - reserve a block in NUMBERING.md before you start`);
});

test('no two register entries carry the same R-number', () => {
  const ids = [...read('docs/ISSUE-REGISTER.md').matchAll(/^## (R-\d+) /gm)].map((m) => m[1]);
  const seen = new Map();
  for (const id of ids) seen.set(id, (seen.get(id) || 0) + 1);
  assert.deepEqual([...seen].filter(([, n]) => n > 1).map(([id]) => id), []);
});

test('the allocator points above everything already used', () => {
  const n = numbering();
  const maxA = Math.max(...[...read('CHANGELOG.md').matchAll(/^- A(\d+) /gm)].map((m) => Number(m[1])));
  const maxR = Math.max(...[...read('docs/ISSUE-REGISTER.md').matchAll(/^## R-(\d+) /gm)].map((m) => Number(m[1])));
  assert.ok(n.nextA > maxA, `nextA is ${n.nextA} but CHANGELOG already reaches A${maxA}`);
  assert.ok(n.nextR > maxR, `nextR is ${n.nextR} but the register already reaches R-${maxR}`);
});

test('reservations are well formed and do not overlap', () => {
  const n = numbering();
  const span = (s) => { const m = /^([AR])-?(\d+)-\1-?(\d+)$/.exec(s); assert.ok(m, `reservation ${s} is a range like A340-A349`); return [Number(m[2]), Number(m[3])]; };
  const ranges = n.reservations.map((r) => ({ by: r.by, A: span(r.A), R: span(r.R) }));
  for (const key of ['A', 'R']) {
    const sorted = [...ranges].sort((x, y) => x[key][0] - y[key][0]);
    for (let i = 1; i < sorted.length; i++) {
      assert.ok(sorted[i][key][0] > sorted[i - 1][key][1], `${key} ranges overlap: ${sorted[i - 1].by} and ${sorted[i].by}`);
    }
  }
});

test('nextA/nextR sit above every reservation, not only above used numbers', () => {
  // The trap on main at 0062522: nextA pointed inside a reserved block, so
  // the next branch following the instructions literally collided.
  const n = numbering();
  const span = (s) => { const m = /^([AR])-?(\d+)-\1-?(\d+)$/.exec(s); return [Number(m[2]), Number(m[3])]; };
  for (const r of n.reservations) {
    assert.ok(n.nextA > span(r.A)[1], `nextA ${n.nextA} is inside ${r.by} reservation ${r.A}`);
    assert.ok(n.nextR > span(r.R)[1], `nextR ${n.nextR} is inside ${r.by} reservation ${r.R}`);
  }
});
