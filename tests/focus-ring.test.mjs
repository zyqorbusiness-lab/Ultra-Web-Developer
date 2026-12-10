// Every page that carries something focusable declares a :focus-visible ring in its own source, so a
// keyboard user can see where they are. A page with nothing to tab to is out of scope, not exempted by name.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');

const pages = [];
for (const group of ['components', 'skills', 'showcase']) {
  const base = path.join(root, group);
  if (!fs.existsSync(base)) continue;
  for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    for (const candidate of group === 'skills' ? [path.join(base, entry.name, 'examples', 'index.html')] : [path.join(base, entry.name, 'index.html')]) {
      if (fs.existsSync(candidate)) pages.push(candidate);
    }
  }
}

const sourceOf = (page) => {
  const dir = path.dirname(page);
  const files = fs.readdirSync(dir).filter((f) => /\.(html|css)$/.test(f));
  return files.map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
};

test('focus ring: every page with a link, button or tabindex declares :focus-visible', () => {
  assert.ok(pages.length > 20, `expected the page sweep to find pages, found ${pages.length}`);
  const missing = [];
  for (const page of pages) {
    const src = sourceOf(page);
    if (!/<a\s|<button|<summary|\btabindex=/.test(src)) continue;
    if (!/:focus-visible/.test(src)) missing.push(path.relative(root, page));
  }
  assert.deepEqual(missing, [], `pages with focusable content and no :focus-visible ring:\n${missing.join('\n')}`);
});

test('focus ring: the rule sets an outline rather than only changing colour', () => {
  const rule = fs.readFileSync(path.join(root, 'components/marquee/marquee.css'), 'utf8');
  const block = rule.slice(rule.indexOf(':focus-visible'));
  assert.match(block, /outline:\s*2px solid/, 'the shared ring keeps a visible outline, not a colour shift alone');
});
