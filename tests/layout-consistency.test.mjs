import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const layout = readFileSync(join(ROOT, 'skills/layout-grid-spacing/SKILL.md'), 'utf8');
const typo = readFileSync(join(ROOT, 'skills/typography-premium/SKILL.md'), 'utf8');
const audit = readFileSync(join(ROOT, 'skills/layout-grid-spacing/scripts/layout-audit.js'), 'utf8');
const slop = readFileSync(join(ROOT, 'skills/anti-ui-slop/scripts/slop-rules.mjs'), 'utf8');

test('no sentence repeats verbatim back to back in layout-grid-spacing', () => {
  const sentences = layout.split(/(?<=[.!?]) /).map((s) => s.trim()).filter((s) => s.length > 60);
  const seen = new Set();
  for (const s of sentences) {
    assert.ok(!seen.has(s), `duplicated sentence: ${s.slice(0, 80)}`);
    seen.add(s);
  }
});

test('line-length limit agrees: audit script default = typography T-R7 maximum = the checklist text', () => {
  const max = typo.match(/Body measure 45-(\d+) characters/);
  assert.ok(max, 'T-R7 range not found');
  assert.ok(audit.includes(`opts.maxChars || ${max[1]}`), `layout-audit.js default is not ${max[1]}`);
  assert.ok(layout.includes(`no paragraph over ${max[1]} characters a line`), 'checklist text disagrees');
});

test('slop-check long-lines rule uses the same maximum (typography T-R7)', () => {
  const max = typo.match(/Body measure 45-(\d+) characters/);
  assert.ok(max, 'T-R7 range not found');
  const th = slop.match(/long-lines[\s\S]*?threshold: 'max-width over (\d+)ch/);
  assert.ok(th, 'long-lines threshold not found');
  assert.equal(th[1], max[1], 'slop-rules.mjs long-lines ch cap disagrees with T-R7');
  assert.ok(slop.includes(`+m[1] > ${max[1]}`), 'long-lines check comparison disagrees with its threshold');
});

test('spatial-token clamp comments match the computed values', () => {
  const clampPx = (minRem, vw, maxRem, width) => Math.min(Math.max(minRem * 16, (vw / 100) * width), maxRem * 16);
  assert.equal(clampPx(1.5, 5, 5, 360), 24, 'gutter at 360');
  assert.equal(clampPx(1.5, 5, 5, 1440), 72, 'gutter at 1440');
  assert.equal(clampPx(1.5, 5, 5, 9999), 80, 'gutter cap');
  assert.equal(clampPx(6, 12, 11, 360), 96, 'section-y at 360');
  assert.ok(Math.abs(clampPx(6, 12, 11, 1440) - 172.8) < 1e-9, 'section-y at 1440 is 172.8');
  assert.equal(clampPx(6, 12, 11, 9999), 176, 'section-y cap');
  assert.ok(layout.includes('--gutter:clamp(1.5rem, 5vw, 5rem)'), 'gutter token changed');
  assert.ok(layout.includes('172.8px at 1440'), 'section-y comment must state the real 1440 value');
});

test('the example defines the same spatial tokens and 8-point scale as section 3 / L-R4', () => {
  const ex = readFileSync(join(ROOT, 'skills/layout-grid-spacing/examples/index.html'), 'utf8').replace(/\s/g, '');
  const flat = layout.replace(/\s/g, '');
  for (const tok of ['--container:1440px', '--gutter:clamp(1.5rem,5vw,5rem)', '--grid-gap:clamp(1rem,2vw,1.5rem)', '--section-y:clamp(6rem,12vw,11rem)']) {
    assert.ok(flat.includes(tok), `SKILL.md lost ${tok}`);
    assert.ok(ex.includes(tok), `example lost ${tok}`);
  }
  const tokens = [8, 12, 16, 24, 32, 48, 64, 96, 128];
  assert.ok(layout.replace(/\s/g, '').includes(tokens.join('/')), 'L-R4 scale changed');
  tokens.forEach((px, i) => assert.ok(ex.includes(`--s-${i + 1}:${px}px`), `example --s-${i + 1} != ${px}px`));
});

test('every responsive-parity matrix width is covered by the section 7 breakpoint table', () => {
  const parity = readFileSync(join(ROOT, 'skills/responsive-phone-pc-parity/SKILL.md'), 'utf8');
  const sec = layout.split('## 7. Breakpoints')[1].split('\n## ')[0];
  for (const w of [360, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    assert.ok(parity.includes(String(w)), `parity matrix lost ${w} (test needs updating)`);
    assert.ok(sec.includes(`| ${w}`), `section 7 table does not cover parity width ${w}`);
  }
});

test('whitespace table agrees with L-R5 (quiet luxury 50+, luxury/craft 40+)', () => {
  assert.match(layout, /L-R5 \|[^\n]*40%\+ open canvas for luxury and craft, 50%\+ for quiet luxury/);
  assert.match(layout, /\| Quiet luxury, spa, architecture \| 50%\+/);
  assert.match(layout, /\| Luxury, craft, hospitality \| 40%\+/);
});
