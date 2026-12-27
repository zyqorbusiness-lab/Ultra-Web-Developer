// R-27 / A840: tools/types/probe-lib.d.ts is generated from LIB in consistency.mjs, and this test is what keeps it from
// drifting. A hand-kept copy of LIB's names would go on being believed long after LIB changed - the defect this lane keeps
// finding - so the file is regenerated here and compared. An edit to LIB that does not come with a regenerate fails on the
// same commit, which is the only moment anyone still knows what changed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { declaration, libNames, libText } from '../tools/gen-probe-lib-dts.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DTS = join(ROOT, 'tools', 'types', 'probe-lib.d.ts');

test('probe-lib.d.ts is exactly what LIB generates', () => {
  const committed = readFileSync(DTS, 'utf8');
  const fresh = declaration();
  assert.equal(committed, fresh, 'tools/types/probe-lib.d.ts is stale: run `node tools/gen-probe-lib-dts.mjs --write` and commit the result');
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
