// A tab stop under a fixed bar is a real accessibility failure: the keyboard user cannot see where they are. The check
// used to ask that with elementFromPoint, which cannot see a pointer-events:none overlay, so a scrim or a fading bar
// laid over a link read as clear. The probe now finds a fixed or sticky part by geometry and asks whether it paints
// above the control. This proves the direction that used to pass wrongly, the direction that always worked, and the
// negative control: a bar below the link does not hide it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { homedir } from 'node:os';

const ROOT = path.resolve(import.meta.dirname, '..');
const TOOL = path.join(ROOT, 'skills', 'taste-skill', 'scripts', 'consistency.mjs');
const hasChromium = (() => { try { return fs.readdirSync(path.join(homedir(), '.cache', 'ms-playwright')).some((d) => d.startsWith('chromium')); } catch { return false; } })();
const hasHarnessPlaywright = fs.existsSync(path.join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright-core'));
const skip = hasChromium && hasHarnessPlaywright ? false : 'needs playwright in skills/qa-harness (npm ci) and chromium (npx playwright install chromium)';

// The link and the bar overlap in the first viewport.
const page = (barCss, linkCss = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Link under the bar</title><style>
body{margin:0;background:#f4f1e8;color:#131c24;font:400 17px/1.5 system-ui,sans-serif}
main{padding:0 20px}
p{margin:24px 0;max-width:34ch}
a.more{display:inline-block;margin:20px 0 0;${linkCss}}
.bar{position:fixed;inset:0 0 auto;height:150px;background:#131c24;${barCss}}
</style></head><body>
<div class="bar" aria-hidden="true"></div>
<main><a class="more" href="#more">Read the tide table</a>${Array.from({ length: 8 }, (_, i) => `<p>Filler paragraph ${i + 1}.</p>`).join('')}</main>
</body></html>`;

const run = (file, port) => new Promise((resolve) => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-prof-'));
  const p = spawn(process.execPath, [TOOL, file, '--widths', '390', '--profile', out, '--quick', '--port', String(port)], { encoding: 'utf8' });
  let text = '';
  p.stdout.on('data', (d) => { text += d; });
  p.stderr.on('data', (d) => { text += d; });
  p.on('close', () => resolve(text));
});

test('a tab stop under a fixed bar is caught with and without pointer events', { skip }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fc-fix-'));
  const write = (name, html) => { const f = path.join(dir, name); fs.writeFileSync(f, html); return f; };
  const auto = write('auto.html', page('z-index:5;pointer-events:auto'));
  const none = write('none.html', page('z-index:5;pointer-events:none'));
  const under = write('under.html', page('z-index:1;pointer-events:none', 'position:relative;z-index:9'));
  const [a, n, u] = await Promise.all([run(auto, 5321), run(none, 5322), run(under, 5323)]);
  const hidden = /under .*: a keyboard user cannot see where they are/;
  assert.match(a, hidden, 'a bar over a tab stop with pointer events must be reported');
  assert.match(n, hidden, 'the same bar with pointer-events none must be reported too: a hit test cannot see it (C288)');
  assert.match(u, /PASS focus-hidden/, 'the control must be measured and pass');
  assert.doesNotMatch(u, hidden, 'a bar underneath the focused link does not cover it');
});
