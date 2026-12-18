// R-01 and R-03 in docs/ISSUE-REGISTER.md, and phases 1 and 2 of the owner's spec.
// Two normative documents disagreed: docs/owner-rules.md said "Every element animates", docs/quality-gate.md said motion
// lives in ONE loud layer. owner-rules.md ranks itself above everything, so the quality gate's motion item could not be
// passed by a page that followed the house rules. The repair is one authoritative text plus these tests: they fail if the
// contradiction comes back, and they fail if the taste rules are re-written as a new set of hard requirements.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
// The register, the audit and the repair plan record this defect rather than mandate it: they quote the old "every
// element animates" line as evidence while ordering the repair. They live in docs/ since the root cleanup, which is
// why they are excluded by name here - being outside the folder used to do that job by accident.
const EVIDENCE = ['docs/ISSUE-REGISTER.md', 'docs/REPAIR-PLAN.md', 'docs/REPOSITORY-AUDIT.md'];
const docs = readdirSync(join(ROOT, 'docs'), { withFileTypes: true })
  .filter((e) => e.isFile() && e.name.endsWith('.md'))
  .map((e) => 'docs/' + e.name)
  .filter((p) => !EVIDENCE.includes(p));

const QG = 'docs/quality-gate.md', OR = 'docs/owner-rules.md';

test('R-01: no document carries an absolute every-element-animates mandate', () => {
  const hits = docs.filter((p) => /every element animates/i.test(read(p)));
  assert.deepEqual(hits, [], `these documents still demand that every element animates: ${hits.join(', ')}. The policy is "every interactive element gets feedback, not every element needs continuous animation", stated once in ${QG}`);
});

test('R-01: the motion policy is stated in exactly one document, and the other points at it', () => {
  const owners = docs.filter((p) => /one dominant motion (system|layer)/i.test(read(p)));
  assert.deepEqual(owners, [QG], `the motion policy must be stated once, in ${QG}; it is stated in: ${owners.join(', ') || 'nowhere'}`);
  assert.match(read(OR), /quality-gate\.md/, 'owner-rules.md must name the file that holds the motion policy');
  const or = read(OR);
  assert.doesNotMatch(or, /one dominant motion (system|layer)/i, 'owner-rules.md must not restate the policy; a second copy is how the two drifted apart');
  // the contradiction the audit found: an all-elements mandate in one file and a one-loud-layer budget in the other
  const contradictory = docs.filter((p) => /every element animates/i.test(read(p))).length > 0
    && docs.filter((p) => /one dominant motion (system|layer)/i.test(read(p))).length > 0;
  assert.equal(contradictory, false, 'the two motion rules contradict each other again');
});

test('R-01: the resolved policy keeps all eight required behaviours, in the authoritative file', () => {
  const qg = read(QG);
  for (const [what, re] of [
    ['feedback on every interactive element', /every interactive element gets feedback/i],
    ['continuous animation not required', /not every element needs continuous animation/i],
    ['motion has a job', /motion has a\s+job/i],
    ['one dominant layer as default, not an absolute', /default, and more\s+coordinated layers are allowed/i],
    ['avoid unnecessary simultaneous movement', /unnecessary simultaneous movement/i],
    ['reduced motion without losing function', /reduced motion stills everything\s+without losing content or function/i],
    ['motion budget declared', /motion budget is declared before\s+building/i],
    ['creative freedom kept', /allowed when the composition needs them/i],
  ]) assert.match(qg, re, `the authoritative motion policy no longer states: ${what}`);
});

test('R-03: the taste rules are recommendations, and the old imperatives are gone', () => {
  const qg = read(QG);
  // a recommendation may name the default; a checklist row that fails a build may not
  const rows = qg.split('\n').filter((l) => /^- \[ \]/.test(l)).join('\n');
  for (const gone of [/Pill buttons everywhere/i, /One saturated colour per screen/i]) {
    assert.doesNotMatch(rows, gone, `the quality gate still states this as a checklist row that fails a build: ${gone}`);
    assert.doesNotMatch(read(OR), gone, `owner-rules.md still states a universal requirement: ${gone}`);
  }
  assert.match(qg, /## 6\. House taste \(recommendations, not requirements\)/, 'the recommendations need their own section, not a softened checklist row');
  assert.match(qg, /not a house rule/i, 'button shape must be framed as a design decision');
  assert.match(qg, /pill, rounded,\s+sharp, asymmetric or a custom form/i, 'the alternatives must be enumerated, or the policy has swapped one shape for another');
  assert.match(qg, /Glass:?\**\s*optional/i, 'glass must be optional');
  assert.match(qg, /no\s+glass at all is not a defect/i, 'the glass rule needs a stated exception path');
  assert.match(qg, /saturated colours are right when the\s+concept calls for them/i, 'colour needs an exception path, not a new single-colour rule');
  assert.match(qg, /editorial, brutalist, Swiss, minimal, cinematic or\s+experimental structure/i, 'section structure must allow non-template systems');
});

test('R-03: accessibility and usability stay hard constraints, so the fix is not a licence', () => {
  const qg = read(QG);
  assert.match(qg, /passes WCAG contrast/, 'contrast stays a hard requirement');
  assert.match(qg, /44px\+ touch\s+targets/, 'touch targets stay a hard requirement');
  assert.match(qg, /visible\s+press\/focus\/disabled states/, 'control states stay a hard requirement');
  assert.match(read(OR), /not universal requirements/i, 'owner-rules.md must say its taste list is a default, not a requirement');
});
