// The sticky component header is translucent (color-mix over the page plus a backdrop blur), so the accessibility
// checker reports its text as "unmeasured: sits on an image, glass or media" rather than passing or failing it. That
// left 48 text blocks per four pages in an unknown state. This measures the composite a reader actually sees instead:
// render the page, hide only the glyphs (layout and the header's own paint stay), screenshot the header band, and read
// the pixels that sit under each text block. The ratio is computed against the worst pixel in the block, not the
// average, so a busy or dark strip behind the text cannot be averaged away. A deliberate-failure fixture proves the
// measurement can report a failure: the same probe over a header painted the text colour must come out under its floor.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PW_CORE = join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright-core', 'index.mjs');
const SOFTWARE_GL = ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const PAGES = ['components/index.html', 'components/sticky-story/index.html', 'components/bottom-nav/index.html'];
const VIEWPORTS = [{ width: 1440, height: 900 }, { width: 390, height: 844 }];
const SCROLLS = [0, 600];

let chromium = null, browserError = null;
try {
  if (!existsSync(PW_CORE)) throw new Error('playwright-core not found (npm install in skills/qa-harness)');
  const pw = await import(pathToFileURL(PW_CORE).href);
  chromium = pw.chromium || pw.default?.chromium;
  if (!chromium) throw new Error('playwright-core exposes no chromium');
} catch (e) { browserError = String(e.message || e).split('\n')[0]; }
const SKIP = browserError && `browser not available: ${browserError}`;

const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const parseColor = (s) => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[,\s/]+/).filter(Boolean).map(Number); return { rgb: p.slice(0, 3), a: p.length > 3 ? p[3] : 1 }; };
const composite = (fg, a, bg) => fg.map((c, i) => Math.round(c * a + bg[i] * (1 - a)));

async function measure(browser, pagePath, viewport, scroll, repaint) {
  const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
  try {
    await page.goto(pathToFileURL(join(ROOT, pagePath)).href);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    await page.evaluate((y) => window.scrollTo(0, y), scroll);
    await page.waitForTimeout(120);
    if (repaint) await page.addStyleTag({ content: repaint });
    const blocks = await page.evaluate(() => {
      const out = [];
      for (const el of document.querySelectorAll('header.cx-top a > span, header.cx-top .cx-brand, header.cx-top nav a span, header.cx-top > span')) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const cs = getComputedStyle(el);
        out.push({ text: (el.textContent || '').trim().slice(0, 24), color: cs.color, fontSize: parseFloat(cs.fontSize), weight: Number(cs.fontWeight) || 400, box: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } });
      }
      return out;
    });
    if (!blocks.length) return [];
    const hide = await page.addStyleTag({ content: 'header.cx-top, header.cx-top *{-webkit-text-fill-color:transparent !important;color:transparent !important}' });
    await page.waitForTimeout(60);
    const band = { x: 0, y: 0, width: viewport.width, height: Math.max(...blocks.map((b) => b.box.y + b.box.h)) + 4 };
    const shot = (await page.screenshot({ clip: band })).toString('base64');
    await hide.evaluate((el) => el.remove());
    const worst = await page.evaluate(async ({ shot, blocks }) => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + shot;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.width; canvas.height = img.height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      return blocks.map((b) => {
        const x = Math.max(0, b.box.x + 1), y = Math.max(0, b.box.y + 1);
        const w = Math.max(1, b.box.w - 2), h = Math.max(1, b.box.h - 2);
        const d = ctx.getImageData(x, y, w, h).data;
        const px = [];
        for (let i = 0; i < d.length; i += 4) px.push([d[i], d[i + 1], d[i + 2]]);
        return { pixels: px };
      });
    }, { shot, blocks });
    return blocks.map((b, i) => {
      const c = parseColor(b.color);
      let min = Infinity, sample = null;
      for (const px of worst[i].pixels) {
        const fg = c.a < 1 ? composite(c.rgb, c.a, px) : c.rgb;
        const r = ratio(fg, px);
        if (r < min) { min = r; sample = px; }
      }
      const large = b.fontSize >= 24 || (b.fontSize >= 18.66 && b.weight >= 700);
      return { page: pagePath, viewport: viewport.width, scroll, text: b.text, fontSize: b.fontSize, weight: b.weight, worst: min, sample, need: large ? 3 : 4.5 };
    });
  } finally { await page.close(); }
}

test('sticky header text meets contrast on the measured composite, not on an assumed one', { skip: SKIP || false, timeout: 120000 }, async () => {
  const browser = await chromium.launch({ headless: true, args: SOFTWARE_GL });
  try {
    const all = [];
    for (const p of PAGES) for (const vp of VIEWPORTS) for (const s of SCROLLS) all.push(...await measure(browser, p, vp, s));
    assert.ok(all.length >= 12, `measured ${all.length} header text blocks`);
    const bad = all.filter((m) => m.worst < m.need).map((m) => `${m.page} @${m.viewport} scroll ${m.scroll} "${m.text}" ${m.fontSize}px/${m.weight}: ${m.worst.toFixed(2)}:1 against rgb(${m.sample}), needs ${m.need}`);
    assert.deepEqual(bad, [], 'header text blocks under the contrast floor on their measured background');
  } finally { await browser.close(); }
});

test('the header contrast probe reports a failure when the header is painted the text colour', { skip: SKIP || false, timeout: 60000 }, async () => {
  const browser = await chromium.launch({ headless: true, args: SOFTWARE_GL });
  try {
    const rows = await measure(browser, 'components/index.html', { width: 1440, height: 900 }, 0, 'header.cx-top{background:#24352E !important;backdrop-filter:none !important}');
    assert.ok(rows.length, 'the fixture measured at least one block');
    const failing = rows.filter((r) => r.worst < r.need);
    assert.equal(failing.length, rows.length, `every block must read under its floor; got ${rows.map((r) => r.worst.toFixed(2)).join(', ')}`);
  } finally { await browser.close(); }
});
