import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SC = join(ROOT, 'skills/anti-ui-slop/scripts/slop-check.mjs'), FX = join(ROOT, 'skills/anti-ui-slop/fixtures');
const run = (p) => spawnSync(process.execPath, [SC, p], { encoding: 'utf8' });
const FIRST = ['bounce-easing', 'all-caps-body', 'blinking', 'tiny-text', 'flat-hierarchy', 'long-lines'];
const RULES = [...FIRST, ...Object.keys(FIX)];
for (const r of RULES) test(`${r}: fires on its bad fixture, silent on its clean fixture`, () => {
  const bad = run(join(FX, `${r}-bad.html`)), clean = run(join(FX, `${r}-clean.html`));
  assert.match(bad.stdout, new RegExp(`(FAIL|WARN) ${r}:`), bad.stdout);
  assert.equal(clean.stdout.includes(`${r}:`), false, clean.stdout);
  assert.equal(clean.status, 0);
});
test('numbered-section-labels: a numbered section hiding inside a list row is still a section label (N23)', () => {
  const d = mkdtempSync(join(tmpdir(), 'slop-li-'));
  const page = (body) => { writeFileSync(join(d, 'index.html'), `<style>p{color:#333;background:#fff}</style>${body}`); return run(d).stdout; };
  const row = (n, inner) => `<li><span>0${n}</span>${inner}</li>`;
  const long = 'A project row with a long description that runs well past the short-row limit the rule allows for plain list numbering, so this row is not simple numbering any more.';
  assert.match(page('<ol>' + [1, 2, 3].map((n) => row(n, '<h2>About</h2>')).join('') + '</ol>'), /numbered-section-labels/, 'a list row holding a heading is a section');
  assert.match(page('<ul>' + [1, 2, 3].map((n) => row(n, long)).join('') + '</ul>'), /numbered-section-labels/, 'a long list row is not plain numbering');
  assert.doesNotMatch(page('<ul>' + [1, 2, 3].map((n) => row(n, 'First project')).join('') + '</ul>'), /numbered-section-labels/, 'short rows are list numbering');
});

// The rule used to read only `repeat(3, 1fr)`, so a hand-written `1fr 1fr 1fr` row, the same three identical card
// columns, passed silently. Both spellings render the same row and both count now; a mixed row and a two-track row
// still do not, so the rule did not become "any grid on a card selector".
test('three-equal-cards reads three equal tracks however they are written, and leaves a mixed row alone', () => {
  const d = mkdtempSync(join(tmpdir(), 'slop-grid-'));
  const page = (css) => { writeFileSync(join(d, 'index.html'), `<style>${css}</style><div class="cards"><p>a</p><p>b</p><p>c</p></div>`); return run(d).stdout; };
  assert.match(page('.cards{display:grid;grid-template-columns:1fr 1fr 1fr}'), /three-equal-cards/, 'three identical fr tracks');
  assert.match(page('.cards{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1fr)}'), /three-equal-cards/, 'three identical minmax tracks');
  assert.match(page('.cards{display:grid;grid-template-columns:repeat(3,1fr)}'), /three-equal-cards/, 'the repeat() spelling still counts');
  assert.match(page('.cards{display:grid;grid-template-columns:200px 200px 200px}'), /three-equal-cards/, 'three equal fixed columns are the same tell');
  assert.match(page('.cards{display:grid;grid-template-columns:12rem 12rem 12rem}'), /three-equal-cards/, 'three equal rem columns are the same tell');
  assert.match(page('.cards{display:grid;grid-template-columns:10em 10em 10em}'), /three-equal-cards/, 'three equal em columns are the same tell');
  assert.match(page('.cards{display:grid;grid-template-columns:24ch 24ch 24ch}'), /three-equal-cards/, 'any length unit counts, not a list of known ones');
  assert.match(page('.cards{display:grid;grid-template-columns:33% 33% 33%}'), /three-equal-cards/, 'three equal percent columns are the same tell');
  assert.match(page('.cards{display:grid;grid-template-columns:repeat(3,var(--col))}'), /three-equal-cards/, 'repeat(3, var()) is three identical tracks by construction');
  assert.match(page('.cards{display:grid;grid-template-columns:repeat(3,200px)}'), /three-equal-cards/, 'repeat(3, 200px) is three identical tracks');
  assert.doesNotMatch(page('.cards{display:grid;grid-template-columns:1fr 2fr 1fr}'), /three-equal-cards/, 'a mixed row is not three equal columns');
  assert.doesNotMatch(page('.cards{display:grid;grid-template-columns:1fr 1fr}'), /three-equal-cards/, 'two tracks are not three');
  assert.doesNotMatch(page('.cards{display:grid;grid-template-columns:200px 400px 200px}'), /three-equal-cards/, 'three fixed columns of different widths are not equal');
  assert.doesNotMatch(page('.cards{display:grid;grid-template-columns:10em 20em 10em}'), /three-equal-cards/, 'a mixed em row is not three equal columns');
  assert.doesNotMatch(page('.cards{display:grid;grid-template-columns:auto auto auto}'), /three-equal-cards/, 'auto tracks size to content, so they are not equal columns');
  assert.doesNotMatch(page('.cards{display:grid;grid-template-columns:repeat(3,auto)}'), /three-equal-cards/, 'repeat(3, auto) is the one repeat() spelling that is not three equal columns');
});

// uniform-shadow compared the raw declaration text, so the same shadow typed with different spacing, a `0px`, or a
// trailing zero in its alpha counted as five different shadows and passed. It is counted by value now, and genuinely
// different layers still pass, so the rule did not become "any five shadows".
test('uniform-shadow counts the same shadow however it is typed, and leaves varied layers alone', () => {
  const d = mkdtempSync(join(tmpdir(), 'slop-shadow-'));
  const page = (css) => { writeFileSync(join(d, 'index.html'), `<style>${css}</style><p>Text here.</p>`); return run(d).stdout; };
  const tight = '0 4px 12px rgba(0,0,0,.2)';
  const mixed = [tight, tight, tight, '0 4px 12px rgba(0, 0, 0, 0.2)', '0px 4px 12px rgba(0,0,0,0.20)'];
  assert.match(page(mixed.map((v, i) => `.s${i}{box-shadow:${v}}`).join('')), /uniform-shadow/, 'one shadow typed five ways is one shadow');
  const varied = ['0 4px 12px rgba(0,0,0,.2)', '0 2px 6px rgba(0,0,0,.12)', '0 8px 24px rgba(0,0,0,.16)', '0 1px 3px rgba(0,0,0,.1)', '0 12px 32px rgba(0,0,0,.18)'];
  assert.doesNotMatch(page(varied.map((v, i) => `.s${i}{box-shadow:${v}}`).join('')), /uniform-shadow/, 'different layers are not one shadow');
  const five = (v) => page(Array.from({ length: 5 }, (_, i) => `.s${i}{box-shadow:${v}}`).join(''));
  // Colour notation is the same tell: the alpha in a hex pair, a percentage alpha and a named colour all describe the
  // shadow the rule is counting.
  assert.match(page(['0 4px 12px #00000033', '0 4px 12px rgba(0,0,0,.2)', '0 4px 12px rgb(0 0 0 / 20%)', '0 4px 12px rgb(0 0 0 / .2)', '0 4px 12px rgba(0,0,0,0.2)'].map((v, i) => `.s${i}{box-shadow:${v}}`).join('')), /uniform-shadow/, 'one shadow in five colour notations');
  assert.match(page(['0 0 0 2px black', '0 0 0 2px #000', '0 0 0 2px rgb(0,0,0)', '0 0 0 2px #000000', '0 0 0 2px rgba(0,0,0,1)'].map((v, i) => `.s${i}{box-shadow:${v}}`).join('')), /uniform-shadow/, 'a named colour and its hex and rgb forms are one shadow');
  // The inset hairline exemption reads the keyword in either position, and it stays inset-only: a plain ring is a shadow.
  assert.doesNotMatch(five('0 1px 0 0 rgba(255,255,255,.1) inset'), /uniform-shadow/, 'inset after the lengths is still an inset hairline');
  assert.doesNotMatch(five('inset 0 1px 0 rgba(255,255,255,.1)'), /uniform-shadow/, 'inset before the lengths is still an inset hairline');
  assert.match(five('0 0 0 1px rgba(0,0,0,.06)'), /uniform-shadow/, 'a non-inset ring is a repeated shadow, not an inset depth mark');
});

