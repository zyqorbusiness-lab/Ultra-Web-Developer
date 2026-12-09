import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = readFileSync(join(ROOT, 'skills', 'micro-interactions-and-cursor', 'SKILL.md'), 'utf8');

test('every components/<name> link in the skill points to an existing component folder', () => {
  const links = [...SKILL.matchAll(/tree\/main\/components\/([\w-]+)/g)].map((m) => m[1]);
  assert.ok(links.length >= 2, 'expected component links in the skill');
  for (const name of links) {
    assert.ok(statSync(join(ROOT, 'components', name)).isDirectory(), `components/${name} linked but missing`);
  }
});

test('the description does not type a component count (counts drift; folders are the truth)', () => {
  const desc = SKILL.match(/^description: (.*)$/m)[1];
  assert.ok(!/\d+ components/.test(desc), `typed component count in description: ${desc}`);
});

test('the tilt snippet resets the transform on pointerleave, as the text and example promise', () => {
  const tilt = SKILL.match(/```js\ndocument\.querySelectorAll\('\.lit'\)[\s\S]*?```/);
  assert.ok(tilt, 'tilt snippet not found');
  assert.ok(tilt[0].includes("addEventListener('pointerleave'"), 'tilt snippet has no pointerleave reset');
});

test('no leftover citation markers like (X15) in the skill text', () => {
  assert.ok(!/\(X\d+\)/.test(SKILL), 'found an (X<n>) citation marker');
});

test('the quoted synth-click loudness is computed from the code, not typed (C257)', () => {
  const click = SKILL.match(/function click\(\) \{[\s\S]*?\}/);
  assert.ok(click, 'synth click code not found');
  const gains = [...click[0].matchAll(/g\.gain\.exponentialRampToValueAtTime\(([\d.]+)/g)].map((m) => Number(m[1]));
  const peakDbfs = 20 * Math.log10(Math.max(...gains));
  assert.ok(peakDbfs <= -18, `peak ${peakDbfs.toFixed(1)} dBFS exceeds the -18 dBFS ceiling the text promises`);
  assert.ok(SKILL.includes(`near ${Math.round(peakDbfs)}`), `text says near -24, code computes ${peakDbfs.toFixed(1)} dBFS`);
});
