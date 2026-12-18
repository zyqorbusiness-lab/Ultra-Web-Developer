import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const r = readFileSync(join(ROOT, 'docs/ROADMAP.md'), 'utf8'), sh = readFileSync(join(ROOT, 'START-HERE.md'), 'utf8');
test('ROADMAP has the four status sections and START-HERE links it and carries a roadmap section', () => {
  for (const h of ['## Done', '## Next', '## Waiting for the owner', '## Not planned']) assert.ok(r.includes(h), h);
  assert.ok(sh.includes('(docs/ROADMAP.md)') && sh.includes('## Roadmap'));
});
test('ROADMAP keeps owner limits: no publish/PR/promotion without a separate yes, 10-site cap, defensive-only', () => {
  assert.match(r, /separate yes for each/); assert.match(r, /no 50, 100 or all/); assert.match(r, /Offensive security tools/);
  assert.doesNotMatch(r, /\b(Q[1-4] 20\d\d|by (January|February|March|April|May|June|July|August|September|October|November|December))\b/, 'no invented dates');
});
