import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';

const root = resolve(import.meta.dirname, '..');
const pkg = join(root, 'skills/qa-harness/node_modules/playwright-core/index.mjs');
const chromium = existsSync(pkg) ? (await import(pathToFileURL(pkg))).chromium : null;
const skip = !chromium || !existsSync(chromium.executablePath()) ? 'needs Playwright and Chromium in skills/qa-harness' : false;

test('parity names HTTP asset failures and transport failures without logging URL queries', { skip }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'parity-resources-'));
  const server = createServer((req, res) => {
    if (req.url.startsWith('/dropped.png')) return req.socket.destroy();
    if (req.url.startsWith('/missing.css') || req.url === '/favicon.ico') return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': 'text/html' }).end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="/favicon.ico"><link rel="stylesheet" href="/missing.css?fixture=value"><img src="/dropped.png?fixture=value" alt=""><p>Harbour information</p><script>fetch("/favicon.ico")</script>`);
  });
  await new Promise((ready, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', ready); });
  try {
    const report = join(dir, 'report.json');
    const args = [join(root, 'skills/responsive-phone-pc-parity/scripts/parity-check.mjs'), `http://127.0.0.1:${server.address().port}/`, '--out', dir, '--json', report, '--sizes', '390x844'];
    const { code, out } = await new Promise((done, reject) => {
      const child = spawn(process.execPath, args, { env: { ...process.env, PLAYWRIGHT: pathToFileURL(pkg).href } });
      let out = ''; child.stdout.on('data', d => out += d); child.stderr.on('data', d => out += d);
      child.once('error', reject); child.once('close', code => done({ code, out }));
    });
    assert.equal(code, 1, out);
    assert.match(out, /HTTP 404 [^\s]+\/missing\.css/);
    assert.match(out, /net::ERR_[A-Z_]+ [^\s]+\/dropped\.png/);
    assert.doesNotMatch(out, /fixture=value/);
    const [row] = JSON.parse(readFileSync(report, 'utf8'));
    assert.ok(row.fails.includes('resources'));
    assert.deepEqual(row.resourceErrors.map(({ kind, url }) => [kind, new URL(url).pathname]).sort(), [['http', '/missing.css'], ['network', '/dropped.png']]);
    assert.ok(row.resourceErrors.every(({ url }) => !new URL(url).search));
    assert.ok(row.warns.some(w => w.includes('favicon.ico 404')));
  } finally { await new Promise(done => server.close(done)); rmSync(dir, { recursive: true, force: true }); }
});
