// Link integrity for the component demos: no dead "#" footer links, no links to the
// sister repo, and every link into this repo points at a path that exists.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const COMP = join(ROOT, 'components');
const pages = readdirSync(COMP, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(COMP, d.name, 'index.html')))
  .map((d) => ({ name: d.name, html: readFileSync(join(COMP, d.name, 'index.html'), 'utf8') }));
const REPO = 'https://github.com/zyqorbusiness-lab/Ultra-Web-Developer/(?:blob|tree)/main/';

test('there are component demo pages to check', () => {
  assert.ok(pages.length >= 12);
});

test('no component page links to the sister repos', () => {
  for (const p of pages) {
    assert.doesNotMatch(p.html, /beast-website-builder|best-website-designer/, p.name);
  }
});

test('footer links are not dead "#" links', () => {
  for (const p of pages) {
    const dead = [...p.html.matchAll(/<a\b[^>]*\shref="#"[^>]*>([^<]{0,40})/g)]
      .filter((m) => !/data-cursor/.test(m[0]));
    assert.deepEqual(dead.map((m) => m[1]), [], p.name);
  }
});

test('every link into this repo points at a path that exists', () => {
  const re = new RegExp(REPO + '([^"#?\\s]+)', 'g');
  for (const p of pages) {
    for (const m of p.html.matchAll(re)) {
      const rel = decodeURIComponent(m[1]).replace(/\/$/, '');
      assert.ok(existsSync(join(ROOT, rel)), `${p.name}: missing ${rel}`);
    }
  }
});

test('component docs state the real component count', () => {
  const real = readdirSync(COMP, { withFileTypes: true }).filter((d) => d.isDirectory() && d.name !== '_shared').length;
  const files = [join(COMP, 'README.md'), join(COMP, 'index.html')];
  for (const f of files) {
    const t = readFileSync(f, 'utf8');
    for (const m of t.matchAll(/\b(\d+)\s+(?:detailed,?\s+)?(?:reusable\s+)?(?:UI\s+)?components\b/gi)) {
      assert.equal(Number(m[1]), real, `${f}: says ${m[0]} but ${real} component folders exist`);
    }
  }
});
