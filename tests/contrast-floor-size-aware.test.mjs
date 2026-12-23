// A682: the contrast floor was size-blind. It promoted slop-check's single 4.5:1 warning to a gate failure, so a 40px
// heading at 3.44:1 failed the gate while a11y-check passed it and WCAG calls it compliant - which punishes the light
// display type this repo is built around and pushes people to write acceptance lines for work that is already correct.
// The floor reads the selector's own size now and asks what WCAG asks of it: 3:1 for large text (24px+, or 18.66px+ when
// bold), 4.5:1 otherwise. The court's own cases are the test, plus the two directions that keep it honest.
// A692 adds the way this repo's own pages write type: the `font` shorthand states the size and the weight in one
// declaration, and a fluid size is stated as clamp(). The court drove both on our files - humdinger writes its whole type
// scale with the shorthand, tidepool and neel use clamp() nine times between them - and both came back as body text, so
// the false positive this floor exists to remove was still live for the pages it was built for. The shorthand, the clamp
// and a stated weight are read now, and the court's two cases plus a body-text control are the test for that.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { contrastFloor, sizeOf, meetsSizeThreshold } from '../tools/label-floor.mjs';

const DEFAULT_BODY = '<main><h1>Size aware</h1>\n<h2 class="big">A large heading</h2><p class="body-copy">Body copy at sixteen pixels</p>\n<p class="bold19">Bold nineteen</p><p class="reg19">Regular nineteen</p></main>';
const site = (css, body = DEFAULT_BODY) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'csz-'));
  fs.writeFileSync(path.join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Size aware</title>
<style>body{margin:0;background:#ffffff;font:400 17px/1.5 system-ui,sans-serif}
${css}</style></head><body>${body}</body></html>`);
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

// A692, the court's two cases: the ways this repo's own pages write their type scale. Both were read as body text before,
// which is the false positive A682 exists to remove, still live on the pages it was written for.
test('a shorthand heading and a clamped heading both pass at 3.45:1, the same colour in body copy does not', () => {
  const d = site([
    '.sh{background:#ffffff;color:#8a8a8a;font:700 40px/1.1 system-ui,sans-serif}',
    '.cl{background:#ffffff;color:#8a8a8a;font-size:clamp(2.6rem,6vw,4.6rem)}',
    '.body-copy{background:#ffffff;color:#8a8a8a;font-size:16px}',
  ].join('\n'), '<main><h2 class="sh">Shorthand heading</h2><h2 class="cl">Clamped heading</h2>'
    + '<p class="body-copy">Body copy at sixteen pixels</p></main>');
  assert.deepEqual(sizeOf(d, '.sh'), { px: 40, bold: true }, 'the shorthand states the size and the weight');
  assert.equal(Math.round(sizeOf(d, '.cl').px * 10) / 10, 41.6, "a clamp with a viewport middle takes its lower end");
  const out = contrastFloor(d);
  assert.equal(out.findings.length, 3, 'slop-check reports all three pairs: ' + JSON.stringify(out.findings));
  assert.equal(out.open.length, 1, 'only the body pair is open: ' + JSON.stringify(out.open));
  assert.match(out.open[0].detail, /\.body-copy/, 'and it is the 16px one: ' + out.open[0].detail);
  assert.equal(out.sizeAware, 2, 'both headings are counted as meeting their own threshold');
});

test('the size reading takes the shorthand, the clamp and the weight a declaration states', () => {
  const d = site([
    '.sh{font:700 40px/1.1 system-ui,sans-serif}',
    '.shw{font:italic 800 clamp(56px,6vw,96px)/.95 system-ui,sans-serif}',
    '.cl{font-size:clamp(2rem,2.5rem,3rem)}',
    '.clv{font-size:clamp(2rem,4vw,3rem)}',
    '.mn{font-size:min(24px,2rem)}',
    '.mx{font-size:max(18px,2rem)}',
    '.mxv{font-size:max(18px,2vw)}',
    'h2.w400{font-size:26px;font-weight:400}',
    '.order{font-weight:700;font:400 18px/1.4 system-ui,sans-serif}',
    '/* a comment holding {braces} and font-size:99px */ .cm{font-size:21px}',
  ].join('\n'));
  assert.deepEqual(sizeOf(d, '.sh'), { px: 40, bold: true }, 'the shorthand states size and weight');
  assert.deepEqual(sizeOf(d, '.shw'), { px: 56, bold: true }, "a clamp in the shorthand takes its lower end and the shorthand's weight");
  assert.deepEqual(sizeOf(d, '.cl'), { px: 40, bold: false }, 'a resolvable middle value is what the design intends');
  assert.deepEqual(sizeOf(d, '.clv'), { px: 32, bold: false }, 'a viewport middle value falls back to the lower end');
  assert.deepEqual(sizeOf(d, '.mn'), { px: 24, bold: false }, 'min() resolves when every argument does');
  assert.deepEqual(sizeOf(d, '.mx'), { px: 32, bold: false }, 'max() resolves when every argument does');
  assert.deepEqual(sizeOf(d, '.mxv'), { px: 18, bold: false }, 'a viewport argument resolves now: max(18px,2vw) is 18px at the narrowest viewport (A693)');
  assert.deepEqual(sizeOf(d, 'h2.w400'), { px: 26, bold: false }, 'a heading that states its weight is read from the declaration');
  assert.deepEqual(sizeOf(d, '.order'), { px: 18, bold: false }, 'a later shorthand resets the weight it sets');
  assert.deepEqual(sizeOf(d, '.cm'), { px: 21, bold: false }, 'a comment is not read as declarations');
});

// A693: a viewport unit is a length once a viewport is given. The reading takes the viewports the page declares - its own
// media-query widths plus 320 and 1440 - and keeps the smallest size, which is the strictest threshold. vmin and vmax depend on
// the height as well, which a stylesheet read does not have, so they stay unreadable.
test('a viewport size is read at the viewports the page declares, and the smallest one decides', () => {
  const d = site([
    '.vw-big{font-size:26vw}',
    '.vw-small{font-size:1.2vw}',
    '.vw-clamp{font-size:clamp(2rem,4vw,3rem)}',
    '.vw-min{font-size:min(2rem,4vw)}',
    '.vw-vmin{font-size:3vmin}',
    '@media (max-width:600px){.vw-decl{font-size:10vw}}',
  ].join('\n'));
  assert.equal(Math.round(sizeOf(d, '.vw-big').px * 10) / 10, 83.2, '26vw at the narrowest viewport is 83.2px, still large text');
  assert.equal(Math.round(sizeOf(d, '.vw-small').px * 100) / 100, 3.84, '1.2vw at 320px is 3.84px');
  assert.equal(sizeOf(d, '.vw-clamp').px, 32, 'clamp(2rem,4vw,3rem) is held at its lower bound, 32px, at 320px');
  assert.equal(sizeOf(d, '.vw-min').px, 12.8, 'min(2rem,4vw) is 12.8px at the narrowest viewport');
  assert.deepEqual(sizeOf(d, '.vw-vmin'), { px: null, bold: false }, 'vmin needs a height, so it stays unreadable');
  assert.equal(Math.round(sizeOf(d, '.vw-decl').px * 10) / 10, 32, 'the page declares 600px and 10vw there is 60px; 320px is narrower, so 32px decides');
});
