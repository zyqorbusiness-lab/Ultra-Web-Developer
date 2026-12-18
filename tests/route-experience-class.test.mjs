// R-55: route.mjs routed by NORMAL/ADVANCED/PREMIUM tier only, so a Beast Experience and a Production Flagship came
// out of it as the same route. The directive names three experience classes (docs/liquid-2027/reference/README.md,
// "Three Experience Classes") and sets Hybrid Flagship as the default. These tests ask the router the question the
// directive asks: given a class, does the route actually change, and does it say which class it routed?
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SCRIPT = path.join(ROOT, 'skills/premium-website-playbook/scripts/route.mjs');
const run = (...args) => spawnSync(process.execPath, [SCRIPT, ...args], { cwd: ROOT, encoding: 'utf8' });
const json = (...args) => {
  const r = run(...args, '--json');
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
};
const stepIds = (out) => out.steps.map((s) => s.id);

test('with no class the route is Hybrid Flagship, and that is said in the JSON', () => {
  const out = json('--tier', 'premium');
  assert.equal(out.brief.experienceClass, 'hybrid');
  assert.equal(out.experienceClass.id, 'hybrid');
  assert.equal(out.experienceClass.label, 'Hybrid Flagship');
  // the requirement is the directive's bullet verbatim, so the test reads the bullet, not a paraphrase
  assert.equal(out.experienceClass.requirement, 'Production-ready foundations plus a beast-level hero and carefully selected signature experiences.');
});

test('a Beast Experience routes the 3D hero without being asked, a Production Flagship never gains one', () => {
  const beast = json('--tier', 'advanced', '--class', 'beast');
  assert.equal(beast.brief.experienceClass, 'beast');
  assert.equal(beast.experienceClass.label, 'Beast Experience');
  assert.ok(stepIds(beast).includes('3d'), `beast route has no 3d step: ${stepIds(beast).join(', ')}`);
  const production = json('--tier', 'advanced', '--class', 'production');
  assert.equal(production.experienceClass.label, 'Production Flagship');
  assert.equal(stepIds(production).includes('3d'), false, 'production gained a 3D step it was never asked for');
  const hybrid = json('--tier', 'advanced');
  assert.equal(stepIds(hybrid).includes('3d'), false, 'the default class gained a 3D step it was never asked for');
});

// The tier has its own default - PREMIUM routes 3D unless told otherwise - and the class is the more specific
// instruction, so Production Flagship takes it away and Beast Experience keeps it.
test('the class decides the tier default it was silent about, in both directions', () => {
  assert.equal(stepIds(json('--tier', 'premium', '--class', 'production')).includes('3d'), false);
  assert.ok(stepIds(json('--tier', 'premium', '--class', 'beast')).includes('3d'));
  assert.ok(stepIds(json('--tier', 'premium')).includes('3d'), 'PREMIUM alone still routes 3D, as it did before');
});

// NORMAL's budget is a hard cap: a Beast Experience at NORMAL must not silently buy a 3D hero, and the route has to
// say that the cap applied rather than quietly disagree with the class it printed.
test('the NORMAL tier caps what a Beast Experience asks for, and says so', () => {
  const out = json('--tier', 'normal', '--class', 'beast');
  assert.equal(stepIds(out).includes('3d'), false);
  const r = run('--tier', 'normal', '--class', 'beast');
  assert.match(r.stdout, /NORMAL tier caps 3D and video whatever the class asks for/);
});

test('an explicit --no-3d beats the class, and an explicit --3d beats a production class', () => {
  assert.equal(stepIds(json('--tier', 'premium', '--class', 'beast', '--no-3d')).includes('3d'), false);
  assert.ok(stepIds(json('--tier', 'premium', '--class', 'production', '--3d')).includes('3d'));
});

test('the class accepts the directive\'s own names and refuses anything else with exit 2', () => {
  assert.equal(json('--class', 'Beast Experience').brief.experienceClass, 'beast');
  assert.equal(json('--class', 'production-flagship').brief.experienceClass, 'production');
  assert.equal(json('--class', 'Hybrid Flagship').brief.experienceClass, 'hybrid');
  const bad = run('--class', 'nonsense');
  assert.equal(bad.status, 2, 'an unknown class has to fail rather than be ignored');
  assert.match(bad.stderr, /unknown experience class/);
});

test('the printed route names the class and its requirement, so the class is not only in the JSON', () => {
  const r = run('--tier', 'premium', '--class', 'beast');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Experience class: Beast Experience \(beast\)/);
  assert.match(r.stdout, /iconic playable hero/);
  const hybrid = run('--tier', 'premium');
  assert.match(hybrid.stdout, /Experience class: Hybrid Flagship \(hybrid\) - the default/);
});

test('a step printed on its own still says which class it is being routed for', () => {
  const r = run('--tier', 'premium', '--class', 'beast', '--step', 'idea');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /Step 2\/\d+: The one idea \(idea\) - Beast Experience/);
});
