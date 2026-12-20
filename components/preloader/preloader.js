/* preloader.js: Zyqor Components (MIT). No dependencies.
   preloader({ assets: [...urls], el, minTime, once, maxTime, assetTimeout }) -> Promise that resolves when the page may show.
   It always resolves: a hung asset is aborted after assetTimeout (default 10s), the whole load
   gives up at maxTime (default 15s), and a background tab (where rAF stops) snaps the counter
   instead of trapping the page behind the loader. Blocked sessionStorage or malformed
   data-assets JSON degrade to "show it" / "no assets", never a throw.
   - Honest progress: bytes really received (streams the files with fetch), weighted by size; falls back to a
     file count when a server sends no length. Never a fake timer bar.
   - No flash: if everything arrives within 350 ms (cached), the loader is never shown.
   - Exit: the counter finishes at 100, the two panels part with a clip-path wipe, then the page content rises.
   - once: true shows it once per browser session (sessionStorage).
   - Reduced motion: no counting animation and a short fade instead of the wipe.
   The files are fetched with the normal HTTP cache, so the page's own requests reuse them. */
const reduced = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function loadOne(url, onBytes, onSize, timeout, controllers) {
  const ac = new AbortController(); controllers.add(ac);
  const timer = setTimeout(() => ac.abort(), timeout);
  let sized = false;
  const size = (n) => { if (!sized) { sized = true; onSize(n); } };
  try {
    const res = await fetch(url, { cache: 'force-cache', signal: ac.signal }).catch(() => null);
    if (!res || !res.ok) { size(1); onBytes(1); return; }
    const len = +res.headers.get('content-length') || 0; size(len || 1);
    if (!res.body || !len) { await res.arrayBuffer().catch(() => {}); onBytes(len || 1); return; }
    const rd = res.body.getReader();
    for (;;) { const { done, value } = await rd.read(); if (done) break; onBytes(value.byteLength); }
  } catch { size(1); onBytes(1); }   // aborted or cut mid-stream: count it done, the loader must not hang
  finally { clearTimeout(timer); controllers.delete(ac); }
}
const store = {
  get(k) { try { return sessionStorage.getItem(k); } catch { return null; } },
  set(k) { try { sessionStorage.setItem(k, '1'); } catch { /* blocked storage: show it again next time */ } },
};

export async function preloader(opts = {}) {
  const el = opts.el || document.querySelector('.pl');
  let assets = opts.assets;
  if (!assets) { try { assets = JSON.parse(el?.dataset.assets || '[]'); } catch { assets = []; } }
  if (!Array.isArray(assets)) assets = [];
  const o = { minTime: 900, maxTime: 15000, assetTimeout: 10000, once: el?.hasAttribute('data-once'), ...opts };
  if (!el) return;
  const key = 'pl-seen:' + location.pathname;
  if (o.once && store.get(key)) { el.remove(); document.documentElement.classList.add('pl-done'); return; }
  const num = el.querySelector('.pl-num'), bar = el.querySelector('.pl-bar i'), status = el.querySelector('.pl-status');
  let total = 0, got = 0, sized = 0, shown = 0, target = 0, raf = 0;
  const t0 = performance.now(); let visible = false;
  const showTimer = setTimeout(() => { visible = true; el.classList.add('is-visible'); }, 350);
  const paint = () => {
    raf = 0; shown += (target - shown) * (reduced() || document.hidden ? 1 : 0.12); if (target - shown < 0.2) shown = target;
    const v = Math.floor(shown); if (num) num.textContent = String(v).padStart(3, '0'); if (bar) bar.style.transform = `scaleX(${(shown / 100).toFixed(4)})`;
    if (shown < target) raf = requestAnimationFrame(paint);
  };
  const update = () => { const known = sized === assets.length; const p = total ? got / total : 0; target = Math.min(known ? 100 : 92, Math.round(p * 100)); if (!raf) raf = requestAnimationFrame(paint); };
  el.setAttribute('aria-busy', 'true');
  const controllers = new Set();
  const deadline = t0 + o.maxTime;
  await Promise.race([
    Promise.all(assets.map((u) => loadOne(u, (b) => { got += b; update(); }, (s) => { total += s; sized++; update(); }, o.assetTimeout, controllers))),
    wait(o.maxTime),
  ]);
  controllers.forEach((ac) => ac.abort());
  target = 100; update();
  clearTimeout(showTimer);
  if (!visible) { el.remove(); document.documentElement.classList.add('pl-done'); return; }   // cached: never flash it
  const left = Math.min(o.minTime - (performance.now() - t0), deadline - performance.now()); if (left > 0) await wait(left);
  while (shown < 100 && performance.now() < deadline) { if (document.hidden) { shown = 100; break; } await wait(30); }
  if (status) status.textContent = 'Loaded';
  el.setAttribute('aria-busy', 'false');
  await wait(reduced() ? 50 : 260);
  el.classList.add('is-leaving'); document.documentElement.classList.add('pl-done');
  if (o.once) store.set(key);
  await wait(reduced() ? 300 : 1100);
  el.classList.remove('is-visible', 'is-leaving'); el.hidden = true;
}
