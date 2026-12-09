import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

// C101 condition: the five product-hero-system pattern components stay only while they
// carry no "ayzz" string and no copied asset. Binary assets are hash-pinned; the file set
// is pinned so a new asset cannot appear without a deliberate manifest edit in the diff.
// Code files (html/css/js/README) are not hash-pinned so the components can evolve.
const FIVE = ['colourway-morph', 'exploded-callouts', 'giant-type-hero', 'orbit-fan', 'travelling-product'];

const ASSETS = {
  'colourway-morph/preview.webp': '82a83050af07a7ce2886a256c13fba4b1e9652bc66385b66f8e2a06cec64f231',
  'exploded-callouts/preview.webp': '15dce0c6e9c2a203546d67ce140f5f8123b300d5e3f1052b62468f4e4b5c964a',
  'giant-type-hero/preview.webp': '5eb7f86a26df1b0206d8d68d74994682c4f2b1d368b075497825ac09e96ac561',
  'orbit-fan/preview.webp': '0739d703a05a2d707a3e868350665b90cec5682b0887ebe99550fe007bbc4931',
  'travelling-product/preview.webp': 'dbb174788dafd3bbfe9b664576d59fe3ce71b4170df852e73d1f66df61f2b001',
};

const FILE_SET = {
  'colourway-morph': ['README.md', 'colourway-morph.css', 'colourway-morph.js', 'index.html', 'preview.webp', 'preview.webp.credit.json'],
  'exploded-callouts': ['README.md', 'exploded-callouts.css', 'exploded-callouts.js', 'index.html', 'preview.webp', 'preview.webp.credit.json'],
  'giant-type-hero': ['README.md', 'giant-type-hero.css', 'giant-type-hero.js', 'index.html', 'preview.webp', 'preview.webp.credit.json'],
  'orbit-fan': ['README.md', 'index.html', 'orbit-fan.css', 'orbit-fan.js', 'preview.webp', 'preview.webp.credit.json'],
  'travelling-product': ['README.md', 'index.html', 'preview.webp', 'preview.webp.credit.json', 'travelling-product.css', 'travelling-product.js'],
};

const walk = (d, o = []) => {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) walk(p, o); else o.push(p);
  }
  return o;
};

test('the five pattern components contain no "ayzz" string', () => {
  const hits = [];
  for (const c of FIVE) {
    for (const f of walk(join('components', c))) {
      const buf = readFileSync(f);
      if (buf.toString('latin1').toLowerCase().includes('ayzz')) hits.push(f);
    }
  }
  assert.deepEqual(hits, [], '"ayzz" found in: ' + hits.join(', '));
});

test('the five pattern components carry no copied or new asset (hash + file-set manifest)', () => {
  for (const [rel, want] of Object.entries(ASSETS)) {
    const got = createHash('sha256').update(readFileSync(join('components', rel))).digest('hex');
    assert.equal(got, want, `${rel}: asset hash changed - a replaced asset needs a deliberate manifest edit`);
  }
  for (const c of FIVE) {
    const got = readdirSync(join('components', c)).filter((f) => statSync(join('components', c, f)).isFile()).sort();
    assert.deepEqual(got, [...FILE_SET[c]].sort(), `${c}: file set changed - add new files to the manifest deliberately`);
  }
});
