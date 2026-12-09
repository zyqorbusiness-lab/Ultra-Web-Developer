import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const route = (tier, extra = []) => { const r = spawnSync(process.execPath, [join(ROOT, 'skills/premium-website-playbook/scripts/route.mjs'), '--tier', tier, ...extra, '--json'], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return JSON.parse(r.stdout); };
test('NORMAL must-read is only the six skills the gate checkers belong to, and all are on the route', () => {
  const j = route('normal'); const onRoute = new Set(j.steps.flatMap((s) => s.skills.map((k) => k.name)));
  assert.deepEqual([...j.mustRead].sort(), ['accessibility-and-reduced-motion', 'premium-tiers-normal-advanced-premium', 'qa-harness', 'seo-and-meta', 'taste-skill', 'web-security']);
  for (const n of j.mustRead) assert.ok(onRoute.has(n), n);
  assert.ok(onRoute.size > j.mustRead.length, 'the other skills stay on the route as "consult when needed"');
});
test('ADVANCED and PREMIUM must-read is every skill on the route (full route)', () => {
  for (const t of ['advanced', 'premium']) { const j = route(t, ['--3d', '--video', '--configurator']); assert.deepEqual([...j.mustRead].sort(), [...new Set(j.steps.flatMap((s) => s.skills.map((k) => k.name)))].sort(), t); }
});
