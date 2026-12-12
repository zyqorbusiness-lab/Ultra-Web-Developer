// Check the callout boxes against filled geometry, not pointer hit testing or the SVG viewBox.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const pkg = resolve(root, 'skills/qa-harness/node_modules/playwright-core/index.mjs');
const chromium = existsSync(pkg) ? (await import(pathToFileURL(pkg))).chromium : null;
const skip = !chromium || !existsSync(chromium.executablePath()) ? 'needs Playwright and Chromium in skills/qa-harness' : false;
const widths = [1440, 1200, 960, 390];
const pageUrl = pathToFileURL(resolve(root, 'showcase/neel/index.html')).href;

function sampleCalloutClearance() {
  const names = { body: '.bottle__body', ink: '.bottle__ink', cap: '.bottle__cap', neck: '.bottle__neck', label: '.bottle__label rect' };
  const shapes = Object.entries(names).map(([name, selector]) => {
    const shape = document.querySelector(selector);
    if (!(shape instanceof SVGGeometryElement)) throw new Error(`Missing SVG geometry: ${name}`);
    const matrix = shape.getScreenCTM();
    if (!matrix) throw new Error(`Missing screen transform: ${name}`);
    return { name, shape, bounds: shape.getBoundingClientRect(), screenToShape: matrix.inverse() };
  });
  const list = [...document.querySelectorAll('#callouts li')];
  if (list.length !== 3) throw new Error(`Expected three callouts, saw ${list.length}`);
  return list.flatMap((li, i) => {
    const r = li.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) throw new Error(`No box for callout ${i + 1}`);
    return shapes.flatMap(({ name, shape, bounds, screenToShape }) => {
      const right = Math.min(r.right, bounds.right), bottom = Math.min(r.bottom, bounds.bottom);
      for (let x = Math.max(r.left, bounds.left) + 0.5; x < right; x++) {
        for (let y = Math.max(r.top, bounds.top) + 0.5; y < bottom; y++) {
          if (shape.isPointInFill(new DOMPoint(x, y).matrixTransform(screenToShape))) return [{ callout: i + 1, shape: name }];
        }
      }
      return [];
    });
  });
}

test('Neel callouts clear the bottle fills at four widths; the pre-A135 anchor collides on desktop', { skip }, async () => {
  const browser = await chromium.launch();
  try {
    for (const width of widths) {
      const page = await browser.newPage({ viewport: { width, height: 920 }, reducedMotion: 'reduce' });
      try {
        await page.goto(pageUrl);
        await page.evaluate(() => document.fonts.ready);
        assert.deepEqual(await page.evaluate(sampleCalloutClearance), [], `${width}px: callout intersects bottle fill`);
        // A135 moved the third callout from 24% to 5% from the bottom. Restore the old desktop rule only.
        await page.addStyleTag({ content: '@media (min-width: 901px) { .callouts li:nth-child(3) { bottom: 24%; } }' });
        const old = await page.evaluate(sampleCalloutClearance);
        if (width > 900) assert.ok(old.some((x) => x.callout === 3 && x.shape === 'body'), `${width}px: old third anchor must hit the body`);
        else assert.deepEqual(old, [], `${width}px: static mobile layout is unchanged`);
      } finally { await page.close(); }
    }
  } finally { await browser.close(); }
});
