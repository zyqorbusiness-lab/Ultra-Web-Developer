// A694: two rules docs/quality-gate.md bans were only WARNs at slop-check, so the gate passed them and the doc and the
// gate disagreed. The gate promotes each the way it already promotes the label, gradient and contrast floors: a finding
// is a FAIL unless the page's own SPEC.md records `<rule> accepted: <key> - <reason>`. The key is the selector a finding
// names, or the literal it read when the rule reads a literal rather than a block - a bounce curve is named by the curve.
// The third doc-versus-gate rule, purple-blue-gradient, is deliberately not here: its finding names the gradient rather
// than the selector, so an acceptance could not close it, and a floor whose escape does not work is the A601 defect.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { purpleGradientFloor, linearEasingFloor, bounceEasingFloor } from '../tools/label-floor.mjs';

const site = (css, spec = '') => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'wf-'));
  fs.writeFileSync(path.join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Warn floors</title>
<style>body{margin:0;background:#ffffff;color:#111111;font:400 17px/1.5 system-ui,sans-serif}
${css}</style></head><body><main><h1>Warn floors</h1><a class="cta" href="#x">Go</a><p class="body">Body copy</p></main></body></html>`);
  if (spec) fs.writeFileSync(path.join(d, 'SPEC.md'), spec);
  return d;
};

const GRADIENT = '.grad{background:linear-gradient(135deg,#7b5cff,#5b3bff)}';
const LINEAR = '.cta{transition:transform .3s linear}';
const BOUNCE = '.cta{transition:transform .4s cubic-bezier(.68,-.55,.27,1.55)}';

test('linear easing is open with no acceptance and closed by one naming the selector', () => {
  const open = linearEasingFloor(site(LINEAR));
  assert.equal(open.findings.length, 1, 'slop-check warns: ' + JSON.stringify(open.findings));
  assert.equal(open.open.length, 1, 'the gate fails: ' + JSON.stringify(open.open));
  const closed = linearEasingFloor(site(LINEAR, 'linear-easing accepted: .cta - the progress-like wipe is deliberate\n'));
  assert.equal(closed.open.length, 0, JSON.stringify(closed.open));
});

test('a bounce curve is accepted by the curve itself, because that finding names no selector', () => {
  const d = site(BOUNCE);
  const open = bounceEasingFloor(d);
  assert.equal(open.findings.length, 1, 'the curve is a finding: ' + JSON.stringify(open.findings.map((f) => f.detail)));
  const named = open.findings.find((f) => !/"/.test(f.detail));
  assert.ok(named, 'one finding names the curve rather than a selector: ' + JSON.stringify(open.findings.map((f) => f.detail)));
  const closed = bounceEasingFloor(site(BOUNCE, 'bounce-easing accepted: cubic-bezier(.68,-.55,.27,1.55) - the card lands with a deliberate overshoot\n'));
  assert.equal(closed.open.length, 0, 'the curve literal closes it: ' + JSON.stringify(closed.open));
});

test('the two floors do not read each other\'s acceptances, and a clean page passes', () => {
  const crossed = site(LINEAR, 'bounce-easing accepted: .cta - written for another rule\n');
  assert.equal(linearEasingFloor(crossed).open.length, 1, 'another rule\'s acceptance does not close a linear transition');
  const clean = site('.cta{transition:transform .3s cubic-bezier(.16,1,.3,1)}');
  for (const [name, fn] of [['linear', linearEasingFloor], ['bounce', bounceEasingFloor]]) {
    const out = fn(clean);
    assert.equal(out.findings.length, 0, `${name}: a clean page has no finding: ` + JSON.stringify(out.findings));
  }
});

// A695, C366: one curve has one key. The finding prints the canonical spelling, and any way an author writes the same curve
// closes it - `.68` and `0.68`, spaces or none, capitals or not - while a different curve does not.
test('every spelling of one curve closes it, and a different curve does not', () => {
  const css = '.cta{transition:transform .4s cubic-bezier(0.68, -0.55, 0.27, 1.55)}';
  const open = bounceEasingFloor(site(css));
  assert.equal(open.findings.length, 1, JSON.stringify(open.findings.map((f) => f.detail)));
  assert.match(open.open[0].detail, /^cubic-bezier\(0\.68,-0\.55,0\.27,1\.55\): /, 'the finding prints the canonical curve: ' + open.open[0].detail);
  for (const spelling of ['cubic-bezier(.68,-.55,.27,1.55)', 'cubic-bezier(0.68, -0.55, 0.27, 1.55)', 'CUBIC-BEZIER(0.680,-0.550,0.270,1.550)']) {
    const closed = bounceEasingFloor(site(css, `bounce-easing accepted: ${spelling} - the card lands with a deliberate overshoot\n`));
    assert.equal(closed.open.length, 0, `${spelling} closes the same curve: ` + JSON.stringify(closed.open));
  }
  const other = bounceEasingFloor(site(css, 'bounce-easing accepted: cubic-bezier(0.68,-0.55,0.27,1.45) - a different curve\n'));
  assert.equal(other.open.length, 1, 'a curve one number away does not close it: ' + JSON.stringify(other.open));
});

// A695, C367: a bounce-family name is read from the declaration and the finding names the selector, so a page that means to
// wobble can accept it. The detail used to be one sentence with no selector and no colon, which nothing could close.
test('a named wobble is a finding that names its selector and closes by it', () => {
  const css = '.card{animation:wobble .6s ease-in-out}\n@keyframes wobble{0%{transform:rotate(0)}50%{transform:rotate(2deg)}100%{transform:rotate(0)}}';
  const open = bounceEasingFloor(site(css));
  assert.equal(open.findings.length, 1, 'one finding for the declaration: ' + JSON.stringify(open.findings.map((f) => f.detail)));
  assert.match(open.findings[0].detail, /^"\.card": animation names "wobble"/, 'it names the selector and the name: ' + open.findings[0].detail);
  assert.equal(open.open.length, 1, 'and it is open');
  const closed = bounceEasingFloor(site(css, 'bounce-easing accepted: .card - the card really does wobble\n'));
  assert.equal(closed.open.length, 0, 'the selector closes it: ' + JSON.stringify(closed.open));
});

// A696: purple-blue-gradient names the block it read, so the floor can be promoted without shipping an escape that does not
// work. And the key for a named animation is the selector, not the animation's name - the first thing an author tries.
test('the violet-to-blue gradient names its block and closes by that selector', () => {
  const css = '.grad{background:linear-gradient(135deg,#7b5cff,#5b3bff)}';
  const open = purpleGradientFloor(site(css));
  assert.equal(open.findings.length, 1, 'slop-check warns: ' + JSON.stringify(open.findings));
  assert.match(open.findings[0].detail, /^"\.grad": gradient with /, 'the finding names the block: ' + open.findings[0].detail);
  assert.equal(open.open.length, 1, 'and the gate fails it');
  const closed = purpleGradientFloor(site(css, 'purple-blue-gradient accepted: .grad - the reference banner really is this gradient\n'));
  assert.equal(closed.open.length, 0, 'the selector closes it: ' + JSON.stringify(closed.open));
});

test('a named wobble is not closed by the animation name, only by its selector', () => {
  const css = '.tag{animation:wobble .6s ease-in-out}';
  const byName = bounceEasingFloor(site(css, 'bounce-easing accepted: wobble - the tag really does wobble\n'));
  assert.equal(byName.open.length, 1, 'the animation name is not the key: ' + JSON.stringify(byName.open));
  const bySelector = bounceEasingFloor(site(css, 'bounce-easing accepted: .tag - the tag really does wobble\n'));
  assert.equal(bySelector.open.length, 0, 'the selector is: ' + JSON.stringify(bySelector.open));
});
