// R-384 / A827: the walk-level retry, driven end to end. The resume path only runs when a renderer goes quiet in the
// middle of the hidden walk, which is the one moment it has to be right, so it is tested on a real page in a real
// browser rather than on fakes: a fixture that busy-loops the page's scroll handler for just over the 60 s budget of the
// walk's own `scrollTo` call. Measured budgets inside `hiddenWalk`: the scrollTo and scrollHeight evals have no catch and
// the default 60 s, `tab.shot()` is 45 s, and everything in `hiddenNow` (30 s) and the animation check (15 s) catches,
// so only a stall past 60 s can make the walk throw at all.
//
// The fixture arms the stall only under reduced motion, which is the emulation the walk's `reduced` pass sets and no
// other pass does: `--quick` runs the walk twice, once with scripts switched off (which cannot stall) and once under
// reduced motion (which can). A localStorage count lets the fixture stall a chosen number of times.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, mkdtempSync, writeFileSync, chmodSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, dirname, resolve } from 'node:path';
import { tmpdir, homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPTS = join(ROOT, 'skills', 'taste-skill', 'scripts');
// the checker this test drives: overridable so the negative control can run against a copy with the resume removed,
// which is the only way to show the assertion can fail (A831)
const CHECKER = process.env.HIDDEN_WALK_CHECKER || join(SCRIPTS, 'consistency.mjs');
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

// three screens of plain sections, then the stall: 65 s of a blocked main thread the first time the walk scrolls
const fixture = (stalls) => `<!doctype html><html lang="en" data-type="product"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Fixture: bolts for labs</title>
<style>body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#111;background:#fff}
section{min-height:900px;padding:40px 24px;border-bottom:1px solid #ddd}h1{font-size:40px}h2{font-size:28px}</style></head>
<body>
<section><h1>Bolts for labs</h1><p>Steel bolts, packed for laboratory benches. Plain copy for the walk.</p></section>
<section><h2>What is in the box</h2><p>Twenty bolts, twenty nuts, one spanner. Plain copy for the walk.</p></section>
<section><h2>How they are made</h2><p>Cold-formed, then plated. Plain copy for the walk.</p></section>
<script>
  // The walk scrolls with scrollTo inside an eval that has no catch and the default 60 s budget, so the stall has to
  // happen synchronously inside that call: a scroll event is dispatched in the rendering steps, long after the eval
  // returned, and would be absorbed by whichever guarded probe came next (A816's lesson). So scrollTo itself is wrapped
  // - and only under reduced motion, which is the emulation the walk's reduced pass sets and no other pass does.
  var stalls = ${stalls};
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var real = window.scrollTo.bind(window);
    window.scrollTo = function () {
      var n = Number(localStorage.getItem('walk-stalls') || 0);
      if (n < stalls) {
        localStorage.setItem('walk-stalls', String(n + 1));
        var end = Date.now() + 65000;
        while (Date.now() < end) { /* hold the renderer past the walk's 60 s budget */ }
      }
      return real.apply(window, arguments);
    };
  }
</script>
</body></html>`;

// served over http rather than opened as a file: the fixture counts its stalls in localStorage, which Chrome refuses on
// a file:// origin, and the count is what tells the resume case (stall once) from the refusal case (stall twice)
const run = async (stalls) => {
  const d = mkdtempSync(join(tmpdir(), 'hidden-resume-'));
  const html = fixture(stalls);
  const srv = createServer((req, res) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(html); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const url = `http://127.0.0.1:${srv.address().port}/page.html`;
  const wrap = join(d, 'chrome-wrap.sh');
  writeFileSync(wrap, `#!/bin/sh\nexec "${chrome}" --no-sandbox "$@"\n`); chmodSync(wrap, 0o755);
  let r;
  try {
    // spawn, not spawnSync: the fixture is served from this process, and spawnSync would block the event loop the server
    // needs to answer the walk's own page loads (measured: the page never loaded and the checker exited 2)
    r = await new Promise((ok) => {
      const child = spawn(process.execPath, [CHECKER, url,
        '--quick', '--widths', '1440', '--profile', join(d, 'prof'), '--out', join(d, 'out'), '--page', 'product', '--json',
        '--no-visuals', '--no-address', '--no-rhythm', '--no-motion-hooks', '--no-tiles', '--no-sweep', '--no-slow', '--no-gl-fallback'],
        { env: { ...process.env, CHROME_PATH: wrap }, stdio: ['ignore', 'pipe', 'pipe'] });
      let out = '', err = '';
      const timer = setTimeout(() => child.kill('SIGKILL'), 560000);
      child.stdout.on('data', (x) => { out += x; });
      child.stderr.on('data', (x) => { err += x; });
      child.on('close', (status) => { clearTimeout(timer); ok({ status, stdout: out, stderr: err }); });
    });
  } finally {
    srv.close();
    // the checker's profile and output live in this test's own directory, which is removed before the shard ends: the
    // gate fails a shard that leaves a temp directory behind, and that check is right (measured: it caught this one)
    rmSync(d, { recursive: true, force: true });
  }
  const report = (() => { try { return JSON.parse(r.stdout); } catch { return null; } })();
  return { r, report, out: `exit ${r.status}\nstdout: ${(r.stdout || '').slice(-800)}\nstderr: ${(r.stderr || '').slice(-1500)}` };
};

const texts = (report) => (report ? (report.widths || []).flatMap((w) => w.findings || []).map((f) => String(f.msg || '')) : []);

test('a walk that goes quiet resumes once at the screen that stopped, and says so', { skip, timeout: 580000 }, async () => {
  const { r, report, out } = await run(1);
  assert.notEqual(r.status, 2, `exit 2 means the page could not be checked\n${out}`);
  assert.ok(report, `no report on stdout\n${out}`);
  const msgs = texts(report);
  const resumed = msgs.filter((m) => /^the walk resumed at screen/.test(m)); // the note, not the loss line that quotes it
  assert.equal(resumed.length, 1, `the resume is reported once, not silently\n${out}`);
  assert.match(resumed[0], /Nothing is compared across the two walks/, 'the report says the second walk is not compared against the first');
  assert.ok(!msgs.some((m) => /stopped there too/.test(m)), 'a resumed walk that completed is not reported as a second stall');
  // The number that makes the test able to fail. `report.hidden.screens` counts the screens both walks read: the fixture
  // is four screens, so a walk that stalls at screen 1 and is never resumed leaves 4 (the nojs walk alone) while a walk
  // that resumes and finishes leaves 8. Asserting only on the message would pass a resume that stopped after its first
  // screen - which is exactly what Court made it do, and the test still passed (A831).
  assert.ok(report.hidden && typeof report.hidden.screens === 'number', `the report says how many screens the walks read\n${out}`);
  assert.ok(report.hidden.screens >= 7, `the resumed walk read to the end: ${report.hidden.screens} screens against the 4 a stalled walk leaves. findings:\n${texts(report).map((m) => `  - ${m.slice(0, 160)}`).join('\n')}\n${out}`);
});
