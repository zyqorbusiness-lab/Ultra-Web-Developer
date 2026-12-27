// R-371's measurable half. The rule these tests hold is the one that decided the design: a verdict needs a declared scale,
// because whether an off-scale value is a mistake or an optical tweak is not something a text checker can see. Every page in
// this repo warned rather than failed on the day it was written - showcase/humdinger would have failed at 13px, 9px, 7px and
// 5px paddings and a -7px margin - and those are plausible tweaks, not defects.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOOL = join(ROOT, 'skills', 'taste-skill', 'scripts', 'spacing-check.mjs');

const page = (css) => {
  const dir = mkdtempSync(join(tmpdir(), 'spacing-check-'));
  writeFileSync(join(dir, 'index.html'), `<style>\n${css}\n</style>`);
  return dir;
};
const run = (dir) => {
  const r = spawnSync(process.execPath, [TOOL, dir, '--json'], { encoding: 'utf8' });
  return { status: r.status, out: (r.stdout || '') + (r.stderr || ''), json: (() => { try { return JSON.parse(r.stdout); } catch { return null; } })() };
};
const withPage = (css, fn) => { const dir = page(css); try { fn(dir); } finally { rmSync(dir, { recursive: true, force: true }); } };

test('a declared scale with every value on it passes', () => {
  withPage('/* spacing-check: scale 4px */\n.x{margin:4px 8px;padding:16px;gap:2rem}', (dir) => {
    const r = run(dir);
    assert.equal(r.status, 0, r.out);
    assert.equal(r.json.fail.length, 0);
    assert.equal(r.json.declared, 4);
    assert.equal(r.json.declarations, 4, 'rem is read at 16px, so 2rem is a declaration');
  });
});

test('a declared scale fails a value off it, naming the value, the property and the file', () => {
  withPage('/* spacing-check: scale 4px */\n.x{margin:4px 13px;padding:37px;gap:8px}', (dir) => {
    const r = run(dir);
    assert.equal(r.status, 1, r.out);
    assert.equal(r.json.fail.length, 2);
    assert.match(r.json.fail.join('\n'), /13px on margin/);
    assert.match(r.json.fail.join('\n'), /37px on padding/);
    assert.match(r.json.fail.join('\n'), /index\.html/);
  });
});

test('with no declared scale the same page warns and does not fail', () => {
  withPage('.x{margin:4px 13px;padding:37px;gap:8px}', (dir) => {
    const r = run(dir);
    assert.equal(r.status, 0, 'a page that declared nothing cannot be failed against a scale the tool invented');
    assert.equal(r.json.fail.length, 0);
    assert.match(r.json.warn.join('\n'), /no scale declared/);
    assert.match(r.json.warn.join('\n'), /13px on margin/, 'and the report still names what it found');
  });
});

test('a documented exception exempts its value, and a bare allow is ignored', () => {
  withPage('/* spacing-check: scale 4px */\n/* spacing-check: allow 13px - optical alignment against the nav rule at 390px */\n.x{margin:4px 13px;padding:16px}', (dir) => {
    assert.equal(run(dir).status, 0, 'the reason is long enough to judge, so the value is exempt');
  });
  withPage('/* spacing-check: scale 4px */\n/* spacing-check: allow 13px - x */\n.x{margin:4px 13px;padding:16px}', (dir) => {
    assert.equal(run(dir).status, 1, 'a bare or one-word allow is not a reason');
  });
});

test('percentages, calc, clamp, var, em and auto are not measured, and 0 is not a value', () => {
  withPage('/* spacing-check: scale 4px */\n.x{margin:50%;padding:calc(1rem + 2px);gap:clamp(1rem,2vw,3rem)}.y{margin:auto;padding:0 2em;gap:0}', (dir) => {
    const r = run(dir);
    assert.equal(r.status, 0, r.out);
    assert.equal(r.json.declarations, 0, 'nothing here resolves to a size this tool can see');
    assert.match(r.json.warn.join('\n'), /nothing here was measured/);
  });
});

test('a page whose values share no base above 1px warns rather than failing, and a declared scale still fails', () => {
  withPage('.x{margin:13px 7px;padding:5px}', (dir) => {
    const r = run(dir);
    assert.equal(r.status, 0);
    assert.equal(r.json.base, 1);
    assert.match(r.json.warn.join('\n'), /no consistent scale/);
  });
  withPage('/* spacing-check: scale 4px */\n.x{margin:13px 7px;padding:5px}', (dir) => {
    assert.equal(run(dir).status, 1, 'a declared scale still fails these, which is the point of declaring one');
  });
});

test('a stylesheet linked from the page is read, not only the inline style', () => {
  const dir = mkdtempSync(join(tmpdir(), 'spacing-check-'));
  try {
    writeFileSync(join(dir, 'index.html'), '<link rel="stylesheet" href="s.css">');
    writeFileSync(join(dir, 's.css'), '/* spacing-check: scale 4px */\n.x{padding:13px}');
    const r = run(dir);
    assert.equal(r.status, 1, 'the linked sheet is where the violation is');
    assert.match(r.json.fail.join('\n'), /s\.css/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

// The flat-page judgement (A855). R-371 left this in guidance until a check could be shown to fire on the flat case and stay
// quiet on a good page; these are those two pages, plus the floor that stops a short page being called flat.
const flat = '/* spacing-check: scale 8px */\nbody{margin:0}\nsection{padding-top:24px;padding-bottom:24px;margin-bottom:24px}\n.sec-two{margin-top:24px;padding-top:24px}\nmain > *{gap:24px}';
const varied = '/* spacing-check: scale 8px */\nbody{margin:0}\nsection{padding-top:16px;padding-bottom:32px;margin-bottom:64px}\n.sec-two{margin-top:8px;padding-top:96px}\nmain > *{gap:24px}';

test('one value on every section reads flat, and says which value and how many declarations', () => {
  withPage(flat, (dir) => {
    const r = run(dir);
    assert.equal(r.status, 0, 'flatness is a judgement, so it never blocks a page');
    const line = r.json.warn.find((w) => /reads flat/.test(w));
    assert.ok(line, `the flat page is told it reads flat: ${JSON.stringify(r.json.warn)}`);
    assert.match(line, /6 of 6 section-level spacing declarations use 24px/);
    assert.equal(r.json.sectionSpacing.distinct, 1);
    assert.deepEqual(r.json.sectionSpacing.values, [{ px: 24, n: 6 }]);
  });
});

test('a page whose section spacing varies is quiet', () => {
  withPage(varied, (dir) => {
    const r = run(dir);
    assert.equal(r.status, 0, r.out);
    assert.equal(r.json.warn.filter((w) => /reads flat/.test(w)).length, 0, `a varied rhythm is not flat: ${JSON.stringify(r.json.warn)}`);
    assert.equal(r.json.sectionSpacing.distinct, 6);
  });
});

test('a page with too few section declarations is not judged flat', () => {
  withPage('/* spacing-check: scale 8px */\nsection{padding-top:24px;margin-bottom:24px}\n.sec-two{padding-top:24px}', (dir) => {
    const r = run(dir);
    assert.equal(r.status, 0, r.out);
    assert.equal(r.json.warn.filter((w) => /reads flat/.test(w)).length, 0, 'three declarations is a short page, not a rhythm');
    assert.equal(r.json.sectionSpacing.declarations, 3);
  });
});
