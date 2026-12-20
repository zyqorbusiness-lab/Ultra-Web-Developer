// Runtime destroy/lifecycle proof for the components whose cleanup a static regex cannot see
// (tests/component-destroy.test.mjs only greps for the word destroy). That gap hid a real crash:
// marquee under prefers-reduced-motion returned before `let pauseBtn` executed, so destroy()
// referenced a TDZ variable and threw ReferenceError, and the normal path left its pause button
// in the DOM. Sticky-story left live rail dots behind; preloader could hang forever on a hung
// asset or a background tab. This file drives the real modules in Chromium: init, destroy,
// assert the created DOM and state are gone, then re-init and assert exactly one set comes back.
// Browser pattern and skip behaviour follow tests/components-smoke.test.mjs.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PW_CORE = join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright-core', 'index.mjs');
const SANDBOX_CHROME = '/opt/hatch/bin/hatch-chromium-sandbox';
const FLAGS = ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const BASE = pathToFileURL(join(ROOT, 'components', 'index.html')).href;
const mod = (p) => pathToFileURL(join(ROOT, p)).href;

let browser = null, skipReason = null;
before(async () => {
  try {
    const pw = existsSync(PW_CORE) ? await import(pathToFileURL(PW_CORE).href) : await import('playwright-core').catch(() => import('playwright'));
    const chromium = pw.chromium || pw.default?.chromium;
    if (!chromium) throw new Error('playwright-core exposes no chromium');
    const attempts = [];
    if (process.env.CHROME_PATH) attempts.push({ executablePath: process.env.CHROME_PATH });
    if (existsSync(SANDBOX_CHROME)) attempts.push({ executablePath: SANDBOX_CHROME });
    attempts.push({});
    try {
      const cache = join(homedir(), '.cache', 'ms-playwright');
      for (const n of readdirSync(cache).sort().reverse()) {
        if (!n.startsWith('chromium')) continue;
        for (const rel of ['chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-linux/chrome', 'chrome-linux64/chrome']) {
          const p = join(cache, n, rel);
          if (existsSync(p)) attempts.push({ executablePath: p });
        }
      }
    } catch { /* no playwright cache */ }
    let last = null;
    for (const a of attempts) {
      try { browser = await chromium.launch({ ...a, args: FLAGS }); break; } catch (e) { last = e; }
    }
    if (!browser) throw last || new Error('no chromium launch attempt succeeded');
  } catch (e) { skipReason = `browser not available: ${String(e.message || e).split('\n')[0]}`; }
});
after(async () => { if (browser) await browser.close(); });

async function page(opts = {}) {
  const ctx = await browser.newContext(opts);
  const p = await ctx.newPage();
  p.on('pageerror', (e) => { p.__errors = [...(p.__errors || []), String(e.message || e)]; });
  await p.goto(BASE);
  return p;
}

test('marquee destroy under reduced motion does not throw and cleans up', async (t) => {
  if (skipReason) return t.skip(skipReason);
  const p = await page({ reducedMotion: 'reduce' });
  const r = await p.evaluate(async (url) => {
    const { marquee } = await import(url);
    document.body.innerHTML = '<div data-marquee><div class="mq-track"><span>One</span><span>Two</span></div></div>';
    const root = document.querySelector('[data-marquee]');
    const api = marquee(root);
    const during = { static: root.classList.contains('mq--static'), tabindex: root.getAttribute('tabindex') };
    let error = null;
    try { api.destroy(); } catch (e) { error = `${e.name}: ${e.message}`; }
    const afterDestroy = { static: root.classList.contains('mq--static'), tabindex: root.getAttribute('tabindex'), api: '__mq' in root };
    const again = marquee(root); let error2 = null;
    try { again.destroy(); } catch (e) { error2 = `${e.name}: ${e.message}`; }
    return { during, error, afterDestroy, error2 };
  }, mod('components/marquee/marquee.js'));
  assert.deepEqual(r.during, { static: true, tabindex: '0' });
  assert.equal(r.error, null, 'reduced-motion destroy threw');
  assert.deepEqual(r.afterDestroy, { static: false, tabindex: null, api: false });
  assert.equal(r.error2, null, 're-init then destroy threw');
  await p.context().close();
});

test('marquee normal destroy removes pause button and clones; re-init makes exactly one', async (t) => {
  if (skipReason) return t.skip(skipReason);
  const p = await page({ viewport: { width: 900, height: 600 } });
  const r = await p.evaluate(async (url) => {
    const { marquee } = await import(url);
    document.body.innerHTML = '<div data-marquee style="width:600px;overflow:hidden"><div class="mq-track">'
      + '<span id="mq-item"><a href="#x">Link</a><select aria-label="pick"><option>a</option></select></span><span>Two</span></div></div>';
    const root = document.querySelector('[data-marquee]');
    const snap = () => ({
      pause: root.querySelectorAll('.mq-pause').length,
      clones: root.querySelectorAll('[data-mq-clone]').length,
      on: root.classList.contains('mq--on'),
      cloneIds: root.querySelectorAll('[data-mq-clone][id], [data-mq-clone] [id]').length,
      cloneTabbable: [...root.querySelectorAll('[data-mq-clone] a, [data-mq-clone] select')].filter((f) => f.getAttribute('tabindex') !== '-1').length,
    });
    const api = marquee(root);
    const during = snap();
    api.destroy();
    const afterDestroy = snap();
    const again = marquee(root);
    const reinit = snap();
    again.destroy();
    return { during, afterDestroy, reinit, final: snap() };
  }, mod('components/marquee/marquee.js'));
  assert.equal(r.during.pause, 1);
  assert.ok(r.during.clones > 0, 'expected clones during init');
  assert.equal(r.during.cloneIds, 0, 'clones must not duplicate ids');
  assert.equal(r.during.cloneTabbable, 0, 'clone focusables (incl. select) must leave the tab order');
  assert.deepEqual(r.afterDestroy, { pause: 0, clones: 0, on: false, cloneIds: 0, cloneTabbable: 0 });
  assert.equal(r.reinit.pause, 1, 're-init must create exactly one pause button');
  assert.equal(r.final.pause, 0);
  await p.context().close();
});

