// The contrast check read the text colour and ignored the CSS opacity property, so rgba(35,58,53,.7) failed at 4.28:1
// while rgb(35,58,53) with opacity:.7 - the same painted pixels - produced no finding at all. A page could ship
// sub-threshold text by writing opacity instead of a colour. The check now multiplies the element's opacity with every
// ancestor's into the blend, so both spellings get the same verdict.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

const ROOT = path.resolve(import.meta.dirname, '..');
const TOOL = path.join(ROOT, 'skills', 'accessibility-and-reduced-motion', 'scripts', 'a11y-check.mjs');
const hasChromium = (() => { try { return fs.readdirSync(path.join(homedir(), '.cache', 'ms-playwright')).some((d) => d.startsWith('chromium')); } catch { return false; } })();
const hasHarnessPlaywright = fs.existsSync(path.join(ROOT, 'skills', 'qa-harness', 'node_modules', 'playwright-core'));
const skip = hasChromium && hasHarnessPlaywright ? false : 'needs playwright in skills/qa-harness (npm ci) and chromium (npx playwright install chromium)';

const site = (body, css = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Opacity contrast</title><style>
body{margin:0;background:#EAE3D6;color:#233A35;font:400 17px/1.5 system-ui,sans-serif;padding:24px}
p{margin:0 0 18px}
${css}
</style></head><body><main><h1>Opacity and contrast</h1>${body}</main></body></html>`;

const check = (html) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'a11y-op-'));
  fs.writeFileSync(path.join(d, 'index.html'), html);
  const r = spawnSync(process.execPath, [TOOL, d], { encoding: 'utf8', timeout: 120000 });
  return (r.stdout || '') + (r.stderr || '');
};

test('a colour with alpha and the same colour at the same opacity get the same verdict', { skip }, () => {
  const rgba = check(site('<p class="a">A label written as rgba</p>', '.a{color:rgba(35,58,53,.7)}'));
  const op = check(site('<p class="b">A label written with opacity</p>', '.b{color:rgb(35,58,53);opacity:.7}'));
  const opAncestor = check(site('<div class="c"><p>An ancestor carries the opacity</p></div>', '.c{opacity:.7}'));
  assert.match(rgba, /4\.\d\d:1 < 4\.5/, 'rgba at .7 must fail: ' + rgba.slice(0, 400));
  assert.match(op, /< 4\.5/, 'the same colour at opacity .7 must fail too: ' + op.slice(0, 400));
  assert.match(opAncestor, /< 4\.5/, 'opacity on an ancestor must count: ' + opAncestor.slice(0, 400));
  const clean = check(site('<p class="d">Full strength ink</p>', '.d{color:rgb(35,58,53)}'));
  assert.doesNotMatch(clean, /< 4\.5/, 'full-strength ink must pass: ' + clean.slice(0, 400));
});
