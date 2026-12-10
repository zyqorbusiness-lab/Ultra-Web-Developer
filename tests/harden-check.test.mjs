import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const run = (files) => { const d = mkdtempSync(join(tmpdir(), 'hc-')); for (const [n, t] of Object.entries(files)) writeFileSync(join(d, n), t); return spawnSync(process.execPath, [join(ROOT, 'skills/pre-launch-checks/scripts/harden-check.mjs'), d], { encoding: 'utf8' }); };
test('a protected page passes', () => {
  const r = run({ 'index.html': '<style>p{overflow-wrap:anywhere}</style><form><input required aria-invalid="false"><p role="alert"></p></form>' });
  assert.equal(r.status, 0, r.stdout); assert.match(r.stdout, /PASS/);
});
test('no wrapping rule fails', () => { const r = run({ 'index.html': '<p>hi</p>' }); assert.equal(r.status, 1); assert.match(r.stdout, /FAIL long-text/); });
test('a form without announced errors fails', () => { const r = run({ 'a.html': '<style>p{overflow-wrap:anywhere}</style><form><input></form>' }); assert.equal(r.status, 1); assert.match(r.stdout, /FAIL form-errors/); });
test('a close-button-only dialog form is not a fillable form', () => { const r = run({ 'a.html': '<style>p{overflow-wrap:anywhere}</style><dialog><form method="dialog"><button>Close</button></form></dialog>' }); assert.equal(r.status, 0, r.stdout); });
test('warnings never block', () => {
  const css = 'p{overflow-wrap:anywhere}.a{display:flex}' + '.x{margin-left:1px}'.repeat(25);
  const r = run({ 'a.html': '<p>x</p>', 'a.css': css }); assert.equal(r.status, 0); assert.match(r.stdout, /WARN flex-min-width/); assert.match(r.stdout, /WARN rtl/);
});
test('content hidden for a script reveal warns, and the js-scoped or noscript patterns do not', () => {
  const page = (css, extra = '') => ({ 'a.html': `<style>p{overflow-wrap:anywhere}</style>${extra}<style>${css}</style><section class="rv"><h2>Work</h2><p>x</p></section>` });
  const bad = run(page('.rv{opacity:0}.rv.in{opacity:1}'));
  assert.equal(bad.status, 0, bad.stdout); assert.match(bad.stdout, /WARN script-gated-content/);
  assert.doesNotMatch(run(page('.js .rv{opacity:0}.js .rv.in{opacity:1}')).stdout, /script-gated-content/);
  assert.doesNotMatch(run(page('.rv{opacity:0}', '<noscript><style>.rv{opacity:1}</style></noscript>')).stdout, /script-gated-content/);
  assert.doesNotMatch(run({ 'a.html': '<style>p{overflow-wrap:anywhere}.menu{opacity:0}</style><nav class="menu"><a href="/">Home</a></nav>' }).stdout, /script-gated-content/);
});

test('a documented exception waives a WARN only when it gives a reason, and never a FAIL', () => {
  const base = 'p{overflow-wrap:anywhere}.a{display:flex}' + '.x{margin-left:1px}'.repeat(25);
  const withCss = (extra) => run({ 'a.html': '<p>x</p>', 'a.css': extra + base });
  const waived = withCss('/* harden-check: allow rtl - art-directed LTR composition, not localised */');
  assert.equal(waived.status, 0, waived.stdout);
  assert.doesNotMatch(waived.stdout, /WARN rtl/);
  assert.match(waived.stdout, /NOTE rtl-allowed: art-directed LTR composition/);
  assert.match(waived.stdout, /1 allowed/);
  assert.match(withCss('/* harden-check: allow rtl */').stdout, /WARN rtl/);            // no reason, no waiver
  assert.match(withCss('<!-- harden-check: allow rtl - a real reason given here -->').stdout, /NOTE rtl-allowed/);
  const fail = run({ 'a.html': '<!-- harden-check: allow long-text - we accept the overflow here --><p>hi</p>' });
  assert.equal(fail.status, 1, fail.stdout); assert.match(fail.stdout, /FAIL long-text/);  // a FAIL is never waived
});

