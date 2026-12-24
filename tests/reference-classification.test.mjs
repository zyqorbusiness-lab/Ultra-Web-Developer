// R-04: the reference-fidelity rule had no artifact and no check, so a builder could skip it silently. The checker is
// tools/reference-classification.mjs; these tests cover the two accepted shapes, every FAIL it must raise, and the named
// WARN that keeps the two showcases which shipped before the rule from being reddened.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { check, rowsOf, sectionOf, CALLS } from '../tools/reference-classification.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

const SUBSECTIONS = `# Build

## Reference classification

### santioni-spirits

| Element | Call | Reason |
| --- | --- | --- |
| Product on a flood of colour | taken | |
| Spec line under the product | adapted | six values in a mono ledger, the layout skill asks for real specs |
| Age gate | dropped | nothing on an ink page needs gating |

### floema

| Element | Call | Reason |
| --- | --- | --- |
| Giant type | taken | |
`;

const SINGLE_TABLE = `## Reference classification

| Reference | Element | Call | Reason |
| --- | --- | --- | --- |
| santioni-spirits | Product on a flood | taken | |
| floema | Giant type | adapted | the copy column needs the width |
`;

test('R-04: both accepted shapes parse into rows with their reference', () => {
  assert.deepEqual(CALLS, ['taken', 'adapted', 'dropped']);
  const a = rowsOf(sectionOf(SUBSECTIONS));
  assert.equal(a.length, 4);
  assert.equal(a[0].reference, 'santioni-spirits');
  assert.equal(a[0].call, 'taken');
  assert.match(a[1].reason, /mono ledger/);
  const b = rowsOf(sectionOf(SINGLE_TABLE));
  assert.equal(b.length, 2);
  assert.equal(b[1].reference, 'floema');
  assert.equal(b[1].call, 'adapted');
});

test("R-04: a clean classification passes, and the repo's own compliant build passes", () => {
  assert.deepEqual(check(SUBSECTIONS).fails, []);
  assert.deepEqual(check(SINGLE_TABLE).fails, []);
  const neel = readFileSync(join(ROOT, 'showcase/neel/REFERENCE-CLASSIFICATION.md'), 'utf8');
  const out = check(neel, { file: 'showcase/neel/REFERENCE-CLASSIFICATION.md' });
  assert.deepEqual(out.fails, []);
  assert.equal(out.references.length, 4, 'the four references are read from their subsections');
  assert.ok(out.rows.length >= 20, `expected the full table, got ${out.rows.length} rows`);
});

test('R-04: a call outside the three FAILs, and an adapted or dropped row with no reason FAILs', () => {
  const badCall = SUBSECTIONS.replace('| Age gate | dropped | nothing on an ink page needs gating |', '| Age gate | skipped | nothing needs gating |');
  assert.match(check(badCall).fails.join('\n'), /calls it "skipped"/);
  const noReason = SUBSECTIONS.replace('| Age gate | dropped | nothing on an ink page needs gating |', '| Age gate | dropped | |');
  assert.match(check(noReason).fails.join('\n'), /is dropped with no reason/);
  const noReasonAdapted = SUBSECTIONS.replace('| Spec line under the product | adapted | six values in a mono ledger, the layout skill asks for real specs |', '| Spec line under the product | adapted | |');
  assert.match(check(noReasonAdapted).fails.join('\n'), /is adapted with no reason/);
  assert.deepEqual(check(SUBSECTIONS).fails, [], 'a reason on every adapted and dropped row is enough');
});

test('R-04: a reference listed and never classified FAILs, and so does a section with no rows', () => {
  const listed = SUBSECTIONS + '\n## References\n\n- santioni-spirits\n- floema\n- two26-studio\n';
  assert.match(check(listed).fails.join('\n'), /two26-studio named as a reference with no classified row/);
  const empty = '# Build\n\n## Reference classification\n\nNothing classified yet.\n';
  assert.match(check(empty).fails.join('\n'), /heading and no table rows/);
});

test('R-04: a build with no classification gets a named WARN, never a FAIL', () => {
  const out = check('# Build\n\nNo classification here.\n', { file: 'showcase/humdinger/REFERENCE-CLASSIFICATION.md' });
  assert.deepEqual(out.fails, [], 'the two showcases that shipped before the rule are not reddened');
  assert.equal(out.warns.length, 1);
  assert.match(out.warns[0], /no reference classification found/);
  assert.match(out.warns[0], /humdinger/);
});
