// docs/QA_CHECKLIST.md is the list a person ticks before shipping, so a number in it that no longer matches the skill it
// cites is worse than no number: it passes work the gate would fail. Two had drifted - a flat "desktop < 6 MB" against
// the tier budgets, and "no long task over 200 ms" against the 50 ms bar in the skill it points at. This reads the
// owning script's own table and the skill's own line and requires the checklist to quote them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CHECKLIST = readFileSync(join(ROOT, 'docs/QA_CHECKLIST.md'), 'utf8');
const BUDGET = readFileSync(join(ROOT, 'skills/performance-desktop-max-and-mobile/scripts/budget-check.mjs'), 'utf8');
const PERF = readFileSync(join(ROOT, 'skills/performance-desktop-max-and-mobile/SKILL.md'), 'utf8');

test('the checklist quotes the tier budgets the budget script enforces', () => {
  const own = [...BUDGET.matchAll(/(normal|advanced|premium): \{ own: ([0-9.e]+)/g)].map((m) => [m[1], Number(m[2]) / 1e6]);
  assert.equal(own.length, 3, 'three tiers expected');
  for (const [tier, mb] of own) {
    const quoted = `${mb} MB`;
    assert.ok(CHECKLIST.includes(quoted), `docs/QA_CHECKLIST.md must quote the ${tier} own-file budget as ${quoted}`);
  }
  assert.ok(!/\b6 MB\b/.test(CHECKLIST), 'the flat 6 MB figure is gone; it contradicted the tier table');
  const lcp = [...BUDGET.matchAll(/(normal|advanced|premium): \{ own: [0-9.e]+, js: [0-9.e]+, fonts: [0-9.e]+, lcp: ([0-9.e]+)/g)];
  assert.equal(lcp.length, 3, 'three LCP allowances expected');
  for (const m of lcp) {
    const tier = m[1], quoted = `${(Number(m[2]) / 1000).toFixed(1)} s`;
    assert.ok(CHECKLIST.includes(quoted), `docs/QA_CHECKLIST.md must quote the ${tier} LCP allowance as ${quoted}`);
  }
});

test('the checklist quotes the long-task bar the performance skill states', () => {
  assert.match(PERF, /Any task over (\d+) ms blocks input/, 'the skill no longer states a long-task threshold in the expected form');
  const ms = PERF.match(/Any task over (\d+) ms blocks input/)[1];
  assert.ok(CHECKLIST.includes(`long task over ${ms} ms`), `docs/QA_CHECKLIST.md must quote the ${ms} ms long-task bar, not a looser one`);
  assert.ok(CHECKLIST.includes('200 ms'), 'the INP target stays named next to it');
});
