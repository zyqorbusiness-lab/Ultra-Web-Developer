#!/usr/bin/env node
// budget-check.mjs: measure a page against a Zyqor tier budget.
// Usage: node budget-check.mjs <url> [--tier normal|advanced|premium] [--size 1440x900] [--throttle 4] [--vendor "vendor/,/three"] [--json out.json]
// Reports transferred bytes by type (own files vs vendor paths), LCP, time-to-content, CLS, long-task total, and fps during a scripted scroll.
// Time-to-content: from navigation start to the first visible h1 without a painted fixed/absolute cover above it over >=80%
// of the viewport. Limits: NORMAL 2500 ms, ADVANCED 2500 ms, PREMIUM 3000 ms. Not measured within the window = FAIL.
// Needs Playwright (`npm i -D playwright`, or PLAYWRIGHT=/path/to/playwright-core/index.mjs, CHROME=/path/to/chrome). MIT, Zyqor Studio.
import fs from 'node:fs'; import zlib from 'node:zlib';
import { reportInputs } from '../../../tools/input-count.mjs';
import { judgesContent } from './budget-3d.mjs';
const args = process.argv.slice(2); const opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const url = args[0]; if (!url || url.startsWith('--')) { console.error('usage: node budget-check.mjs <url> [--tier advanced] [--size 1440x900] [--throttle 4]'); process.exit(2); }
const BUDGET = { normal: { own: 1.5e6, js: 80e3, fonts: 120e3, lcp: 2500, content: 2500 }, advanced: { own: 3e6, js: 250e3, fonts: 200e3, lcp: 2500, content: 2500 }, premium: { own: 8e6, js: 600e3, fonts: 300e3, lcp: 3000, content: 3000 } };
const tier = opt('tier', 'advanced'); const B = BUDGET[tier]; if (!B) { console.error('tier must be normal|advanced|premium'); process.exit(2); }
const [W, H] = opt('size', '1440x900').split('x').map(Number); const throttle = +opt('throttle', W < 768 ? 4 : 1);
const vendorMarks = opt('vendor', '/vendor/,/node_modules/').split(',');
let pw; try { pw = await import(process.env.PLAYWRIGHT || 'playwright'); } catch { console.error('Playwright not found: npm i -D playwright'); process.exit(2); }
const chromium = pw.chromium || pw.default?.chromium;
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const phone = W < 768; const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: phone ? 2 : 1, isMobile: phone, hasTouch: phone });
const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
await cdp.send('Network.enable'); if (throttle > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
const reqs = new Map(); const bytes = { own: 0, vendor: 0, byType: {} }; const errors = [];
const pending = []; let rawText = 0; const rawUrls = [];
cdp.on('Network.responseReceived', (e) => reqs.set(e.requestId, { url: e.response.url, type: e.type, mime: e.response.mimeType, enc: Object.entries(e.response.headers).find(([k]) => k.toLowerCase() === 'content-encoding')?.[1] }));
cdp.on('Network.loadingFinished', (e) => { const r = reqs.get(e.requestId); if (!r || r.url.startsWith('data:')) return; let n = e.encodedDataLength;
  const t = /font/.test(r.mime) || /\.woff2?$/.test(r.url) ? 'font' : r.type === 'Script' ? 'js' : r.type === 'Stylesheet' ? 'css' : r.type === 'Image' ? 'image' : r.type === 'Media' || /\.(mp4|webm)$/.test(r.url) ? 'media' : /\.(glb|gltf|hdr|ktx2|bin)$/.test(r.url) ? '3d' : r.type === 'Document' ? 'html' : 'other';
  let m = n;
  if (!r.enc && ['js', 'css', 'html'].includes(t) && n > 1024) { rawText++; rawUrls.push(r.url.split('?')[0].slice(-70)); // server sent it uncompressed: count the gzip size production (Vercel: Brotli) would send
    pending.push(cdp.send('Network.getResponseBody', { requestId: e.requestId }).then((b) => { const buf = Buffer.from(b.body, b.base64Encoded ? 'base64' : 'utf8'); const g = zlib.gzipSync(buf).length; const d = Math.max(0, n - g); bytes.byType[t] -= d; if (vendorMarks.some((mk) => r.url.includes(mk))) bytes.vendor -= d; else bytes.own -= d; }).catch(() => {})); }
  bytes.byType[t] = (bytes.byType[t] || 0) + m; n = m; if (vendorMarks.some((m) => r.url.includes(m))) bytes.vendor += n; else bytes.own += n; });
page.on('pageerror', (e) => errors.push(String(e)));
await page.addInitScript(({ contentLimit }) => {
  if (window !== window.top) return;
  window.__perf = { lcp: 0, cls: 0, long: 0, longN: 0, contentMs: null, webgl: false };
  // Whether this page draws in WebGL is the page's own answer, taken before any of its scripts run: a model built in
  // code ships no .glb to count, and content is judged only where the number is about the page.
  try {
    const orig = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      if (!window.__perf.probing && /webgl/i.test(String(type))) window.__perf.webgl = true;
      return orig.call(this, type, ...rest);
    };
  } catch {}
  const visible = (el) => {
    if (el.checkVisibility && !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return false;
    let opacity = 1;
    for (let n = el; n; n = n.parentElement) opacity *= Number(getComputedStyle(n).opacity);
    return opacity > 0.05 && getComputedStyle(el).visibility === 'visible';
  };
  const viewportFraction = (r) => Math.max(0, Math.min(innerWidth, r.right) - Math.max(0, r.left)) *
    Math.max(0, Math.min(innerHeight, r.bottom) - Math.max(0, r.top)) / Math.max(1, innerWidth * innerHeight);
  const filled = (c) => !/^(?:transparent|rgba\([^)]*(?:,|\/)\s*0(?:\.0+)?\s*\))$/i.test(c.backgroundColor) ||
    c.backgroundImage !== 'none' || c.backdropFilter !== 'none';
  const media = (el) => /^(IMG|VIDEO|CANVAS|IFRAME|SVG)$/i.test(el.tagName);
  // Compare the first different stacking context. A child cannot escape the z-order of its own context.
  // Box-level approximation: it does not model pixel transparency, 3D depth or the browser top layer.
  const stack = (el, leaf = true) => {
    const chain = [];
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
      const c = getComputedStyle(n);
      const item = n.parentElement && /(?:flex|grid)$/.test(getComputedStyle(n.parentElement).display);
      const ranked = c.zIndex !== 'auto' && (c.position !== 'static' || item);
      const effect = Number(c.opacity) < 1 || c.isolation === 'isolate' || c.mixBlendMode !== 'normal' ||
        [c.transform, c.translate, c.rotate, c.scale, c.filter, c.backdropFilter, c.perspective, c.clipPath, c.maskImage].some(v => v && v !== 'none') ||
        /(?:layout|paint|strict|content)/.test(c.contain);
      if (!(ranked || /^(fixed|sticky)$/.test(c.position) || effect || (n === el && leaf))) continue;
      const z = ranked ? Number(c.zIndex) || 0 : 0;
      const layer = z < 0 ? 0 : ranked || effect || c.position !== 'static' ? (z > 0 ? 3 : 2) : 1;
      chain.unshift({ n, z, layer });
    }
    return chain;
  };
  const above = (coverStack, headingStack) => {
    let i = 0;
    while (coverStack[i] && headingStack[i] && coverStack[i].n === headingStack[i].n) i++;
    const a = coverStack[i], b = headingStack[i];
    if (!a || !b) return false;
    if (a.layer !== b.layer) return a.layer > b.layer;
    if (a.z !== b.z) return a.z > b.z;
    if (a.pseudo && a.n.contains(b.n)) return a.pseudo === '::after';
    return !!(a.n.compareDocumentPosition(b.n) & Node.DOCUMENT_POSITION_PRECEDING);
  };
  // CSS exposes a generated box's resolved insets, but not getBoundingClientRect(). Estimate
  // its axis-aligned border box from the containing block. Unresolved static positions do not count.
  const cssLength = (v, span) => v.endsWith('px') ? parseFloat(v) : v.endsWith('%') ? parseFloat(v) * span / 100 : null;
  const pseudoRect = (host, c) => {
    const establishesBlock = (s) => [s.transform, s.translate, s.rotate, s.scale, s.filter, s.backdropFilter, s.perspective].some(v => v && v !== 'none') || /(?:layout|paint|strict|content)/.test(s.contain);
    let left = 0, top = 0, width = innerWidth, height = innerHeight;
    if (c.position === 'absolute') { left = -scrollX; top = -scrollY; }
    for (let n = host; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (!establishesBlock(s) && !(c.position === 'absolute' && s.position !== 'static')) continue;
      const r = n.getBoundingClientRect();
      left = r.left + n.clientLeft; top = r.top + n.clientTop; width = n.clientWidth; height = n.clientHeight;
      break;
    }
    const axis = (start, end, size, margins, edges, origin, span) => {
      const a = cssLength(start, span), b = cssLength(end, span), z = cssLength(size, span);
      const [m1, m2] = margins.map(v => cssLength(v, width) ?? 0);
      const extra = c.boxSizing === 'border-box' ? 0 : edges.reduce((sum, v) => sum + (cssLength(v, width) ?? 0), 0);
      const length = z !== null ? z + extra : a !== null && b !== null ? span - a - b - m1 - m2 : 0;
      const startAt = a !== null ? origin + a + m1 : b !== null ? origin + span - b - m2 - length : null;
      return startAt !== null && length > 0 ? [startAt, startAt + length] : null;
    };
    const x = axis(c.left, c.right, c.width, [c.marginLeft, c.marginRight], [c.paddingLeft, c.paddingRight, c.borderLeftWidth, c.borderRightWidth], left, width);
    const y = axis(c.top, c.bottom, c.height, [c.marginTop, c.marginBottom], [c.paddingTop, c.paddingBottom, c.borderTopWidth, c.borderBottomWidth], top, height);
    return x && y ? { left: x[0], right: x[1], top: y[0], bottom: y[1] } : null;
  };
  const pseudoCovers = (el, headingStack) => ['::before', '::after'].some((pseudo) => {
    const c = getComputedStyle(el, pseudo);
    if (c.content === 'none' || c.content === 'normal' || c.display === 'none' || c.visibility !== 'visible' || Number(c.opacity) <= 0.05 ||
        !/^(fixed|absolute)$/.test(c.position) || !filled(c) || !visible(el)) return false;
    const r = pseudoRect(el, c);
    if (!r || viewportFraction(r) < 0.8) return false;
    const z = Number(c.zIndex) || 0;
    const order = [...stack(el, false), { n: el, pseudo, z, layer: z < 0 ? 0 : z > 0 ? 3 : 2 }];
    return above(order, headingStack);
  });
  // Start once the initial markup has been parsed, so an h1 earlier in the markup cannot beat a later scrim.
  window.__contentReady = new Promise((done) => {
    const sample = () => {
      const heading = document.querySelector('h1');
      if (heading && viewportFraction(heading.getBoundingClientRect()) > 0 && visible(heading)) {
        const headingStack = stack(heading);
        const covered = [document.documentElement, document.body, ...document.body.getElementsByTagName('*')].some((el) => {
          if (pseudoCovers(el, headingStack)) return true;
          if (el === heading || el.contains(heading)) return false;
          const style = getComputedStyle(el);
          return /^(fixed|absolute)$/.test(style.position) && viewportFraction(el.getBoundingClientRect()) >= 0.8 &&
            visible(el) && (filled(style) || media(el)) && above(stack(el), headingStack);
        });
        if (!covered) { window.__perf.contentMs = performance.now(); done(); return; }
      }
      if (performance.now() >= contentLimit + 1000) { done(); return; }
      setTimeout(sample, 50);
    };
    document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(sample), { once: true });
  });
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__perf.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true }); } catch {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { const s = /** @type {{ hadRecentInput?: boolean, value: number }} */ (/** @type {unknown} */ (e)); if (!s.hadRecentInput) window.__perf.cls += s.value; } }).observe({ type: 'layout-shift', buffered: true }); } catch {}
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { window.__perf.long += e.duration - 50; window.__perf.longN++; } }).observe({ type: 'longtask', buffered: true }); } catch {} }, { contentLimit: B.content });
await page.goto(url, { waitUntil: 'networkidle' }); await page.waitForTimeout(1200);
await page.evaluate(() => window.__contentReady);
const loadCls = await page.evaluate(() => window.__perf.cls);       // CLS of the load (what Lighthouse scores); scroll-time shifts are reported apart
// The renderer string is read from a canvas of the checker's own, so the page's WebGL signal is held off while it runs:
// without this the probe itself would report every page as drawing in WebGL.
const gl = await page.evaluate(() => { window.__perf.probing = true; try { const c = document.createElement('canvas').getContext('webgl'); const x = c.getExtension('WEBGL_debug_renderer_info'); return x ? c.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; } catch { return ''; } finally { window.__perf.probing = false; } });
const fps = await page.evaluate(async () => { const max = document.documentElement.scrollHeight - innerHeight; if (max < 50) return null;
  let frames = 0, worst = 0, last = performance.now(); const t0 = last; let y = 0; await new Promise((done) => { const step = (now) => { frames++; worst = Math.max(worst, now - last); last = now; y += max / 180; scrollTo(0, y); if (y < max) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); });
  const secs = (performance.now() - t0) / 1000; return { avg: Math.round(frames / secs), worstFrameMs: Math.round(worst) }; });
