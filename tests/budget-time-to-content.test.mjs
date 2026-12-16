import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, existsSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createServer } from 'node:http';

const root = resolve(import.meta.dirname, '..');
const pkg = resolve(root, 'skills/qa-harness/node_modules/playwright-core/index.mjs');
const chromium = existsSync(pkg) ? (await import(pathToFileURL(pkg))).chromium : null;
const skip = !chromium || !existsSync(chromium.executablePath()) ? 'needs Playwright and Chromium in skills/qa-harness' : false;
const script = resolve(root, 'skills/performance-desktop-max-and-mobile/scripts/budget-check.mjs');

test('time-to-content waits for a painted pointer-transparent cover, ignores clear and behind-heading boxes, and fails a stuck cover', { skip }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'budget-content-'));
  const server = createServer((req, res) => {
    const state = req.url.slice(1);
    const change = state === 'delayed' ? `addEventListener('DOMContentLoaded', () => setTimeout(() => document.querySelector('#cover').style.opacity = '0', 1250));` : '';
    const behind = state === 'behind', trapped = state === 'trapped';
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,">
      <style>${behind || trapped ? "h1 { position:relative; z-index:9 }" : ""} #cover { position:${behind ? 'absolute' : 'fixed'}; inset:0; z-index:8; pointer-events:none; background:${state === 'clear' ? 'transparent' : '#222'} }</style>
      <script>${change}</script><main style="isolation:${trapped ? 'isolate' : 'auto'}"><h1>Harbour timetable</h1></main><div id="cover"></div>`);
  });
  await new Promise((done, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', done); });
  const run = (state) => new Promise((done, reject) => {
    const json = join(dir, `${state}.json`);
    const child = spawn(process.execPath, [script, `http://127.0.0.1:${server.address().port}/${state}`, '--tier', 'normal', '--json', json],
      { env: { ...process.env, PLAYWRIGHT: pathToFileURL(pkg).href } });
    let output = ''; child.stdout.on('data', d => output += d); child.stderr.on('data', d => output += d);
    child.once('error', reject); child.once('close', code => done({ code, output, perf: existsSync(json) ? JSON.parse(readFileSync(json, 'utf8')).perf : {} }));
  });
  try {
    const behind = await run('behind');
    assert.equal(behind.code, 0, behind.output);
    assert.ok(Number.isFinite(behind.perf.contentMs), behind.output);
    const clear = await run('clear');
    assert.equal(clear.code, 0, clear.output);
    assert.ok(clear.perf.contentMs < 1250, clear.output);
    const delayed = await run('delayed');
    assert.equal(delayed.code, 0, delayed.output);
    assert.ok(delayed.perf.contentMs >= 1250, delayed.output);
    for (const state of ['stuck', 'trapped']) {
      const stuck = await run(state);
      assert.equal(stuck.code, 1, stuck.output);
      assert.equal(stuck.perf.contentMs, null, stuck.output);
      assert.match(stuck.output, /OVER content ms\s+not reached/);
    }
  } finally { await new Promise(done => server.close(done)); rmSync(dir, { recursive: true, force: true }); }
});
