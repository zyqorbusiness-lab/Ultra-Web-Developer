// R-384 / A833: the settle before a read, measured end to end. The register's open item was that the order is pinned
// but nothing shows a pre-settle read missing a finding on a real page: "a read before the settle missing a finding and
// a read after it catching one". This is that fixture.
//
// The page animates a line from visible to opacity 0 over 900 ms, restarted on every scroll the walk makes, so the line
// is still legible at the instant the walk scrolls to it and hidden once the walk has waited the animation out. The walk
// waits by polling `document.getAnimations()` before the expensive read (consistency.mjs, `hiddenWalk`), so the shipped
// checker catches the line; a copy of the checker with that poll cut to a single pass - the read the settle replaced -
// does not. Two runs, same page, and the only difference is the settle.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, mkdtempSync, writeFileSync, chmodSync, rmSync, readFileSync, mkdirSync, cpSync } from 'node:fs';
import { createServer } from 'node:http';
import { join, dirname, resolve } from 'node:path';
import { tmpdir, homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPTS = join(ROOT, 'skills', 'taste-skill', 'scripts');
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

const fixture = () => `<!doctype html><html lang="en" data-type="product"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Fixture: clamps for benches</title>
<style>body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#111;background:#fff}
section{min-height:900px;padding:40px 24px;border-bottom:1px solid #ddd}h1{font-size:40px}h2{font-size:28px}
.claim{margin:0;font-size:20px}</style></head>
<body>
<section><h1>Clamps for benches</h1><p>Cast clamps, packed for workshop benches. Plain copy for the walk.</p></section>
<section><div class="line"><p class="claim">This line is left behind by the reveal.</p></div>
<h2>What is in the box</h2><p>Two clamps, two bolts, one handle. Plain copy for the walk.</p></section>
<section><h2>How they are cast</h2><p>Sanded, then painted. Plain copy for the walk.</p></section>
<section><h2>Where they ship from</h2><p>Pune, by road. Plain copy for the walk.</p></section>
<script>
  // The walk marks the start of its own reading: it sets documentElement.style.scrollBehavior = 'auto' in the same eval
  // that scrolls to a screen (consistency.mjs, hiddenWalk), and nothing else in a run sets it. Before that, prescroll has
  // already scrolled the page once, so a scroll listener armed at load would fire during prescroll and the animation would
  // be over before the walk arrived. Armed here, it restarts on every screen the walk scrolls to.
  (function () {
    var line = document.querySelector('.claim');
    var armed = false;
    var anim = null;
    new MutationObserver(function () {
      if (document.documentElement.style.scrollBehavior === 'auto') armed = true;
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
    addEventListener('scroll', function () {
      if (!armed || !line) return;
      if (anim) anim.cancel();
      anim = line.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: 'forwards' });
    }, { passive: true });
  })();
</script>
</body></html>`;

// the read the settle replaced: the animation poll cut to its first pass, so the walk reads the screen at once. The copy
// is a mirror of the tree it needs - the checker, tools/cdp-recover.mjs and the assets it reads beside itself - built in
// this test's own temp directory rather than beside the real checker, so a run killed mid-test cannot leave a file in the
// repository for the gate's tree-clean step to fail on (measured: it did, twice, before this).
const negative = () => {
  const src = readFileSync(CHECKER, 'utf8');
  const line = '        if (!busy || Date.now() > until) break;';
  const n = src.split(line).length - 1;
  assert.equal(n, 1, `the settle poll in ${CHECKER} is the one line this control replaces; found ${n} of it`);
  const d = mkdtempSync(join(tmpdir(), 'hidden-settle-nc-'));
  const root = join(d, 'mirror');
  mkdirSync(join(root, 'skills', 'taste-skill', 'scripts'), { recursive: true });
  cpSync(join(ROOT, 'skills', 'taste-skill', 'assets'), join(root, 'skills', 'taste-skill', 'assets'), { recursive: true });
  mkdirSync(join(root, 'tools'), { recursive: true });
  cpSync(join(ROOT, 'tools', 'cdp-recover.mjs'), join(root, 'tools', 'cdp-recover.mjs'));
  const p = join(root, 'skills', 'taste-skill', 'scripts', 'consistency.mjs');
  // the checker imports its sibling modules (reads-agree.mjs, R-384), so the mirror carries every .mjs beside it:
  // a mirror that copied only consistency.mjs broke on the import rather than on the control.
  for (const f of readdirSync(join(ROOT, 'skills', 'taste-skill', 'scripts'))) {
    if (f.endsWith('.mjs') && f !== 'consistency.mjs') cpSync(join(ROOT, 'skills', 'taste-skill', 'scripts', f), join(root, 'skills', 'taste-skill', 'scripts', f));
  }
  writeFileSync(p, src.replace(line, '        break; // negative control (A833): read the screen before the settle'));
  return { path: p, dir: d };
};

const run = async (checker) => {
  const d = mkdtempSync(join(tmpdir(), 'hidden-settle-'));
  const html = fixture();
  const srv = createServer((req, res) => { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(html); });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  const url = `http://127.0.0.1:${srv.address().port}/page.html`;
  const wrap = join(d, 'chrome-wrap.sh');
  writeFileSync(wrap, `#!/bin/sh\nexec "${chrome}" --no-sandbox "$@"\n`); chmodSync(wrap, 0o755);
  let r;
  try {
    // spawn, not spawnSync: the fixture is served from this process, and spawnSync would block the event loop the server
    // needs to answer the walk's own page loads (measured in the resume case: the page never loaded, exit 2)
    r = await new Promise((ok) => {
      const child = spawn(process.execPath, [checker, url,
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
    rmSync(d, { recursive: true, force: true });
  }
  const report = (() => { try { return JSON.parse(r.stdout); } catch { return null; } })();
  return { r, report, out: `exit ${r.status}\nstdout: ${(r.stdout || '').slice(-800)}\nstderr: ${(r.stderr || '').slice(-1500)}` };
};

const texts = (report) => (report ? (report.widths || []).flatMap((w) => w.findings || []).map((f) => String(f.msg || '')) : []);
const claim = (report) => (report ? (report.widths || []).flatMap((w) => w.findings || []).filter((f) => f.check === 'hidden-content' && /claim/.test(String(f.sel || ''))) : []);

test('the settle is what catches a line the reveal leaves hidden', { skip, timeout: 580000 }, async () => {
  const { r, report, out } = await run(CHECKER);
  assert.notEqual(r.status, 2, `exit 2 means the page could not be checked\n${out}`);
  assert.ok(report, `no report on stdout\n${out}`);
  const hits = claim(report);
  assert.equal(hits.length >= 1, true, `the walk reads the claim line after the animation and finds it hidden. findings:\n${texts(report).map((m) => `  - ${m.slice(0, 200)}`).join('\n')}\n${out}`);
  assert.match(String(hits[0].msg), /stays hidden/, 'the finding is the hidden-content one, not a note about it');
  assert.match(String(hits[0].msg), /opacity 0/, 'the reason the line is not seen is the finished fade');
});

test('the same page read before the settle misses that line', { skip, timeout: 580000 }, async () => {
  const nc = negative();
  try {
    const { r, report, out } = await run(nc.path);
    assert.notEqual(r.status, 2, `exit 2 means the page could not be checked\n${out}`);
    assert.ok(report, `no report on stdout\n${out}`);
    // the control has to be a run that happened, not a run that broke: the walk still reads screens, and it still says an
    // animation was in flight when it read, which is the state the settle waits out
    assert.ok(report.hidden && report.hidden.screens >= 4, `the control walk read the page: ${report.hidden && report.hidden.screens} screens\n${out}`);
    assert.ok(texts(report).some((m) => /animation\(s\) still running/.test(m)), `the control read while the fade was running\n${out}`);
    assert.equal(claim(report).length, 0, `a read before the settle does not see the line as hidden, which is what the settle buys. findings:\n${texts(report).map((m) => `  - ${m.slice(0, 200)}`).join('\n')}\n${out}`);
  } finally {
    rmSync(nc.dir, { recursive: true, force: true });
  }
});
