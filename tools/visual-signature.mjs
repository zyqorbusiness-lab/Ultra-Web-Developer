#!/usr/bin/env node
// visual-signature.mjs: a regression signature for all 20 component demos.
//
// Why a signature and not a screenshot diff: this repository's pushes cannot carry binary files (R-91 - four component
// previews are still waiting on a binary upload for exactly that reason), so a committed PNG baseline would create a
// check nobody can push. Each baseline here is text: a 16x16 colour grid of the full-page render plus a hash of the PNG.
//
// What it catches: layout shifts, a section that disappeared or moved, colour drift, a font that fell back, and any image
// that failed to load (checked directly, because a grid cannot see an image hidden behind another element). What it does
// not catch: a small sub-pixel text shift, or any change that averages away inside one cell of the grid. The hash is recorded for diagnosis only and never decides pass or fail, because two machines
// rasterise the same page differently.
//
// Usage:
//   node tools/visual-signature.mjs --capture     rewrite docs/visual-baselines.json from the current demos
//   node tools/visual-signature.mjs --check       compare the current demos against the recorded baselines
//   node tools/visual-signature.mjs --check --component marquee
//   node tools/visual-signature.mjs --check --perturb 'main{transform:translateY(60px)}'   (must fail)
// Env: CHROME=/path/to/chrome to force a browser, PLAYWRIGHT=/path/to/playwright-core/index.mjs to force the module.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const COMPONENTS = path.join(ROOT, 'components');
const BASELINES = path.join(ROOT, 'docs', 'visual-baselines.json');
const VIEWPORT = { width: 1440, height: 900 };
const GRID = 16;
// Per-cell channel tolerance, and the mean over all cells. A layout break moves whole cells far more than this; the
// numbers are generous enough that a different machine's font rasterisation does not fail the check.
const MAX_CELL_DELTA = 12;
const MAX_MEAN_DELTA = 3;

// All 20 demos are covered, including the four that arrived with the ecosystem round
// (bento-feature-grid, bottom-nav, floating-glass-cards, stat-chips-row): their previews
// landed, so the exclusion that kept them out has no reason left. Wired into the required
// gate through tests/visual-signature.test.mjs, which runs --check inside `npm test` -
// the suite CI runs on every push and the repo gate runs in shards before a push.
export function componentDemos() {
  return fs.readdirSync(COMPONENTS, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
    .map((d) => d.name)
    .filter((n) => fs.existsSync(path.join(COMPONENTS, n, 'index.html')))
    .sort();
}

async function loadChromium() {
  const candidates = [process.env.PLAYWRIGHT, path.join(ROOT, 'skills/qa-harness/node_modules/playwright-core/index.mjs'), 'playwright-core'].filter(Boolean);
  for (const c of candidates) {
    try { const pw = await import(c.startsWith('/') ? pathToFileURL(c).href : c); return pw.chromium || pw.default?.chromium; } catch {}
  }
  return null;
}

// One render, frozen: reduced motion, no transitions or animations, fonts settled. The signature is the 16x16 grid of
// that render and the hash of the same PNG.
export async function capture(browser, name, perturb) {
  const page = await browser.newPage({ viewport: VIEWPORT, reducedMotion: 'reduce' });
  try {
    await page.goto(pathToFileURL(path.join(COMPONENTS, name, 'index.html')).href, { waitUntil: 'load', timeout: 30000 });
    await page.addStyleTag({ content: '*,*::before,*::after{animation:none !important;transition:none !important;caret-color:transparent !important}' });
    await page.evaluate(() => /** @type {any} */ (globalThis).document.fonts.ready);
    if (perturb) await page.addStyleTag({ content: perturb });
    await page.waitForTimeout(500);
    // A grid cannot see an image that failed to load when the image sits behind another element or outside what the
    // screenshot paints: the pixels are whatever is in front of it. So every image in the document is loaded and checked
    // here. Lazy images are walked into view first and then the page is returned to the top, because "not loaded yet" and
    // "failed to load" both read as naturalWidth 0 - a 404 stays at 0 after the attempt, a lazy image does not.
    // The page is not scrolled to do this: walking it and coming back leaves scroll-driven state changed (sticky-story
    // advanced to its last chapter), and a baseline of the page after a tour is not a baseline of the page. Switching a
    // lazy image to eager starts its fetch without moving anything.
    await page.evaluate(async () => {
      const g = /** @type {any} */ (globalThis);
      for (const img of g.document.images) img.loading = 'eager';
      const deadline = Date.now() + 4000;
      while (Date.now() < deadline) {
        if ([...g.document.images].every((img) => img.complete)) break;
        await new Promise((r) => setTimeout(r, 50));
      }
    });
    const broken = await page.evaluate(() => [.../** @type {any} */ (globalThis).document.images]
      .filter((img) => !(img.complete && img.naturalWidth > 0))
      .map((img) => img.currentSrc || img.src || '(no src)'));
    if (broken.length) throw new Error(`image did not load: ${broken.join(', ')}`);
    const shot = await page.screenshot({ fullPage: true });
    const grid = await page.evaluate(async ({ b64, grid }) => {
      // This callback runs in the page, not in Node: the globals come from the browser, so they are reached through
      // globalThis rather than assumed by the dev-only tsconfig, which is Node-only on purpose.
      const g = /** @type {any} */ (globalThis);
      const img = new g.Image();
      img.src = 'data:image/png;base64,' + b64;
      await img.decode();
      const c = g.document.createElement('canvas');
      c.width = grid; c.height = grid;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, grid, grid);
      const d = ctx.getImageData(0, 0, grid, grid).data;
      const out = [];
      for (let i = 0; i < d.length; i += 4) out.push(d[i], d[i + 1], d[i + 2]);
      return out;
    }, { b64: shot.toString('base64'), grid: GRID });
    return { grid, hash: createHash('sha256').update(shot).digest('hex').slice(0, 16) };
  } finally { await page.close(); }
}

