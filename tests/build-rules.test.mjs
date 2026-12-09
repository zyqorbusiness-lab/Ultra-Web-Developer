import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const t = readFileSync(join(ROOT, 'BUILD-RULES.md'), 'utf8');
test('every skill path BUILD-RULES.md cites exists', () => {
  for (const m of t.matchAll(/`((?:skills|docs|tests)\/[A-Za-z0-9_./-]+)`/g)) assert.ok(existsSync(join(ROOT, m[1].replace(/\/$/, ''))), m[1]);
});
test('every "Seen in" site is one of the 10 kept SOTD folders', () => {
  const folders = new Set(['santioni-spirits','two26-studio','why-zero','era-residence','lama-lama','son-daven','floema','oryzo-ai','gq-ap-the-extraordinary-lab','the-renaissance-edition']);
  for (const m of t.matchAll(/Seen in: ([^.]*)\./g)) for (const item of m[1].split(/,\s*(?![^()]*\))/)) { const slug = item.trim().split(' ')[0]; assert.ok(folders.has(slug), 'unknown site: ' + slug); }
});
test('BUILD-RULES.md adds no numbers of its own and states the defensive-only rule', () => {
  const body = t.replace(/`[^`]*`/g, '').replace(/\[[^\]]*\]\([^)]*\)/g, '').replace(/^\d+\. /gm, '').replace(/\d+ (kept|older|Dec)|2024-2025|2026|9 Dec|8 Dec|10 kept|24 older/g, '');
  assert.doesNotMatch(body, /\b\d+(\.\d+)?\s?(px|rem|em|ms|s|vw|vh|%|:1|fps|kb|mb)\b/i);
  assert.match(t, /defensive only/);
});
