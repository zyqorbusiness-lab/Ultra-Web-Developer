// 2.0.2: the two holes this release closes, pinned as tests so a later change cannot reopen them behind a green suite.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { serveDir } from '../skills/qa-harness/lib/server.mjs';

test('the QA server refuses a sibling folder that extends the root name, and a symlink out of the root', async () => {
  const outer = fs.mkdtempSync(path.join(os.tmpdir(), 'qa202-'));
  const site = path.join(outer, 'site'); fs.mkdirSync(site);
  fs.mkdirSync(path.join(outer, 'site-evil'));
  fs.writeFileSync(path.join(outer, 'site-evil', 'secret.txt'), 'sibling secret');
  fs.writeFileSync(path.join(outer, 'outside.txt'), 'outside secret');
  fs.writeFileSync(path.join(site, 'index.html'), '<!doctype html><title>ok</title>');
  try { fs.symlinkSync(path.join(outer, 'outside.txt'), path.join(site, 'link.txt')); } catch {}
  const s = await serveDir(site);
  const get = async (p) => { const r = await fetch(s.url + p); return { status: r.status, nosniff: r.headers.get('x-content-type-options') }; };
  assert.equal((await get('index.html')).status, 200, 'the site itself still serves');
  assert.equal((await get('index.html')).nosniff, 'nosniff', 'responses carry nosniff');
  assert.equal((await get('..%2fsite-evil%2fsecret.txt')).status, 403, 'a sibling whose name extends the root must not be served');
  assert.equal((await get('link.txt')).status, 403, 'a symlink inside the root pointing out must not be served');
  await s.close();
});

test('ultra install refuses a symlinked skills folder instead of writing through it', () => {
  const pkg = path.resolve(import.meta.dirname, '..');
  const proj = fs.mkdtempSync(path.join(os.tmpdir(), 'ultra202proj-'));
  const outside = fs.mkdtempSync(path.join(os.tmpdir(), 'ultra202out-'));
  fs.symlinkSync(outside, path.join(proj, 'skills'));
  const r = spawnSync('node', [path.join(pkg, 'bin/ultra.mjs'), 'install', 'threejs-3d-premium', '--to', proj], { encoding: 'utf8' });
  assert.equal(r.status, 1, (r.stdout || '') + (r.stderr || ''));
  assert.match(r.stderr, /is a symlink; refusing to write through it/);
  assert.deepEqual(fs.readdirSync(outside), [], 'nothing may be written through the link');
});
