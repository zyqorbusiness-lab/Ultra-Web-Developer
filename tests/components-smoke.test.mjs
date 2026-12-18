// Component demo smoke tests: every component demo page loads over file://
// with no page errors and its key element visible.
// Run: npm test   (or: node --test tests/components-smoke.test.mjs)
//
// Browser: uses playwright-core from skills/qa-harness/node_modules with the
// Muse sandbox Chromium (/opt/hatch/bin/hatch-chromium-sandbox) when present,
// otherwise Playwright's own Chromium. When no browser can start (no
// install step), every test skips with a message — the same pattern as
// tests/regression.test.mjs. CI runs on every push with the browser installed,
// so they always run there.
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
  'colourway-morph': '[data-colourway-morph], main',
  'cursor-follower': '.cf-tile',
  'exploded-callouts': '[data-exploded-callouts], main',
  'footer-wordmark': '.fw-mark',
  'giant-type-hero': '[data-giant-type-hero], main',
  'image-trail': '[data-image-trail]',
  'magnetic-button': '[data-magnetic-button], button',
  'marquee': '[data-marquee], main',
  'mega-menu': '[data-mega-menu], nav',
  'orbit-fan': '[data-orbit-fan], main',
  'page-transition': '[data-page-transition], main',
  'preloader': '[data-preloader], main',
  'quote-carousel': '[data-quote-carousel], main',
  'split-text': '[data-split-text], main',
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

const bottomNavUrl = pathToFileURL(join(COMPONENTS, 'bottom-nav', 'index.html')).href;
const visiblePanels = (page) => page.locator('.bn-panel:visible').evaluateAll((els) => els.map((el) => el.id));

test('bottom-nav click and keyboard show only the selected demo panel', { skip: SKIP || false, timeout: 30000 }, async () => {
  const page = await (await getBrowser()).newPage();
  try {
    await page.goto(bottomNavUrl);
    const nav = page.locator('[data-bottom-nav]');
    const tabs = nav.locator('.bn-tab');
    assert.deepEqual(await visiblePanels(page), ['bn-home']);
    await tabs.nth(1).click();
    assert.deepEqual(await visiblePanels(page), ['bn-search'], 'clicking Search reveals its panel, not just its current-tab state');
    for (const [key, id] of [['ArrowRight', 'bn-library'], ['ArrowRight', 'bn-saved'], ['End', 'bn-profile'], ['Home', 'bn-home']]) {
      await page.keyboard.press(key);
      assert.deepEqual(await visiblePanels(page), [id], `${key} shows ${id} and hides the prior panel`);
    }
  } finally { await page.close(); }
});

test('bottom-nav demo anchor reveals the target without JavaScript', { skip: SKIP || false, timeout: 30000 }, async () => {
  const page = await (await getBrowser()).newPage({ javaScriptEnabled: false });
  try {
    await page.goto(bottomNavUrl);
    assert.deepEqual(await visiblePanels(page), ['bn-home']);
    await page.getByRole('link', { name: 'Search', exact: true }).click();
    assert.equal(new URL(page.url()).hash, '#bn-search');
    assert.deepEqual(await visiblePanels(page), ['bn-search']);
  } finally { await page.close(); }
});

test('components smoke: browser closes cleanly', { skip: SKIP || false }, async () => {
  const browser = await getBrowser();
  await browser.close();
  browserPromise = null;
});