// uniform-radius compared the declaration text, so three cards at 12px and three written 12px 12px 12px 12px were two
// values and the rule stayed silent. It reads the four corners now; genuinely different radii and pills still pass.
test('uniform-radius reads one radius however many corners it is written with', () => {
  const d = mkdtempSync(join(tmpdir(), 'slop-radius-'));
  const six = (vals) => { writeFileSync(join(d, 'index.html'), `<style>${vals.map((v, i) => `.s${i}{border-radius:${v}}`).join('')}</style><p>Text here.</p>`); return run(d).stdout; };
  assert.match(six(['12px', '12px', '12px', '12px 12px 12px 12px', '12px 12px 12px 12px', '12px 12px 12px 12px']), /uniform-radius/, 'the shorthand and the four-value form are one radius');
  assert.match(six(['12px 12px', '12px 12px', '12px 12px', '12px', '12px', '12px']), /uniform-radius/, 'the two-value form is the same radius');
  assert.match(six(['12px 12px 12px', '12px 12px 12px', '12px 12px 12px', '12px', '12px', '12px']), /uniform-radius/, 'the three-value form is the same radius');
  assert.match(six(['12px 0 12px 0', '12px 0', '12px 0', '12px 0', '12px 0', '12px 0']), /uniform-radius/, 'an asymmetric radius written short and long is one radius');
  assert.doesNotMatch(six(['8px', '12px', '16px', '4px', '24px', '6px']), /uniform-radius/, 'different radii are not one radius');
  assert.doesNotMatch(six(['999px', '999px', '999px', '999px', '999px', '999px']), /uniform-radius/, 'a pill stays exempt');
  // An elliptical radius expands into a horizontal list and a vertical list; the two spellings of the same one are one radius.
  assert.match(six(['12px / 8px', '12px / 8px', '12px / 8px', '12px 12px 12px 12px / 8px 8px 8px 8px', '12px 12px 12px 12px / 8px 8px 8px 8px', '12px 12px 12px 12px / 8px 8px 8px 8px']), /uniform-radius/, 'the elliptical shorthand and its expanded form are one radius');
  assert.doesNotMatch(six(['12px / 8px', '12px / 8px', '12px / 8px', '12px', '12px', '12px']), /uniform-radius/, 'an elliptical radius is not the plain radius with the same horizontal value');
  assert.doesNotMatch(six(['50% / 20%', '50% / 20%', '50% / 20%', '50% / 20%', '50% / 20%', '50% / 20%']), /uniform-radius/, 'an elliptical pill stays exempt');
  // The zero-radius exclusion is a value test now. It used to be a `^0\b` prefix test, which also matched between the 0
  // and the dot, so every 0.x radius was dropped as if it were zero, and 0.25rem, 0.5rem and 0.75rem are the common ones.
  assert.match(six(['0.5rem', '0.5rem', '0.5rem', '0.5rem', '0.5rem', '0.5rem']), /uniform-radius/, '0.5rem is a radius, not a zero');
  assert.match(six(['0.75rem', '0.75rem', '0.75rem', '0.75rem', '0.75rem', '0.75rem']), /uniform-radius/, '0.75rem is a radius, not a zero');
  assert.match(six(['0.25rem', '0.25rem', '0.25rem', '0.25rem', '0.25rem', '0.25rem']), /uniform-radius/, '0.25rem is a radius, not a zero');
  assert.match(six(['0.999rem', '0.999rem', '0.999rem', '0.999rem', '0.999rem', '0.999rem']), /uniform-radius/, '0.999rem is a radius, not the 999px pill');
  assert.doesNotMatch(six(['0', '0', '0', '0', '0', '0']), /uniform-radius/, 'a radius of zero is not a shape');
  assert.doesNotMatch(six(['0px', '0px', '0px', '0px', '0px', '0px']), /uniform-radius/, 'a radius of 0px is not a shape');
  assert.doesNotMatch(six(['0 0 0 0', '0 0 0 0', '0 0 0 0', '0 0 0 0', '0 0 0 0', '0 0 0 0']), /uniform-radius/, 'a zero radius written four times is still zero');
});

// The px() helper matched only lowercase units, so a declaration written 10PX or 0.5REM was not measured at all and an
// 8PX body size read as clean. CSS units are case-insensitive, so the helper reads either case now.
test('tiny-text measures a size written with an uppercase unit', () => {
  const d = mkdtempSync(join(tmpdir(), 'slop-unit-'));
  const page = (css) => { writeFileSync(join(d, 'index.html'), `<style>${css}</style><p class="body">Text here.</p>`); return run(d).stdout; };
  assert.match(page('.body{font-size:10PX}'), /tiny-text/, '10PX is 10px');
  assert.match(page('.body{font-size:8PX}'), /FAIL tiny-text/, '8PX is 8px and fails');
  assert.match(page('.body{font-size:0.5REM}'), /FAIL tiny-text/, '0.5REM is 8px and fails');
  assert.match(page('.body{font-size:10px}'), /tiny-text/, 'the lowercase form is unchanged');
  assert.doesNotMatch(page('.body{font-size:1EM}'), /tiny-text/, 'em is still skipped because the parent size is unknown');
});

// The rule read only a font-size declaration, so the same sub-floor label written as the font shorthand, or in points,
// passed with a clean line. Both are normal CSS, and both are what the ship gate's label-floor check depends on.
test('tiny-text reads the font shorthand and absolute units', () => {
  const d = mkdtempSync(join(tmpdir(), 'slop-font-'));
  const page = (css) => { writeFileSync(join(d, 'index.html'), `<style>${css}</style><p class="body">Text here.</p>`); return run(d).stdout; };
  assert.match(page('.body{font:11px/1.4 sans-serif}'), /tiny-text/, 'the size after font: is read');
  assert.match(page('.body{font:600 11px/1 Inter,sans-serif}'), /tiny-text/, 'a weight before the size does not hide it');
  assert.match(page('.body{font:italic 6pt serif}'), /FAIL tiny-text/, '6pt is 8px and fails');
  assert.match(page('.body{font-size:8pt}'), /WARN tiny-text/, '8pt is 10.7px');
  assert.match(page('.body{font-size:6pt}'), /FAIL tiny-text/, '6pt is 8px and fails');
  assert.match(page('.body{font-size:8pt}'), /font-size 10\.7px/, 'a converted size is reported to one decimal');
  assert.doesNotMatch(page('.body{font-size:50%}'), /tiny-text/, 'a percentage depends on the parent and is skipped');
  assert.doesNotMatch(page('.body{font-size:smaller}'), /tiny-text/, 'a keyword size depends on the parent and is skipped');
  assert.doesNotMatch(page('.body{font:16px serif}'), /tiny-text/, 'a shorthand at 16px is fine');
});

// C291: the value parser accepted only a bare number+unit and the block reader took the first declaration, so an 8px
// label written `font-size:8px !important` was skipped entirely and the ship gate's label-floor check read it as clean,
// while `font-size:8px;font:inherit` failed a page that renders at 16px.
test('tiny-text reads !important, calc() around a length, and the last declaration in a block', () => {
  const d = mkdtempSync(join(tmpdir(), 'slop-important-'));
  const page = (css) => { writeFileSync(join(d, 'index.html'), `<style>${css}</style><p class="body">Text here.</p>`); return run(d).stdout; };
  assert.match(page('.body{font-size:8px !important}'), /FAIL tiny-text/, 'a spaced !important does not hide the size');
  assert.match(page('.body{font-size:8px!important}'), /FAIL tiny-text/, 'an unspaced !important does not hide the size');
  assert.match(page('.body{font-size:6pt !important}'), /FAIL tiny-text/, 'a converted size with !important still fails');
  assert.match(page('.body{font-size:calc(8px)}'), /FAIL tiny-text/, 'calc() around a single length resolves');
  assert.doesNotMatch(page('.body{font-size:8px;font:inherit}'), /tiny-text/, 'a later font:inherit overrides the size, as it does in the browser');
  assert.doesNotMatch(page('.body{font-size:8px;font-size:16px}'), /tiny-text/, 'the last declaration wins');
  assert.match(page('.body{font-size:16px;font-size:8px}'), /FAIL tiny-text/, 'a later smaller size wins');
  assert.doesNotMatch(page('.body{font-size:var(--fs)}'), /tiny-text/, 'var() is still skipped');
  assert.match(page('.body{font-size:calc(4px + 4px)}'), /FAIL tiny-text/, 'calc() of two literal terms is arithmetic and resolves to 8px');
  assert.doesNotMatch(page('.body{font-size:calc(var(--a) + 4px)}'), /tiny-text/, 'calc() with a var() term is still skipped');
});

// C292: clamp() and min() were skipped entirely, so a sub-floor label written as clamp(9px, 2vw, 14px) passed the gate
// while rendering at 9px on a 390px phone. Neither can render above its lower bound, so the bound is judged; max() can
// only grow and a vw, percentage or var() bound still cannot be resolved without a layout engine.
test('tiny-text judges the lower bound of clamp() and min(), and calc() of literal terms', () => {
  const d = mkdtempSync(join(tmpdir(), 'slop-clamp-'));
  const page = (css) => { writeFileSync(join(d, 'index.html'), `<style>${css}</style><p class="body">Text here.</p>`); return run(d).stdout; };
  assert.match(page('.body{font-size:clamp(9px,2vw,14px)}'), /tiny-text/, 'a clamp lower bound under the floor warns');
  assert.match(page('.body{font-size:min(8px,1vw)}'), /FAIL tiny-text/, 'a min() that can only be 8px fails');
  assert.doesNotMatch(page('.body{font-size:clamp(13px,2vw,20px)}'), /tiny-text/, 'a clamp whose floor is above 12px is clean');
  assert.doesNotMatch(page('.body{font-size:min(14px,20px)}'), /tiny-text/, 'a min() of two resolvable arguments above the floor is clean');
  assert.doesNotMatch(page('.body{font-size:clamp(var(--a),2vw,14px)}'), /tiny-text/, 'a var() bound is still skipped');
  assert.match(page('.body{font-size:calc(4px * 2)}'), /FAIL tiny-text/, 'calc() of a length times a number resolves');
  assert.match(page('.body{font-size:calc(10px / 2)}'), /FAIL tiny-text/, 'calc() of a length divided by a number resolves');
});

