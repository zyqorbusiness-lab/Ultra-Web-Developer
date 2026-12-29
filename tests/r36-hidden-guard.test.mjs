// R-36 item 4: the render loop's only real invisibility guard is `if (document.hidden) return;` in
// showcase/humdinger/js/story.js. Until now the claim rested on a measurement and a grep - nothing failed if the line was
// deleted (A858 said so in as many words: "there is no test that can fail if the guard is deleted"). This runs the real
// page in Chromium, counts WebGL draw calls, and hides the document by replacing the getter, so the guard has a runner:
// draws must stop while hidden while requestAnimationFrame keeps firing (the loop is alive, not dead), and must resume
// when the document is visible again. Deleting the guard makes the hidden sample draw, and the test goes red.
//
// The offscreen case is not this test's question. A277 measured that it does not apply to this page: the WebGL stage is a
// viewport-covering fixed canvas, so a rect-based visibility gate cannot pause anything, and the observer attempt was
// watching a detached node. `document.hidden` is the one invisibility the page can actually be in.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, join, extname, normalize, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createServer } from 'node:http';

const root = resolve(import.meta.dirname, '..');
const site = join(root, 'showcase/humdinger');
const pkg = resolve(root, 'skills/qa-harness/node_modules/playwright-core/index.mjs');
const chromium = existsSync(pkg) ? (await import(pathToFileURL(pkg))).chromium : null;
const skip = !chromium || !existsSync(chromium.executablePath()) ? 'needs Playwright and Chromium in skills/qa-harness' : false;

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg',
  '.png': 'image/png', '.json': 'application/json',
};

// The page is served from the repository root rather than file:// so its module imports, CSP and font preloads behave as
// they do on a host: the page imports ../../vendor/three/... , so the root is the repo, not the showcase folder. A
// request outside the root is a 404, not a path traversal.
const serve = () => new Promise((done, reject) => {
  const server = createServer((req, res) => {
    const rel = normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^(\.\.[/\\])+/, '');
    const file = join(root, rel === '/' || rel === `${sep}` ? 'index.html' : rel);
    if (!file.startsWith(root + sep) || !existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  server.once('error', reject);
  server.listen(0, '127.0.0.1', () => done(server));
});

// Every draw the GPU is asked for, plus every frame the loop asks for. The two together are what separates "the guard
// stopped the drawing" from "the loop died": a dead loop would show zero draws for the wrong reason.
const INSTRUMENT = () => {
  window.__counts = { draws: 0, rafs: 0 };
  const wrap = (proto, names) => {
    if (!proto) return;
    for (const n of names) {
      const f = proto[n];
      if (typeof f !== 'function') continue;
      proto[n] = function (...a) { window.__counts.draws++; return f.apply(this, a); };
    }
  };
  wrap(window.WebGL2RenderingContext && window.WebGL2RenderingContext.prototype,
    ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']);
  wrap(window.WebGLRenderingContext && window.WebGLRenderingContext.prototype,
    ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']);
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => { window.__counts.rafs++; return raf(cb); };
};

test('R-36 item 4: the render loop stops drawing while document.hidden is true and resumes when it is false', { skip }, async () => {
  const server = await serve();
  const { port } = server.address();
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.addInitScript(INSTRUMENT);
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`http://127.0.0.1:${port}/showcase/humdinger/index.html?desktop=1`, { waitUntil: 'load', timeout: 60000 });

    await page.waitForFunction(() => window.__hd && window.__hd.firstFrame === true, null, { timeout: 90000 });
    const onGl = await page.evaluate(() => !window.__hd.fallback);
    assert.equal(onGl, true, 'the GL path must be the one measured: the no-WebGL fallback draws no WebGL at all, so this test would pass on it for the wrong reason rather than because the guard works');

    const sample = async (ms) => {
      const a = await page.evaluate(() => ({ ...window.__counts }));
      await page.waitForTimeout(ms);
      const b = await page.evaluate(() => ({ ...window.__counts }));
      return { draws: b.draws - a.draws, rafs: b.rafs - a.rafs };
    };

    const visible = await sample(2500);
    assert.ok(visible.draws > 0, `the page must be drawing while visible before the guard can be tested; 0 draws in 2500 ms means the measurement is broken, not that the guard works (rafs ${visible.rafs})`);

    await page.evaluate(() => { Object.defineProperty(Document.prototype, 'hidden', { configurable: true, get: () => true }); });
    const hidden = await sample(2500);
    assert.equal(hidden.draws, 0, `document.hidden must stop the render loop from drawing; it drew ${hidden.draws} times in 2500 ms while hidden`);
    assert.ok(hidden.rafs > 0, `the loop must still be asking for frames while hidden, so a zero draw count means the guard and not a stopped loop; it asked for ${hidden.rafs}`);

    await page.evaluate(() => { delete Document.prototype.hidden; });
    const resumed = await sample(2500);
    assert.ok(resumed.draws > 0, `drawing must resume once the document is visible again; it drew ${resumed.draws} times in 2500 ms after the override was removed`);

    assert.deepEqual(errors, [], 'the page must report no errors across the three samples');
  } finally {
    await browser.close();
    await new Promise((done) => server.close(done));
  }
});
