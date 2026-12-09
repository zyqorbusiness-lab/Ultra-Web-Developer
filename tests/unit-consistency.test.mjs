import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const vendorSize = readFileSync(join(ROOT, 'skills/performance-desktop-max-and-mobile/scripts/vendor-size.mjs'), 'utf8');
const tiers = readFileSync(join(ROOT, 'skills/premium-tiers-normal-advanced-premium/SKILL.md'), 'utf8');

test('the tiers skill never quotes a gzip level other than the one vendor-size.mjs computes', () => {
  const m = vendorSize.match(/level: (\d)/);
  assert.ok(m, 'vendor-size.mjs gzip level not found');
  const level = m[1];
  assert.ok(tiers.includes(`gzip level ${level}`), `tiers skill must state gzip level ${level}`);
  for (const other of ['6', '9'].filter((l) => l !== level)) {
    assert.ok(!tiers.includes(`gzip -${other}`), `tiers skill still says gzip -${other}`);
  }
});
