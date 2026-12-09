import test from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';

test('repo-gate and ship-gate warn (not fail) when core.hooksPath is not .githooks', () => {
  for (const f of ['tools/repo-gate.mjs', 'tools/ship-gate.mjs']) {
    const s = readFileSync(f, 'utf8');
    assert.match(s, /core\.hooksPath/, f + ': checks core.hooksPath');
    assert.match(s, /WARN core\.hooksPath/, f + ': prints a WARN, gate still passes');
    assert.match(s, /npm run hooks/, f + ': prints the one-line fix');
    assert.match(s, /CI is the real gate/, f + ': says CI is the real gate');
  }
});

test('repo-gate runs the CHANGELOG claim check and fails on its non-zero exit', () => {
  const s = readFileSync('tools/repo-gate.mjs', 'utf8');
  assert.match(s, /tools\/changelog-claim\.mjs/);
});
test('no skill body carries private project codes (N004-style)', () => {
  const s = readFileSync('skills/threejs-3d-premium/SKILL.md', 'utf8');
  assert.doesNotMatch(s, /N00\d/);
});
