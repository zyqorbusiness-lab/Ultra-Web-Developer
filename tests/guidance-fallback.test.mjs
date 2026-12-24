// R-08: the upstream search index (gen/guides.json) does not list every guide on disk, and the vendored files stay
// unmodified, so tools/guidance.mjs appends the missing guide to a search that would otherwise miss it. These tests
// exercise the fallback in process; the CLI itself is not spawned here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { indexGaps, matchesGap, withFallback } from '../tools/guidance-fallback.mjs';

test('R-08: the on-disk guides the upstream index never listed are found from the files', () => {
  const gaps = indexGaps();
  const ids = gaps.map((g) => g.id);
  assert.ok(ids.includes('prompt-api'), `prompt-api is the known gap, found: ${ids.join(', ')}`);
  const gap = gaps.find((g) => g.id === 'prompt-api');
  assert.equal(gap.title, 'Language Model');
  assert.match(gap.description, /Prompt API/);
  assert.match(gap.path, /built-in-ai\/prompt-api\.md$/);
});

test('R-08: a query matches a gap guide on its id, title or description, whole words only', () => {
  const gap = { id: 'prompt-api', title: 'Language Model', description: 'The Prompt API runs inference in the browser.' };
  assert.equal(matchesGap(gap, 'prompt api'), true);
  assert.equal(matchesGap(gap, 'language model'), true);
  assert.equal(matchesGap(gap, 'api'), true, 'a three-letter word is matched whole, and API is there');
  assert.equal(matchesGap(gap, 'capital'), false, 'a short word inside a longer one is not a match');
  assert.equal(matchesGap(gap, 'streaming video'), false);
  assert.equal(matchesGap(gap, ''), false);
});

test('R-08: the fallback appends the missing guide and never repeats a result the search already returned', () => {
  const gaps = indexGaps();
  const already = [{ id: 'prompt-api', description: 'from the index' }];
  assert.equal(withFallback(already, gaps, 'prompt api').filter((r) => r.id === 'prompt-api').length, 1,
    'a result the index already returns is not duplicated');
  const merged = withFallback([{ id: 'language-model', description: 'x' }], gaps, 'prompt api');
  const added = merged.find((r) => r.id === 'prompt-api');
  assert.ok(added, 'the guide the index never listed is in the results');
  assert.match(added.source, /not in the upstream index/);
  assert.equal(merged[merged.length - 1].id, 'prompt-api', 'appended, so the ranked results keep their order');
});

test('R-08: a query that matches no gap guide adds nothing', () => {
  const merged = withFallback([{ id: 'webmcp', description: 'x' }], indexGaps(), 'quantum chromodynamics');
  assert.equal(merged.length, 1);
});
