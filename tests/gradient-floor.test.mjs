// The gradient floor: docs/quality-gate.md asks for gradient-text = 0, slop-check reports it as a WARN, and the ship
// gate used to pass WARN - so a showcase could fill its text with a gradient and ship (A642). The gate promotes it now,
// with the same written escape the label floor has: a selector named in the folder's own SPEC.md. Both directions are
// proved here against a real page that really renders gradient-filled text, not against a stub of slop-check.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gradientFloor, labelFloor } from '../tools/label-floor.mjs';

const site = (spec, css = '') => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'gf-'));
  fs.writeFileSync(path.join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Gradient</title>
<style>body{margin:0;font:400 17px/1.5 system-ui,sans-serif}
.grad{background:linear-gradient(90deg,#f6d365,#fda085);-webkit-background-clip:text;background-clip:text;color:transparent}
${css}</style></head>
<body><main><h1>Floor</h1><p class="grad">Gradient filled heading copy</p><p>Body copy that is fine.</p></main></body></html>`);
  if (spec) fs.writeFileSync(path.join(d, 'SPEC.md'), spec);
  return d;
};

test('gradient-filled text fails the gate unless a recorded acceptance names it', () => {
  const bare = gradientFloor(site());
  assert.ok(bare.findings.length >= 1, 'slop-check still reports gradient-text: ' + JSON.stringify(bare));
  assert.equal(bare.open.length, bare.findings.length, 'with no acceptance every finding is open');

  const named = gradientFloor(site('# Spec\n\ngradient-text accepted: .grad - the campaign lockup is a gradient by design\n'));
  assert.equal(named.open.length, 0, 'an acceptance naming the selector closes it: ' + JSON.stringify(named.open));
  assert.deepEqual(named.accepted, ['.grad']);

  const other = gradientFloor(site('# Spec\n\ngradient-text accepted: .something-else - not this one\n'));
  assert.equal(other.open.length, bare.findings.length, 'an acceptance for another selector closes nothing');
});

test('the two floors do not read each other\'s acceptances', () => {
  // The same page carries no tiny text, so the label floor has nothing to say; a gradient acceptance must not close a
  // label finding and a label acceptance must not close a gradient one.
  const labelOnly = gradientFloor(site('# Spec\n\ntiny-text accepted: .grad - a label acceptance, not a gradient one\n'));
  assert.equal(labelOnly.open.length, labelOnly.findings.length, 'a tiny-text acceptance does not close a gradient finding');
  const gradientOnTiny = labelFloor(site('# Spec\n\ngradient-text accepted: .grad - a gradient acceptance, not a label one\n',
    '.grad{font-size:11px}'));
  assert.ok(gradientOnTiny.open.length >= 1, 'a gradient acceptance does not close a tiny-text finding');
});

// The court drove this and it behaves; nothing held it there. One block can carry several selectors, the finding names
// them as the stylesheet writes them, and accepting one of them must not silence the others - the same rule the label
// floor pins, and the reason A601 reads a comma list at all. Both directions, on a page that really renders both.
test('accepting one selector of a shared block leaves the other selectors open', () => {
  const css = '.grad-a, .grad-b{background:linear-gradient(90deg,#f6d365,#fda085);-webkit-background-clip:text;background-clip:text;color:transparent}';
  const body = '<p class="grad-a">First gradient block</p><p class="grad-b">Second gradient block</p>';
  const page = (spec) => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'gf-'));
    fs.writeFileSync(path.join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Shared block</title>
<style>body{margin:0;font:400 17px/1.5 system-ui,sans-serif}${css}</style></head>
<body><main><h1>Shared block</h1>${body}<p>Body copy that is fine.</p></main></body></html>`);
    if (spec) fs.writeFileSync(path.join(d, 'SPEC.md'), spec);
    return d;
  };
  const bare = gradientFloor(page());
  assert.ok(bare.findings.length >= 1, 'the shared block is a finding: ' + JSON.stringify(bare));
  assert.match(bare.findings[0].detail, /\.grad-a, \.grad-b/, 'the finding names both selectors as written: ' + bare.findings[0].detail);

  const one = gradientFloor(page('# Spec\n\ngradient-text accepted: .grad-a - only the first block is a deliberate lockup\n'));
  assert.equal(one.open.length, bare.open.length, 'accepting one selector of the block closes nothing: ' + JSON.stringify(one.open));
  assert.match(one.open[0].detail, /\.grad-a, \.grad-b/, 'and the open finding still names both');

  const both = gradientFloor(page('# Spec\n\ngradient-text accepted: .grad-a, .grad-b - both blocks are deliberate lockups\n'));
  assert.equal(both.open.length, 0, 'naming every selector in the block closes it: ' + JSON.stringify(both.open));
  assert.deepEqual(both.accepted, ['.grad-a', '.grad-b']);
});
