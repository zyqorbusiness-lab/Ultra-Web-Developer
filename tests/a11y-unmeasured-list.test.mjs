// C313: the contrast check reported text it could not measure as a bare count - "9 text blocks sit on images, glass or
// media: check those by eye" - and a person told to check them by eye had a number and nothing to check. The element is
// in hand at every continue, so the detail is free. This asserts the list, from the reader's side: the text, where it is,
// and why it could not be measured, with the count still printed so the size of the unmeasured part stays visible.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { homedir } from 'node:os';

const ROOT = path.resolve(import.meta.dirname, '..');
const TOOL = path.join(ROOT, 'skills', 'accessibility-and-reduced-motion', 'scripts', 'a11y-check.mjs');
const hasChromium = (() => { try { return fs.readdirSync(path.join(homedir(), '.cache', 'ms-playwright')).some((d) => d.startsWith('chromium')); } catch { return false; } })();
const hasHarnessPlaywright = fs.existsSync(path.join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright-core'));
const skip = hasChromium && hasHarnessPlaywright ? false : 'needs playwright in skills/qa-harness (npm ci) and chromium (npx playwright install chromium)';

const page = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Unmeasured</title><style>
body{margin:0;background:#EAE3D6;color:#233A35;font:400 17px/1.5 system-ui,sans-serif;padding:24px}
.hero{height:120px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Crect width='8' height='8' fill='%23333'/%3E%3C/svg%3E")}
</style></head><body><main><h1>Unmeasured list</h1>
<div class="hero"><p class="over-media">Label over a picture</p></div>
<p>Plain text on a known background</p></main></body></html>`;

test('text that could not be measured is named, not just counted', { skip }, () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'a11y-unmeasured-'));
  fs.writeFileSync(path.join(d, 'index.html'), page);
  const r = spawnSync(process.execPath, [TOOL, d], { encoding: 'utf8', timeout: 120000 });
  const out = (r.stdout || '') + (r.stderr || '');
  assert.match(out, /text blocks sit on images, glass or media/, 'the count is still printed: ' + out.slice(0, 600));
  assert.match(out, /unmeasured .*"Label over a picture" - .+/, 'the unmeasured text is named with its reason: ' + out.slice(0, 900));
  assert.match(out, /unmeasured .*over-media/, 'and the selector locates it: ' + out.slice(0, 900));
  assert.doesNotMatch(out, /unmeasured [^\n]*"Plain text on a known background"/, 'text that was measured must not be listed');
});