test('the script-gated rule stays quiet on overlays, state classes, inline children and a no-js fallback', () => {
  const page = (css, body, extra = '') => run({ 'a.html': `<style>p{overflow-wrap:anywhere}</style>${extra}<style>${css}</style>${body}` });
  const section = (cls, inner = '<h2>Work</h2>') => `<section class="${cls}">${inner}</section>`;
  const fires = (r) => /script-gated-content/.test(r.stdout);
  // the real case still fires
  assert.ok(fires(page('.rv{opacity:0}.rv.in{opacity:1}', section('rv'))));
  // a class that is only a prefix of another must not be read as that class
  assert.equal(fires(page('.cf{opacity:0}', '<div class="cf-grid"><h2>Work</h2></div>')), false);
  // an overlay's own class, a state modifier, an inline child
  assert.equal(fires(page('.mm-panel{opacity:0}', section('mm-panel'))), false);
  assert.equal(fires(page('.panel.is-open{opacity:0}', section('panel is-open'))), false);
  assert.equal(fires(page('.card a{opacity:0}', section('card', '<h2>Work</h2><a href="/">x</a>'))), false);
  // an element that declares itself an overlay
  assert.equal(fires(page('.pl{visibility:hidden}', '<div class="pl" role="status" aria-live="polite"><h2>Loading</h2></div>')), false);
  // a no-js fallback for the same class is a no-script story
  assert.equal(fires(page('.rise{opacity:0}html:not(.js) .rise{opacity:1}', section('rise'))), false);
  // a script body full of braces must not be parsed as CSS selectors
  const scripted = run({ 'a.html': '<style>p{overflow-wrap:anywhere}</style><p>x</p><script>if (a) { b("}") }</script>' });
  assert.equal(fires(scripted), false, scripted.stdout);
});

test('the script-gated rule reads paragraphs and forms as content, and stays quiet on a skeleton', () => {
  const page = (css, body) => run({ 'a.html': `<style>p{overflow-wrap:anywhere}</style><style>${css}</style>${body}` });
  const fires = (r) => /script-gated-content/.test(r.stdout);
  const para = '<p>' + 'We build one page at a time and ship it when it holds up. '.repeat(2) + '</p>';
  assert.ok(fires(page('.rv{opacity:0}', `<section class="rv">${para}</section>`)), 'a hidden paragraph block is content');
  assert.ok(fires(page('.rv{opacity:0}', '<section class="rv"><form><label>Email <input name="e"></label></form></section>')), 'a hidden form is content');
  assert.equal(fires(page('.sk{opacity:0}', '<section class="sk"><div></div><div></div><span></span></section>')), false, 'a skeleton is not content');
});

test('empty folder and missing folder are refused', () => { assert.equal(run({}).status, 1); assert.equal(spawnSync(process.execPath, [join(ROOT, 'skills/pre-launch-checks/scripts/harden-check.mjs'), '/nonexistent-x'], { encoding: 'utf8' }).status, 2); });
test('the Humdinger showcase site passes the hardening check (FAIL blocks)', () => {
  const r = spawnSync(process.execPath, [join(ROOT, 'skills/pre-launch-checks/scripts/harden-check.mjs'), join(ROOT, 'showcase/humdinger')], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stdout);
});
import { readdirSync, existsSync } from 'node:fs';
// SCOPE (read this before reading the test name): the check runs over (1) every folder in components/ with an index.html and (2) skills/<name>/examples/ for every skill that has an examples/index.html,
// plus the three single-page folders below. It does NOT run over:
//  - skills/qa-harness/example/: buggy-by-design pages and committed report fixtures (the "fixed" site must stay byte-stable so the committed reports stay true; qa-harness is its own gate);
//  - skills/taste-skill/assets/: 127 vendored lab pages and effect fixtures (vendored, keep their own frontmatter and checks);
//  - skills/reference-to-video/kit/templates/: a UI mock-up page that is rendered to video frames, never shipped as a site;
//  - the 24 skills with no HTML at all (text-only skills): nothing to check.
const EXTRA = ['skills/scroll-video-hero/example', 'skills/web-security/examples', 'showcase/humdinger'];
test('components, skill examples/ pages and three single-page folders pass harden-check (scope and exclusions are listed in the comment above)', () => {
  const dirs = [...EXTRA];
  for (const c of readdirSync(join(ROOT, 'components'))) if (existsSync(join(ROOT, 'components', c, 'index.html'))) dirs.push(join('components', c));
  for (const s of readdirSync(join(ROOT, 'skills'))) if (existsSync(join(ROOT, 'skills', s, 'examples/index.html'))) dirs.push(join('skills', s, 'examples'));
  assert.ok(dirs.length >= 20, 'found ' + dirs.length);
  const bad = dirs.filter((d) => spawnSync(process.execPath, [join(ROOT, 'skills/pre-launch-checks/scripts/harden-check.mjs'), join(ROOT, d)], { encoding: 'utf8' }).status !== 0);
  assert.deepEqual(bad, []);
});
test('harden-check follows a stylesheet linked from outside the folder', () => {
  const d = mkdtempSync(join(tmpdir(), 'hc-')); writeFileSync(join(d, 'shared.css'), 'p{overflow-wrap:anywhere}'); const sub = join(d, 'page'); mkdirSync(sub); writeFileSync(join(sub, 'index.html'), '<link rel="stylesheet" href="../shared.css"><p>x</p>');
  assert.equal(spawnSync(process.execPath, [join(ROOT, 'skills/pre-launch-checks/scripts/harden-check.mjs'), sub], { encoding: 'utf8' }).status, 0);
});