test('sticky-story destroy removes rail dots and restores state; double init is one api', async (t) => {
  if (skipReason) return t.skip(skipReason);
  const p = await page({ viewport: { width: 900, height: 700 } });
  const r = await p.evaluate(async (url) => {
    const { stickyStory } = await import(url);
    document.body.innerHTML = '<section data-sticky-story><div class="ss-steps">'
      + '<article class="ss-step"><h3>One</h3></article><article class="ss-step"><h3>Two</h3></article><article class="ss-step"><h3>Three</h3></article></div>'
      + '<div class="ss-media"><div class="ss-frame"></div><div class="ss-frame"></div><div class="ss-frame"></div></div>'
      + '<div class="ss-rail"><span id="orig">rail</span></div><div class="ss-fill"></div><p class="ss-count">orig count</p></section>';
    const root = document.querySelector('[data-sticky-story]');
    const snap = () => ({
      dots: root.querySelectorAll('.ss-dot').length,
      origRail: !!root.querySelector('#orig'),
      activeSteps: root.querySelectorAll('.ss-step.is-active').length,
      ariaHidden: [...root.querySelectorAll('.ss-frame')].map((f) => f.getAttribute('aria-hidden')),
      count: root.querySelector('.ss-count').textContent,
      ssP: root.style.getPropertyValue('--ss-p'),
    });
    const api = stickyStory(root);
    const sameApi = stickyStory(root) === api;
    const during = snap();
    api.destroy();
    const afterDestroy = snap();
    const again = stickyStory(root);
    const reinit = snap();
    again.destroy();
    return { sameApi, during, afterDestroy, reinit };
  }, mod('components/sticky-story/sticky-story.js'));
  assert.equal(r.sameApi, true, 'second init must return the live api, not rebuild dots');
  assert.equal(r.during.dots, 3);
  assert.deepEqual(r.afterDestroy, { dots: 0, origRail: true, activeSteps: 0, ariaHidden: [null, null, null], count: 'orig count', ssP: '' });
  assert.equal(r.reinit.dots, 3, 're-init after destroy rebuilds the dots');
  await p.context().close();
});

test('preloader resolves on bad asset JSON and blocked sessionStorage instead of throwing', async (t) => {
  if (skipReason) return t.skip(skipReason);
  const p = await page();
  const r = await p.evaluate(async (url) => {
    const { preloader } = await import(url);
    document.body.innerHTML = '<div class="pl" data-once data-assets="{not json"><span class="pl-num"></span><span class="pl-bar"><i></i></span><span class="pl-status"></span></div>';
    const el = document.querySelector('.pl');
    Object.defineProperty(window, 'sessionStorage', { get() { throw new Error('blocked'); }, configurable: true });
    let error = null;
    try { await Promise.race([preloader({ el, minTime: 0 }), new Promise((res) => setTimeout(() => res('hung'), 3000))]).then((v) => { if (v === 'hung') error = 'hung'; }); }
    catch (e) { error = `${e.name}: ${e.message}`; }
    return { error, gone: !document.querySelector('.pl') || el.hidden, done: document.documentElement.classList.contains('pl-done') };
  }, mod('components/preloader/preloader.js'));
  assert.equal(r.error, null);
  assert.equal(r.gone, true);
  assert.equal(r.done, true);
  await p.context().close();
});

test('preloader gives up on a hung asset within maxTime instead of trapping the page', async (t) => {
  if (skipReason) return t.skip(skipReason);
  const p = await page();
  await p.route('**/hung-asset.bin', () => { /* never respond */ });
  const r = await p.evaluate(async (url) => {
    const { preloader } = await import(url);
    document.body.innerHTML = '<div class="pl"><span class="pl-num"></span><span class="pl-bar"><i></i></span><span class="pl-status"></span></div>';
    const el = document.querySelector('.pl');
    const t0 = performance.now();
    const outcome = await Promise.race([
      preloader({ el, assets: ['https://example.invalid/hung-asset.bin'], minTime: 0, maxTime: 700, assetTimeout: 300 }).then(() => 'resolved'),
      new Promise((res) => setTimeout(() => res('hung'), 4000)),
    ]);
    return { outcome, ms: Math.round(performance.now() - t0), gone: !document.querySelector('.pl') || el.hidden, done: document.documentElement.classList.contains('pl-done') };
  }, mod('components/preloader/preloader.js'));
  assert.equal(r.outcome, 'resolved', `preloader hung on a dead asset (${r.ms}ms)`);
  assert.ok(r.ms < 4000, `preloader took ${r.ms}ms`);
  assert.equal(r.gone, true);
  assert.equal(r.done, true);
  await p.context().close();
});
