// A682: the contrast floor was size-blind. It promoted slop-check's single 4.5:1 warning to a gate failure, so a 40px
// heading at 3.44:1 failed the gate while a11y-check passed it and WCAG calls it compliant - which punishes the light
// display type this repo is built around and pushes people to write acceptance lines for work that is already correct.
// The floor reads the selector's own size now and asks what WCAG asks of it: 3:1 for large text (24px+, or 18.66px+ when
// bold), 4.5:1 otherwise. The court's own cases are the test, plus the two directions that keep it honest.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { contrastFloor, sizeOf, meetsSizeThreshold } from '../tools/label-floor.mjs';

const site = (css) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'csz-'));
  fs.writeFileSync(path.join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Size aware</title>
<style>body{margin:0;background:#ffffff;font:400 17px/1.5 system-ui,sans-serif}
${css}</style></head><body><main><h1>Size aware</h1>
<h2 class="big">A large heading</h2><p class="body-copy">Body copy at sixteen pixels</p>
<p class="bold19">Bold nineteen</p><p class="reg19">Regular nineteen</p></main></body></html>`);
  return d;
};

test('a 40px heading at 3.45:1 passes the floor, the same colour at 16px fails it', () => {
  const out = contrastFloor(site('.big{background:#ffffff;color:#8a8a8a;font-size:40px}\n.body-copy{background:#ffffff;color:#8a8a8a;font-size:16px}'));
  assert.equal(out.findings.length, 2, 'slop-check still reports both pairs: ' + JSON.stringify(out.findings));
  assert.equal(out.open.length, 1, 'only the body pair is open: ' + JSON.stringify(out.open));
  assert.match(out.open[0].detail, /\.body-copy/, 'and it is the 16px one: ' + out.open[0].detail);
  assert.equal(out.sizeAware, 1, 'the heading is counted as meeting its own threshold');
});

test('19px bold passes at 3.03:1, 19px regular does not', () => {
  const out = contrastFloor(site('.bold19{background:#ffffff;color:#949494;font-size:19px;font-weight:700}\n.reg19{background:#ffffff;color:#949494;font-size:19px;font-weight:400}'));
  assert.equal(out.open.length, 1, 'only the regular 19px pair is open: ' + JSON.stringify(out.open));
  assert.match(out.open[0].detail, /\.reg19/, 'and it is the regular one: ' + out.open[0].detail);
});

test('a pair under 3:1 is caught by slop-check itself, before the floor is reached', () => {
  const out = contrastFloor(site('.body-copy{background:#ffffff;color:#c9c9c9;font-size:16px}'));
  assert.equal(out.findings.length, 1, 'the sub-3:1 pair is a finding: ' + JSON.stringify(out.findings));
  assert.equal(out.findings[0].sev, 'FAIL', 'and slop-check reports it as a FAIL, so the gate fails on that step');
  assert.equal(out.open.length, 1, 'the floor leaves it open as well, so no acceptance can quietly pass it');
});

test('the size reading takes the last declaration and resolves the units it can', () => {
  const d = site('.big{background:#ffffff;color:#8a8a8a;font-size:20px}\n.big{font-size:40px}\n.body-copy{background:#ffffff;color:#8a8a8a;font-size:12pt}\n.bold19{background:#ffffff;color:#949494;font-size:1.5rem}\nh2.big{font-size:40px}');
  assert.deepEqual(sizeOf(d, '.big'), { px: 40, bold: false }, 'the last font-size wins');
  assert.deepEqual(sizeOf(d, '.body-copy'), { px: 16, bold: false }, '12pt resolves to 16px');
  assert.deepEqual(sizeOf(d, '.bold19'), { px: 24, bold: false }, '1.5rem resolves to 24px');
  assert.deepEqual(sizeOf(d, 'h2.big'), { px: 40, bold: true }, 'a heading tag is bold by default');
});

test('the threshold itself is the WCAG one', () => {
  assert.equal(meetsSizeThreshold(3.2, { px: 40, bold: false }), true, 'large text needs 3:1');
  assert.equal(meetsSizeThreshold(2.9, { px: 40, bold: false }), false, 'and not less than 3:1');
  assert.equal(meetsSizeThreshold(3.2, { px: 19, bold: true }), true, 'bold 18.66px+ is large text');
  assert.equal(meetsSizeThreshold(3.2, { px: 19, bold: false }), false, 'regular 19px is not');
  assert.equal(meetsSizeThreshold(4.4, { px: 16, bold: false }), false, 'body text needs 4.5:1');
  assert.equal(meetsSizeThreshold(4.5, { px: 16, bold: false }), true, 'and 4.5:1 meets it');
});
