// A322 shipped a keyboard path for a drag gesture with no test, which is the one thing this repo does not accept: a
// check that cannot fail is not a check, and a behaviour that depends on a browser needs a browser to prove it. This
// drives the real component in Chromium through qa-harness's Playwright, the same machinery the other browser tests
// use, and it is written so that removing the keydown handler reds it (verified by doing exactly that).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(import.meta.dirname, '..');
const COMPONENTS = path.join(ROOT, 'components');
const hasChromium = (() => { try { return fs.readdirSync(path.join(homedir(), '.cache', 'ms-playwright')).some((d) => d.startsWith('chromium')); } catch { return false; } })();
const hasHarnessPlaywright = fs.existsSync(path.join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright-core'));
const skip = hasChromium && hasHarnessPlaywright ? false : 'needs playwright in skills/qa-harness (npm ci) and chromium (npx playwright install chromium)';

const FIXTURE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>marquee fixture</title>
<link rel="stylesheet" href="/marquee/marquee.css"><style>.mq{width:600px}.mq-track{display:flex}</style></head><body>
<div class="mq" id="plain" data-marquee data-speed="0"><div class="mq-track"><span style="display:inline-block;min-width:260px">one</span><span style="display:inline-block;min-width:260px">two</span><span style="display:inline-block;min-width:260px">three</span><span style="display:inline-block;min-width:260px">four</span><span style="display:inline-block;min-width:260px">five</span><span style="display:inline-block;min-width:260px">six</span></div></div>
<div class="mq" id="labelled" data-marquee data-speed="0" data-label="Kettle values"><div class="mq-track"><span style="display:inline-block;min-width:260px">one</span><span style="display:inline-block;min-width:260px">two</span><span style="display:inline-block;min-width:260px">three</span><span style="display:inline-block;min-width:260px">four</span><span style="display:inline-block;min-width:260px">five</span><span style="display:inline-block;min-width:260px">six</span></div></div>
<div class="mq" id="heading" data-marquee data-speed="0"><h2>Our values</h2><div class="mq-track"><span style="display:inline-block;min-width:260px">one</span><span style="display:inline-block;min-width:260px">two</span><span style="display:inline-block;min-width:260px">three</span><span style="display:inline-block;min-width:260px">four</span><span style="display:inline-block;min-width:260px">five</span><span style="display:inline-block;min-width:260px">six</span></div></div>
<script type="module" src="/marquee/marquee.js"></script></body></html>`;

const serve = () => new Promise((resolve) => {
  const srv = http.createServer((req, res) => {
    if (req.url === '/__fixture.html') { res.writeHead(200, { 'content-type': 'text/html' }); res.end(FIXTURE); return; }
    const f = path.join(COMPONENTS, decodeURIComponent(req.url.split('?')[0]));
    if (!f.startsWith(COMPONENTS) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('no'); return; }
    const type = f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : f.endsWith('.svg') ? 'image/svg+xml' : f.endsWith('.woff2') ? 'font/woff2' : f.endsWith('.webp') ? 'image/webp' : 'application/octet-stream';
    res.writeHead(200, { 'content-type': type }); res.end(fs.readFileSync(f));
  });
  srv.listen(0, '127.0.0.1', () => resolve(srv));
});

const tx = async (page, sel) => page.evaluate((s) => {
  const m = getComputedStyle(document.querySelector(`${s} .mq-track`)).transform;
  return m === 'none' ? 0 : Number(m.split(',')[4]);
}, sel);

test('the marquee keyboard path: labels, arrows, Home, and the reduced-motion row', { skip }, async () => {
  const { chromium } = await import(path.join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright-core', 'index.mjs'));
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch();
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${base}/__fixture.html`);
    await page.waitForFunction(() => document.querySelectorAll('.mq').length === 3 && document.getElementById('labelled').hasAttribute('tabindex'));

    // the role is claimed only when the row has a name to carry
    assert.deepEqual(await page.evaluate(() => ({
      plainTab: document.getElementById('plain').getAttribute('tabindex'),
      plainRole: document.getElementById('plain').getAttribute('role'),
      labelledRole: document.getElementById('labelled').getAttribute('role'),
      labelledLabel: document.getElementById('labelled').getAttribute('aria-label'),
      headingRole: document.getElementById('heading').getAttribute('role'),
      headingLabel: document.getElementById('heading').getAttribute('aria-label')
    })), { plainTab: '0', plainRole: null, labelledRole: 'region', labelledLabel: 'Kettle values', headingRole: 'region', headingLabel: 'Our values' });

    // arrows scrub, Home resets: measured against the track's own transform
    await page.focus('#labelled');
    await page.keyboard.press('Home');
    await page.waitForTimeout(120);
    const home = await tx(page, '#labelled');
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(120);
    const right = await tx(page, '#labelled');
    assert.ok(home - right > 60, `ArrowRight should move the track left by about 120px, got ${home} -> ${right}`);
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(120);
    const back = await tx(page, '#labelled');
    assert.ok(back - right > 60, `ArrowLeft should move it back, got ${right} -> ${back}`);
    await page.keyboard.press('Home');
    await page.waitForTimeout(120);
    assert.ok(Math.abs(await tx(page, '#labelled')) < 30, 'Home returns the row to its start');

    // reduced motion: still focusable, static class, and the arrows scroll it natively
    const still = await browser.newPage({ viewport: { width: 1200, height: 800 }, reducedMotion: 'reduce' });
    still.on('pageerror', (e) => errors.push(String(e)));
    await still.goto(`${base}/__fixture.html`);
    await still.waitForFunction(() => document.getElementById('labelled').classList.contains('mq--static'));
    assert.equal(await still.evaluate(() => document.getElementById('labelled').getAttribute('tabindex')), '0', 'the static row is still focusable');
    await still.focus('#labelled');
    const before = await still.evaluate(() => document.getElementById('labelled').scrollLeft);
    await still.keyboard.press('ArrowRight');
    await still.waitForTimeout(150);
    const after = await still.evaluate(() => document.getElementById('labelled').scrollLeft);
    assert.ok(after > before, `the arrows scroll the static row natively, got scrollLeft ${before} -> ${after}`);

    assert.deepEqual(errors, [], 'no page errors in either mode');
  } finally {
    await browser.close();
    srv.close();
  }
});

// The same treatment for the quote-carousel, whose drag listener lives on the track: the key handler is registered on
// both the root and the track, and the track's stopPropagation is what keeps one press to one slide. A press that
// advances twice is the failure this guards, and it is invisible to a test that only checks "something moved".
test('the quote-carousel track advances exactly one slide per arrow press', { skip }, async () => {
  const { chromium } = await import(path.join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright-core', 'index.mjs'));
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}`;
  const browser = await chromium.launch();
  const errors = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${base}/quote-carousel/index.html`);
    await page.waitForFunction(() => document.querySelector('.qc-track') && document.querySelector('.qc-slide.is-active'));
    const activeIndex = () => page.evaluate(() => [...document.querySelectorAll('.qc-slide')].findIndex((s) => s.classList.contains('is-active')));
    await page.evaluate(() => { const t = document.querySelector('.qc-track'); t.setAttribute('tabindex', '0'); t.focus(); });
    const before = await activeIndex();
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(150);
    const after = await activeIndex();
    assert.equal(after, before + 1, `one press should advance one slide, went ${before} -> ${after}`);
    await page.keyboard.press('ArrowLeft');
    await page.waitForTimeout(150);
    assert.equal(await activeIndex(), before, 'and the other arrow returns to where it was');
    assert.deepEqual(errors, [], 'no page errors');
  } finally {
    await browser.close();
    srv.close();
  }
});
