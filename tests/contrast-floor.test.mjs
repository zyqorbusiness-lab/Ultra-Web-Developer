// The contrast floor: docs/quality-gate.md asks every ink and background pair to pass WCAG, slop-check only fails a pair
// under 3:1, and the gate passed the 3:1-4.5:1 band as a warning - so a 3.45:1 body pair shipped (A681). The gate fails
// the band now, with the same written escape the label and gradient floors have, and the escape cannot reach a pair that
// fails on its own. Both directions are proved here against a real page, not a stub of slop-check.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { contrastFloor } from '../tools/label-floor.mjs';

const site = (spec, css = '.mid{background:#ffffff;color:#8a8a8a}') => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'cf-'));
  fs.writeFileSync(path.join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Contrast</title>
<style>body{margin:0;background:#ffffff;font:400 17px/1.5 system-ui,sans-serif}
${css}</style></head>
<body><main><h1>Contrast</h1><p class="mid">Mid grey copy on white</p><p>Body copy that is fine.</p></main></body></html>`);
  if (spec) fs.writeFileSync(path.join(d, 'SPEC.md'), spec);
  return d;
};

test('a pair between 3:1 and 4.5:1 fails the gate unless a recorded acceptance names it', () => {
  const bare = contrastFloor(site());
  assert.equal(bare.findings.length, 1, 'the 3.45:1 pair is the finding: ' + JSON.stringify(bare.findings));
  assert.match(bare.findings[0].detail, /3\.45:1/, 'and the ratio is in the detail a reader sees: ' + bare.findings[0].detail);
  assert.equal(bare.open.length, 1, 'with no acceptance the pair is open');

  const named = contrastFloor(site('# Spec\n\ncontrast accepted: .mid - the caption sits inside a printed-plate mock\n'));
  assert.equal(named.open.length, 0, 'an acceptance naming the selector closes it: ' + JSON.stringify(named.open));
  assert.deepEqual(named.accepted, ['.mid']);

  const other = contrastFloor(site('# Spec\n\ncontrast accepted: .elsewhere - not this pair\n'));
  assert.equal(other.open.length, 1, 'an acceptance for another selector closes nothing');
});

test('an acceptance cannot waive a pair that fails on its own', () => {
  // Under 3:1 slop-check itself reports FAIL and exits 1, so the gate fails on that step whatever this floor accepts.
  const out = contrastFloor(site('# Spec\n\ncontrast accepted: .mid, .low - a deliberate low-contrast plate\n',
    '.mid{background:#ffffff;color:#8a8a8a}\n.low{background:#ffffff;color:#c9c9c9}'));
  const low = out.findings.find((f) => /1\.66:1/.test(f.detail));
  assert.ok(low, 'the sub-3:1 pair is still a finding: ' + JSON.stringify(out.findings));
  assert.equal(low.sev, 'FAIL', 'and slop-check reports it as a FAIL, not a WARN: ' + JSON.stringify(low));
  assert.equal(out.open.length, 0, 'the acceptance closes both as far as this floor is concerned');
});

test('a pair that passes 4.5:1 is not a finding at all', () => {
  const out = contrastFloor(site(undefined, '.mid{background:#ffffff;color:#333333}'));
  assert.deepEqual(out.findings, [], 'a passing pair produces nothing: ' + JSON.stringify(out.findings));
  assert.equal(out.open.length, 0);
});
