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

test('the two text-size floors this repo enforces are both named where a label size is discussed', () => {
  const rules = readFileSync(join(ROOT, 'skills/anti-ui-slop/scripts/slop-rules.mjs'), 'utf8');
  const slop = rules.match(/id: 'tiny-text'.*?under (\d+)px WARN, under (\d+)px FAIL/s);
  assert.ok(slop, 'tiny-text thresholds not found');
  const parity = readFileSync(CHECK, 'utf8').match(/text < (\d+)px/);
  assert.ok(parity, 'parity-check text floor not found');
  const skill = readFileSync(join(ROOT, 'skills/responsive-phone-pc-parity/SKILL.md'), 'utf8');
  assert.ok(skill.includes(`under ${parity[1]} px`), `the skill must name parity-check's ${parity[1]} px flag`);
  assert.ok(skill.includes(`is ${slop[1]} px, warning under ${slop[1]} and failing under ${slop[2]}`), 'the skill must name the slop-check label floor and its FAIL line');
  const avoid = readFileSync(join(ROOT, 'docs/avoid-list.md'), 'utf8');
  assert.ok(avoid.includes(`Text under ${slop[1]}px`), 'docs/avoid-list.md must quote the same label floor');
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
