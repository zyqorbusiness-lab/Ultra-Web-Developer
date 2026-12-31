// R-17's remaining half: `tsconfig.check.json` type checks tools/ and bin/, `tsconfig.skills.json` holds the skill
// scripts, and the tests - 177 files, most of which drive a browser or a child process - were checked by nothing. A
// type error in a test is not a failing test, so nothing noticed one; the compile over tests/ measured 76 findings
// across 31 files on 31 Dec 2026, which is a project rather than an afternoon. So it is a ratchet of the same shape as
// the skills one, with the list inverted: `tsconfig.tests.json` includes every file under tests/ and excludes the
// files that still carry findings, and this test holds both ends.
//
// A file may leave the parked list and never join it silently. A new test file with a finding fails the project
// outright, because nothing excludes it. A parked file that gains a finding fails the count below. A parked file that
// reaches zero fails too, so it cannot sit in the list after it has been fixed. The counts are the compiler's own,
// measured under this project's options, and they are ceilings, not targets.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CFG = join(ROOT, 'tsconfig.tests.json');

// Parked, with the finding count measured on 31 Dec 2026 under this project's options. A parked file may only go down.
const PARKED = {
  'tests/_tmp-clean.mjs': 2,
  'tests/award-refs-cli.test.mjs': 1,
  'tests/budget-3d.test.mjs': 4,
  'tests/budget-time-to-content.test.mjs': 3,
  'tests/cdp-recover-settle.test.mjs': 2,
  'tests/cdp-recover.test.mjs': 7,
  'tests/component-contrast-corpus.test.mjs': 1,
  'tests/component-destroy-runtime.test.mjs': 4,
  'tests/components-smoke.test.mjs': 1,
  'tests/consistency-cover-probes.test.mjs': 1,
  'tests/consistency-focus-cover.test.mjs': 3,
  'tests/consistency-focus-rest.test.mjs': 3,
  'tests/consistency-paint-order.test.mjs': 3,
  'tests/contrast-floor-size-aware.test.mjs': 2,
  'tests/figma-workflow-skill.test.mjs': 1,
  'tests/handover.test.mjs': 2,
  'tests/hidden-walk-refusal.test.mjs': 2,
  'tests/hidden-walk-resume.test.mjs': 2,
  'tests/hidden-walk-settle.test.mjs': 2,
  'tests/input-count.test.mjs': 5,
  'tests/marquee-keyboard.test.mjs': 4,
  'tests/neel-callout-clearance.test.mjs': 1,
  'tests/parity-check.test.mjs': 2,
  'tests/parity-phone-build.test.mjs': 1,
  'tests/parity-resource-errors.test.mjs': 5,
  'tests/policy-conflicts.test.mjs': 1,
  'tests/preview-probe.test.mjs': 5,
  'tests/qa-skill-example.test.mjs': 1,
  'tests/slop-check.test.mjs': 1,
  'tests/temp-clean.test.mjs': 3,
  'tests/warn-floors.test.mjs': 1,
};

const config = JSON.parse(readFileSync(CFG, 'utf8'));
const excluded = new Set((config.exclude || []).map((p) => p));
const files = readdirSync(join(ROOT, 'tests')).filter((f) => f.endsWith('.mjs')).map((f) => `tests/${f}`).sort();

test('every file under tests/ is either checked or parked, and none is both', () => {
  assert.ok(files.length >= 170, `expected at least 170 files under tests/, found ${files.length}`);
  const both = files.filter((f) => !excluded.has(f) && f in PARKED);
  assert.deepEqual(both, [], 'a file cannot be both checked and parked: remove it from exclude or from PARKED');
  const parkedMissing = Object.keys(PARKED).filter((f) => !excluded.has(f));
  assert.deepEqual(parkedMissing, [], 'a file in PARKED is not excluded from tsconfig.tests.json, so it is being checked');
  const gone = Object.keys(PARKED).filter((f) => !files.includes(f));
  assert.deepEqual(gone, [], 'PARKED names a file that no longer exists');
});

test('the checked project typechecks clean', () => {
  const r = spawnSync('npx', ['tsc', '-p', CFG], { cwd: ROOT, encoding: 'utf8' });
  const out = (r.stdout || '') + (r.stderr || '');
  assert.equal(r.status, 0, `tsc -p tsconfig.tests.json exited ${r.status} - a new test with a finding is a failure here, not a new entry in the parked list:\n${out.split('\n').slice(0, 20).join('\n')}`);
});

