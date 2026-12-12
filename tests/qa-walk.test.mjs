// The harness walks a page in stops and probes overflow at each one. It used to move by subtracting its own
// intended delta without reading scrollY back, so a page that would not follow the wheel was probed at the wrong
// offset while the report still said the walk was complete. Each stop now reads where it landed, records a miss
// when it is more than 8 px off, and warns. This proves both directions on real pages.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { homedir } from 'node:os';

const ROOT = path.resolve(import.meta.dirname, '..');
const QA = path.join(ROOT, 'skills', 'qa-harness', 'qa.mjs');
const hasChromium = (() => { try { return fs.readdirSync(path.join(homedir(), '.cache', 'ms-playwright')).some((d) => d.startsWith('chromium')); } catch { return false; } })();
// The harness imports playwright-core from its own node_modules. A fresh clone has neither until npm ci runs, and
// the browser cache lives in the home folder, so the browser check alone passed in a clone and both tests then
// failed on a missing module instead of skipping - which read as a regression in whatever the clone contained.
const hasHarnessPlaywright = fs.existsSync(path.join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright-core'));
const skip = hasChromium && hasHarnessPlaywright ? false : 'needs playwright in skills/qa-harness (npm ci) and chromium (npx playwright install chromium)';

function run(site) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-walk-'));
  const r = spawnSync(process.execPath, [QA, site, '--profiles', 'desktop', '--max-steps', '3', '--shots', '1', '--wait', '400', '--step-wait', '400', '--out', out], { encoding: 'utf8', timeout: 120000 });
  const json = path.join(out, 'results.json');
  assert.ok(fs.existsSync(json), `no results.json; harness said: ${(r.stdout || '') + (r.stderr || '')}`);
  return JSON.parse(fs.readFileSync(json, 'utf8'));
}
const run0 = (res) => Object.values(res.pages[0].runs)[0];

test('the scroll walk reaches every stop on a tall page', { skip }, () => {
  const site = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-tall-'));
  fs.writeFileSync(path.join(site, 'index.html'), `<!doctype html><html><head><title>tall</title></head>
<body style="margin:0"><div style="height:9000px;background:linear-gradient(#fff,#000)"></div></body></html>`);
  const r = run0(run(site));
  assert.ok(r.steps >= 3, 'the walk ran its stops');
  assert.deepEqual(r.walkMiss, [], 'every stop was reached');
});

test('a page that will not scroll is reported instead of being called walked', { skip }, () => {
  const site = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-stuck-'));
  fs.writeFileSync(path.join(site, 'index.html'), `<!doctype html><html><head><title>stuck</title>
<style>html{overflow:hidden}.tall{height:9000px}</style></head>
<body><div class="tall"></div></body></html>`);
  const r = run0(run(site));
  assert.ok(r.steps >= 1, 'the walk still tried its stops');
  assert.ok(r.walkMiss.length >= 1, 'a stop it could not reach is recorded as a miss');
  assert.ok(r.warnings.some((w) => /scroll walk stopped short/.test(w)), 'and the run carries a warning about it');
});
