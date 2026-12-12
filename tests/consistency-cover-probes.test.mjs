// Exercise the production browser measurement with a visible cover and the two controls
// a hit test can't separate: a cover that ignores pointers, and a box behind the text.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const tool = process.env.CONSISTENCY_FIXTURE_TOOL || resolve(root, 'skills/taste-skill/scripts/consistency.mjs');
const pkg = resolve(root, 'skills/qa-harness/node_modules/playwright-core/index.mjs');
const chromium = existsSync(pkg) ? (await import(pathToFileURL(pkg))).chromium : null;
const skip = !chromium || !existsSync(chromium.executablePath()) ? 'needs Playwright and Chromium in skills/qa-harness' : false;
const source = readFileSync(tool, 'utf8');
const browserLib = source.slice(source.indexOf('function lib('), source.indexOf('function helperLib('));
const orderStart = source.indexOf('\nfunction paintsAbove(');
const order = orderStart < 0 ? 'undefined' : source.slice(orderStart, source.indexOf('\nfunction lib(', orderStart)).trim();
const program = `(${browserLib})(${order})`;

const cases = [
  { name: 'overlap-text', kind: 'absolute', match: (m) => m.findings.some((f) => f.check === 'overlap-text' && f.sel.includes('#cover') && f.msg.includes('Tide table')) },
  { name: 'nav-covers', kind: 'fixed', match: (m) => m.findings.some((f) => f.check === 'nav-covers' && f.sel.includes('#cover') && f.msg.includes('Tide table')) },
  { name: 'mock cover', kind: 'absolute', mock: true, match: (m) => m.fades.some((f) => f.text === 'Tide table for the harbour' && f.cover?.sel.includes('#cover')) },
];
for (const fixture of cases) test(`${fixture.name} measures a noninteractive cover and passes when text paints above it`, { skip }, async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    for (const state of ['interactive', 'pointer-transparent', 'below']) {
      const coverZ = state === 'below' ? 1 : 9;
      const pointer = state === 'pointer-transparent' ? 'none' : 'auto';
      await page.setContent(`<!doctype html><style>
        body { margin: 0; background: white; color: black; font: 18px/28px sans-serif; }
        main { position: relative; margin: 60px 0 0; padding: 20px; }
        p { position: relative; z-index: 3; margin: 0; }
        #cover { position: ${fixture.kind}; z-index: ${coverZ}; pointer-events: ${pointer};
          left: 69px; top: ${fixture.kind === 'fixed' ? 77 : 17}px; width: 96px; height: 38px; background: #253443; }
      </style><main ${fixture.mock ? 'class="panel" data-ui' : ''}><p>Tide table for the harbour</p><div id="cover" aria-hidden="true">New note</div></main>`);
      await page.evaluate('delete window.__cc');
      await page.evaluate(program);
      const result = await page.evaluate(() => window.__cc.measure(0));
      assert.deepEqual(result.errors, [], `${state}: measurement errors`);
      assert.equal(fixture.match(result), state !== 'below', state);
    }
  } finally { await browser.close(); }
});
