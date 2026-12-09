import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import http from 'node:http';

const SCRIPT = resolve('skills/client-site-delivery-workflow/scripts/handover.mjs');

test('handover.mjs writes ./HANDOVER.md in the cwd, never the parent, and refuses to overwrite without --force', () => {
  const root = mkdtempSync(join(tmpdir(), 'ho-'));
  const cwd = join(root, 'work'), site = join(root, 'work', 'site');
  mkdirSync(site, { recursive: true });
  writeFileSync(join(site, 'index.html'), '<!doctype html><title>x</title>');
  const run = (...extra) => spawnSync('node', [SCRIPT, site, '--name', 'T', ...extra], { cwd, encoding: 'utf8' });
  const r1 = run();
  assert.equal(r1.status, 0, r1.stderr);
  assert.ok(existsSync(join(cwd, 'HANDOVER.md')), 'written in cwd');
  assert.ok(!existsSync(join(root, 'HANDOVER.md')), 'not in the parent folder');
  writeFileSync(join(cwd, 'HANDOVER.md'), 'keep me');
  const r2 = run();
  assert.equal(r2.status, 1);
  assert.match(r2.stderr, /refusing to overwrite/);
  assert.equal(readFileSync(join(cwd, 'HANDOVER.md'), 'utf8'), 'keep me');
  assert.equal(run('--force').status, 0);
  assert.notEqual(readFileSync(join(cwd, 'HANDOVER.md'), 'utf8'), 'keep me');
});

test('handover.mjs reports live status, sitemap, robots and security headers; a 404 is reported as 404', async () => {
  const server = http.createServer((req, res) => {
    if (req.url === '/ok') {
      res.writeHead(200, { 'strict-transport-security': 'max-age=1', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'content-security-policy': "default-src 'self'", 'x-frame-options': 'DENY' });
      return res.end('ok');
    }
    if (req.url === '/sitemap.xml' || req.url === '/robots.txt') { res.writeHead(200); return res.end('ok'); }
    res.writeHead(404); res.end('nf');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const root = mkdtempSync(join(tmpdir(), 'ho-live-'));
  const site = join(root, 'site'); mkdirSync(site, { recursive: true });
  writeFileSync(join(site, 'index.html'), '<!doctype html><title>x</title>');
  const out = join(root, 'H.md');
  // async spawn: spawnSync would block this process's event loop and starve the test server
  const r = await new Promise((resolve) => {
    const c = spawn('node', [SCRIPT, site, '--name', 'T', '--url', `http://127.0.0.1:${port}/ok`, '--url', `http://127.0.0.1:${port}/gone`, '--out', out]);
    let stdout = '', stderr = '';
    c.stdout.on('data', (d) => (stdout += d)); c.stderr.on('data', (d) => (stderr += d));
    c.on('close', (status) => resolve({ status, stdout, stderr }));
  });
  server.close();
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /200, sitemap 200, robots 200/);
  assert.match(r.stdout, /\/gone -> 404/);
  const md = readFileSync(out, 'utf8');
  assert.match(md, /HTTP 200; sitemap\.xml 200; robots\.txt 200/);
  assert.match(md, /strict-transport-security/);
  assert.match(md, /HTTP 404/);
});
