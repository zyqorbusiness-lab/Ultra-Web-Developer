// Phone DPR cap: threejs-3d-premium owns the rule (1.5-2 on phones); every other skill must quote that range.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const threejs = readFileSync('skills/threejs-3d-premium/SKILL.md', 'utf8');
const perf = readFileSync('skills/performance-desktop-max-and-mobile/SKILL.md', 'utf8');
const tiers = readFileSync('skills/premium-tiers-normal-advanced-premium/SKILL.md', 'utf8');

test('the owning skill states the phone DPR cap as 1.5-2', () => {
  assert.match(threejs, /DPR capped at 1\.5-2 on phones/);
});

test('no skill quotes a different phone DPR floor or range', () => {
  for (const [name, text] of [['performance', perf], ['premium-tiers', tiers], ['threejs', threejs]]) {
    assert.ok(!/1\.75-2/.test(text), `${name} still says 1.75-2`);
    assert.ok(!/phone 1\.5\)/.test(text), `${name} still pins phone DPR to exactly 1.5`);
  }
  assert.match(perf, /DPR capped at 1\.5-2 for WebGL/);
  assert.match(tiers, /phone 1\.5-2\)/);
});
