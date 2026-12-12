// qa-harness serves a site folder on its own, so a page that points above its folder (every example using the
// repo's vendored three.js does) used to 404 there while it worked in the repo tree. The server now falls back
// to the enclosing repository before answering 404, and only for paths inside that repository.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { serveDir } from '../skills/qa-harness/lib/server.mjs';

const get = async (url) => {
  const r = await fetch(url);
  return { status: r.status, body: await r.text() };
};

test('a request above the site folder is answered from the repository root, and only from inside it', async () => {
  const outer = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-server-'));
  const repo = path.join(outer, 'repo');
  const site = path.join(repo, 'showcase', 'demo');
  fs.mkdirSync(path.join(repo, 'vendor'), { recursive: true });
  fs.mkdirSync(site, { recursive: true });
  fs.writeFileSync(path.join(outer, 'secret.txt'), 'not yours');
  fs.writeFileSync(path.join(repo, 'vendor', 'lib.js'), 'export const ok = 1;\n');
  fs.writeFileSync(path.join(site, 'index.html'), '<!doctype html><title>demo</title>');

  const alone = await serveDir(site);
  assert.equal((await get(alone.url + 'vendor/lib.js')).status, 404, 'served alone, the file above the folder is not there');
  await alone.close();

  const withRepo = await serveDir(site, { fallbackRoot: repo });
  const hit = await get(withRepo.url + 'vendor/lib.js');
  assert.equal(hit.status, 200, 'the repository root answers for a path above the site folder');
  assert.match(hit.body, /export const ok = 1/);
  assert.equal((await get(withRepo.url + 'secret.txt')).status, 404, 'a file outside the repository root is still not served');
  await withRepo.close();
});