export function compare(base, now) {
  if (!base || !now || base.length !== now.length) return { ok: false, max: 255, mean: 255, cells: [] };
  let max = 0, sum = 0;
  const cells = [];
  for (let i = 0; i < base.length; i += 3) {
    const d = Math.max(Math.abs(base[i] - now[i]), Math.abs(base[i + 1] - now[i + 1]), Math.abs(base[i + 2] - now[i + 2]));
    if (d > max) max = d;
    sum += d;
    if (d > MAX_CELL_DELTA) cells.push({ cell: i / 3, delta: d });
  }
  const mean = sum / (base.length / 3);
  return { ok: max <= MAX_CELL_DELTA && mean <= MAX_MEAN_DELTA, max, mean, cells: cells.slice(0, 8) };
}

async function main() {
  const args = process.argv.slice(2);
  const capture_ = args.includes('--capture');
  const check = args.includes('--check');
  const only = args.includes('--component') ? args[args.indexOf('--component') + 1] : null;
  // --perturb exists so the check can be shown failing on purpose: the same render with one rule changed must not match
  // the recorded baseline. A comparison nobody has ever seen fail is a comparison that might be comparing nothing.
  const perturb = args.includes('--perturb') ? args[args.indexOf('--perturb') + 1] : null;
  if (!capture_ && !check) { console.error('usage: node tools/visual-signature.mjs --capture | --check [--component name]'); process.exit(2); }
  const chromium = await loadChromium();
  if (!chromium) { console.error('visual-signature: playwright-core not found (npm install in skills/qa-harness)'); process.exit(2); }
  const browser = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--allow-file-access-from-files'] });
  try {
    const names = componentDemos().filter((n) => !only || n === only);
    const baselines = fs.existsSync(BASELINES) ? JSON.parse(fs.readFileSync(BASELINES, 'utf8')) : {};
    let bad = 0;
    // A full --capture rewrites every baseline; --capture --component merges into the recorded
    // set. Starting from {} for a single-component capture used to wipe the other nineteen.
    const next = capture_ && !only ? {} : { ...baselines };
    for (const name of names) {
      // A gate that aborts on the first bad page tells you less than one that lists them all, and a Node stack trace is
      // not the tool's own message: a failed capture is reported, counted, and the loop carries on.
      let now;
      try { now = await capture(browser, name, perturb); }
      catch (e) { bad++; console.log(`FAIL ${name}: ${e instanceof Error ? e.message : String(e)}`); continue; }
      if (capture_) { next[name] = { viewport: `${VIEWPORT.width}x${VIEWPORT.height}`, grid: GRID, hash: now.hash, grid_: undefined, values: now.grid }; console.log(`captured ${name} (${now.hash})`); continue; }
      const base = baselines[name];
      if (!base) { console.log(`MISSING ${name}: no baseline recorded`); bad++; continue; }
      const r = compare(base.values, now.grid);
      if (!r.ok) { bad++; console.log(`FAIL ${name}: max cell delta ${r.max}, mean ${r.mean.toFixed(2)}, cells over tolerance: ${r.cells.map((c) => c.cell + ':' + c.delta).join(' ') || 'none'}`); }
      else console.log(`ok   ${name}: max cell delta ${r.max}, mean ${r.mean.toFixed(2)}${base.hash === now.hash ? ' (identical bytes)' : ''}`);
    }
    if (check && !only) {
      // Both directions: a recorded baseline with no render is a page that stopped existing, and a render with no baseline
      // is a new page nobody looked at. The loop above only sees what rendered, so this is the only place the first case
      // can be caught - moving one demo's index.html away used to print PASS with fifteen components.
      const recorded = Object.keys(baselines).sort();
      const rendered = [...names].sort();
      const vanished = recorded.filter((n) => !rendered.includes(n));
      const unrecorded = rendered.filter((n) => !recorded.includes(n));
      if (vanished.length || unrecorded.length) {
        bad += vanished.length + unrecorded.length;
        if (vanished.length) console.log(`FAIL baseline with nothing rendered: ${vanished.join(', ')}`);
        if (unrecorded.length) console.log(`FAIL rendered with no baseline: ${unrecorded.join(', ')}`);
      }
    }
    if (capture_) {
      fs.mkdirSync(path.dirname(BASELINES), { recursive: true });
      for (const v of Object.values(next)) delete v.grid_;
      fs.writeFileSync(BASELINES, JSON.stringify(next, null, 1) + '\n');
      console.log(`wrote ${path.relative(ROOT, BASELINES)} for ${names.length} component(s)`);
    } else if (bad) { console.error(`visual-signature: FAIL (${bad} component(s))`); process.exit(1); }
    else console.log(`visual-signature: PASS (${names.length} component(s))`);
  } finally { await browser.close(); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) await main();
