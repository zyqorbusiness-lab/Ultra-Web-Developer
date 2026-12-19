// C348: this test used to read the CSS files and regex-match a `min-height:44px`, so a later @media (pointer:coarse) block
// that set the same properties back to zero left it green while the pages measured 6 targets under 44px each. A check that
// reads a number out of a file cannot fail for the reason it exists; this one measures the rendered page instead.
//
// Every demo is opened at 390x844 with hasTouch and isMobile, the coarse-pointer query is asserted true before anything is
// measured - without it the rules this guards are never applied and a green run would mean nothing - and every visible
// a/button/[role=button]/input/select/textarea must be at least 44x44. Elements that are hidden at that width (a skip link
// off-screen until focused, a menu panel that is visibility:hidden until opened) are not targets a finger can miss, so they
// are excluded by their own computed style rather than by a list.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const COMPONENTS = join(ROOT, 'components');
const PW_CORE = join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright-core', 'index.mjs');

const names = readdirSync(COMPONENTS, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
  .map((d) => d.name)
  .filter((n) => existsSync(join(COMPONENTS, n, 'index.html')))
  .sort();

let chromium = null, browserError = null;
try {
  if (!existsSync(PW_CORE)) throw new Error('playwright-core not found (npm install in skills/qa-harness)');
  const pw = await import(pathToFileURL(PW_CORE).href);
  chromium = pw.chromium || pw.default?.chromium;
  if (!chromium) throw new Error('playwright-core exposes no chromium');
} catch (e) { browserError = String(e.message || e).split('\n')[0]; }
const SKIP = browserError && `browser not available: ${browserError}`;

test('every interactive target on every demo is at least 44x44 at 390px with a coarse pointer', { skip: SKIP || false, timeout: 120000 }, async () => {
  assert.equal(names.length, 20, `expected 20 component demos, found ${names.length}`);
  const browser = await chromium.launch({ headless: true, args: ['--allow-file-access-from-files'] });
  try {
    const under = [];
    let measured = 0;
    for (const name of names) {
      const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
      const page = await context.newPage();
      await page.goto(pathToFileURL(join(COMPONENTS, name, 'index.html')).href, { waitUntil: 'load' });
      const coarse = await page.evaluate(() => matchMedia('(pointer:coarse)').matches);
      assert.equal(coarse, true, `${name}: the context reported pointer:fine, so the touch rules were never applied and this measurement would mean nothing`);
      const rows = await page.evaluate(() => {
        const selector = 'a[href],button,[role="button"],input,select,textarea';
        const out = [];
        for (const el of document.querySelectorAll(selector)) {
          const box = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          if (!box.width || !box.height || style.visibility === 'hidden' || style.display === 'none') continue;
          out.push({
            w: Math.round(box.width * 10) / 10, h: Math.round(box.height * 10) / 10,
            tag: el.tagName.toLowerCase(), cls: String(el.className).slice(0, 32),
            text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 24),
          });
        }
        return out;
      });
      measured += rows.length;
      for (const r of rows) {
        if (r.w < 44 || r.h < 44) under.push(`${name}: <${r.tag} class="${r.cls}"> "${r.text}" is ${r.w}x${r.h}`);
      }
      await context.close();
    }
    assert.ok(measured > 200, `expected more than 200 interactive targets across the demos, measured ${measured}`);
    assert.deepEqual(under, [], `interactive targets under 44x44 at 390px with a coarse pointer:\n  ${under.join('\n  ')}`);
  } finally { await browser.close(); }
});
