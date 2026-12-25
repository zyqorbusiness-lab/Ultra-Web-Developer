// restProbe reads every control "at rest", so it clears focus first. The clear used to be unconditional, which threw on a
// page that focuses something without a blur() - an SVG shape - and lost the whole rest look. It is now guarded, and when
// focus cannot be cleared the reading says so instead of pretending the look was taken at rest. This proves the caveat is
// printed for an SVG focus, that a normal anchor focus prints nothing, and that neither page crashes the probe.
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

// The page focuses an SVG shape on load: it is an Element, it can hold focus with tabindex, and it has no blur().
const page = (focus) => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Focus at rest</title><style>
body{margin:0;background:#f4f1e8;color:#131c24;font:400 17px/1.5 system-ui,sans-serif}
main{padding:0 20px}
p{margin:24px 0;max-width:34ch}
a.more{display:inline-block;margin:20px 0 0;color:#1d4ed8}
svg{display:block;margin:12px 0;width:60px;height:60px}
</style></head><body>
<main><h1>Focus at rest</h1>
<a class="more" href="#more">Read the tide table</a>
<svg id="shape" tabindex="0" viewBox="0 0 10 10" aria-label="A shape"><circle cx="5" cy="5" r="4" fill="#1d4ed8"/></svg>
${Array.from({ length: 6 }, (_, i) => `<p>Filler paragraph ${i + 1}.</p>`).join('')}
</main>
<script>document.getElementById(${JSON.stringify(focus)}).focus();</script>
</body></html>`;

const run = (file, port) => new Promise((resolve) => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'fr-prof-'));
  const p = spawn(process.execPath, [TOOL, file, '--widths', '390', '--profile', out, '--quick', '--port', String(port)], { encoding: 'utf8' });
  let text = '';
  p.stdout.on('data', (d) => { text += d; });
  p.stderr.on('data', (d) => { text += d; });
  p.on('close', () => resolve(text));
});

const CAVEAT = /the rest look was taken with focus left in place/;

test('a focus the probe cannot clear is reported, not silently measured', { skip }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fr-fix-'));
  const write = (name, html) => { const f = path.join(dir, name); fs.writeFileSync(f, html); return f; };
  const svg = write('svg.html', page('shape'));
  const anchor = write('anchor.html', page('shape').replace('<svg id="shape"', '<a id="shape" href="#x">x</a><svg'));
  const [s, a] = await Promise.all([run(svg, 5341), run(anchor, 5342)]);
  assert.match(s, CAVEAT, 'an SVG focus has no blur(): the probe must say the rest look was taken with focus left in place');
  assert.match(s, /focus-visible/, 'the focus checks must still run: a caveat is not a crash');
  assert.doesNotMatch(a, CAVEAT, 'a focus the probe can clear must not print the caveat');
});
