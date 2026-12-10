// Every public demo page (component, skill example, skill starter, showcase) carries a meta description of a
// useful length, so a shared link or a search result shows words chosen for it and not scraped body text.
// Fixtures, templates, vendor folders and the qa-harness sample sites are out of scope by folder: they are
// test inputs or builder placeholders, and some plant defects on purpose.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');

export const descriptionOf = (html) => {
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    if (!/\bname\s*=\s*["']description["']/i.test(m[0])) continue;
    const c = /\bcontent\s*=\s*("([^"]*)"|'([^']*)')/i.exec(m[0]);
    return (c?.[2] ?? c?.[3] ?? '').trim();
  }
  return null;
};

const pages = [];
for (const group of ['components', 'showcase']) {
  const base = path.join(root, group);
  if (!fs.existsSync(base)) continue;
  for (const e of fs.readdirSync(base, { withFileTypes: true })) {
    const p = path.join(base, e.name, 'index.html');
    if (e.isDirectory() && fs.existsSync(p)) pages.push(p);
  }
}
for (const e of fs.readdirSync(path.join(root, 'skills'), { withFileTypes: true })) {
  if (!e.isDirectory()) continue;
  for (const sub of ['examples', 'starter']) {
    const p = path.join(root, 'skills', e.name, sub, 'index.html');
    if (fs.existsSync(p)) pages.push(p);
  }
}

test('meta description: every demo and starter page has one of 50 to 160 characters', () => {
  assert.ok(pages.length > 30, `expected the sweep to find pages, found ${pages.length}`);
  const bad = [];
  for (const p of pages) {
    const d = descriptionOf(fs.readFileSync(p, 'utf8'));
    if (!d) bad.push(`${path.relative(root, p)}: no meta description`);
    else if (d.length < 50) bad.push(`${path.relative(root, p)}: description is ${d.length} chars, under 50`);
    else if (d.length > 160) bad.push(`${path.relative(root, p)}: description is ${d.length} chars, over 160`);
  }
  assert.deepEqual(bad, [], bad.join('\n'));
});

test('meta description: the reader finds a description and rejects a missing or empty one', () => {
  assert.equal(descriptionOf('<meta name="description" content="x y">'), 'x y');
  assert.equal(descriptionOf("<meta content='a b' name='description'>"), 'a b');
  assert.equal(descriptionOf('<title>t</title>'), null);
  assert.equal(descriptionOf('<meta name="description" content="">'), '');
});
