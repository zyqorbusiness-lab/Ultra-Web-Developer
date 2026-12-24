// C294: the two colour rules in tier-check read only a literal six-digit #hex with a trailing word boundary, so the
// banned indigo written as #6366f180, rgb(99,102,241), rgb(99 102 241 / 50%) or hsl() passed clean, and so did a pure
// black background written as #00000080, #000a, rgb(0,0,0) or rgba(0,0,0,.6). A colour is the same RGB triple however
// it is spelled, so the rules now normalise every spelling to a triple and compare that. Exact identity only: a near
// miss such as hsl(239,84%,67%), which lands on rgb(100,103,242), is a taste decision and is not caught.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TC = join(ROOT, 'skills', 'premium-tiers-normal-advanced-premium', 'scripts', 'tier-check.mjs');
const run = (decl) => {
  const d = mkdtempSync(join(tmpdir(), 'tier-colour-'));
  writeFileSync(join(d, 'index.html'), `<style>.a{${decl}}</style><p>Text</p>`);
  return spawnSync(process.execPath, [TC, d, '--tier', 'premium'], { encoding: 'utf8' }).stdout;
};
const NEON = 'banned AI/neon hex colour', PURE = 'pure black or pure white background';
// A221: the background rule read every block that mentioned a background, so a reset `body{background:#fff}` followed by
// the real canvas was reported as a pure white background on a page that ships warm paper. It reads the last declaration
// its selector makes now; an inline style attribute has no selector to share, so its own last declaration still counts.
const runHtml = (html) => {
  const d = mkdtempSync(join(tmpdir(), 'tier-bg-'));
  writeFileSync(join(d, 'index.html'), html);
  return spawnSync(process.execPath, [TC, d, '--tier', 'premium'], { encoding: 'utf8' }).stdout;
};
const page = (css) => runHtml(`<!doctype html><html><head><style>${css}</style></head><body><p>Text</p></body></html>`);
// A222: the same reading for the shadow and animation rules, which read a declaration out of the text scan rather than
// from the blocks: a shadow or an animation cancelled in a later block is not on the page, so reporting it is the A218
// false positive again. The font rule stays an occurrence rule by decision, and says so in the flag.
test('a shadow or an animation cancelled in a later block is not reported', () => {
  assert.match(page('p{box-shadow:0 8px 40px rgba(0,0,0,.2)}'), /large drop shadow/, 'a large shadow is still reported');
  assert.doesNotMatch(page('p{box-shadow:0 8px 40px rgba(0,0,0,.2)}p{box-shadow:none}'), /large drop shadow/, 'a shadow cancelled in a later block is clean');
  assert.match(page('p{animation:pulse 2s infinite}'), /infinite animation/, 'an infinite animation is still reported');
  assert.doesNotMatch(page('p{animation:pulse 2s infinite}p{animation:none}'), /infinite animation/, 'an animation cancelled in a later block is clean');
  assert.match(page('p{font-family:Inter,sans-serif}'), /occurrence rule/, 'the font flag says it is an occurrence rule');
});

test('the background rule judges the last declaration a selector makes', () => {
  assert.match(page('body{background:#fff}'), new RegExp(PURE), 'a pure white canvas is still reported');
  assert.doesNotMatch(page('body{background:#fff}body{background:#f5f2eb}'), new RegExp(PURE), 'a reset followed by the real canvas is clean');
  assert.match(page('body{background:#f5f2eb}body{background:#fff}'), new RegExp(PURE), 'the last declaration is the one that counts');
  assert.match(page('body{background:#fff}@media (max-width:640px){body{background:#f5f2eb}}'), new RegExp(PURE), 'a conditional background does not cancel the one before it');
  assert.match(runHtml('<!doctype html><html><head><style>body{background:#f5f2eb}</style></head><body><p style="background:#fff">x</p></body></html>'), new RegExp(PURE), 'an inline style attribute still counts: it has no selector to override it');
  assert.match(runHtml('<!doctype html><html><head><style>a{color:#6366f1}</style></head><body><p>Text</p></body></html>'), /occurrence rule/, 'the banned-colour flag says it is an occurrence rule');
});

test('a banned colour is caught in every spelling that names the same triple', () => {
  for (const decl of ['color:#6366f1', 'color:#6366f180', 'color:#6366f1ff', 'color:rgb(99,102,241)', 'color:rgba(99,102,241,0.5)', 'color:rgb(99 102 241 / 50%)', 'color:hsl(238.7,83.5%,66.7%)', 'color:rgb(38.8% 40% 94.5%)']) {
    assert.match(run(decl), new RegExp(NEON), decl);
  }
  for (const decl of ['color:#a855f7', 'color:rgb(168,85,247)', 'color:#7000ff', 'color:#0f172a', 'color:#e2ff32', 'color:#ccff00', 'color:#d4ff00', 'color:#00f0ff']) {
    assert.match(run(decl), new RegExp(NEON), decl);
  }
});

test('a permitted colour stays clean in every spelling', () => {
  for (const decl of ['color:#4f46e5', 'color:rgb(79,70,229)', 'color:hsl(243.2,75.6%,58.6%)', 'color:rgb(31% 27.5% 89.8%)', 'color:#1b1b1f', 'background:#1b1b1f', 'background:rgb(27,27,31)', 'background:linear-gradient(#fff,#000)']) {
    assert.doesNotMatch(run(decl), new RegExp(NEON), decl);
    assert.doesNotMatch(run(decl), new RegExp(PURE), decl);
  }
});

