// R-384 / A845: the rebuild's settle, measured on a real page. A826 moved the settle length into `settleMs(quick)` and
// pinned the order of the rebuild steps, and A833 built the animation-heavy fixture for the walk's own per-screen settle.
// What was still missing is the same page behind `rebuildPage`: the settle there was an assertion about order, not a page
// that shows what it buys. This is that page.
//
// The fixture fades a line in from opacity 0 to 1 over 900 ms when the rebuilt page is scrolled, which is the state a
// recovered `audit` or `more` reads from. Read straight after `prescroll` the line is not shown, so the recovered probe
// would report fewer findings than the first walk - a false clean produced by the recovery path itself. Read after
// `settle` it is shown. Two runs of the same page through the real `rebuildPage` in a real browser, and the only
// difference is the settle step.
//
// The control carries its own evidence that it read mid-fade (the running animation and the elapsed time), so a fixture
// that stopped fading - a page change, a timing shift - cannot silently turn into a passing pair (A833's rule, asked for
// again here).
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, mkdtempSync, writeFileSync, chmodSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, dirname, resolve } from 'node:path';
import { tmpdir, homedir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { rebuildPage, settleMs } from '../tools/cdp-recover.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const cache = join(homedir(), '.cache', 'ms-playwright');
const chrome = (() => {
  try {
    for (const d of readdirSync(cache)) if (d.startsWith('chromium')) {
      for (const sub of ['chrome-linux64/chrome', 'chrome-linux/chrome']) {
        const p = join(cache, d, sub); if (existsSync(p)) return p;
      }
    }
  } catch {}
  return null;
})();
const skip = !chrome && 'needs Chromium (npx playwright install chromium in skills/qa-harness)';

const FADE_MS = 900;

const fixture = () => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Fixture: a reveal on the rebuilt page</title>
<style>body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#111;background:#fff}
section{min-height:900px;padding:40px 24px}h1{font-size:40px}
.card{opacity:0}.card.live{animation:reveal ${FADE_MS}ms ease-out forwards}
@keyframes reveal{from{opacity:0}to{opacity:1}}</style></head>
<body>
<section><h1>Rebuilt page</h1><p>Plain copy above the fold.</p></section>
<section><div class="card" id="card"><p>This card is revealed by the fade.</p></div></section>
<script>
  // The fade is started by an explicit call, not by waiting for the browser to dispatch a scroll event (A849). The
  // scroll event is dispatched in the rendering steps, after the eval that scrolled has already returned, so a fixture
  // that waited for it was racing the runner: on a cold browser the read won and found the fade-started flag at 0, and
  // the test failed for a reason that had nothing to do with the settle. The scroll listener stays, because a reveal that
  // follows the scroll is what the rebuild is doing in the field, but it is the same idempotent call: whichever runs
  // first starts the fade once, and the test awaits the call rather than the event.
  (function () {
    var card = document.getElementById('card');
    window.__startFade = function () {
      if (window.__fadeStarted) return window.__fadeStarted;
      window.__fadeStarted = performance.now();
      card.classList.add('live');
      return window.__fadeStarted;
    };
    addEventListener('scroll', function () { window.__startFade(); }, { passive: true });
  })();
</script>
</body></html>`;

// A minimal CDP client: this test drives `rebuildPage` itself rather than the checker, because the rebuild only runs when
// a probe is lost and there is no seam that forces one (A813 removed the drop hook rather than keep a test that never
// runs). Node 22's built-in WebSocket is enough for the four calls this needs.
async function openChrome(dir) {
  const profile = join(dir, 'prof');
  // TMPDIR is this test's own directory: Chromium writes org.chromium.Chromium.* scratch directories in /tmp whatever
  // --user-data-dir says, and the gate fails a shard that leaves a temp directory behind (it caught this file on its
  // first run). Pointing TMPDIR here means anything it leaves is inside the directory the test removes.
  const child = spawn(chrome, ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'],
  { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, TMPDIR: dir }, detached: true });
  const wsUrl = await new Promise((ok, bad) => {
    let buf = '';
    const t = setTimeout(() => bad(new Error('no DevTools url within 20 s')), 20000);
    child.stderr.on('data', (d) => {
      buf += d;
      const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) { clearTimeout(t); ok(m[1]); }
    });
  });
  const ws = new WebSocket(wsUrl);
  await new Promise((ok, bad) => { ws.addEventListener('open', ok, { once: true }); ws.addEventListener('error', bad, { once: true }); });
  let id = 0; const pending = new Map();
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(String(e.data));
    if (m.id && pending.has(m.id)) { const { ok, bad } = pending.get(m.id); pending.delete(m.id); if (m.error) bad(new Error(m.error.message)); else ok(m.result); }
  });
  const send = (method, params = {}, sessionId) => new Promise((ok, bad) => {
    const n = ++id; pending.set(n, { ok, bad });
    ws.send(JSON.stringify({ id: n, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const tab = {
    eval: async (expr, ms = 30000) => {
      const r = await Promise.race([
        send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, sessionId),
        new Promise((_, bad) => setTimeout(() => bad(new Error('eval timeout ' + ms)), ms)),
      ]);
      if (r.exceptionDetails) throw new Error(String(r.exceptionDetails.text || 'eval threw'));
      return r.result ? r.result.value : null;
    },
    send: (m, p) => send(m, p, sessionId),
  };
  const close = async () => {
    try { ws.close(); } catch {}
    const exited = new Promise((ok) => { child.once('exit', ok); setTimeout(ok, 5000); });
    // Chrome's renderers and zygote are children of the browser process and keep writing to the profile after the
    // browser is signalled, which is what left the directory non-empty. The process is started in its own group so the
    // signal reaches all of it, not just the parent (A849).
    try { process.kill(-child.pid, 'SIGKILL'); } catch { try { child.kill('SIGKILL'); } catch {} }
    await exited;
  };
  return { tab, close };
}

// Court's control case was a race (A847): the fixture starts its fade on the `scroll` event, which is dispatched in the
// rendering steps after the scrollTo eval has returned, so the control could read in the very next round-trip on a cold
// browser and find the fade had not started at all - `started: 0`, one failure in three local runs. The read now waits
// for the page to say the fade has started, with a bound, so the control measures the mid-fade read it is about instead
// of racing the browser to it.
const waitStarted = async (tab, ms = 2000) => {
  const until = Date.now() + ms;
  for (;;) {
    const started = Number((await tab.eval('window.__fadeStarted || 0', 5000)) || 0);
    if (started > 0) return started;
    if (Date.now() > until) return 0;
    await new Promise((r) => setTimeout(r, 25));
  }
};

const steps = (prescroll) => ({
  fonts: (x) => x.eval('document.fonts ? document.fonts.ready.then(() => 1) : 1', 15000).catch(() => {}),
  waitReady: async (x) => { for (let i = 0; i < 100; i++) { if (await x.eval('document.readyState', 5000) === 'complete') return; await new Promise((r) => setTimeout(r, 100)); } },
  sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
  inject: async () => {},
  prescroll,
  settle: () => new Promise((r) => setTimeout(r, settleMs(true))),
});

// the state a recovered `audit` or `more` reads from, in the checker's own terms: a card at opacity 0 is not shown
const read = (tab) => tab.eval(`(() => { const c = document.getElementById('card'); const o = c ? Number(getComputedStyle(c).opacity) : -1;
  const running = document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.getComputedTiming().iterations !== Infinity).length;
  return { opacity: o, shown: o === 1, running, started: window.__fadeStarted || 0,
    sinceFade: window.__fadeStarted ? Math.round(performance.now() - window.__fadeStarted) : -1 }; })()`);

async function run(useSettle) {
  const dir = mkdtempSync(join(tmpdir(), 'rebuild-settle-'));
  const html = fixture();
  const srv = createServer((req, res) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(html); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const url = `http://127.0.0.1:${srv.address().port}/page.html`;
  let browser;
  try {
    browser = await openChrome(dir);
    const tab = browser.tab;
    await tab.send('Page.enable');
    await tab.send('Page.navigate', { url });
    await new Promise((r) => setTimeout(r, 400));
    const s = steps((x) => x.eval("document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, 900); window.__startFade(); 1", 60000));
    const t0 = Date.now();
    await rebuildPage({ ...s, settle: useSettle ? s.settle : async () => {} }, tab);
    const elapsed = Date.now() - t0;
    const started = await waitStarted(tab);
    assert.ok(started > 0, `the fixture failed to start its fade: window.__fadeStarted was still 0 after ${2000} ms of polling, so this run says nothing about the settle`);
    const state = await read(tab);
    return { state, elapsed };
  } finally {
    srv.close();
    if (browser) await browser.close();
    // ENOTEMPTY, not "flaky": a Chrome that is still flushing its profile after SIGKILL leaves files in it, so the
    // removal waits for the process to exit above and retries here rather than racing the filesystem (A849)
    rmSync(dir, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 });
  }
}

