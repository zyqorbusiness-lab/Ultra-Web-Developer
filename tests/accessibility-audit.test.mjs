// Accessibility audit round (19 Dec 2026): pins the gaps the audit found, each of which
// passed every existing check before this file existed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

test('marquee ships a reachable pause control, not hover-only (WCAG 2.2.2)', () => {
  const js = read('components/marquee/marquee.js');
  assert.match(js, /mq-pause/, 'pause button is created');
  assert.match(js, /Pause marquee movement/, 'button has an accessible name');
  assert.match(js, /!st\.paused/, 'paused state actually stops the auto movement');
  assert.match(js, /pauseBtn\?\.remove\(\)/, 'destroy removes the button');
  assert.match(read('components/marquee/marquee.css'), /\.mq-pause\{[^}]*min-height:44px/, 'target is at least 44px');
});

test('quote carousel play button does not contradict its own label', () => {
  const js = read('components/quote-carousel/quote-carousel.js');
  assert.doesNotMatch(js, /setAttribute\('aria-pressed'/, 'no pressed state fighting the Pause/Play label');
  assert.doesNotMatch(read('components/quote-carousel/index.html'), /qc-play" type="button" aria-pressed/, 'demo markup matches');
});

test('footer wordmark survives screen readers (role=img, letters hidden)', () => {
  const js = read('components/footer-wordmark/footer-wordmark.js');
  assert.match(js, /setAttribute\('role', 'img'\); mark\.setAttribute\('aria-label', word\)/);
});

test('split-text refuses to split around interactive content', () => {
  const js = read('components/split-text/split-text.js');
  assert.match(js, /querySelector\('a,button,input,select,textarea,\[tabindex\]'\)/);
  assert.match(js, /skipped: 'interactive-content'/);
});

test('skill asset pages keep lang, labels and the 12px label floor', () => {
  assert.match(read('skills/reference-to-video/kit/templates/ui_screen/chat.html'), /<html lang="en">/);
  assert.match(read('skills/taste-skill/assets/ui/_lab/selftest.html'), /<html lang="en">/);
  for (const p of ['skills/taste-skill/assets/effects/lab.html', 'skills/taste-skill/scripts/fx-lab.template.html']) {
    assert.match(read(p), /<label for="fx-seed">Seed<\/label><input id="fx-seed"/, `${p}: seed input is labelled`);
  }
  for (const p of [
    'skills/taste-skill/assets/components/fx-feature-card/component.css',
    'skills/taste-skill/assets/diagrams/diagram.css',
    'skills/taste-skill/assets/objects/photo-kit/demo.css',
    'skills/taste-skill/assets/ui/diff-review/fragment.css',
  ]) {
    assert.doesNotMatch(read(p), /font-size:\s*11(?:\.5)?px/, `${p}: nothing under the 12px floor`);
  }
  assert.match(read('skills/taste-skill/assets/components/base.css'), /\.cx-knock :focus-visible[^{]*\{[^}]*outline: 2px solid currentColor !important/, 'knock-out keeps the focus ring');
});

test('video skills carry the flash and caption floor', () => {
  for (const p of ['skills/video-editing-reels/SKILL.md', 'skills/reference-to-video/SKILL.md', 'skills/effectcraft-compositing/SKILL.md']) {
    assert.match(read(p), /3 flashes/, `${p}: flash limit stated`);
    assert.match(read(p), /4\.5:1/, `${p}: caption/text contrast stated`);
  }
});
