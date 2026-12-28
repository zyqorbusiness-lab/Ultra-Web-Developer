// R-04: the reference-fidelity rule had no artifact and no check, so a builder could skip it silently. The checker is
// tools/reference-classification.mjs; these tests cover the two accepted shapes, every FAIL it must raise, and the named
// WARN that keeps the two showcases which shipped before the rule from being reddened.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { check, rowsOf, sectionOf, CALLS, FILENAME } from '../tools/reference-classification.mjs';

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

test('R-388: a build with no classification FAILs, because the grandfathering is a flag at the call site now', () => {
  const out = check('# Build\n\nNo classification here.', { file: 'showcase/humdinger/REFERENCE-CLASSIFICATION.md' });
  assert.match(out.fails.join('\n'), /no "## Reference classification" section/, 'a file that says nothing is a classification never written');
  assert.deepEqual(out.warns, [], 'there is no WARN left for a checker to clear the rule with');
});

// The command-line half: an empty file, a file of prose and no file at all are three different zeros, and only the stated
// exception may pass. This is the case the court drove that A865 left open - `: > REFERENCE-CLASSIFICATION.md` printed
// "none by design" and exited 0 - so it is held here rather than in prose.
test('R-388: an empty or prose-only classification file exits non-zero, and only the flag passes a missing one', () => {
  const dir = mkdtempSync(join(tmpdir(), 'refclass-'));
  const run = (...extra) => spawnSync(process.execPath, [join(ROOT, 'tools/reference-classification.mjs'), dir, ...extra], { encoding: 'utf8' });
  try {
    const missing = run();
    assert.notEqual(missing.status, 0, 'no file, no flag: nothing to read is not a pass');
    assert.match(missing.stdout + missing.stderr, /inputs: 0 rows - no files/);
    const excused = run('--no-classification-expected');
    assert.equal(excused.status, 0, excused.stdout + excused.stderr);
    assert.match(excused.stdout + excused.stderr, /inputs: 0 rows - none by design/);
    writeFileSync(join(dir, FILENAME), '');
    const empty = run();
    assert.notEqual(empty.status, 0, 'a zero-byte file must not restore the pass');
    assert.match(empty.stdout + empty.stderr, /has no "## Reference classification" section/);
    writeFileSync(join(dir, FILENAME), 'Some prose, no section.\n');
    const prose = run();
    assert.notEqual(prose.status, 0, 'prose with no section classifies nothing');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