test('the rebuild settles before it reads, so a revealed card is shown to the recovered probe', { skip, timeout: 300000 }, async () => {
  const { state, elapsed } = await run(true);
  assert.ok(state.started > 0, `the fade started when the rebuilt page was scrolled (started ${state.started})`);
  assert.equal(state.shown, true, `after the rebuild the card is shown: opacity ${state.opacity}, ${state.running} animation(s) running, ${elapsed} ms`);
  assert.equal(state.running, 0, `and the fade is over, so the read is not mid-animation: ${state.running} still running`);
  assert.ok(state.sinceFade >= FADE_MS, `the read happened after the fade had had its time: ${state.sinceFade} ms after it started, against ${FADE_MS} ms`);
});

test('the same page read without the settle is mid-fade, and says so', { skip, timeout: 300000 }, async () => {
  const { state, elapsed } = await run(false);
  assert.ok(state.started > 0, `the fade started in the control too (started ${state.started}), so the fixture is doing its job`);
  // the control's own evidence that it read mid-fade, not only that it missed the card: a fixture that stopped fading
  // would otherwise turn this pair green while proving nothing (A833, asked for again by Main on A845)
  assert.ok(state.running >= 1, `the control read while the fade was still running: ${state.running} animation(s), ${elapsed} ms`);
  assert.ok(state.sinceFade >= 0 && state.sinceFade < FADE_MS, `the control read inside the fade (${state.sinceFade} ms after it started, against ${FADE_MS} ms), so the miss is the settle and not a slow machine`);
  assert.equal(state.shown, false, `without the settle the card is not shown yet: opacity ${state.opacity}`);
});
