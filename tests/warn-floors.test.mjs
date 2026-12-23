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
import { linearEasingFloor, bounceEasingFloor } from '../tools/label-floor.mjs';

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
