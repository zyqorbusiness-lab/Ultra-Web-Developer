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

const site = (spec) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'lf-'));
  fs.writeFileSync(path.join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Floor</title>
<style>body{margin:0;font:400 17px/1.5 system-ui,sans-serif}.tiny{font-size:11px}</style></head>
<body><main><h1>Floor</h1><p class="tiny">A small label</p><p>Body copy that is fine.</p></main></body></html>`);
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