// C293: A195 read a min()'s smallest resolvable argument as its floor, which is an upper bound, and returned null for
// max(). A min() renders at or below its smallest argument, so min(14px,1vw) was clean while Chromium renders 3.2px at
// 320px, and a max() renders at or above every argument, so max(9px,2vw) sat on the 9px FAIL line unnoticed. A vw
// argument now resolves at the 320px narrowest viewport the SVG branch already uses, an argument min() cannot resolve
// counts as 0 because the result cannot exceed it, and max() is judged by its largest resolvable argument.
test('tiny-text reads min() and max() as bounds: vw resolved at 320px, an unresolvable min() argument as 0', () => {
  const d = mkdtempSync(join(tmpdir(), 'slop-minmax-'));
  const page = (css) => { writeFileSync(join(d, 'index.html'), `<style>${css}</style><p class="body">Text here.</p>`); return run(d).stdout; };
  assert.match(page('.body{font-size:min(14px,1vw)}'), /FAIL tiny-text/, 'min(14px,1vw) renders 3.2px at 320px, not 14px');
  assert.match(page('.body{font-size:min(12px,1vw)}'), /FAIL tiny-text/, 'min(12px,1vw) renders 3.2px at 320px');
  assert.match(page('.body{font-size:min(1.2rem,3vw)}'), /WARN tiny-text/, 'min(1.2rem,3vw) renders 9.6px at 320px: under the floor, not under 9px');
  assert.doesNotMatch(page('.body{font-size:min(1.2rem,3vw)}'), /FAIL tiny-text/, '9.6px warns rather than fails');
  assert.match(page('.body{font-size:max(9px,2vw)}'), /WARN tiny-text/, 'max(9px,2vw) never renders below 9px, so it sits on the FAIL line');
  assert.doesNotMatch(page('.body{font-size:max(9px,2vw)}'), /FAIL tiny-text/, '9px is the FAIL line itself, so max(9px,2vw) warns');
  assert.match(page('.body{font-size:max(8px,2vw)}'), /FAIL tiny-text/, 'max(8px,2vw) never renders below 8px, so it fails');
  assert.doesNotMatch(page('.body{font-size:max(14px,2vw)}'), /tiny-text/, 'a max() whose largest argument clears the floor is clean');
  assert.doesNotMatch(page('.body{font-size:max(1rem,var(--x))'), /tiny-text/, 'an unresolved max() argument cannot lower the floor it already has');
  assert.doesNotMatch(page('.body{font-size:min(14px,50vw)}'), /tiny-text/, 'min(14px,50vw) renders 14px at 320px and is clean');
  assert.doesNotMatch(page('.body{font-size:min(14px,20px)}'), /tiny-text/, 'two resolvable arguments above the floor are clean');
  const unresolvable = page('.body{font-size:min(50%,1.2rem)}');
  assert.match(unresolvable, /WARN tiny-text/, 'a percentage argument can take min() under the floor, which warns');
  assert.doesNotMatch(unresolvable, /FAIL tiny-text/, 'an argument the rule cannot resolve does not fail the page');
  assert.match(unresolvable, /cannot be resolved/, 'the detail says the argument could not be resolved');
  assert.doesNotMatch(unresolvable, /0px/, 'the detail does not claim a 0px declaration the page never wrote');
  const emCase = page('.body{font-size:min(1.5em,30px)}');
  assert.match(emCase, /WARN tiny-text/, 'min(1.5em,30px) renders 24px on a 16px parent, so it warns rather than fails');
  assert.doesNotMatch(emCase, /FAIL tiny-text/, 'an em argument is not resolved here, and that alone never fails');
  assert.match(page('.body{font-size:min(8px,1em)}'), /FAIL tiny-text/, 'a resolvable argument under the floor fails even when another argument is unresolved');
  const big = page('.body{font-size:min(50%,30px)}');
  assert.match(big, /WARN tiny-text/, 'a min() whose every resolvable argument clears the floor warns only through its unresolved argument');
  assert.doesNotMatch(big, /FAIL tiny-text/, 'and that warning is not a failure');
  assert.doesNotMatch(page('.body{font-size:var(--fs,14px)}'), /tiny-text/, 'a var() with a fallback is read at the fallback, which is what a browser uses when the property is undefined');
  assert.match(page('.body{font-size:var(--fs,8px)}'), /FAIL tiny-text/, 'a small fallback fails');
  assert.doesNotMatch(page('.body{font-size:min(14px,var(--fs,14px))}'), /tiny-text/, 'min(14px,var(--fs,14px)) renders 14px and is clean');
  assert.match(page('.body{font-size:min(8px,var(--fs,14px))}'), /FAIL tiny-text/, 'a resolvable argument under the floor still fails beside a var() fallback');
  assert.doesNotMatch(page('.body{font-size:var(--fs)}'), /tiny-text/, 'a var() with no fallback stays unresolvable');
  const rules = spawnSync(process.execPath, [SC, '--rules'], { encoding: 'utf8' }).stdout.split('\n').find((l) => l.includes('tiny-text'));
  assert.match(rules, /min\(\)/, 'the threshold text names min()');
  assert.match(rules, /max\(\)/, 'the threshold text names max()');
  assert.match(rules, /320px/, 'the threshold text states the viewport a vw argument resolves at');
});

// C295: the colour reader accepted only a 3- or 6-digit #hex or an rgb()/rgba() triple, so a low-contrast pair written
// in hsl() was skipped entirely and passed the gate. A colour is the same RGB triple however it is spelled; a
// translucent one still returns null, because contrast against it depends on what shows through.
test('low-contrast reads hsl() in both syntaxes and still skips a translucent colour', () => {
  const d = mkdtempSync(join(tmpdir(), 'slop-hsl-'));
  const page = (css) => { writeFileSync(join(d, 'index.html'), `<style>p{${css}}</style><p>Readable body copy here that is long enough to count as a paragraph.</p>`); return run(d).stdout; };
  assert.match(page('color:#ccc;background:#fff'), /low-contrast/, 'the hex pair is the baseline');
  assert.match(page('color:hsl(0,0%,80%);background:hsl(0,0%,100%)'), /low-contrast/, 'an hsl pair names the same grey on white');
  assert.match(page('color:hsl(0 0% 80%);background:hsl(0 0% 100%)'), /low-contrast/, 'the space-separated hsl syntax is read too');
  assert.doesNotMatch(page('color:hsl(0,0%,10%);background:hsl(0,0%,100%)'), /low-contrast/, 'a readable hsl pair is clean');
  assert.doesNotMatch(page('color:#cccccc80;background:#fff'), /low-contrast/, 'an 8-digit hex with alpha is translucent and stays skipped');
  assert.doesNotMatch(page('color:hsla(0,0%,80%,.5);background:#fff'), /low-contrast/, 'hsla with alpha stays skipped');
  assert.doesNotMatch(page('color:rgba(204,204,204,.5);background:#fff'), /low-contrast/, 'rgba with alpha stays skipped, as before');
});

// C297: a whole <style> element wrapped in an HTML comment was read as live, so a page that retired an old rule by
// commenting out its style block failed on rules it does not ship, while the same rules in a CSS comment were silent.
test('a style block inside an HTML comment is not measured', () => {
  const d = mkdtempSync(join(tmpdir(), 'slop-htmlcomment-'));
  const page = (body) => { writeFileSync(join(d, 'index.html'), `<style>p{color:#333;background:#fff}</style>${body}`); return run(d).stdout; };
  const live = '<style>.lbl{font-size:8px;color:#ccc;background:#fff}</style><p>Body copy long enough to be a paragraph.</p>';
  assert.match(page(live), /tiny-text|low-contrast/, 'a live style block is measured');
  assert.doesNotMatch(page(`<!-- ${live} -->`), /tiny-text|low-contrast/, 'the same block inside an HTML comment is not');
  assert.doesNotMatch(page('<!-- <blink>old</blink> -->'), /blinking/, 'a commented-out element is not markup');
});

// A218: a selector can be declared more than once and the last declaration wins, so `p{font-size:8px}p{font-size:16px}`
// renders at 16px and used to FAIL tiny-text anyway. A block that declares no font-size does not reset one, and a later
// declaration inside an at-rule only applies at that condition, so it is judged on its own instead of cancelling.
test('tiny-text judges the last font-size a selector declares, not every block that mentions one', () => {
  const d = mkdtempSync(join(tmpdir(), 'slop-override-'));
  const page = (css) => { writeFileSync(join(d, 'index.html'), `<style>${css}</style><p>Readable body copy here that is long enough to count as a paragraph.</p>`); return run(d).stdout; };
  assert.match(page('p{font-size:8px}'), /tiny-text/, 'the baseline still fires');
  assert.doesNotMatch(page('p{font-size:8px}p{font-size:16px}'), /tiny-text/, 'an overridden size is clean');
  assert.doesNotMatch(page('p{font-size:8px}</style><style>p{font-size:16px}'), /tiny-text/, 'an override in a later style block is clean');
  assert.match(page('p{font-size:16px}p{font-size:8px}'), /tiny-text/, 'the last declaration is the one that counts');
  assert.match(page('p{font-size:11px}p{color:#333}'), /tiny-text/, 'a later block that sets no size does not reset one');
  assert.match(page('p{font-size:8px}@media (max-width:640px){p{font-size:16px}}'), /tiny-text/, 'a conditional size does not cancel the one before it');
  assert.match(page('p{font-size:16px}@media (max-width:640px){p{font-size:8px}}'), /tiny-text/, 'a tiny conditional size is still judged');
});

