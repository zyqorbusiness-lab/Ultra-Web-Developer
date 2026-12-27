// R-27 / A840: skills/taste-skill/types/probe-lib.d.ts is generated from LIB in consistency.mjs, and this test is what keeps it from
// drifting. A hand-kept copy of LIB's names would go on being believed long after LIB changed - the defect this lane keeps
// finding - so the file is regenerated here and compared. An edit to LIB that does not come with a regenerate fails on the
// same commit, which is the only moment anyone still knows what changed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, rmSync, mkdtempSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { declaration, libNames, libText } from '../tools/gen-probe-lib-dts.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DTS = join(ROOT, 'skills', 'taste-skill', 'types', 'probe-lib.d.ts');

test('probe-lib.d.ts is exactly what LIB generates', () => {
  const committed = readFileSync(DTS, 'utf8');
  const fresh = declaration();
  assert.equal(committed, fresh, 'skills/taste-skill/types/probe-lib.d.ts is stale: run `node tools/gen-probe-lib-dts.mjs --write` and commit the result');
});

test('the declaration names every LIB helper and nothing else', () => {
  const names = libNames();
  assert.ok(names.length >= 10, `LIB declares helpers, and the generator found ${names.length} - a change to how LIB is written has broken the parse`);
  const declared = [...readFileSync(DTS, 'utf8').matchAll(/^declare const ([A-Za-z_$][\w$]*): any;$/gm)].map((m) => m[1]).sort();
  assert.deepEqual(declared, names, 'the declared names and LIB\'s own names disagree');
});

test('the generator reads LIB and does not invent names for it', () => {
  // a probe's missing name is only a LIB boundary when LIB supplies it; this pins that the generator's source of truth is
  // LIB's own text, including the names LIB interpolates into itself
  const text = libText();
  assert.ok(text.includes('/* LIB */') === false, 'LIB is the injected library, not a probe: it carries no marker of its own');
  assert.ok(libNames(text).includes('sel'), 'LIB declares sel, which the probes use');
  const interpolated = [...text.matchAll(/\$\{\s*([A-Za-z_$][\w$]*)\.toString\(\)\s*\}/g)].map((m) => m[1]);
  for (const name of interpolated) assert.ok(libNames(text).includes(name), `${name} is interpolated into LIB and must be declared with the rest`);
});

test('the Node-side project still rejects a probe-library name', () => {
  // The declarations exist for the skills project only (skills/taste-skill/types/probe-lib.d.ts), and this is the property
  // that keeps them there: the gate's own project must go on saying "Cannot find name" for a probe helper, or the ratchet is
  // bought at the cost of the compiler catching an undeclared name in tools/ and bin/. Court measured the regression on
  // 484364b - `const __probe = sel;` in tools/ was TS2304 on main and 0 errors on that head, because the declaration sat in
  // tools/types/*.d.ts, which tsconfig.check.json also includes.
  //
  // The throwaway file goes in a temp directory with a mirror of the check project, not into tools/: a shard killed by the
  // per-step timeout never reaches a finally, and a file left in the repository fails the gate's tree-clean step (the same
  // shape A833 fixed by mirroring instead of writing in place). The mirror keeps the project's own include list, so what is
  // compiled is what the gate compiles, plus one file that must not resolve.
  const project = JSON.parse(readFileSync(join(ROOT, 'tsconfig.check.json'), 'utf8'));
  const expand = (pattern) => {
    const cut = pattern.lastIndexOf('/');
    const dir = join(ROOT, pattern.slice(0, cut));
    const ext = pattern.slice(cut + 1).replace('*', '');
    try { return readdirSync(dir).filter((f) => f.endsWith(ext)).map((f) => join(dir, f)); } catch { return []; }
  };
  const dir = mkdtempSync(join(tmpdir(), 'probe-scope-'));
  try {
    const probe = join(dir, '__probe_scope.mjs');
    writeFileSync(probe, 'const __probe = sel;\nexport { __probe };\n');
    const { include, ...rest } = project;
    const cfg = join(dir, 'tsconfig.json');
    writeFileSync(cfg, JSON.stringify({
      ...rest,
      compilerOptions: { ...rest.compilerOptions, typeRoots: [join(ROOT, 'node_modules/@types')] },
      files: [...include.flatMap(expand), probe],
    }));
    const r = spawnSync('npx', ['tsc', '-p', cfg], { cwd: ROOT, encoding: 'utf8' });
    const out = (r.stdout || '') + (r.stderr || '');
    const mine = out.split('\n').filter((l) => l.includes('__probe_scope.mjs')).join('\n');
    assert.match(mine, /__probe_scope\.mjs\(1,\d+\): error TS2304: Cannot find name 'sel'/,
      `the check project accepted a probe-library name in Node-side code, which means the declarations leak into it: ${mine || '(no line about the file)'}\n${out.slice(0, 600)}`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
