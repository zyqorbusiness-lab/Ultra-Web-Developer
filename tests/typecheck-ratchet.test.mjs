// R-27: the skill scripts were not type checked at all, and the largest of them is over eleven thousand lines. Checking
// them needs the DOM lib, because most of their code runs inside page.evaluate callbacks, and 343 findings across 5
// files (measured at 59fe918) is a project rather than an afternoon. So it is a ratchet instead of a switch: tsconfig.skills.json lists the
// files that are clean today, and this test holds both ends.
//
// A file may leave the parked list and join the checked list. It may never go the other way, it may never gain findings
// while parked, and it may not be missing from both lists - which is what forces a decision when a new script appears.
// The counts below are the measured state when the file was parked, from the same compiler and options the project uses;
// they are ceilings, not targets.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname, relative, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CFG = join(ROOT, 'tsconfig.skills.json');

// The files this project started with. The list may grow; it may not shrink, and a file that drops out of it is a
// regression even if the compiler is happy about something else.
const FIRST_CHECKED = [
  'skills/accessibility-and-reduced-motion/scripts/a11y-check.mjs',
  'skills/anti-ui-slop/scripts/slop-rules.mjs',
];

// Parked, with the finding count measured on 19 Dec 2026 under this project's options. A parked file may only go down.
const PARKED = {
};

const config = JSON.parse(readFileSync(CFG, 'utf8'));
const checked = config.include.filter((p) => !p.endsWith('.d.ts'));

test('the checked list still contains every file it started with', () => {
  const missing = FIRST_CHECKED.filter((f) => !checked.includes(f));
  assert.deepEqual(missing, [], 'files dropped out of tsconfig.skills.json: add them back and fix the findings');
});

test('every skill script is either checked or parked, and none is in both', () => {
  const scripts = readdirSync(join(ROOT, 'skills'), { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .flatMap((d) => {
      const dir = join(ROOT, 'skills', d.name, 'scripts');
      try { return readdirSync(dir).filter((f) => f.endsWith('.mjs')).map((f) => `skills/${d.name}/scripts/${f}`); }
      catch { return []; }
    })
    .sort();
  assert.ok(scripts.length >= 38, `expected at least 38 skill scripts, found ${scripts.length}`);
  const both = checked.filter((f) => f in PARKED);
  assert.deepEqual(both, [], 'a file cannot be both checked and parked');
  const neither = scripts.filter((f) => !checked.includes(f) && !(f in PARKED));
  assert.deepEqual(neither, [], 'new skill scripts must be added to tsconfig.skills.json (clean) or to PARKED with their count');
});

test('the checked project typechecks clean', () => {
  const r = spawnSync('npx', ['tsc', '-p', CFG], { cwd: ROOT, encoding: 'utf8' });
  const out = (r.stdout || '') + (r.stderr || '');
  assert.equal(r.status, 0, `tsc -p tsconfig.skills.json exited ${r.status}:\n${out.split('\n').slice(0, 20).join('\n')}`);
});

// One compile of every skill script, so a parked file that gains findings is caught without waiting for someone to
// notice. The count is per file, from the compiler's own output, not from a list somebody maintained by hand.
test('no parked file has gained findings, and none is clean enough to stay parked', () => {
  const dir = mkdtempSync(join(tmpdir(), 'tc-ratchet-'));
  try {
    // An explicit file list, not a glob: a relative include would resolve against this temp folder, and an absolute
    // glob does not match, so a glob here silently compiles nothing and reports every parked file as clean.
    const files = readdirSync(join(ROOT, 'skills'), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .flatMap((d) => {
        try { return readdirSync(join(ROOT, 'skills', d.name, 'scripts')).filter((f) => f.endsWith('.mjs')).map((f) => join(ROOT, 'skills', d.name, 'scripts', f)); }
        catch { return []; }
      });
    const { include: _include, ...options } = config;
    // every *.d.ts the skills project itself includes, expanded here: a declaration directory added to the config must not
    // need a second edit in this test, which is how the probe library's own types were missed the first time
    const declarations = config.include.filter((p) => p.endsWith('*.d.ts')).flatMap((p) => {
      const dir = join(ROOT, p.slice(0, p.lastIndexOf('/')));
      try { return readdirSync(dir).filter((f) => f.endsWith('.d.ts')).map((f) => join(dir, f)); } catch { return []; }
    });
    const cfg = join(dir, 'tsconfig.json');
    // typeRoots is resolved from the config's own folder, so it has to point back at the repo's node_modules by absolute path.
    writeFileSync(cfg, JSON.stringify({ ...options, compilerOptions: { ...options.compilerOptions, typeRoots: [join(ROOT, 'node_modules/@types')] }, files: [...files, ...declarations] }));
    const r = spawnSync('npx', ['tsc', '-p', cfg], { cwd: ROOT, encoding: 'utf8' });
    const out = (r.stdout || '') + (r.stderr || '');
    const counts = {};
    for (const m of out.matchAll(/^(.*?)\(\d+,\d+\): error TS\d+/gm)) {
      const f = relative(ROOT, m[1]).split('\\').join('/');
      counts[f] = (counts[f] || 0) + 1;
    }
    // The guard used to be `counts is not empty`, which read "no findings" as "compiled nothing". That was true while every
    // run had at least one parked file and stopped being true the moment the last one went clean (A841): an empty count is now
    // the wanted state. What it was protecting against is a compile that silently covered nothing, so it now asserts the two
    // things that actually say the compile ran: the full file list went in, and the compiler exited clean.
    // Exact, not a floor: `>= 38` over a tree of 40 scripts would let two leave the compile without failing, and the compile
    // is the only thing that measures a parked file. The list is built from the same readdir the coverage test uses, so the
    // two cannot disagree about what a skill script is, and a broken readdir shows up as 0 rather than as a clean tree.
    const onDisk = readdirSync(join(ROOT, 'skills'), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .flatMap((d) => { try { return readdirSync(join(ROOT, 'skills', d.name, 'scripts')).filter((f) => f.endsWith('.mjs')).map((f) => join(ROOT, 'skills', d.name, 'scripts', f)); } catch { return []; } });
    assert.equal(files.length, onDisk.length, `the ratchet compile was given ${files.length} files but the tree holds ${onDisk.length} skill scripts`);
    assert.ok(onDisk.length >= 38, `the tree holds ${onDisk.length} skill scripts, fewer than the 38 this ratchet was built over`);
    assert.equal(r.status, 0, `tsc over the skill scripts exited ${r.status}:\n${out.split('\n').slice(0, 20).join('\n')}`);
    // Equality, not a ceiling. `now > cap` only failed upward, so a file that got better kept its old number and the
    // slack it left was headroom a later edit could spend without the ratchet noticing - budget-check.mjs went 13 to 3
    // on 24 Dec and stayed listed at 13, ten findings of headroom that survived a day. A ceiling that only fails upward
    // is not a ratchet, it is a memory of the worst day: the number here is the measurement, and a file that improves
    // has to bring its number down in the same commit.
    const drifted = Object.entries(PARKED)
      .map(([f, cap]) => [f, counts[f] || 0, cap])
      .filter(([, now, cap]) => now !== cap)
      .map(([f, now, cap]) => `${f}: ${now} findings, PARKED says ${cap}`);
    assert.deepEqual(drifted, [], 'parked files whose findings do not equal their recorded count (lower the number in the same commit that lowers the findings)');
    const ready = Object.entries(PARKED).filter(([f]) => !counts[f]).map(([f]) => f);
    assert.deepEqual(ready, [], 'parked files with no findings left: move them into tsconfig.skills.json include and out of PARKED');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