// A697: the linear exemption reads the declaration, not the class name. Linear is the correct curve for continuous motion,
// and the declaration says which motion is continuous - an animation that runs forever. A one-shot transition is a finding
// whatever the selector is called, and an acceptance closes a page whose linear transition is genuinely right.
// A698, C368: the count is read at the last declaration that applies, not the first that mentions it. A shorthand resets the
// iteration count it does not state, so a longhand before it is not what the page does - the same reading sizeOf had to learn.
test('the animation iteration count is read at its last declaration, not anywhere in the block', () => {
  const d = mkdtempSync(join(tmpdir(), 'slop-linear-last-'));
  const page = (css) => { writeFileSync(join(d, 'index.html'), `<style>${css}</style>${SHELL}`); return run(d).stdout; };
  assert.match(page('.rot{animation-iteration-count:infinite;animation:a 2s linear}'), /linear-easing/, 'the shorthand after the longhand resets the count to one, so the animation is finite');
  assert.doesNotMatch(page('.rot{animation:a 2s linear;animation-iteration-count:infinite}'), /linear-easing/, 'a longhand after the shorthand is what runs');
  assert.doesNotMatch(page('.rot{animation:a 2s linear infinite}'), /linear-easing/, 'and the shorthand can say it itself');
  assert.doesNotMatch(page('.rot{animation:a 2s linear;animation-timing-function:ease}'), /linear-easing/, 'a timing function overridden by a later longhand is not linear any more');
});

test('linear easing is exempt by declaration, not by what the class happens to be called', () => {
  const d = mkdtempSync(join(tmpdir(), 'slop-linear-'));
  const page = (css) => { writeFileSync(join(d, 'index.html'), `<style>${css}</style>${SHELL}`); return run(d).stdout; };
  assert.doesNotMatch(page('.spinner{animation:spin 1s linear infinite}'), /linear-easing/, 'an infinite animation is continuous motion');
  assert.doesNotMatch(page('.gauge{animation:fill 2s linear;animation-iteration-count:infinite}'), /linear-easing/, 'and animation-iteration-count says the same thing');
  assert.match(page('.prog{transition:width .3s linear}'), /linear-easing/, 'a one-shot transition is a finding even when the class is called prog');
  assert.match(page('.rail{animation:slide 1s linear}'), /linear-easing/, 'a finite animation is a finding too');
  assert.doesNotMatch(page('.fade{transition:visibility .3s linear}'), /linear-easing/, 'a visibility switch moves nothing');
  assert.doesNotMatch(page('.snap{transition:transform 0s linear}'), /linear-easing/, 'a zero-duration transition moves nothing');
  assert.doesNotMatch(page('.ticker{animation:scroll 20s linear infinite}'), /linear-easing/, 'a ticker is continuous by definition');
});

// A220: every rule that judges one declaration now reads the last block that declares it, so an override in the same
// block or in a later one is clean. Each pair below is the control that must still fire and the same page with the
// declaration overridden, which must not: the shape is the A207/A218 false positive, closed rule by rule.
const OVERRIDES = [
  ['tiny-text', 'p{font-size:8px}', 'p{font-size:8px}p{font-size:16px}'],
  ['all-caps-body', 'p{text-transform:uppercase}', 'p{text-transform:uppercase}p{text-transform:none}'],
  ['long-lines', 'p{max-width:120ch}', 'p{max-width:120ch}p{max-width:60ch}'],
  ['justified-text', 'p{text-align:justify}', 'p{text-align:justify}p{text-align:left}'],
  ['tight-line-height', 'p{line-height:1.1}', 'p{line-height:1.1}p{line-height:1.6}'],
  ['gradient-text', 'h1{background:linear-gradient(90deg,#f00,#fa0);-webkit-background-clip:text;color:transparent}', 'h1{background:linear-gradient(90deg,#f00,#fa0);-webkit-background-clip:text;color:transparent}h1{-webkit-background-clip:border-box}'],
  ['three-equal-cards', '.cards{grid-template-columns:repeat(3,1fr)}', '.cards{grid-template-columns:repeat(3,1fr)}.cards{grid-template-columns:repeat(2,1fr)}'],
  ['organic-clip-path', 'p{clip-path:polygon(0 0,10% 0,20% 5%,30% 0,40% 5%,50% 0,60% 5%,70% 0,80% 5%,90% 0,100% 5%,100% 100%,0 100%)}', 'p{clip-path:polygon(0 0,10% 0,20% 5%,30% 0,40% 5%,50% 0,60% 5%,70% 0,80% 5%,90% 0,100% 5%,100% 100%,0 100%)}p{clip-path:none}'],
  ['hard-offset-shadow', 'p{box-shadow:4px 4px 0 #111}', 'p{box-shadow:4px 4px 0 #111}p{box-shadow:none}'],
  ['transition-all', 'p{transition:all .3s}', 'p{transition:all .3s}p{transition:color .3s}'],
  ['buried-raster', '.hero-image{opacity:.1}', '.hero-image{opacity:.1}.hero-image{opacity:1}'],
  ['placeholder-colors', '.placeholder{background:#ccc}', '.placeholder{background:#ccc}.placeholder{background:#1d4ed8}'],
  ['cursor-none', 'html{cursor:none}', 'html{cursor:none}html{cursor:auto}'],
  ['gray-on-color', 'p{color:#888;background:#c00}', 'p{color:#888;background:#c00}p{background:#fff}'],
  ['grid-background', 'body{background:linear-gradient(#eee 1px,transparent 1px);background-size:24px 24px}', 'body{background:linear-gradient(#eee 1px,transparent 1px);background-size:24px 24px}body{background-size:auto}'],
];
const SHELL = '<div class="cards"><h1>Heading</h1><p>Body copy that is long enough to be read as a paragraph of text here.</p><img class="hero-image" src="data:," alt=""><div class="placeholder"></div></div>';
test('a declaration that a later block overrides is judged at its last value, rule by rule', () => {
  const d = mkdtempSync(join(tmpdir(), 'slop-override-all-'));
  const page = (css) => { writeFileSync(join(d, 'index.html'), `<style>${css}</style>${SHELL}`); return run(d).stdout; };
  for (const [rule, control, fixed] of OVERRIDES) {
    assert.match(page(control), new RegExp(`(FAIL|WARN) ${rule}:`), `${rule} must still fire on the control`);
    assert.doesNotMatch(page(fixed), new RegExp(`(FAIL|WARN) ${rule}:`), `${rule} must be clean once the declaration is overridden`);
  }
});

// A216: an rgb() channel is a number or a percentage. CSS Color 4 allows both and design tools emit both, so
// `rgb(60% 60% 60%)` is the same colour as `rgb(153,153,153)`; the reader took digits only, so a low-contrast pair
// written with percentages was skipped instead of measured and passed the gate.
test('low-contrast reads percentage rgb() channels as the colour they name', () => {
  const d = mkdtempSync(join(tmpdir(), 'slop-pct-'));
  const page = (css) => { writeFileSync(join(d, 'index.html'), `<style>p{${css}}</style><p>Readable body copy here that is long enough to count as a paragraph.</p>`); return run(d).stdout; };
  assert.match(page('color:rgb(153,153,153);background:#fff'), /low-contrast/, 'the numeric triple is the baseline');
  assert.match(page('color:rgb(60% 60% 60%);background:#fff'), /low-contrast/, 'a percentage triple names the same grey and is measured');
  assert.match(page('color:rgb(60%,60%,60%);background:rgb(100%,100%,100%)'), /low-contrast/, 'the comma form with percentages is read too');
  assert.doesNotMatch(page('color:rgb(10% 10% 10%);background:#fff'), /low-contrast/, 'a readable percentage pair is clean');
  assert.doesNotMatch(page('color:rgba(60%,60%,60%,.5);background:#fff'), /low-contrast/, 'a translucent percentage colour stays skipped');
});

// C298: a generated-content string can hold any text, including text that reads like a declaration. The block reader
// handed `.body::after{content:"font-size:8px;color:#ccc;background:#fff"}` to every rule, so the contrast rule measured
// a colour written inside a string and FAILed a page that has no such declaration. No rule measures the words inside a
// content string, so the string is emptied before any rule reads the sheet.
test('a content string that looks like a declaration is not measured as one', () => {
  const d = mkdtempSync(join(tmpdir(), 'slop-content-'));
  const page = (css) => { writeFileSync(join(d, 'index.html'), `<style>${css}</style><p class="body">Readable body copy here that is long enough to count as a paragraph.</p>`); return run(d).stdout; };
  assert.doesNotMatch(page('.body::after{content:"font-size:8px;color:#ccc;background:#fff"}'), /low-contrast|tiny-text/, 'a colour inside a content string is not a declaration');
  assert.doesNotMatch(page('.body::after{content:"a \\" color:#ccc"}'), /low-contrast/, 'an escaped quote inside the string does not leak the rest');
  assert.doesNotMatch(page('.body::after{content:\'font-size:8px\'}'), /tiny-text/, 'a single-quoted content string is blanked too');
  assert.match(page('.body{color:#ccc;background:#fff}'), /low-contrast/, 'a real low-contrast pair still fails');
  assert.doesNotMatch(page('.body{color:#222;background:#fff}.body::after{content:"—"}'), /low-contrast/, 'a content string beside a fine rule changes nothing');
});

