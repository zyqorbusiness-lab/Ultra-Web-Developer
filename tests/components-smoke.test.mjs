// Component demo smoke tests: every component demo page loads over file://
// with no page errors and its key element visible.
// Run: npm test   (or: node --test tests/components-smoke.test.mjs)
//
// Browser: uses playwright-core from skills/qa-harness/node_modules with the
// Muse sandbox Chromium (/opt/hatch/bin/hatch-chromium-sandbox) when present,
// otherwise Playwright's own Chromium. When no browser can start (bare CI
// without the install step), every test skips with a message — the same
// pattern as tests/regression.test.mjs. CI installs the browser, so the
// tests always run there.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { homedir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const COMPONENTS = join(ROOT, 'components');
const PW_CORE = join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright-core', 'index.mjs');
const SANDBOX_CHROME = '/opt/hatch/bin/hatch-chromium-sandbox';
// --allow-file-access-from-files: the demos load their component code with
// <script type="module">, which Chromium blocks over file:// by default.
// The flag lets the real JS run in these file:// smoke tests.
const SOFTWARE_GL = ['--allow-file-access-from-files', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];

// Key element that must be visible for each demo. Components not listed fall
// back to their [data-*] root, then to <main>.
const KEY = {
  'app-product-page': '[data-app-product-page], main',
  'bento-feature-grid': '.bfg-card',
  'bottom-nav': '[data-bottom-nav], nav',
  'colourway-morph': '[data-colourway-morph], main',
  'cursor-follower': '.cf-tile',
  'exploded-callouts': '[data-exploded-callouts], main',
  'floating-glass-cards': '.fgc-card',
  'floating-ui-carousel': '.fuc-card',
  'footer-wordmark': '.fw-mark',
  'giant-type-hero': '[data-giant-type-hero], main',
  'image-trail': '[data-image-trail]',
  'info-cards': '[data-info-cards], main',
  'liquid-glass-card': '.lg',
  'magnetic-button': '[data-magnetic-button], button',
  'marquee': '[data-marquee], main',
  'mega-menu': '[data-mega-menu], nav',
  'orbit-fan': '[data-orbit-fan], main',
  'page-transition': '[data-page-transition], main',
  'preloader': '[data-preloader], main',
  'pricing-table': '[data-pricing-table], table',
  'quote-carousel': '[data-quote-carousel], main',
  'scroll-3d-stage': '[data-scroll-3d-stage], main',
  'search-expand': '[data-search-expand], main',
  'side-icon-nav': '.sin-btn',
  'split-text': '[data-split-text], main',
  'stat-chips-row': '.scr-chip',
  'sticky-story': '[data-sticky-story], main',
  'travelling-product': '[data-travelling-product], main',
};

function componentNames() {
  return readdirSync(COMPONENTS, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== '_shared')
    .map((d) => d.name)
    .filter((n) => existsSync(join(COMPONENTS, n, 'index.html')))
    .sort();
}

async function loadChromium() {
  if (existsSync(PW_CORE)) {
    const pw = await import(pathToFileURL(PW_CORE).href);
    return pw.chromium || pw.default?.chromium;
  }
  const pw = await import('playwright-core').catch(() => import('playwright'));
  return pw.chromium || pw.default?.chromium;
}

async function tryLaunch(chromium) {
  const attempts = [];
  if (process.env.CHROME_PATH) attempts.push({ executablePath: process.env.CHROME_PATH });
  if (existsSync(SANDBOX_CHROME)) attempts.push({ executablePath: SANDBOX_CHROME });
  attempts.push({});
  const cache = join(homedir(), '.cache', 'ms-playwright');
  try {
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
    try { return await chromium.launch({ ...a, headless: true, args: SOFTWARE_GL }); }
    catch (e) { last = e; }
  }
  throw last || new Error('no browser launch attempt succeeded');
}

let browserPromise = null;
async function getBrowser() {
  if (!browserPromise) {
    browserPromise = (async () => {
      const chromium = await loadChromium();
      if (!chromium) throw new Error('playwright-core not found (npm install in skills/qa-harness)');
      return tryLaunch(chromium);
    })();
  }
  return browserPromise;
}

// Probe once so each test can skip with the same clear message.
let browserError = null;
try { await getBrowser(); } catch (e) { browserError = String(e.message || e).split('\n')[0]; }
const SKIP = browserError && `browser not available: ${browserError} (install: npm install + npx playwright install chromium in skills/qa-harness)`;

for (const name of componentNames()) {
  test(`component demo loads clean: ${name}`, { skip: SKIP || false, timeout: 60000 }, async () => {
    const browser = await getBrowser();
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push('pageerror: ' + (e.message || e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    try {
      const url = pathToFileURL(join(COMPONENTS, name, 'index.html')).href;
      await page.goto(url, { waitUntil: 'load', timeout: 30000 });
      await page.waitForTimeout(700);
      const sel = KEY[name] || 'main';
      const first = page.locator(sel).first();
      await first.scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => {});
      assert.ok(await first.isVisible().catch(() => false), `key element visible: ${sel}`);
      assert.deepEqual(errors, [], `no page errors for ${name}`);
    } finally {
      await page.close().catch(() => {});
    }
  });
}

test('components smoke: browser closes cleanly', { skip: SKIP || false }, async () => {
  const browser = await getBrowser();
  await browser.close();
  browserPromise = null;
});
