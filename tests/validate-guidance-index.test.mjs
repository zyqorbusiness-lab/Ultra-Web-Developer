import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// R-08: validate must not print a guide/index mismatch and pass anyway.
// The one allowed difference is prompt-api.md, verified byte-identical to
// the indexed language-model.md; anything else fails naming the ids.
test('validate passes and names the one verified guidance alias exactly once', () => {
  const out = execFileSync('node', ['tools/validate.mjs'], { encoding: 'utf8' });
  const aliasLines = out.split('\n').filter((l) => l.includes('byte-identical alias'));
  assert.equal(aliasLines.length, 1, out);
  assert.match(aliasLines[0], /215 guide files on disk, 214 in the search index/);
  const a = readFileSync('guidance/skills/modern-web-guidance/guides/built-in-ai/prompt-api.md', 'utf8');
  const b = readFileSync('guidance/skills/modern-web-guidance/guides/built-in-ai/language-model.md', 'utf8');
  assert.equal(a, b, 'the alias exception is only valid while the files are identical');
});