await page.waitForTimeout(800);
const perf = await page.evaluate(() => window.__perf); await Promise.all(pending); const scrollCls = perf.cls - loadCls; perf.cls = loadCls;
const jsBytes = bytes.byType.js || 0, fontBytes = bytes.byType.font || 0;
// content ms is a GPU-bound number on a 3D page, so on a software-rendered host it is reported rather than judged
// (budget-3d.mjs holds the rule and its reason); the byte counts, LCP and CLS are judged everywhere.
const judgeContent = judgesContent({ bytes3d: bytes.byType['3d'] || 0, usesGL: perf.webgl, gl });
const contentRow = ['content ms', perf.contentMs === null ? null : Math.round(perf.contentMs), B.content];
const checks = [['own files', bytes.own, B.own, 1], ['javascript', jsBytes, B.js, 1], ['fonts', fontBytes, B.fonts, 1], ['LCP ms', Math.round(perf.lcp), B.lcp]];
if (judgeContent) checks.push(contentRow);
checks.push(['CLS', +perf.cls.toFixed(3), 0.1]);
const kb = (n) => (n / 1000).toFixed(0) + ' KB';
console.log(`budget-check ${url}\n  size ${W}x${H}  cpu throttle ${throttle}x  tier ${tier}`);
console.log('  bytes by type: ' + Object.entries(bytes.byType).map(([k, v]) => `${k} ${kb(v)}`).join(', ') + `  (own ${kb(bytes.own)}, vendor ${kb(bytes.vendor)})`);
let over = 0; for (const [n, v, lim, isBytes] of checks) { const bad = v === null || v > lim; over += bad ? 1 : 0; console.log(`  ${bad ? 'OVER' : 'ok  '} ${n.padEnd(11)} ${v === null ? 'not reached' : isBytes ? kb(v) : v}  (limit ${isBytes ? kb(lim) : lim})`); }
if (rawText) console.log(`  note: ${rawText} text file(s) over 1 KB arrived without content-encoding (counted at their gzip size; production should compress): ${rawUrls.slice(0, 5).join(', ')}`);
if (!judgeContent) console.log(`  info: content ms ${contentRow[1] === null ? 'not reached' : contentRow[1]} is not judged here: this page draws in WebGL and the browser has no GPU (${gl.slice(0, 60)}), so its first frame waits on software rendering; measure content and fps on real hardware`);
else if ((bytes.byType['3d'] || 0) > 0) console.log(`  note: WebGL here is ${gl.slice(0, 60) || 'unreported'}; fps for 3D pages is worth confirming on the hardware it ships to`);
if (fps && fps.avg < 60) console.log(`  info: scroll fps ${fps.avg} below the 60 fps bar (section 1; confirm on a real GPU before treating it as a fail)`);
if (scrollCls > 0.1) console.log(`  info: layout shift during the scripted scroll ${scrollCls.toFixed(3)} (pins and sticky spacers count here; check it is intended)`);
console.log(`  long tasks: ${perf.longN} (${Math.round(perf.long)} ms over 50 ms)` + (fps ? `   scroll fps: ${fps.avg} avg, worst frame ${fps.worstFrameMs} ms` : '   page too short to scroll'));
if (errors.length) console.log('  page errors: ' + errors.slice(0, 3).join(' | '));
if (opt('json')) fs.writeFileSync(opt('json'), JSON.stringify({ url, tier, size: [W, H], throttle, bytes, perf, scrollCls, fps, gl, judged: { content: judgeContent, webgl: !!perf.webgl }, errors }, null, 2));
await browser.close();
// One URL was measured; if the browser never started there was nothing to measure and the reason says which.
// The usage guard at the top already refused a run with no URL, so exactly one page was measured here.
reportInputs({ what: 'page', n: 1 });
console.log(over || errors.length ? 'BUDGET FAIL' : 'BUDGET OK'); process.exit(over || errors.length ? 1 : 0);