// C301: a selector can be declared more than once and the last declaration wins. The contrast rules read each block on
// its own, so `.body{color:#ccc;background:#fff}` followed by `.body{color:#222}` FAILed a page that renders at 222 on
// white, whether the override sat in the same block or in a later style block.
test('a colour overridden later is not the colour the page renders', () => {
  const d = mkdtempSync(join(tmpdir(), 'slop-override-'));
  const page = (css) => { writeFileSync(join(d, 'index.html'), `${css}<p class="body">Readable body copy here that is long enough to count as a paragraph.</p>`); return run(d).stdout; };
  assert.doesNotMatch(page('<style>.body{color:#ccc;background:#fff}.body{color:#222}</style>'), /low-contrast/, 'an override later in the same block wins');
  assert.doesNotMatch(page('<style>.body{color:#ccc;background:#fff}</style><style>.body{color:#222}</style>'), /low-contrast/, 'an override in a later style block wins');
  assert.doesNotMatch(page('<style>.body{color:#ccc;background:#fff}.body{background:#111}</style>'), /low-contrast/, 'an overridden background wins too');
  assert.match(page('<style>.body{color:#ccc;background:#fff}</style>'), /low-contrast/, 'an un-overridden pair still fails');
  assert.doesNotMatch(page('<style>.body{color:#000;background:#fff}.body{color:#222}</style>'), /pure-black-on-white/, 'the black-on-white rule reads the same last pair');
});

test('FAIL rules exit 1, WARN-only rules exit 0, bad input exits 2', () => {
  assert.equal(run(join(FX, 'all-caps-body-bad.html')).status, 1);
  assert.equal(run(join(FX, 'blinking-bad.html')).status, 1);
  assert.equal(run(join(FX, 'tiny-text-bad.html')).status, 1);
  assert.equal(run(join(FX, 'long-lines-bad.html')).status, 0);
  assert.equal(spawnSync(process.execPath, [SC, '/nonexistent-q'], { encoding: 'utf8' }).status, 2);
});
// The .html pairs are slop-check's. The .js files in the same folder belong to gpu-check, so this assertion reads the
// pages only and the next one holds the scripts to the same rule: a file in this folder that no rule owns is a fixture
// nobody runs, which is how a rule loses its proof without anyone deleting anything.
test('every rule has exactly a bad and a clean fixture', () => { assert.deepEqual(readdirSync(FX).filter((f) => f.endsWith('.html')).sort(), RULES.flatMap((r) => [`${r}-bad.html`, `${r}-clean.html`]).sort()); });
test('every gpu-check rule has exactly a bad and a clean fixture', () => {
  const GPU_RULES = ['shader-quality-fallback', 'gpu-frame-allocation', 'gpu-resource-disposal'];
  assert.deepEqual(readdirSync(FX).filter((f) => f.endsWith('.js')).sort(), GPU_RULES.flatMap((r) => [`${r}-bad.js`, `${r}-clean.js`]).sort());
});
test('components, skill examples/ pages and the Humdinger showcase have no slop-check FAIL (same scope as the harden test; qa-harness fixtures, vendored taste-skill assets and the video template are excluded)', () => {
  const dirs = ['showcase/humdinger', 'skills/scroll-video-hero/example', 'skills/web-security/examples'];
  for (const c of readdirSync(join(ROOT, 'components'))) if (existsSync(join(ROOT, 'components', c, 'index.html'))) dirs.push(join('components', c));
  for (const s of readdirSync(join(ROOT, 'skills'))) if (existsSync(join(ROOT, 'skills', s, 'examples/index.html'))) dirs.push(join('skills', s, 'examples'));
  const bad = dirs.filter((d) => run(join(ROOT, d)).status !== 0);
  assert.deepEqual(bad, []);
});
import { mkdirSync, mkdtempSync, unlinkSync, writeFileSync } from 'node:fs';
import { FIX, files as genFiles } from '../skills/anti-ui-slop/scripts/gen-fixtures.mjs';
import { RULES as RULE_TABLE, ALLOW_COMMENT } from '../skills/anti-ui-slop/scripts/slop-rules.mjs';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
test('a stylesheet linked by two pages is counted once, not twice', () => {
  const d = mkdtempSync(join(tmpdir(), 'sl-'));
  writeFileSync(join(d, 'shared.css'), '.a{box-shadow:0 2px 8px rgba(0,0,0,.2)}.b{box-shadow:0 2px 8px rgba(0,0,0,.2)}.c{box-shadow:0 2px 8px rgba(0,0,0,.2)}');
  const page = (t) => `<!doctype html><html><head><link rel="stylesheet" href="shared.css"><title>${t}</title></head><body><p>x</p></body></html>`;
  writeFileSync(join(d, 'one.html'), page('one')); writeFileSync(join(d, 'two.html'), page('two'));
  const r = run(d); // 3 identical shadows counted once: under the uniform-shadow bar of 5; counted twice (6) it would fire
  assert.equal(r.stdout.includes('uniform-shadow'), false, r.stdout);
});
test('a small or tracked-out uppercase paragraph is a label, not a failure', () => {
  const d = mkdtempSync(join(tmpdir(), 'sl-')); writeFileSync(join(d, 'a.css'), 'p{text-transform:uppercase;font-size:12px}li{text-transform:uppercase;letter-spacing:.08em}');
  assert.equal(run(d).status, 0, run(d).stdout);
});

// The generic bad/clean pair proves the rule fires, not that each of its shapes does. dead-control reads three
// declarations and the kit's inventory keeps a fourth out on purpose, so each shape and each exemption is pinned here.
test('dead-control reads each dead shape, and leaves a real link, a real button and a named anchor alone', () => {
  const d = mkdtempSync(join(tmpdir(), 'sl-dead-'));
  const page = (body) => { writeFileSync(join(d, 'index.html'), `<style>a{color:#1b1a17;background:#fff}</style><p>Plain readable copy.</p>${body}`); return run(d); };
  const jsvoid = page('<a href="javascript:void(0)">Buy</a>');
  assert.equal(jsvoid.status, 1, jsvoid.stdout);
  assert.match(jsvoid.stdout, /FAIL dead-control:/, jsvoid.stdout);
  const byClass = page('<a class="btn">Save</a>');
  assert.equal(byClass.status, 1, byClass.stdout);
  assert.match(byClass.stdout, /FAIL dead-control:/, byClass.stdout);
  assert.match(page('<a role="button" tabindex="0">Save</a>').stdout, /FAIL dead-control:/, 'role="button" with no href is a control');
  assert.match(page('<a onclick="save()">Save</a>').stdout, /FAIL dead-control:/, 'an onclick with no href is a control');
  assert.match(page('<a href="">Empty</a>').stdout, /FAIL dead-control:/, 'an empty href reloads the page and goes nowhere');
  assert.match(page('<a href="javascript:;">Noop</a>').stdout, /FAIL dead-control:/, 'javascript:; carries no code');
  assert.match(page('<a href="javascript:">Bare</a>').stdout, /FAIL dead-control:/, 'a bare javascript: carries no code');
  assert.match(page('<a class="ctaButton">Go</a>').stdout, /FAIL dead-control:/, 'a class with no separator still names a control');
  assert.match(page('<a class="tabs">Go</a>').stdout, /FAIL dead-control:/, 'and a plural class does too');
  assert.match(page('<a href="javascript:void(0);">Semi</a>').stdout, /FAIL dead-control:/, 'a trailing semicolon does not make void(0) a live link');
  assert.doesNotMatch(page('<a href="javascript:go(1)">Go</a>').stdout, /dead-control:/, 'javascript: with code in it is not a dead href');
  for (const cls of ['table', 'portable', 'stable', 'notable', 'spectacular', 'switchboard', 'tabpanel']) {
    assert.doesNotMatch(page(`<a class="${cls}">Not a control</a>`).stdout, /dead-control:/, `class="${cls}" is not a control name`);
  }
  assert.match(page('<a class="tabs">Tabs</a>').stdout, /FAIL dead-control:/, 'a plural token still names a control');
  for (const cls of ['myBtn', 'navButton', 'menuButton', 'heroCta', 'toggleSwitch']) {
    assert.match(page(`<a class="${cls}">Go</a>`).stdout, /FAIL dead-control:/, `class="${cls}" names a control after a lowercase letter`);
  }
  assert.match(page('<a class="btn-primary">Go</a>').stdout, /FAIL dead-control:/, 'a hyphenated token still names a control');
  const hash = page('<a href="#">Start</a>');
  assert.equal(hash.status, 1, 'href="#" fails: ' + hash.stdout);
  assert.match(hash.stdout, /FAIL dead-control:/, hash.stdout);
  for (const ok of ['<a href="/pricing">Pricing</a>', '<a href="#section">Jump to the section</a>', '<a name="anchor">An old named anchor</a>', '<button type="button" class="btn">Save</button>', '<button class="btn">Submit</button>']) {
    assert.doesNotMatch(page(ok).stdout, /dead-control:/, `not a dead control: ${ok}`);
  }
});

