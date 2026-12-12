// The narrow pass asks whether a fixed bar covers text at the top of the page. It used to ask that with
// elementFromPoint, which cannot see a pointer-events:none overlay: the same page with one CSS property changed read
// clean, so a decorative scrim or a fading bar laid over a headline was invisible to the check. It now compares paint
// order instead. This proves both directions plus the control that must not fire: a bar over the words with pointer
// events, the same bar without them, and a bar that paints under the words.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const ROOT = path.resolve(import.meta.dirname, '..');
const TOOL = path.join(ROOT, 'skills', 'taste-skill', 'scripts', 'consistency.mjs');
const hasChromium = (() => { try { return fs.readdirSync(path.join(homedir(), '.cache', 'ms-playwright')).some((d) => d.startsWith('chromium')); } catch { return false; } })();
const hasHarnessPlaywright = fs.existsSync(path.join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright-core'));
const skip = hasChromium && hasHarnessPlaywright ? false : 'needs playwright in skills/qa-harness (npm ci) and chromium (npx playwright install chromium)';

const page = (barCss, mainCss = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Bar over the headline</title><style>
body{margin:0;background:#f4f1e8;color:#131c24;font:400 17px/1.5 system-ui,sans-serif}
.bar{position:fixed;inset:0 0 auto;height:56px;background:#131c24;${barCss}}
main{padding:0 20px;${mainCss}}
h1{font-size:44px;line-height:1;margin:0;padding-top:8px;max-width:16ch}
p{margin:28px 0;max-width:34ch}
</style></head><body><div class="bar" aria-hidden="true"></div>
<main><h1>The water across the room</h1>${Array.from({ length: 12 }, (_, i) => `<p>Filler paragraph ${i + 1}.</p>`).join('')}
</main></body></html>`;

const run = (file, port) => new Promise((resolve) => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'po-prof-'));
  const p = spawn(process.execPath, [TOOL, file, '--widths', '390', '--profile', out, '--quick', '--port', String(port)], { encoding: 'utf8' });
  let text = '';
  p.stdout.on('data', (d) => { text += d; });
  p.stderr.on('data', (d) => { text += d; });
  p.on('close', () => resolve(text));
});

test('a fixed bar over the words is caught with and without pointer events, and not when it paints under them', { skip }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'po-fix-'));
  const write = (name, html) => { const f = path.join(dir, name); fs.writeFileSync(f, html); return f; };
  const auto = write('auto.html', page('z-index:5;pointer-events:auto'));
  const none = write('none.html', page('z-index:5;pointer-events:none'));
  const above = write('above.html', page('z-index:2', 'position:relative;z-index:9'));
  const [a, n, b] = await Promise.all([run(auto, 5311), run(none, 5312), run(above, 5313)]);
  const covers = /the fixed bar covers "The water across the room"/;
  assert.match(a, covers, 'a bar over the words with pointer events must be reported');
  assert.match(n, covers, 'the same bar with pointer-events none must be reported too: a hit test cannot see it (C281)');
  assert.match(b, /PASS collide/, 'a bar that paints under the words must not be reported');
});
