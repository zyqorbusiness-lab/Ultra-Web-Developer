import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const A11Y = join(ROOT, 'skills/accessibility-and-reduced-motion/scripts/a11y-check.mjs');
const page = (body, css = '') => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>t</title><style>body{margin:0;background:#F3EDE1;font:16px/1.4 sans-serif}${css}</style></head><body><main>${body}</main></body></html>`;
const run = (html) => { const d = mkdtempSync(join(tmpdir(), 'a11y-')); mkdirSync(join(d, 'x'), { recursive: true }); writeFileSync(join(d, 'index.html'), html); const r = spawnSync(process.execPath, [A11Y, d], { encoding: 'utf8' }); if (/Playwright not found/.test(r.stderr + r.stdout)) return null; return r; };

test('a pressed pill painted as a positioned sibling behind the label is the background, not the page surface (C265)', (t) => {
  // one page, three cases, one checker run: covered (must not fail), bare (must fail), offset pill (must fail)
  const html = page(
    '<h1>Pill</h1>' +
    '<div class="seg"><span class="ind" aria-hidden="true"></span><button aria-pressed="true">Simple</button></div>' +
    '<div class="seg2"><button aria-pressed="true">Bare</button></div>' +
    '<div class="seg3"><span class="ind" aria-hidden="true"></span><button aria-pressed="true">Offset</button></div>' +
    // text over a positioned photo: the background is unknown, never the page paper
    '<header class="hero"><img src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22200%22%3E%3Crect width=%22400%22 height=%22200%22 fill=%22%23223%22/%3E%3C/svg%3E" alt=""><p class="over">Text over a photograph</p></header>',
    '.seg,.seg2,.seg3{position:relative;display:block;padding:4px;background:#EBE5D8;margin:8px 0}' +
    '.seg .ind{position:absolute;top:4px;bottom:4px;left:4px;width:calc(100% - 8px);border-radius:999px;background:#17423C}' +
    '.seg3 .ind{position:absolute;top:4px;bottom:4px;left:70%;width:30px;border-radius:999px;background:#17423C}' +
    'button{position:relative;z-index:1;min-height:44px;padding:0 20px;border:0;background:none;color:#F3EDE1;font:inherit}' +
    '.hero{position:relative;min-height:200px;display:grid;align-items:end;color:#F3EDE1}' +
    '.hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
    '.hero .over{position:relative;z-index:1;margin:0;padding:12px}'
  );
  const r = run(html);
  if (!r) { t.skip('Playwright not available here'); return; }
  assert.doesNotMatch(r.stdout, /FAIL contrast: [\d.]+:1 < 4.5 "Simple"/, r.stdout);
  assert.match(r.stdout, /FAIL contrast: [\d.]+:1 < 4.5 "Bare"/, r.stdout);
  assert.match(r.stdout, /FAIL contrast: [\d.]+:1 < 4.5 "Offset"/, r.stdout);
  // a photo behind the text is reported as unknown, not measured against the page paper
  assert.doesNotMatch(r.stdout, /FAIL contrast: [\d.]+:1 < 4.5 "Text over a photograph"/, r.stdout);
  assert.match(r.stdout, /warn contrast: 1 text blocks sit on images, glass or media/, r.stdout);
  // and the count is printed in the verdict, so a PASS cannot hide an unknown background
  assert.match(r.stdout, /VERDICT: [^\n]*to check by eye/, r.stdout);
});
