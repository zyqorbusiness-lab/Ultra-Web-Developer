import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SKILL = join(ROOT, 'skills/colour-systems/SKILL.md');
const PALETTE = join(ROOT, 'skills/colour-systems/scripts/palette.mjs');

// Section 5's worked-palette table claims every row passes palette.mjs --check. Extract the rows
// (name, canvas, ink, accent cell) and run the real checker on each (Cashmere lists two accents).
function rows() {
  const t = readFileSync(SKILL, 'utf8');
  const sec = t.split('## 5. Worked palettes')[1].split('\n## ')[0];
  const out = [];
  for (const line of sec.split('\n')) {
    if (!line.startsWith('|') || /^---|^ ?Name/.test(line.slice(1).trim())) continue;
    const cells = line.split('|').slice(1, -1).map((c) => c.trim());
    if (cells.length < 4) continue;
    const hex = (s) => (s.match(/#[0-9A-Fa-f]{6}\b/g) || []);
    const canvas = hex(cells[1]), ink = hex(cells[2]), accents = hex(cells[3]);
    if (!canvas.length || !ink.length || !accents.length) continue;
    for (const a of accents) out.push({ name: cells[0], combo: `${canvas[0]},${ink[0]},${a}` });
  }
  return out;
}

test('section 5 table parses to 8+ named palettes', () => {
  assert.ok(rows().length >= 8, `parsed ${rows().length}`);
});

test('every worked palette in the SKILL.md section 5 table passes palette.mjs --check', () => {
  for (const { name, combo } of rows()) {
    const r = spawnSync('node', [PALETTE, '--check', combo], { encoding: 'utf8' });
    assert.equal(r.status, 0, `${name} (${combo}): ${r.stdout} ${r.stderr}`);
  }
});
