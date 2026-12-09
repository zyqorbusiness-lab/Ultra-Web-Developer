import test from 'node:test';
import assert from 'node:assert';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { indexGap, buildVendored } = await import(fileURLToPath(new URL('../tools/update-guidance.mjs', import.meta.url)));

function dest(guides, indexedIds) {
  const d = mkdtempSync(join(tmpdir(), 'ug-'));
  const base = join(d, 'skills/modern-web-guidance');
  mkdirSync(join(base, 'gen'), { recursive: true });
  writeFileSync(join(base, 'gen/guides.json'), JSON.stringify(indexedIds.map((id) => ({ id }))));
  for (const rel of guides) {
    mkdirSync(join(base, 'guides', rel.split('/')[0]), { recursive: true });
    writeFileSync(join(base, 'guides', rel), '# guide\n');
  }
  return d;
}

test('indexGap names the on-disk guide missing from the index', () => {
  const d = dest(['css/a.md', 'forms/b.md'], ['a']);
  assert.deepEqual(indexGap(d), ['forms/b.md']);
});

test('buildVendored records the gap, and omits the key when the index is complete', () => {
  const withGap = buildVendored({ npmVersion: '1.0.0', build: 'b', tgz: 'x.tgz', gap: ['forms/b.md'] });
  assert.match(withGap.known_upstream_index_gap || '', /forms\/b\.md/);
  const complete = buildVendored({ npmVersion: '1.0.0', build: 'b', tgz: 'x.tgz', gap: indexGap(dest(['css/a.md'], ['a'])) });
  assert.equal('known_upstream_index_gap' in complete, false);
});
