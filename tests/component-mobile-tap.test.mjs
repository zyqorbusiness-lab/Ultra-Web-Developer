import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const css = (p) => readFileSync(join(ROOT, p), 'utf8');
// Measured 2026-12-19 in headless Chromium at 320/360/390px, touch emulation, all 20 component demos:
// zero horizontal overflow, but these targets were under the 44px touch floor - shared chrome footer
// links 15px tall, copy button 34px, top bar 40px, footer-wordmark links 33px, mega-menu logo 28px,
// magnetic-button small variant 40px. The fixes live behind (pointer:coarse) so mouse layouts do not move.
test('shared demo chrome gives coarse pointers 44px targets and 16px form fields', () => {
  const s = css('components/_shared/base.css');
  const coarse = s.slice(s.indexOf('@media (pointer:coarse)'));
  assert.match(coarse, /\.cx-top a\{min-height:44px\}/);
  assert.match(coarse, /\.cx-code \.cx-copy\{min-height:44px/);
  assert.match(coarse, /\.cx-foot a\{[^}]*min-height:44px/);
  assert.match(coarse, /input,select,textarea\{font-size:16px\}/);
});
test('component links and small buttons reach 44px on coarse pointers', () => {
  assert.match(css('components/footer-wordmark/footer-wordmark.css'), /@media \(pointer:coarse\)\{\.fw li a,\.fw-base a\{[^}]*min-height:44px/);
  assert.match(css('components/footer-wordmark/footer-wordmark.css'), /\.fw-up\{min-height:44px\}/);
  assert.match(css('components/mega-menu/mega-menu.css'), /@media \(pointer:coarse\)\{\.mm-logo\{min-height:44px\}\}/);
  assert.match(css('components/magnetic-button/magnetic-button.css'), /@media \(pointer:coarse\)\{\.mb\.mb--small\{min-height:44px\}\}/);
});
