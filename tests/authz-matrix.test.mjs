import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), '..', 'skills', 'backend-security-gate', 'scripts', 'authz-matrix.mjs');
const tokens = { 'Bearer a': { id: '1', role: 'user' }, 'Bearer b': { id: '2', role: 'user' }, 'Bearer admin': { id: '9', role: 'admin' } };

// Tiny app. `vulnerable` skips the ownership check (BOLA) and the admin role check (BFLA).
function app(vulnerable) {
  return http.createServer((req, res) => {
    const me = tokens[req.headers.authorization];
    const send = (c) => { res.statusCode = c; res.end('{}'); };
    if (!me) return send(401);
    const m = req.url.match(/^\/api\/orders\/(\d+)$/);
    if (m) { const owner = m[1]; return send(vulnerable || me.id === owner || me.role === 'admin' ? 200 : 403); }
    if (req.url === '/api/admin/users') return send(vulnerable || me.role === 'admin' ? 200 : 403);
    send(404);
  });
}
const listen = (s) => new Promise((r) => s.listen(0, '127.0.0.1', () => r(s.address().port)));
const matrix = (port) => ({
  base: `http://127.0.0.1:${port}`,
  vars: { userB_order: '2' },
  actors: { anon: {}, userA: { headers: { authorization: 'Bearer a' } }, admin: { headers: { authorization: 'Bearer admin' } } },
  routes: [
    { path: '/api/orders/{{userB_order}}', expect: { anon: 401, userA: 403, admin: 200 } },
    { path: '/api/admin/users', expect: { anon: 401, userA: 403, admin: 200 } },
  ],
});
function run(cfg, extra = []) {
  const f = join(mkdtempSync(join(tmpdir(), 'azm-')), 'm.json');
  writeFileSync(f, JSON.stringify(cfg));
  // async spawn: spawnSync would block this process's event loop and starve the test server
  return new Promise((resolve) => {
    const c = spawn(process.execPath, [SCRIPT, f, '--delay', '0', ...extra]);
    let stdout = '', stderr = '';
    c.stdout.on('data', (d) => (stdout += d));
    c.stderr.on('data', (d) => (stderr += d));
    c.on('close', (status) => resolve({ status, stdout, stderr }));
  });
}

test('authz-matrix passes on an app that enforces ownership and role', async () => {
  const s = app(false); const port = await listen(s);
  const r = await run(matrix(port)); s.close();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /6\/6 as expected/);
});

test('authz-matrix catches BOLA and BFLA on a vulnerable app', async () => {
  const s = app(true); const port = await listen(s);
  const r = await run(matrix(port)); s.close();
  assert.equal(r.status, 1);
  assert.match(r.stdout, /FAIL GET \/api\/orders\/\{\{userB_order\}\}\s+as userA/);
  assert.match(r.stdout, /FAIL GET \/api\/admin\/users\s+as userA/);
  assert.match(r.stdout, /2 mismatches/);
});

test('authz-matrix refuses a route path that is an absolute non-loopback URL (base bypass)', async () => {
  const cfg = { base: 'http://127.0.0.1:1', actors: { anon: {} }, routes: [{ path: 'https://example.com/api/orders/2', expect: { anon: 200 } }] };
  const r = await run(cfg);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /refused/);
});

test('authz-matrix refuses a protocol-relative route path to a non-loopback host', async () => {
  const cfg = { base: 'http://127.0.0.1:1', actors: { anon: {} }, routes: [{ path: '//example.com/x', expect: { anon: 200 } }] };
  const r = await run(cfg);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /refused/);
});

test('authz-matrix still accepts an absolute route URL when it resolves to loopback', async () => {
  const s = app(false); const port = await listen(s);
  const cfg = matrix(port); cfg.routes[0].path = `http://127.0.0.1:${port}/api/orders/{{userB_order}}`;
  const r = await run(cfg); s.close();
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test('authz-matrix refuses every non-loopback host (no override)', async () => {
  const cfg = { base: 'https://example.com', actors: { anon: {} }, routes: [{ path: '/', expect: { anon: 200 } }] };
  const r = await run(cfg);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /refused/);
});
