// slop-check reports tiny-text as a WARN, so a page could carry a label under the 12px floor and stay green. The ship
// gate promotes it to a FAIL, and the one way through is a recorded acceptance that names the selector, kept with the
// page's own decisions so a reader can audit it later. Both directions are proved here: an unaccepted label fails, and
// the same label with an acceptance naming it passes, while an acceptance for a different selector does not.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { labelFloor } from '../tools/label-floor.mjs';

const site = (spec, css = '.tiny{font-size:11px}', body = '<p class="tiny">A small label</p>') => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-'));
  fs.writeFileSync(path.join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Floor</title>
<style>body{margin:0;font:400 17px/1.5 system-ui,sans-serif}${css}</style></head>
<body><main><h1>Floor</h1>${body}<p>Body copy that is fine.</p></main></body></html>`);
  if (spec) fs.writeFileSync(path.join(d, 'SPEC.md'), spec);
  return d;
};

test('a label under the floor fails unless a recorded acceptance names it', () => {
  const bare = labelFloor(site());
  assert.equal(bare.open.length, 1, 'the 11px label is open: ' + JSON.stringify(bare.findings));
  assert.match(bare.open[0].detail, /\.tiny/);

  const named = labelFloor(site('# Spec\n\ntiny-text accepted: .tiny - printed on the drawn dial, not page copy\n'));
  assert.equal(named.open.length, 0, 'an acceptance naming the selector closes it');
  assert.deepEqual(named.accepted, ['.tiny']);

  const other = labelFloor(site('# Spec\n\ntiny-text accepted: .something-else - not this one\n'));
  assert.equal(other.open.length, 1, 'an acceptance for another selector does not close it');
});

// A selector is not always one word, and the acceptance used to be read to the first whitespace: `.hero .eyebrow` was
// recorded as `.hero`, so a page with the acceptance written down still failed the gate (A601). Both forms below are
// measured against a page that really renders a label under the floor.
test('an acceptance naming a descendant selector closes it', () => {
  const dir = site('# Spec\n\ntiny-text accepted: .hero .eyebrow - the kicker is printed small by design\n',
    '.hero .eyebrow{font-size:11px}', '<div class="hero"><p class="eyebrow">A small kicker</p></div>');
  const bare = labelFloor(site(undefined, '.hero .eyebrow{font-size:11px}', '<div class="hero"><p class="eyebrow">A small kicker</p></div>'));
  assert.equal(bare.open.length, 1, 'the descendant label is open with no acceptance: ' + JSON.stringify(bare.findings));
  assert.match(bare.open[0].detail, /\.hero \.eyebrow/);
  const named = labelFloor(dir);
  assert.deepEqual(named.accepted, ['.hero', '.hero .eyebrow'], 'both readings are recorded');
  assert.equal(named.open.length, 0, 'an acceptance naming the descendant selector closes it: ' + JSON.stringify(named.open));
});

test('a comma block is closed only when every selector in it is named', () => {
  const css = '.a, .b{font-size:11px}', body = '<p class="a">One label</p><p class="b">Two label</p>';
  const both = labelFloor(site('# Spec\n\ntiny-text accepted: .a, .b - both labels are small by design\n', css, body));
  assert.equal(both.open.length, 0, 'naming both selectors closes the block: ' + JSON.stringify(both.open));
  assert.deepEqual(both.accepted, ['.a', '.b']);
  const one = labelFloor(site('# Spec\n\ntiny-text accepted: .a - only the first label is small\n', css, body));
  assert.equal(one.open.length, 1, 'naming one selector of two does not silence the other');
  assert.match(one.open[0].detail, /\.a, \.b/);
});

// The header states this limitation, and this is the test that keeps the statement true: because the first-word reading
// is kept for every acceptance and not only old ones, an acceptance naming `.hero .eyebrow` also closes a finding on
// `.hero` itself. Narrowing that to old acceptances would break the backward-compatibility guarantee A601 makes, so the
// behaviour is pinned rather than fixed.
test('an acceptance naming a descendant selector also closes a finding on its first word', () => {
  const acceptance = '# Spec\n\ntiny-text accepted: .hero .eyebrow - the kicker is printed small by design\n';
  const plain = labelFloor(site(acceptance, '.hero{font-size:11px}', '<div class="hero">A small kicker</div>'));
  assert.equal(plain.open.length, 0, 'the first word .hero is recorded and closes the plain class too');
  const other = labelFloor(site(acceptance, '.panel{font-size:11px}', '<div class="panel">A small kicker</div>'));
  assert.equal(other.open.length, 1, 'a selector the acceptance does not name stays open');
});

// A selector list can be written across two lines, and the block reader reports the selector as written: `.card .meta,` then
// `.card .note`. Reading it as written is what makes both halves match an acceptance, and both have to be named.
test('a comma block written across two lines is closed only when both selectors are named', () => {
  const css = '.card .meta,\n.card .note{font-size:11px}', body = '<p class="meta">One label</p><p class="note">Two label</p>';
  const both = labelFloor(site('# Spec\n\ntiny-text accepted: .card .meta, .card .note - both labels are small by design\n', css, body));
  assert.equal(both.open.length, 0, 'naming both halves of the multi-line block closes it: ' + JSON.stringify(both.open));
  const one = labelFloor(site('# Spec\n\ntiny-text accepted: .card .meta - only the first label is small\n', css, body));
  assert.equal(one.open.length, 1, 'naming one half leaves the block open');
});
