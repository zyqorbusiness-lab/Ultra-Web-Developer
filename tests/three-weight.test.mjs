// C259: the three.js weight is quoted in two skills; every figure must match the vendored files within 1 KB.
// Measured once: vendor-size.mjs (gzip -6, decimal KB) over vendor/three/three.module.min.js + three.core.min.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const gz = (p) => gzipSync(readFileSync(join(ROOT, p)), { level: 6 }).length;

const raw = readFileSync(join(ROOT, 'vendor/three/three.module.min.js')).length + readFileSync(join(ROOT, 'vendor/three/three.core.min.js')).length;
const total = gz('vendor/three/three.module.min.js') + gz('vendor/three/three.core.min.js');
const KB = total / 1000;
const perf = read('skills/performance-desktop-max-and-mobile/SKILL.md');
const tiers = read('skills/premium-tiers-normal-advanced-premium/SKILL.md');
const near = (n, label) => assert.ok(Math.abs(n - KB) <= 1, `${label}: quoted ${n} KB vs measured ${KB.toFixed(1)} KB`);

test('every quoted three.js gzip figure matches the vendored files within 1 KB', () => {
  near(Number(perf.match(/(\d+) KB gzip for nothing/)[1]), 'performance "for nothing" row');
  const table = tiers.match(/three\.module\.min\.js` \+ `three\.core\.min\.js` \(r187[^)]*\) \| (\d+) KB \| (\d+) KB \|/);
  assert.ok(table, 'tiers three row not found');
  near(Number(table[2]), 'tiers table gzip column');
  assert.ok(Math.abs(Number(table[1]) - raw / 1000) <= 1, `tiers minified column: quoted ${table[1]} KB vs raw ${(raw / 1000).toFixed(1)} KB`);
  const prose = tiers.match(/three\.js alone is (\d+) KB, about ([\d.]+) times the budget/);
  assert.ok(prose, 'tiers prose not found');
  near(Number(prose[1]), 'tiers prose');
  const ratio = Math.round((total / 80000) * 10) / 10;   // NORMAL JS budget 80 KB
  assert.equal(Number(prose[2]), ratio, `"about X times the budget": quoted ${prose[2]} vs measured ${ratio}`);
});