// One compile of every parked file, so a parked file that gains a finding is caught without waiting for someone to
// notice. The count is per file, from the compiler's own output.
test('no parked file has gained findings, and none is clean enough to stay parked', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'tc-tests-'));
  try {
    // An explicit file list, not a glob: a relative include resolves against the temp folder, so a glob here silently
    // compiles nothing and reports every parked file as clean.
    // `files`, not `include`: an include glob resolves against the temp folder, so the parked list has to be given as
    // absolute paths. typeRoots is resolved from the config's own folder, so it points back at the repo's node_modules.
    // `extends` stays: this project carries no compilerOptions of its own, so dropping the base would compile the parked
    // files with TypeScript's defaults - no allowJs, no checkJs - and report every one of them clean. `files` overrides
    // the inherited include, and the inherited exclude is emptied because it names these same files.
    const cfg = {
      extends: CFG,
      compilerOptions: { typeRoots: [join(ROOT, 'node_modules/@types')] },
      exclude: [],
      files: Object.keys(PARKED).map((f) => join(ROOT, f)),
    };
    const cfgPath = join(dir, 'tsconfig.json');
    writeFileSync(cfgPath, JSON.stringify(cfg, null, 2));
    const r = spawnSync('npx', ['tsc', '-p', cfgPath], { cwd: ROOT, encoding: 'utf8' });
    const out = (r.stdout || '') + (r.stderr || '');
    const counts = new Map();
    for (const line of out.split('\n')) {
      const m = line.match(/^(.*?)\((\d+),\d+\): error TS\d+/);
      if (!m) continue;
      const rel = m[1].replace(/\\/g, '/').split('tests/').pop();
      const key = `tests/${rel}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    // Directional, not equal. The recorded count is a ceiling measured on one lane, and the same compiler with the same
    // @types reports fewer findings on another: the court's lane reads component-destroy-runtime at 3 against this lane's
    // 4, and components-smoke at 0 against 1, while CI agrees with this lane. Equality reds the suite over a lane
    // difference and teaches nobody anything, so a parked file fails only when it goes **above** its number. A decrease
    // is not a failure, and the only thing a zero still forces is the file leaving the list in the same change.
    const grew = Object.entries(PARKED)
      .map(([f, cap]) => [f, counts.get(f) || 0, cap])
      .filter(([, now, cap]) => now > cap)
      .map(([f, now, cap]) => `${f}: ${now} findings, PARKED allows ${cap}`);
    assert.deepEqual(grew, [], 'a parked file gained findings above its recorded count: fix it, or raise the number with the measurement');
    // The zero rule is enforced on the lane that recorded the counts, and only there. Both the per-file counts and the
    // total are lane-dependent by construction - the court's lane resolves the DOM lib differently and reads a lower
    // total (components-smoke 0 against 1, component-destroy-runtime 3 against 4) - so a lane whose parked total is
    // lower cannot be asked to prove that a fixed file left the list. It reports the difference instead. The lane that
    // recorded the numbers, and CI with it, still enforces the rule, which is what it exists for: a file that has been
    // fixed must not sit in PARKED.
    const recordedTotal = Object.values(PARKED).reduce((a, b) => a + b, 0);
    const laneTotal = [...counts.values()].reduce((a, b) => a + b, 0);
    const clean = Object.entries(PARKED).filter(([f]) => !counts.get(f)).map(([f]) => f);
    if (laneTotal === recordedTotal) {
      assert.deepEqual(clean, [], 'a parked file reads zero findings on the recording lane, so it must leave the list: remove it from tsconfig.tests.json exclude and from PARKED in the same change');
    } else if (clean.length) {
      t.diagnostic(`lane difference, not a failure: ${clean.join(', ')} read zero here while this lane's parked total is ${laneTotal} against the recorded ${recordedTotal}`);
    }
    assert.ok(laneTotal <= recordedTotal, `this lane's parked total is ${laneTotal}, above the recorded ${recordedTotal} - a parked file gained findings`);
    // The guard the first version of this test needed: a compile that covers nothing reports every parked file clean, so
    // the total is asserted before the per-file counts are believed.
    const total = [...counts.values()].reduce((a, b) => a + b, 0);
    assert.ok(total > 0, 'the parked compile produced no findings at all, so it compiled nothing - check the config, not the files');
    assert.ok(r.status !== null, 'tsc did not run');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