// The one exclusion dead-control has is by path, so it is driven: the same dead link is silent under the vendored
// taste-skill demo path and a FAIL anywhere this repo ships.
test('dead-control skips the vendored taste-skill demo pages by path, and only those', () => {
  const root = mkdtempSync(join(tmpdir(), 'sl-vendor-'));
  const vendored = join(root, 'skills', 'taste-skill', 'assets', 'demo');
  const own = join(root, 'components', 'demo');
  mkdirSync(vendored, { recursive: true });
  mkdirSync(own, { recursive: true });
  const dead = '<!doctype html><html><head><style>a{color:#1b1a17;background:#fff}</style></head><body><p>Plain readable copy.</p><a href="#">Start</a></body></html>';
  writeFileSync(join(vendored, 'index.html'), dead);
  writeFileSync(join(own, 'index.html'), dead);
  assert.equal(run(vendored).stdout.includes('dead-control:'), false, 'the vendored demo path is excluded: ' + run(vendored).stdout);
  assert.match(run(own).stdout, /FAIL dead-control:/, 'the same page outside that path fails: ' + run(own).stdout);
  assert.equal(run(own).status, 1);
});

// The gap this closes is the one that made every rule tonight optional: the components and examples test covered a
// sample, so CI stayed green while a first-party page violated a FAIL rule. Every tree this repo ships is scanned whole.
test('no first-party tree carries a slop-check FAIL: showcase, components, skills, examples', () => {
  for (const tree of ['showcase', 'components', 'skills', 'examples']) {
    const r = run(join(ROOT, tree));
    const fails = r.stdout.split('\n').filter((l) => l.startsWith('FAIL'));
    assert.equal(r.status, 0, `${tree} carries a FAIL: ${fails.slice(0, 5).join(' | ')}`);
  }
});

// An allow comment is an escape hatch for a WARN, never for a rule the gate blocks on: if one names a FAIL rule, the
// comment is the defect, whatever page it sits on.
test('no allow comment in a first-party tree names a FAIL rule', () => {
  const fails = new Set(RULE_TABLE.filter((r) => r.sev === 'FAIL').map((r) => r.id));
  const offenders = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name === '.git' || e.name === 'vendor') continue;
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(html?|css)$/i.test(e.name)) {
        const text = readFileSync(p, 'utf8');
        for (const m of text.matchAll(ALLOW_COMMENT)) if (fails.has(m[1])) offenders.push(`${p}: ${m[1]}`);
      }
    }
  };
  for (const tree of ['showcase', 'components', 'skills', 'examples']) walk(join(ROOT, tree));
  assert.deepEqual(offenders, [], `an allow comment names a FAIL rule: ${offenders.join(', ')}`);
});

// touch-action-none judges the subject of the selector - its last compound, with classes, attributes and pseudo-classes
// stripped - because that is the element the declaration lands on: `body canvas` and `body>canvas` are the same surface
// and both pass, `body.dark` and `body:where(.game)` are the body and both lock. A page that IS the surface records a
// stated acceptance, keyed on the selector.
test('touch-action-none judges the subject of the selector, and a stated acceptance is believed', () => {
  const d = mkdtempSync(join(tmpdir(), 'sl-touch-'));
  const page = (css, body = '<p>Plain readable copy.</p><div class="stage">x</div>') => { writeFileSync(join(d, 'index.html'), `<style>${css}</style>${body}`); return run(d); };
  const locks = ['html{touch-action:none}', 'body{touch-action:none}', '*{touch-action:none}', ':root{touch-action:none}', 'BODY{touch-action:none}', 'html,body,.stage{touch-action:none}', 'html body{touch-action:none}', 'body *{touch-action:none}',
    // the compound and attribute bypasses: the subject is the page whatever is attached to it
    'body.dark{touch-action:none}', 'html[data-app]{touch-action:none}', 'body:where(.game){touch-action:none}', 'body>*{touch-action:none}', 'html *{touch-action:none}', ':where(html,body){touch-action:none}'];
  for (const css of locks) {
    const r = page(css);
    assert.equal(r.status, 1, css + ': ' + r.stdout);
    assert.match(r.stdout, /FAIL touch-action-none:/, r.stdout);
  }
  const inline = page('a{color:#1b1a17}', '<body style="touch-action:none"><p>Plain readable copy.</p></body>');
  assert.match(inline.stdout, /FAIL touch-action-none: an inline style on <body>/, 'an inline style is a declaration too: ' + inline.stdout);
  // the regression the court found: one surface written two ways, and a surface is never the page
  const surfaces = ['canvas{touch-action:none}', 'body canvas{touch-action:none}', 'body>canvas{touch-action:none}', '.stage{touch-action:none}', '#map{touch-action:none}', '*::before{touch-action:none}', 'body::before{touch-action:none}', 'body{touch-action:pan-y}', '.stage{touch-action:none}body{touch-action:manipulation}'];
  for (const css of surfaces) assert.doesNotMatch(page(css).stdout, /touch-action-none:/, `a scoped surface, not the page: ${css}`);
  writeFileSync(join(d, 'SPEC.md'), '- touch-action-none accepted: html, body - full-viewport canvas game, the app does its own panning\n');
  const accepted = page('html,body{touch-action:none}');
  assert.equal(accepted.status, 0, 'the stated acceptance is believed: ' + accepted.stdout);
  assert.doesNotMatch(accepted.stdout, /touch-action-none:/, accepted.stdout);
  assert.match(page('html,body,.app{touch-action:none}').stdout, /touch-action-none:/, 'an acceptance names the selectors it covers, not a prefix of them');
  unlinkSync(join(d, 'SPEC.md'));
  assert.equal(page('html,body{touch-action:none}').status, 1, 'and without the line it fails again');
});

