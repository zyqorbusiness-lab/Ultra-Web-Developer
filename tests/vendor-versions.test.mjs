// The version banner inside each vendored library must match the table in vendor/README.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const readme = fs.readFileSync(path.join(root, 'vendor/README.md'), 'utf8');
const row = (file) => { const m = readme.match(new RegExp('\\| `' + file.replace('.', '\\.') + '` \\|[^|]*\\| ([^ |]+) \\|')); assert.ok(m, file + ' missing from vendor/README.md'); return m[1]; };
const banners = {
  'gsap.min.js': (t) => t.match(/GSAP (\d+\.\d+\.\d+)/)?.[1],
  'ScrollTrigger.min.js': (t) => t.match(/ScrollTrigger (\d+\.\d+\.\d+)/)?.[1],
  'lenis.min.js': (t) => t.match(/var e=`(\d+\.\d+\.\d+)`/)?.[1],
};
for (const dir of ['vendor', 'skills/motion-and-scroll-storytelling/examples/vendor']) {
  for (const [file, get] of Object.entries(banners)) {
    if (!fs.existsSync(path.join(root, dir, file))) continue;   // gsap.min.js lives only in vendor/ (no duplicate copy, see no-duplicate-files test)
    test(`${dir}/${file} banner matches vendor/README.md`, () => {
      assert.equal(get(fs.readFileSync(path.join(root, dir, file), 'utf8')), row(file));
    });
  }
}
test('three.js revision matches vendor/README.md', () => {
  const core = fs.readFileSync(path.join(root, 'vendor/three/three.core.min.js'), 'utf8');
  assert.match(core, new RegExp('"' + row('three/').replace('r', '') + '"'));
});
test('vendor/README.md names the GSAP licence and URL, not MIT', () => {
  assert.match(readme, /https:\/\/gsap\.com\/standard-license/);
  assert.doesNotMatch(readme, /\| `(gsap|ScrollTrigger)\.min\.js` \|[^\n]*MIT/);
});