test('a pure black or white background is caught in every opaque spelling', () => {
  for (const decl of ['background:#000', 'background:#000000', 'background:rgb(0,0,0)', 'background:hsl(0,0%,0%)', 'background:#fff', 'background:#ffffff', 'background:rgb(255 255 255)', 'background:rgb(255,255,255)', 'background:rgb(100% 100% 100%)', 'background:rgb(0% 0% 0%)', '--card-bg:#000']) {
    assert.match(run(decl), new RegExp(PURE), decl);
  }
});

test('the background rule still reads only a value that starts with the colour', () => {
  assert.doesNotMatch(run('background:linear-gradient(180deg,#fff,#000)'), new RegExp(PURE), 'a gradient stop is not the page background');
  assert.doesNotMatch(run('color:#000'), new RegExp(PURE), 'a text colour is not a background');
});

// The banned-font rule read only `font-family`, so the same font set through the `font` shorthand passed.
test('the banned-font rule reads the font shorthand as well as the longhand', () => {
  const font = (decl) => {
    const d = mkdtempSync(join(tmpdir(), 'tier-font-'));
    writeFileSync(join(d, 'index.html'), `<style>.a{${decl}}</style><p>Text</p>`);
    return spawnSync(process.execPath, [TC, d, '--tier', 'premium'], { encoding: 'utf8' }).stdout;
  };
  assert.match(font('font-family:Inter,sans-serif'), /Inter \/ Geist/, 'the longhand is the baseline');
  assert.match(font("font-family:'Inter',sans-serif"), /Inter \/ Geist/, 'a quoted longhand is read');
  assert.match(font('font:400 16px/1.4 Inter,sans-serif'), /Inter \/ Geist/, 'the shorthand sets the same family');
  assert.match(font('font:italic 600 1rem "Space Grotesk",sans-serif'), /Inter \/ Geist/, 'a quoted family in the shorthand is read');
  assert.match(font('font:400 16px/1.4 Geist,sans-serif'), /Inter \/ Geist/, 'Geist in the shorthand is read');
  assert.doesNotMatch(font('font:400 16px/1.4 Interstate,sans-serif'), /Inter \/ Geist/, 'a family that merely starts with Inter is not Inter');
  assert.doesNotMatch(font('font:400 16px/1.4 "Space Grotesk Tight",sans-serif'), /Inter \/ Geist/, 'Space Grotesk Tight is the exemption the longhand rule already had');
});

// C299: comments are not declarations and not features. `<!-- old build used font-family: Inter -->` and
// `/* not lucide */` tripped the banned-font and Lucide rules on a page that has neither.
test('a comment is not a declaration and not a feature', () => {
  const page = (src) => {
    const d = mkdtempSync(join(tmpdir(), 'tier-comment-'));
    writeFileSync(join(d, 'index.html'), `<style>.a{font-family:"Host Grotesk",sans-serif;color:#333}</style><p>Text</p>${src}`);
    return spawnSync(process.execPath, [TC, d, '--tier', 'premium'], { encoding: 'utf8' }).stdout;
  };
  assert.doesNotMatch(page('<!-- old build used font-family: Inter -->'), /Inter \/ Geist/, 'an HTML comment naming the font is not the font');
  assert.doesNotMatch(page('<style>/* we dropped font-family: Inter */</style>'), /Inter \/ Geist/, 'a CSS comment naming the font is not the font');
  assert.doesNotMatch(page('<style>/* not lucide */</style>'), /Lucide/, 'a CSS comment naming Lucide is not Lucide');
  assert.doesNotMatch(page('<style>/* was #6366f1 */</style>'), /banned AI\/neon/, 'a CSS comment naming a banned colour is not that colour');
  assert.match(page('<style>.b{font-family:Inter,sans-serif}</style>'), /Inter \/ Geist/, 'a real declaration still flags');
});

// C300: A198 ignored alpha for colour identity, which made `rgba(255,255,255,.28)` - a glass scrim over a photo - a
// "pure white background". The background rule asks for an opaque colour; the neon rule still ignores alpha.
test('a translucent colour is a scrim, not the page background', () => {
  const page = (decl) => {
    const d = mkdtempSync(join(tmpdir(), 'tier-alpha-'));
    writeFileSync(join(d, 'index.html'), `<style>.a{${decl}}</style><p>Text</p>`);
    return spawnSync(process.execPath, [TC, d, '--tier', 'premium'], { encoding: 'utf8' }).stdout;
  };
  for (const decl of ['background:rgba(255,255,255,.28)', 'background:rgba(0,0,0,.5)', 'background:#ffffff80', 'background:#000a', 'background:rgb(255 255 255 / 28%)', 'background:rgb(100% 100% 100% / 28%)']) {
    assert.doesNotMatch(page(decl), /pure black or pure white/, decl);
  }
  for (const decl of ['background:#fff', 'background:#ffffff', 'background:rgb(0 0 0)', 'background:hsl(0,0%,0%)', 'background:rgba(0,0,0,1)']) {
    assert.match(page(decl), /pure black or pure white/, decl);
  }
  assert.match(page('color:rgba(99,102,241,.5)'), /banned AI\/neon/, 'a translucent banned colour is still that colour');
});

test('R-09: tier-check no longer owns the em dash rule', () => {
  // One rule, one owner: copy-lint reports it as copy-em-dash and this checker says nothing about it.
  const out = runHtml('<p>We built it — then rebuilt it.</p>');
  assert.doesNotMatch(out, /em dash/i, out);
});