// display-tracking reads the one number the kit's type rule leaves in the stylesheet - including the number it leaves
// out, because CSS's default letter-spacing is normal, which is zero tracking, and a monumental headline at default
// tracking is the case the rule exists for. The size comes from font-size or the font shorthand, and a display class
// counts at any heading level and in the shapes people write it: hero-title, heroTitle, display-lg, headline-xl, title-2.
test('display-tracking warns on a monumental display line with zero or positive tracking', () => {
  const d = mkdtempSync(join(tmpdir(), 'sl-track-'));
  const page = (css) => { writeFileSync(join(d, 'index.html'), `<style>${css}</style><h1>Big type</h1><h2>Sub</h2><h3 class="display">Third</h3>`); return run(d); };
  const warns = ['h1{font-size:64px;letter-spacing:0.02em}', 'h1{font-size:64px;letter-spacing:0}', 'h1{font-size:64px;letter-spacing:normal}', 'h1{font-size:64px;letter-spacing:2px}',
    // no declaration at all is zero tracking, which is the failure the rule is for
    'h1{font-size:64px}', 'h1{font-size:64px;color:#1b1a17}',
    // the font shorthand carries the size (C365 in a new place)
    'h1{font:700 64px/1.05 Inter;letter-spacing:0}', 'h1{font:700 64px/1.05 Inter}', 'h1{font:italic 64pt serif}',
    '.hero h1{font-size:72px;letter-spacing:.04em}', '.display{font-size:56px;letter-spacing:.1em}', '.headline{font-size:48px;letter-spacing:1px}', 'h2{font-size:40px;letter-spacing:.02em}',
    'h1{font-size:64px}h1{letter-spacing:.02em}',
    // a bounded size is judged at its smallest bound, the way the tiny-text floor reads one
    // tracking inherited from the page counts: a negative value is the page tracking and is believed, anything else is reported as inherited
    'body{letter-spacing:.02em}h1{font-size:64px}',
    'h1,h2{letter-spacing:.02em}h1{font-size:64px}',
    'h1,h2{font-size:64px}h1{letter-spacing:.02em}',
    'body{letter-spacing:-0.03em}h1{font-size:64px;letter-spacing:.02em}',
    'h1{font:700 clamp(56px,6vw,96px)/.95 Inter}', 'h1{font-size:clamp(56px,6vw,96px)}', 'h1{font-size:clamp(40px,8vw,120px);letter-spacing:.02em}', 'h1{font-size:max(48px,5vw)}',
    // the display-class shapes: a suffix, a camelCase word, a number suffix, and a heading below h2
    '.hero-title{font-size:64px}', '.heroTitle{font-size:64px}', '.hero-heading{font-size:56px}', '.display-lg{font-size:56px}', '.headline-xl{font-size:52px}', '.title-2{font-size:44px}', 'h3.display{font-size:64px}', 'h4.hero{font-size:64px}'];
  for (const css of warns) {
    const r = page(css);
    assert.match(r.stdout, /WARN display-tracking:/, css + ': ' + r.stdout);
    assert.equal(r.status, 0, 'a WARN does not block: ' + css);
  }
  const silent = ['h1{font-size:64px;letter-spacing:-0.035em}', 'h1{font-size:64px;letter-spacing:-2px}', 'h1{font:700 64px/1.05 Inter;letter-spacing:-.04em}',
    'h1{font-size:38px;letter-spacing:.02em}', 'p{font-size:64px;letter-spacing:.02em}', 'h3{font-size:64px}',
    'h1,h2{letter-spacing:-.012em}h1{font-size:64px}', 'h1, h2{letter-spacing:-.012em}h2{font-size:52px}', 'main{letter-spacing:-.03em}h1{font-size:64px}', 'body{letter-spacing:-0.03em}h1{font-size:64px}', 'html{letter-spacing:-.02em}h1{font-size:64px}', '*{letter-spacing:-.01em}h1{font-size:64px}', 'h1{font-size:clamp(24px,3vw,40px)}', 'h1{font-size:clamp(56px,6vw,96px);letter-spacing:-.04em}', 'h1{font-size:6vw}', 'h1{font-size:64px;letter-spacing:var(--ls)}', 'h1{font-size:2em;letter-spacing:.02em}', '.titleship{font-size:64px}'];
  for (const css of silent) assert.doesNotMatch(page(css).stdout, /display-tracking:/, `not a monumental line at zero or positive tracking: ${css}`);
  // The member-keying proof (A721): a size carried by a list and a positive tracking on one member. With member keying
  // both lines are judged - h1 for its positive tracking, h2 for having none - so there are two findings; keyed by the
  // raw string "h1,h2", h2's size is never found and there is one. Counting, not just matching, is what separates them.
  const findings = (css) => {
    writeFileSync(join(d, 'index.html'), `<style>${css}</style><h1>Big type</h1><h2>Sub</h2>`);
    const r = spawnSync(process.execPath, [SC, d, '--json'], { encoding: 'utf8' });
    return JSON.parse(r.stdout).results.filter((x) => x.rule === 'display-tracking').map((x) => (x.detail.match(/^"([^"]+)"/) || [])[1]);
  };
  assert.deepEqual(findings('h1,h2{font-size:64px}h1{letter-spacing:.02em}').sort(), ['h1', 'h2'], 'a list carries the size for every member');
  assert.deepEqual(findings('h1{font-size:64px}h1,h2{letter-spacing:.02em}').sort(), ['h1'], 'and a positive declaration in a list reaches every member: h2 has no size, so it is not judged');
});

// white-on-pastel is the kit's colour rule: never near-white body text on yellow, lime or pastel pink. It reads the same
// pair the contrast rule reads, because the pair can pass a ratio and still read as the stock warm-look page.
test('white-on-pastel warns on near-white ink over a pastel yellow, lime or pink', () => {
  const d = mkdtempSync(join(tmpdir(), 'sl-pastel-'));
  const page = (css) => { writeFileSync(join(d, 'index.html'), `<style>${css}</style><div class="hero">x</div>`); return run(d); };
  const warns = ['.hero{color:#fff;background:#F5E663}', '.hero{color:#fff;background:#e6ee6a}', '.hero{color:#fefefe;background:#f7c6d9}', '.hero{color:rgb(255,255,255);background:#f2e14e}', '.hero{color:#fff;background:#b6e26a}'];
  for (const css of warns) {
    const r = page(css);
    assert.match(r.stdout, /WARN white-on-pastel:/, css + ': ' + r.stdout);
  }
  const silent = ['.hero{color:#fff;background:#1b1a17}', '.hero{color:#3A2418;background:#F5A63E}', '.hero{color:#fff;background:#fff}', '.hero{color:#888;background:#F5E663}', '.hero{color:#fff;background:var(--pastel)}', '.hero{color:#fff;background:rgba(245,230,99,.5)}', '.hero{color:#fff;background:#8fb8f2}', '.hero{color:#fff;background:#c9e9ff}', '.hero{color:#fff;background:#f5f2e8}'];
  for (const css of silent) assert.doesNotMatch(page(css).stdout, /white-on-pastel:/, `not near-white on pastel: ${css}`);
});

test('the rule table has 45 rules, matches the fixture set, and committed generated fixtures equal the generator output', () => {
  assert.equal(RULE_TABLE.length, 45);
  assert.deepEqual(RULE_TABLE.map((r) => r.id).sort(), [...RULES].sort());
  for (const [n, c] of genFiles()) assert.equal(readFileSync(join(FX, n), 'utf8'), c, `stale fixture ${n}`);
});
test('every rule has a documented threshold and SKILL.md names every rule id', () => {
  const doc = readFileSync(join(ROOT, 'skills/anti-ui-slop/SKILL.md'), 'utf8');
  for (const r of RULE_TABLE) { assert.ok(r.threshold.length > 10, r.id); assert.ok(doc.includes('`' + r.id + '`'), `SKILL.md misses ${r.id}`); }
});
test('FAIL rules from the new set exit 1 on their bad page', () => {
  for (const r of RULE_TABLE.filter((x) => x.sev === 'FAIL' && !FIRST.includes(x.id))) assert.equal(run(join(FX, `${r.id}-bad.html`)).status, 1, r.id);
  assert.equal(run(join(FX, 'low-contrast-bad.html')).status, 0);
});
test('a very low contrast pair is a FAIL, --rules lists all rules', () => {
  const d = mkdtempSync(join(tmpdir(), 'sl-')); writeFileSync(join(d, 'a.css'), 'p{color:#ccc;background:#fff}');
  assert.equal(run(d).status, 1);
  const l = spawnSync(process.execPath, [SC, '--rules'], { encoding: 'utf8' }); assert.equal(l.stdout.trim().split("\n").length, 45);
});

test('tiny-text skips type sized inside an SVG, where user units are not CSS px', () => {
  const d = mkdtempSync(join(tmpdir(), 'sl-'));
  writeFileSync(join(d, 'a.html'), '<!doctype html><html><head><style>.dial-label{font-size:8px}</style></head><body><svg viewBox="0 0 320 320"><text class="dial-label">HIGH WATER</text></svg></body></html>');
  assert.equal(run(d).stdout.includes('tiny-text:'), false, 'svg text class should be skipped');
  writeFileSync(join(d, 'a.html'), '<!doctype html><html><head><style>p{font-size:8px}</style></head><body><p>small</p></body></html>');
  assert.equal(run(d).stdout.includes('tiny-text:'), true, 'real CSS px under 9 must still fire');
});

test('bounce-easing and glass-overuse read what the page uses, not what it declares', () => {
  const d = mkdtempSync(join(tmpdir(), 'sl-'));
  const page = (css) => { writeFileSync(join(d, 'a.html'), `<!doctype html><html><head><style>${css}</style></head><body><p>x</p></body></html>`); return run(d); };
  // a spring token in the drawer that nothing references is not motion on the page
  assert.doesNotMatch(page(':root{--snap:cubic-bezier(.34,1.56,.64,1)}.b{transition:transform .4s ease-out}').stdout, /bounce-easing/);
  // the same token used by a transition is motion the reader sees
  assert.match(page(':root{--snap:cubic-bezier(.34,1.56,.64,1)}.b{transition:transform .4s var(--snap)}').stdout, /bounce-easing/);
  // a rule and its -webkit- prefix are one glass surface, not two
  assert.doesNotMatch(page('.a{backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}.b{backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}.c{backdrop-filter:blur(8px)}').stdout, /glass-overuse/);
  // four separate surfaces still fire
  assert.match(page('.a{backdrop-filter:blur(8px)}.b{backdrop-filter:blur(8px)}.c{backdrop-filter:blur(8px)}.d{backdrop-filter:blur(8px)}').stdout, /glass-overuse/);
});

test('tiny-text measures SVG text against the viewBox when the svg has a declared width (N27)', () => {
  const d = mkdtempSync(join(tmpdir(), 'sl-'));
  const page = (svg, css) => { writeFileSync(join(d, 'a.html'), `<!doctype html><html><head><style>${css}</style></head><body>${svg}</body></html>`); return run(d); };
  const text = '<text class="lbl">HIGH WATER</text>';
  const fig = `<figure class="figure"><svg viewBox="0 0 340 132">${text}</svg></figure>`;
  // the shape that shipped in the tidepool figure: 9.5 user units in a 340-wide box drawn at 100% of the column
  const pct = page(fig, '.figure svg{width:100%}.lbl{font-size:9.5px}');
  assert.match(pct.stdout, /tiny-text: "\.lbl": 9\.5 user units in a 340-wide viewBox drawn 320px wide renders at about 8\.9px/, pct.stdout);
  assert.equal(pct.status, 0, 'an estimate warns, it never fails');
  assert.doesNotMatch(page(fig, '.figure svg{width:100%}.lbl{font-size:13px}').stdout, /tiny-text:/, '13 units at 320/340 clears the floor');
  // a px width on the element itself is exact, not a viewport assumption
  assert.match(page(`<figure class="figure"><svg viewBox="0 0 340 132" width="340">${text}</svg></figure>`, '.lbl{font-size:9.5px}').stdout, /drawn 340px wide renders at about 9\.5px/);
  // no declared width anywhere: the scale is unknown, so the class stays skipped
  assert.doesNotMatch(page(fig, '.lbl{font-size:9.5px}').stdout, /tiny-text:/, 'no width means no scale to measure');
  // another svg's width is not this svg's width: the 26px logo mark must not scale the 340-wide figure (it did before this guard)
  assert.doesNotMatch(page(fig, '.mark svg{width:26px}.lbl{font-size:9.5px}').stdout, /tiny-text:/, 'a rule for a different svg is not this svg width');
});

// C376: the allow set was collected from the whole run, so a comment in one page silenced the rule on every page in the
// tree - a page with a dead link passed because a different page allowed the rule. Driven: two pages, one comment.
test('an allow comment silences its own page, not the run', () => {
  const d = mkdtempSync(join(tmpdir(), 'sl-allow-'));
  writeFileSync(join(d, 'quiet.html'), '<!doctype html><html><head><style>/* slop-check: allow dead-control - this page explains the rule */a{color:#1b1a17;background:#fff}</style></head><body><p>Plain readable copy.</p><a href="#">Allowed here</a></body></html>');
  writeFileSync(join(d, 'loud.html'), '<!doctype html><html><head><style>a{color:#1b1a17;background:#fff}</style></head><body><p>Plain readable copy.</p><a href="#">Not allowed here</a></body></html>');
  const r = run(d);
  assert.equal(r.status, 1, 'the second page still fails: ' + r.stdout);
  assert.match(r.stdout, /FAIL dead-control:/, r.stdout);
});

// The escape hatch is for a WARN. The tool refuses an allow that names a FAIL rule itself, by the severity the rule table
// carries, so the guard is in the tool and the tree test is the backstop rather than the only check (C376).
test('an allow comment cannot silence a FAIL rule, wherever it is written', () => {
  const d = mkdtempSync(join(tmpdir(), 'sl-allow-fail-'));
  writeFileSync(join(d, 'index.html'), '<!doctype html><html><head><style>/* slop-check: allow dead-control - we do not want this rule */a{color:#1b1a17;background:#fff}</style></head><body><p>Plain readable copy.</p><a href="#">Still dead</a></body></html>');
  const r = run(d);
  assert.equal(r.status, 1, 'a FAIL rule cannot be allowed: ' + r.stdout);
  assert.match(r.stdout, /FAIL dead-control:/, r.stdout);
  assert.match(r.stdout, /ignored allow - dead-control is a FAIL rule/, 'the refused comment is said out loud, not left to look broken: ' + r.stdout);
});

// A shared stylesheet reports a finding on each page that loads it, so the finding has to say which page it is on.
test('every finding names the page it is on, in the text and in the JSON', () => {
  const d = mkdtempSync(join(tmpdir(), 'sl-page-'));
  writeFileSync(join(d, 'shared.css'), 'a{transition:all .3s}');
  for (const n of ['one', 'two']) writeFileSync(join(d, `${n}.html`), `<!doctype html><html><head><link rel="stylesheet" href="shared.css"></head><body><p>Plain readable copy.</p><a href="/x">Go</a></body></html>`);
  const text = run(d).stdout;
  assert.match(text, /transition-all: .*one\.html\]/, 'the first page is named: ' + text);
  assert.match(text, /transition-all: .*two\.html\]/, 'and the second: ' + text);
  const j = JSON.parse(spawnSync(process.execPath, [SC, d, '--json'], { encoding: 'utf8' }).stdout);
  const pages = new Set(j.results.filter((r) => r.rule === 'transition-all').map((r) => r.page));
  assert.equal(pages.size, 2, 'the JSON carries the page per finding: ' + JSON.stringify([...pages]));
  for (const r of j.results) assert.ok(r.page && /(one|two)\.html$/.test(r.page), 'every finding has its page: ' + r.rule);
});

