// tools/product-check.mjs checks a filled PRODUCT.md against the template's own section list,
// sentences and fill-in tokens: an unfilled template fails, a complete brief passes, links are
// not fill-in tokens, and a figure without a source warns.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const run = (target) => spawnSync(process.execPath, ['tools/product-check.mjs', target, '--json'], { encoding: 'utf8' });
const TEMPLATE = readFileSync('docs/templates/PRODUCT.md', 'utf8');
const HEADINGS = [...TEMPLATE.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
const BODY = 'Harbour Rowing Club rows every morning at six on the old quay.';
const filled = (overrides = {}) => '# PRODUCT.md: the brief\n\n' + HEADINGS.map((h) => `## ${h}\n\n${overrides[h] ?? BODY}\n`).join('\n');
const write = (text) => { const dir = mkdtempSync(join(tmpdir(), 'product-')); writeFileSync(join(dir, 'PRODUCT.md'), text); return join(dir, 'PRODUCT.md'); };

test('the template itself fails as unfinished (its own fill-in tokens remain)', () => {
  const r = run('docs/templates/PRODUCT.md');
  assert.equal(r.status, 1);
  const rules = new Set(JSON.parse(r.stdout).results.map((x) => x.rule));
  assert.ok(rules.has('product-placeholder'));
});

test('the template with its hints removed fails product-empty-section for every section', () => {
  const stripped = TEMPLATE.replace(/\[[^\]\n]{2,}\]/g, '');
  const r = run(write(stripped));
  assert.equal(r.status, 1);
  const empties = JSON.parse(r.stdout).results.filter((x) => x.rule === 'product-empty-section');
  assert.equal(empties.length, HEADINGS.length, `expected ${HEADINGS.length} empty sections, got ${empties.length}: ${JSON.stringify(empties)}`);
  assert.ok(!JSON.parse(r.stdout).results.some((x) => x.rule === 'product-placeholder'), 'no tokens left to flag');
});

test('a complete brief passes', () => {
  const dir = mkdtempSync(join(tmpdir(), 'product-ok-'));
  writeFileSync(join(dir, 'PRODUCT.md'), filled());
  const r = run(dir); // a folder resolves its own PRODUCT.md
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(JSON.parse(r.stdout).results, []);
});

test('missing and empty sections are FAILs with the section named', () => {
  const text = filled()
    .replace(/## Names\n\n[^\n]+\n/, '## Names\n\n\n') // emptied
    .replace(/## Offer\n\n[^\n]+\n/, ''); // removed
  const r = run(write(text));
  assert.equal(r.status, 1);
  const results = JSON.parse(r.stdout).results;
  assert.ok(results.some((x) => x.rule === 'product-missing-section' && x.detail.includes('Offer')));
  assert.ok(results.some((x) => x.rule === 'product-empty-section' && x.detail.includes('Names')));
});

test('a markdown link and "[sic]" are not fill-in tokens; a real leftover token fails with its line', () => {
  const r1 = run(write(filled({ Facts: 'Twelve boats, logged in the [fleet list](https://example.com/fleet).' })));
  assert.equal(r1.status, 0, JSON.stringify(JSON.parse(r1.stdout).results));
  const r2 = run(write(filled({ Voice: 'Warm and plain; "we row at down [sic]".' })));
  assert.equal(r2.status, 0, JSON.stringify(JSON.parse(r2.stdout).results));
  const r3 = run(write(filled({ Names: 'Harbour Rowing Club.\n[one per line]' })));
  assert.equal(r3.status, 1);
  assert.ok(JSON.parse(r3.stdout).results.some((x) => x.rule === 'product-placeholder' && /line \d+/.test(x.detail)));
});

test('a Facts figure with no source marker warns; one with a source does not', () => {
  const r1 = run(write(filled({ Facts: '- 12 boats in the fleet' })));
  assert.equal(r1.status, 0); // WARN only
  assert.ok(JSON.parse(r1.stdout).results.some((x) => x.rule === 'product-unsourced-figure' && x.sev === 'WARN'));
  const r2 = run(write(filled({ Facts: '- 12 boats in the fleet, per the 2025 fleet list' })));
  assert.equal(r2.status, 0);
  assert.deepEqual(JSON.parse(r2.stdout).results, []);
});

test('a missing file is a usage error', () => {
  const r = run('/tmp/no-such-product-file.md');
  assert.equal(r.status, 2);
});
