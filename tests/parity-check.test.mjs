// The responsive skill's example must PASS parity-check when served by a plain
// static server that answers 404 for /favicon.ico (a favicon 404 is a warning, not a failure).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { join, dirname, extname, resolve } from 'node:path';
import { tmpdir, homedir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = join(ROOT, 'skills', 'responsive-phone-pc-parity', 'scripts', 'parity-check.mjs');
const PW = [join(ROOT, 'node_modules', 'playwright'), join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright')].find(existsSync);

test('the label floor is one number, stated once and used by both checks (A142)', () => {
  // There used to be two numbers here: slop-check warned under 11 while parity-check flagged under 12, so an 11 px
  // label passed one and failed the other. The floor is 12, owned by the responsive skill, and the checker reads a
  // constant. This asserts the agreement rather than pinning two separate numbers that can drift apart again.
  const rules = readFileSync(join(ROOT, 'skills/anti-ui-slop/scripts/slop-rules.mjs'), 'utf8');
  const floor = Number((rules.match(/export const LABEL_FLOOR = (\d+);/) || [])[1]);
  assert.ok(floor, 'slop-rules.mjs must export LABEL_FLOOR');
  assert.match(rules, /under \$\{LABEL_FLOOR\}px WARN/, 'the tiny-text threshold text must read the constant');
  const parity = readFileSync(CHECK, 'utf8').match(/text < (\d+)px/);
  assert.ok(parity, 'parity-check text floor not found');
  assert.equal(Number(parity[1]), floor, 'parity-check must flag under the same floor');
  const skill = readFileSync(join(ROOT, 'skills/responsive-phone-pc-parity/SKILL.md'), 'utf8');
  assert.ok(skill.includes(`label floor is **${floor} px**`), 'the responsive skill owns and states the floor');
  assert.ok(skill.includes('row 9 of the house list of banned patterns points at this paragraph'), 'the skill points at row 9 without a link out of the packed folder');
  const avoid = readFileSync(join(ROOT, 'docs/avoid-list.md'), 'utf8');
  assert.ok(avoid.includes(`Text under ${floor}px`), 'docs/avoid-list.md must carry the same floor');
  assert.ok(avoid.includes('responsive-phone-pc-parity (owns the number)'), 'row 9 must point at the owner');
});
const cache = join(homedir(), '.cache', 'ms-playwright');
const hasChromium = (() => { try { return readdirSync(cache).some(d => d.startsWith('chromium')); } catch { return false; } })();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };

test('parity-check passes the responsive example on a plain static server (favicon 404 tolerated)', { skip: !(PW && hasChromium) && 'needs playwright + chromium (npm install in skills/qa-harness)' }, async () => {
  const srv = http.createServer((req, res) => {
    const p = join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    if (!p.startsWith(ROOT) || !existsSync(p) || !p.includes('.')) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
  });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${srv.address().port}/skills/responsive-phone-pc-parity/examples/index.html`;
  const out = mkdtempSync(join(tmpdir(), 'parity-'));
  const r = await new Promise(done => {
    import('node:child_process').then(({ spawn }) => {
      const c = spawn(process.execPath, [CHECK, url, '--out', out], { cwd: out, env: { ...process.env, PLAYWRIGHT: pathToFileURL(join(PW, 'index.js')).href } });
      let s = ''; c.stdout.on('data', d => s += d); c.stderr.on('data', d => s += d); c.on('close', code => done({ code, s }));
    });
  });
  srv.close();
  assert.equal(r.code, 0, r.s);
  assert.match(r.s, /PARITY OK/);
});

test('parity measures SVG label size in screen pixels and requires an exact accepted selector below the floor', { skip: !(PW && hasChromium) && 'needs playwright + chromium' }, async () => {
  const { serveDir } = await import('../skills/qa-harness/lib/server.mjs');
  const { spawn } = await import('node:child_process');
  const { writeFileSync, rmSync } = await import('node:fs');
  const dir = mkdtempSync(join(tmpdir(), 'parity-svg-'));
  writeFileSync(join(dir, 'index.html'), `<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,"><style>svg{display:block}</style>
    <svg width="200" height="200" viewBox="0 0 100 100"><text id="rendered-large" x="7" y="20" font-size="8">Above the floor</text></svg>
    <svg width="100" height="100" viewBox="0 0 200 200"><text id="rendered-small" x="7" y="20" font-size="16">Below the floor</text></svg>`);
  const server = await serveDir(dir);
  const run = (selectors) => new Promise((done, reject) => {
    const child = spawn(process.execPath, [CHECK, server.url, '--out', dir, '--sizes', '390x844', '--accepted-selectors', JSON.stringify(selectors)], { env: { ...process.env, PLAYWRIGHT: pathToFileURL(join(PW, 'index.js')).href } });
    let text = ''; child.stdout.on('data', d => text += d); child.stderr.on('data', d => text += d);
    child.on('error', reject); child.on('close', code => done({ code, text }));
  });
  try {
    const bad = await run(['#rendered-large']);
    assert.equal(bad.code, 1, bad.text);
    assert.match(bad.text, /text#rendered-small 8px/);
    assert.doesNotMatch(bad.text, /text#rendered-large/);
    const plain = await run([]);
    assert.equal(plain.code, 1, plain.text);
    assert.doesNotMatch(plain.text, /text#rendered-large/);
    const accepted = await run(['#rendered-small']);
    assert.equal(accepted.code, 0, accepted.text);
    assert.match(accepted.text, /PARITY OK at 1 sizes/);
  } finally { await server.close(); rmSync(dir, { recursive: true, force: true }); }
});
