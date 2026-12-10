// Every page that carries something focusable declares a :focus-visible ring that actually shows, so a
// keyboard user can see where they are. A page with nothing to tab to is out of scope, not exempted by name.
// The gate reads the declarations, not the selector: ":focus-visible{outline:none}" is a rule that hides
// focus and must fail, which is the whole point of checking the block instead of the string (N25).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');

// Every selector block that mentions :focus-visible, with its declarations.
export const focusRules = (src) => {
  const rules = [];
  for (const m of src.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/:focus-visible/.test(m[1])) continue;
    rules.push({ selector: m[1].trim().split('\n').pop().trim(), decls: m[2] });
  }
  return rules;
};

// Visible width in pixels of the outline a block declares, 0 when it declares none or hides it.
export const outlinePx = (decls) => {
  const width = /outline-width\s*:\s*([^;]+)/i.exec(decls);
  const shorthand = /(?:^|[;\s])outline\s*:\s*([^;]+)/i.exec(decls);
  const value = (width?.[1] ?? shorthand?.[1] ?? '').trim().toLowerCase();
  if (!value) return 0;
  if (/^(none|0|0px|0rem)\b/.test(value)) return 0;
  const px = /(\d*\.?\d+)\s*px\b/.exec(value);
  if (px) return Number(px[1]);
  const rel = /(\d*\.?\d+)\s*(rem|em)\b/.exec(value);
  if (rel) return Number(rel[1]) * 16;
  // "solid currentColor" and friends: a keyword width is visible, a bare colour or style is the default width
  return /\b(thin|medium|thick|solid|dashed|dotted|double|groove|ridge|inset|outset)\b/.test(value) ? 1 : 0;
};

// A box-shadow that is not a reset also draws a ring.
export const shadowPx = (decls) => {
  const m = /box-shadow\s*:\s*([^;]+)/i.exec(decls);
  if (!m) return 0;
  const value = m[1].trim().toLowerCase();
  if (/^none\b/.test(value)) return 0;
  const px = /(\d*\.?\d+)px/.exec(value);
  return px ? Number(px[1]) : 0;
};

// A page passes when at least one :focus-visible block draws something a person can see.
export const focusIndicator = (src) => {
  const rules = focusRules(src);
  const visible = rules.filter((r) => outlinePx(r.decls) > 0 || shadowPx(r.decls) > 0);
  return { rules, visible, ok: rules.length > 0 && visible.length > 0 };
};

const pages = [];
for (const group of ['components', 'skills', 'showcase']) {
  const base = path.join(root, group);
  if (!fs.existsSync(base)) continue;
  for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const candidate = group === 'skills' ? path.join(base, entry.name, 'examples', 'index.html') : path.join(base, entry.name, 'index.html');
    if (fs.existsSync(candidate)) pages.push(candidate);
  }
}

const sourceOf = (page) => {
  const dir = path.dirname(page);
  return fs.readdirSync(dir).filter((f) => /\.(html|css)$/.test(f)).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
};

test('focus ring: every page with a link, button or tabindex declares a visible :focus-visible indicator', () => {
  assert.ok(pages.length > 20, `expected the page sweep to find pages, found ${pages.length}`);
  const missing = [];
  for (const page of pages) {
    const src = sourceOf(page);
    if (!/<a\s|<button|<summary|\btabindex=/.test(src)) continue;
    const { rules, ok } = focusIndicator(src);
    if (!ok) missing.push(`${path.relative(root, page)} (${rules.length} :focus-visible rule(s), none drawing a ring)`);
  }
  assert.deepEqual(missing, [], `pages with focusable content and no visible focus indicator:\n${missing.join('\n')}`);
});

test('focus ring: every repaired page draws an outline of at least 1px', () => {
  const repaired = [
    'components/marquee/marquee.css', 'components/mega-menu/mega-menu.css', 'components/preloader/preloader.css',
    'components/quote-carousel/quote-carousel.css', 'components/split-text/split-text.css', 'components/sticky-story/sticky-story.css',
    'skills/typography-premium/examples/index.html',
    'components/cursor-follower/cursor-follower.css', 'components/page-transition/page-transition.css',
  ];
  for (const rel of repaired) {
    const src = fs.readFileSync(path.join(root, rel), 'utf8');
    const { visible } = focusIndicator(src);
    assert.ok(visible.length > 0, `${rel} declares no :focus-visible rule that draws a ring`);
    const widths = visible.map((r) => Math.max(outlinePx(r.decls), shadowPx(r.decls)));
    assert.ok(Math.max(...widths) >= 1, `${rel} declares a ring thinner than 1px`);
  }
});

test('focus ring: a rule that hides the outline does not pass, and a ring of either kind does', () => {
  const hidden = [
    ':focus-visible{outline:none}',
    ':focus-visible{outline:0}',
    ':focus-visible{outline:0px solid currentColor}',
    ':focus-visible{outline-width:0}',
    ':focus-visible{color:red}',
    ':focus-visible{box-shadow:none}',
    'a:hover{outline:2px solid currentColor}',
  ];
  for (const css of hidden) assert.equal(focusIndicator(css).ok, false, `this should not count as a focus ring: ${css}`);
  const shown = [
    ':focus-visible{outline:2px solid currentColor}',
    ':focus-visible{outline:1px dashed var(--acc,#D4743A);outline-offset:3px}',
    ':focus-visible{outline-width:2px;outline-style:solid}',
    ':focus-visible{outline:none;box-shadow:0 0 0 3px currentColor}',
    '@media (prefers-reduced-motion:no-preference){a:focus-visible{outline:2px solid currentColor}}',
  ];
  for (const css of shown) assert.equal(focusIndicator(css).ok, true, `this should count as a focus ring: ${css}`);
});