test('an allow comment with a reason silences a rule; one without a reason does not', () => {
  const d = mkdtempSync(join(tmpdir(), 'sl-'));
  writeFileSync(join(d, 'a.css'), '/* slop-check: allow transition-all - demo of every state */a{transition:all .3s}');
  assert.equal(run(d).stdout.includes('transition-all:'), false);
  writeFileSync(join(d, 'a.css'), '/* slop-check: allow transition-all - */a{transition:all .3s}');
  assert.equal(run(d).stdout.includes('transition-all:'), true);
});

test('canvas-without-fallback treats aria-hidden as an answer, not a miss (C303)', () => {
  const rule = RULE_TABLE.find((r) => r.id === 'canvas-without-fallback');
  const run = (html) => rule.check({ html, css: '', blocks: [], visible: '', files: [] }).length;
  assert.equal(run('<canvas id="a" aria-hidden="true"></canvas>'), 0, 'a decorative canvas is not owed a name');
  assert.equal(run('<canvas id="a" aria-label="A cube"><p>fallback</p></canvas>'), 0);
  assert.equal(run('<canvas id="a"><p>fallback</p></canvas>'), 0);
  assert.equal(run('<canvas id="a"></canvas>'), 1, 'a bare canvas is the case the rule exists for');
});

// C328: muddy-glass read the first background in a block and any border anywhere in it, so it got the ordinary
// reset-then-override pattern backwards in both directions. These are the cases that showed it, kept as the
// rule's own proof: three of the first four are wrong on the pre-fix rule (measured, not estimated), and the fifth
// covers the @supports fallback, which is the pattern the kit mandates and the one C330 found the rule going silent on.
const muddy = (css) => {
  const d = mkdtempSync(join(tmpdir(), 'muddy-'));
  writeFileSync(join(d, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>t</title><style>${css}</style></head><body><div class="g">x</div></body></html>`);
  const r = spawnSync(process.execPath, [SC, d, '--json'], { encoding: 'utf8' });
  const j = JSON.parse(r.stdout);
  return j.results.filter((x) => x.rule === 'muddy-glass');
};

test('muddy-glass: a tint declared after background:transparent is a tint, so the surface is glass', () => {
  const hits = muddy('.g{backdrop-filter:blur(8px);background:transparent}.g{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28)}');
  assert.deepEqual(hits, [], 'the last background wins, and it is a tint');
});

test('muddy-glass: a transparent background declared last is no tint, whatever came before it', () => {
  const hits = muddy('.g{backdrop-filter:blur(8px);background:rgba(255,255,255,.14);border:1px solid #fff}.g{background:transparent}');
  assert.equal(hits.length, 1, 'the effective background is transparent, so this surface is muddy');
  assert.match(hits[0].detail, /no tint/);
});

test('muddy-glass: border:0 after a border is no rim, whatever came before it', () => {
  const hits = muddy('.g{backdrop-filter:blur(8px);background:rgba(255,255,255,.14);border:1px solid #fff}.g{border:0}');
  assert.equal(hits.length, 1, 'the effective border is none, so this surface has no rim');
  assert.match(hits[0].detail, /no rim/);
});

test('muddy-glass: an inset highlight is a rim on its own', () => {
  const hits = muddy('.g{backdrop-filter:blur(8px);background:rgba(255,255,255,.14);box-shadow:inset 0 1px 0 #fff}');
  assert.deepEqual(hits, [], 'a tint plus an inset highlight is glass');
});

// C330: the fallback the kit requires must not answer for the surface it is a fallback for.
test('muddy-glass: an @supports fallback does not give a transparent surface a tint', () => {
  const hits = muddy('.g{backdrop-filter:blur(8px);background:transparent}@supports not (backdrop-filter:blur(1px)){.g{background:#1b1a17}}');
  assert.equal(hits.length, 1, 'the unconditional surface is transparent, so it is muddy on any browser with the filter');
  assert.match(hits[0].detail, /neither tint nor rim|no tint/);
});

test('muddy-glass: an @supports fallback does not take a rim away from a bordered surface', () => {
  const hits = muddy('.g{backdrop-filter:blur(8px);background:rgba(255,255,255,.14);border:1px solid #fff}@supports not (backdrop-filter:blur(1px)){.g{background:#1b1a17;border:0}}');
  assert.deepEqual(hits, [], 'the unconditional surface has a tint and a rim; the fallback block is not that surface');
});

// The label floor has to hold on this repo's own pages. tiny-text fired on the shared chrome of every component demo
// (`.cx-chips span`, `.cx-table th`), on ten component selectors, and on the landing page's inline `.ci-rules span`,
// and the shared hits were being read as expected noise. A rule that fires on our own pages and is written off stops
// being a rule, so the declarations moved to 12px and this fails if any page under components/ starts warning again.
// The first version of this test enumerated components/*/index.html and missed components/index.html, the page a buyer
// lands on first, so it walks every .html file under components/ now: the landing page, the gallery, the demos and the
// demo's own sub-pages. A suppression would not satisfy it either - the checker runs unmodified.
test('tiny-text: no page under components/ carries a tiny-text warning', () => {
  const pages = readdirSync(join(ROOT, 'components'), { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile() && d.name.endsWith('.html'))
    .map((d) => join(d.parentPath || d.path, d.name))
    .sort();
  assert.ok(pages.length >= 23, `expected at least 23 component pages, found ${pages.length}`);
  assert.ok(pages.some((p) => p === join(ROOT, 'components', 'index.html')), 'the landing page is in the corpus');
  assert.ok(pages.some((p) => p.endsWith('gallery.html')), 'the gallery is in the corpus');
  const bad = pages
    .map((p) => ({ page: p.slice(ROOT.length + 1), out: run(p).stdout }))
    .filter(({ out }) => out.includes('tiny-text:'))
    .map(({ page, out }) => `${page}: ${out.split('\n').filter((l) => l.includes('tiny-text:')).join(' | ')}`);
  assert.deepEqual(bad, [], 'pages under components/ still carrying a tiny-text warning');
});
