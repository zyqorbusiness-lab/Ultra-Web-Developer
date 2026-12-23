// A661: a gradient-filled heading is transparent text by construction, and the contrast check called that "transparent
// text fill: nothing to measure" and moved on - so the one browser check that could see a gradient-filled block said
// nothing about it. The photo case keeps its old wording, because there is no honest number for a background the checker
// cannot resolve; the case where the background does resolve is now reported as unresolved, with the reason.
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
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Fills</title><style>
body{margin:0;background:#EAE3D6;color:#233A35;font:400 17px/1.5 system-ui,sans-serif;padding:24px}
.grad{background:linear-gradient(90deg,#f6d365,#fda085);-webkit-background-clip:text;background-clip:text;color:transparent}
.photo{height:120px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Crect width='8' height='8' fill='%23333'/%3E%3C/svg%3E")}
.photo .clip{background:linear-gradient(90deg,#fff,#000);-webkit-background-clip:text;background-clip:text;color:transparent}
</style></head><body><main><h1>Fills</h1>
<h2 class="grad">Gradient filled heading</h2>
<div class="photo"><p class="clip">Clipped text over a picture</p></div>
<p>Plain text on a known background</p></main></body></html>`;

test('a transparent fill over a resolved background is unresolved, not nothing to measure', { skip }, () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'a11y-fills-'));
  fs.writeFileSync(path.join(d, 'index.html'), page);
  const r = spawnSync(process.execPath, [TOOL, d], { encoding: 'utf8', timeout: 120000 });
  const out = (r.stdout || '') + (r.stderr || '');
  assert.doesNotMatch(out, /transparent text fill: nothing to measure/, 'the old wording is gone: ' + out.slice(0, 800));
  assert.match(out, /text blocks have a transparent fill \(gradient or clipped text\) over a background that resolves: unresolved/,
    'the resolved-background case is reported as unresolved: ' + out.slice(0, 900));
  assert.match(out, /unmeasured [^\n]*"Gradient filled heading" - transparent text fill over a background that resolves: .*unresolved, not clean/,
    'and the block is named with that reason: ' + out.slice(0, 1200));
  assert.match(out, /transparent text fill over an image, glass or media: unresolved/, 'the photo case keeps its own wording: ' + out.slice(0, 1200));
  assert.doesNotMatch(out, /unmeasured [^\n]*"Plain text on a known background"/, 'an opaque fill is measured, not listed');
  assert.match(out, /text blocks? to check by eye/, 'and the count still reaches the verdict line, so a PASS cannot hide it');
});
