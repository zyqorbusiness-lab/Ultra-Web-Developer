// R-36 item 8: "rendering and scheduling" was measured once in a browser (A290: 18 DOM mutations in 2,572 ms at rest on
// the booted hero, about 7 a second) and nothing reran it, so nothing failed if the loop started rewriting the DOM every
// frame (A858 recorded that as the gap). This gives the claim a runner.
//
// The assertion is a shape, not a budget, because the same page renders at 3 fps on a software rasteriser and at 60 fps on
// a device: a fixed "fewer than 20 mutations" ceiling would pass on this machine and fail on a faster one for no defect,
// and the recorded figure itself is a property of the machine it was taken on. So the numbers are relative to the frames
// the loop actually produced in the same window, and every failure message prints both.
//
// What it holds: the loop is running (frames advance), no single DOM node is touched on even half the frames, and the
// whole document is not producing more than a handful of mutations per frame. A loop that rewrites one node every frame
// puts one mutation per frame on that node, which is the regression this catches; zero mutations in the window is allowed,
// because a quiet page is quiet and the question is the loop, not the count.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, join, extname, normalize, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createServer } from 'node:http';

const root = resolve(import.meta.dirname, '..');
const pkg = resolve(root, 'skills/qa-harness/node_modules/playwright-core/index.mjs');
const chromium = existsSync(pkg) ? (await import(pathToFileURL(pkg))).chromium : null;
const skip = !chromium || !existsSync(chromium.executablePath()) ? 'needs Playwright and Chromium in skills/qa-harness' : false;

const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg',
  '.png': 'image/png', '.json': 'application/json',
};

// Rooted at the repository, not the showcase folder: the page imports ../../vendor/three/..., and serving the folder alone
// sends it down the no-WebGL fallback where the numbers would describe a different page.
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

const COUNT_FRAMES = () => {
  window.__frames = 0;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (cb) => { window.__frames++; return raf(cb); };
};

// The observer counts every record, and the worst single target: a loop rewriting one node per frame shows up as that
// node's count tracking the frame count, whatever the frame rate happens to be.
const OBSERVE = () => {
  window.__mut = { total: 0, max: 0 };
  const per = new WeakMap();
  const mo = new MutationObserver((records) => {
    for (const r of records) {
      window.__mut.total++;
      const n = (per.get(r.target) || 0) + 1;
      per.set(r.target, n);
      if (n > window.__mut.max) window.__mut.max = n;
    }
  });
  mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
  window.__mo = mo;
};

test('R-36 item 8: at rest the loop runs without rewriting the DOM every frame', { skip }, async () => {
  const server = await serve();
  const { port } = server.address();
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.addInitScript(COUNT_FRAMES);
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`http://127.0.0.1:${port}/showcase/humdinger/index.html?desktop=1`, { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => window.__hd && window.__hd.firstFrame === true, null, { timeout: 90000 });

    // Let the boot animation and its own DOM writes finish, so the window describes the page at rest rather than the
    // intro - the figure A290 recorded was taken on the booted hero for the same reason.
    await page.waitForTimeout(3000);
    // The cursor ring's label is the node this test caught being rewritten every frame, and the fix writes it only when
    // it changes - so the label must still have been written once. A guard that froze it would leave this empty.
    const label = await page.evaluate(() => document.querySelector('#cur span')?.textContent ?? '');
    assert.ok(label === 'TAP' || label === 'DRAG', `the ring label must still be written when it is first decided: it reads ${JSON.stringify(label)}`);
    await page.evaluate(OBSERVE);

    const before = await page.evaluate(() => ({ frames: window.__frames }));
    const WINDOW_MS = 4000;
    await page.waitForTimeout(WINDOW_MS);
    const after = await page.evaluate(() => ({ frames: window.__frames, mut: { ...window.__mut }, gl: !!window.__hd && !window.__hd.fallback }));

    const frames = after.frames - before.frames;
    const mutations = after.mut.total;
    const worst = after.mut.max;
    const shape = `${mutations} mutation(s) on ${frames} frame(s) in ${WINDOW_MS} ms on a software renderer (worst single node ${worst}); the figure is relative to this machine, not a device`;

    assert.ok(frames > 0, `the loop must be producing frames for this measurement to mean anything: 0 frames in ${WINDOW_MS} ms, so nothing was measured (${shape})`);
    assert.ok(worst * 2 < frames, `no DOM node may be touched on even half the frames: one node was mutated ${worst} times over ${frames} frames, which is the per-frame rewrite this test exists to catch (${shape})`);
    assert.ok(mutations < frames * 6, `the document as a whole must not produce a mutation per frame per node: ${shape}`);
    assert.deepEqual(errors, [], 'the page must report no errors while it is measured');
  } finally {
    await browser.close();
    await new Promise((done) => server.close(done));
  }
});
