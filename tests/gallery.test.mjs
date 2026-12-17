import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'components/gallery.html');
const run = (args) => spawnSync(process.execPath, [join(ROOT, 'tools/gallery.mjs'), ...args], { encoding: 'utf8' });

// The page is generated, so the first test is that the committed file is what the generator writes: a gallery that drifts
// from the components is the record-versus-thing failure this repo keeps finding.
test('the committed gallery is what the generator writes', () => {
  const r = run(['--check']);
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

// Every component must be discoverable, and every preview must be the component's own page - never a screenshot standing
// in for one. Both are checked against the folders, not against a list in the generator.
test('every component folder is in the page, and every preview points at its own demo page', () => {
  const html = readFileSync(OUT, 'utf8');
  const dirs = readdirSync(join(ROOT, 'components'), { withFileTypes: true })
    .filter((e) => e.isDirectory() && e.name !== '_shared' && existsSync(join(ROOT, 'components', e.name, 'index.html')))
    .map((e) => e.name);
  assert.ok(dirs.length >= 16, `expected at least 16 components, found ${dirs.length}`);
  for (const d of dirs) {
    assert.match(html, new RegExp(`id="${d}"`), `${d} has no section`);
    assert.match(html, new RegExp(`src="${d}/index\\.html"`), `${d} has no live preview of its own page`);
    assert.ok(existsSync(join(ROOT, 'components', d, 'index.html')), `${d}/index.html must exist for the iframe to load`);
  }
});

// A preview that is an image is the thing the brief forbids; there must be no <img> of a component anywhere in the page.
test('the page carries no screenshot pretending to be a preview', () => {
  const html = readFileSync(OUT, 'utf8');
  assert.doesNotMatch(html, /<img\b/, 'no images: every preview is the component itself');
  assert.match(html, /<iframe/, 'previews are iframes of the component pages');
});

// Copy-code needs the source in the page: every file the component ships has a panel and a copy button that names it.
test('every shipped source file has a panel and a copy button', () => {
  const html = readFileSync(OUT, 'utf8');
  for (const d of readdirSync(join(ROOT, 'components'), { withFileTypes: true }).filter((e) => e.isDirectory() && e.name !== '_shared').map((e) => e.name)) {
    if (!existsSync(join(ROOT, 'components', d, 'index.html'))) continue;
    for (const f of readdirSync(join(ROOT, 'components', d)).filter((x) => /\.(html|css|js)$/i.test(x))) {
      const id = `src-${d}-${f.replace(/\W/g, '')}`;
      assert.match(html, new RegExp(`id="${id}"`), `${d}/${f} has no source panel`);
      assert.match(html, new RegExp(`data-target="${id}"`), `${d}/${f} has no copy button`);
    }
  }
});

// The reference walk in tools/validate.mjs skips this page because it quotes source as text; its real references are
// checked here instead, against the disk, so the skip does not lose the coverage.
test('every real reference on the page resolves: the favicon and each iframe target', () => {
  const html = readFileSync(OUT, 'utf8');
  const refs = [...html.matchAll(/<(?:iframe|link)[^>]*(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(refs.length >= 17, `expected the favicon and 16 previews, found ${refs.length}`);
  for (const r of refs) {
    if (/^(https?:|data:|#)/.test(r)) continue;
    const target = join(ROOT, 'components', r);
    assert.ok(existsSync(target), `${r} does not resolve from components/`);
  }
});
