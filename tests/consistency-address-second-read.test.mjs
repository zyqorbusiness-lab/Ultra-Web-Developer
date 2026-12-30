// R-384: the address module read the page once per width, at a fixed point in the run, and a contact block printed after
// that point was reported as PASS - a page called clean because the read landed early. Measured on 30 Dec 2026 on
// origin/main: a fixture that prints "Weserstraße 58, 12045 Berlin" at 11 s while mutating until 12 s gave PASS
// street-number and PASS postcode. Two things hold the fix:
//   - this test, on that fixture, through the real checker: the contact is found and told, and the finding says it came
//     from the second read;
//   - reads-agree.mjs, the comparison itself, tested directly: disagreement is "not measured", never a verdict.
// What the fix does not reach is stated in the register: a contact block that arrives on a timer longer than the width's
// own work is still read as absent. That limit is the point, not a detail.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { readsAgree } from '../skills/taste-skill/scripts/reads-agree.mjs';

const root = resolve(import.meta.dirname, '..');
const checker = join(root, 'skills/taste-skill/scripts/consistency.mjs');
const fixture = join(root, 'tests/fixtures/consistency/address-printed-at-11s.html');

test('the comparison: two reads that differ never agree', () => {
  assert.equal(readsAgree(['street-number|p|Weserstraße 58'], ['street-number|p|Weserstraße 58']), true, 'the same contact in the same element agrees');
  assert.equal(readsAgree([], []), true, 'two empty reads agree: the page printed no contact either time');
  assert.equal(readsAgree([], ['street-number|p|Weserstraße 58']), false, 'a contact the first read missed disagrees');
  assert.equal(readsAgree(['postcode|p|12045 Berlin'], []), false, 'a contact that disappeared disagrees');
  assert.equal(readsAgree(['street-number|p|Weserstraße 58'], ['street-number|q|Weserstraße 58']), false, 'the same words in a different element disagree: the page changed under the read');
});

test('the checker finds a contact printed after its first read, and says so', { skip: !existsSync(fixture) ? 'the fixture is missing' : false }, () => {
  const dir = mkdtempSync(join(tmpdir(), 'r384-'));
  try {
    const r = spawnSync(process.execPath, [checker, fixture, '--quick', '--widths', '1440', '--no-sweep', '--no-slow', '--no-gl-fallback', '--profile', join(dir, 'prof'), '--out', join(dir, 'out'), '--json'], { cwd: root, encoding: 'utf8', timeout: 180000 });
    const report = JSON.parse(r.stdout || '{}');
    const findings = (report.widths || []).flatMap((w) => w.findings || []);
    const street = findings.filter((f) => f.check === 'street-number');
    const post = findings.filter((f) => f.check === 'postcode');
    assert.ok(street.length > 0, `street-number must be told for a page that prints a street number; the report has ${findings.length} finding(s) and none for it`);
    assert.ok(post.length > 0, 'postcode must be told for a page that prints a postcode');
    assert.ok([...street, ...post].some((f) => /first read of this width missed it/.test(String(f.msg))), 'the finding must say it came from the second read, so a reader can tell the fix from a lucky first read');
    assert.ok(!findings.some((f) => f.check === 'street-number' && f.sev === 'PASS'), 'street-number must never be reported clean here');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
