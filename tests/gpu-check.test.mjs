import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const GC = join(ROOT, 'skills/anti-ui-slop/scripts/gpu-check.mjs'), FX = join(ROOT, 'skills/anti-ui-slop/fixtures');
const run = (p) => spawnSync(process.execPath, [GC, p], { encoding: 'utf8' });
const RULES = ['shader-quality-fallback', 'gpu-frame-allocation', 'gpu-resource-disposal'];

// One pair of fixtures per rule: the bad one must fire, the clean one must be silent, and a WARN never blocks, so both
// runs exit 0. A rule that cannot show both halves is a keyword search, not a check.
for (const r of RULES) test(`${r}: fires on its bad fixture, silent on its clean fixture`, () => {
  const bad = run(join(FX, `${r}-bad.js`)), clean = run(join(FX, `${r}-clean.js`));
  assert.match(bad.stdout, new RegExp(`WARN ${r}:`), bad.stdout);
  assert.equal(clean.stdout.includes(`${r}:`), false, clean.stdout);
  assert.equal(clean.status, 0);
});

const dir = () => mkdtempSync(join(tmpdir(), 'gpu-check-'));
const file = (d, name, body) => { writeFileSync(join(d, name), body); return d; };

// The rule reads an assignment, not a call: a capability probe answers the question the rule is asking, and a guard on
// the name is the fallback. Both were false positives in the first draft, so both are pinned here.
test('shader-quality-fallback reads a probe as an answer and a guard as the fallback', () => {
  const probe = run(file(dir(), 'a.js', 'const ok = !!(document.createElement("canvas").getContext("webgl2"));\nexport { ok };\n'));
  assert.doesNotMatch(probe.stdout, /shader-quality-fallback/, probe.stdout);
  const guarded = run(file(dir(), 'b.js', 'const gl = c.getContext("webgl");\nif (gl) { gl.clear(gl.COLOR_BUFFER_BIT); }\n'));
  assert.doesNotMatch(guarded.stdout, /shader-quality-fallback/, guarded.stdout);
  const bare = run(file(dir(), 'c.js', 'const gl = c.getContext("webgl");\ngl.clear(gl.COLOR_BUFFER_BIT);\n'));
  assert.match(bare.stdout, /shader-quality-fallback/, bare.stdout);
  // A guard that is only in a comment is not a guard: comments are stripped before any rule reads the source.
  const commented = run(file(dir(), 'd.js', 'const gl = c.getContext("webgl");\n// if (!gl) return;\ngl.clear(gl.COLOR_BUFFER_BIT);\n'));
  assert.match(commented.stdout, /shader-quality-fallback/, commented.stdout);
  // A context used straight through cannot be guarded at all.
  const through = run(file(dir(), 'e.js', 'c.getContext("webgl").clear(1);\n'));
  assert.match(through.stdout, /used straight through/, through.stdout);
});

// Reading layout and then writing style costs one layout pass per frame; writing style and then reading layout costs
// two. The rule reports the second order only, so the good order is pinned as clean.
test('gpu-frame-allocation reads the order of the loop, not just the patterns in it', () => {
  const readFirst = run(file(dir(), 'a.js', 'const el = document.querySelector(".c");\nfunction f(){\n  const r = el.getBoundingClientRect();\n  el.style.left = r.left + "px";\n  requestAnimationFrame(f);\n}\nrequestAnimationFrame(f);\n'));
  assert.doesNotMatch(readFirst.stdout, /gpu-frame-allocation/, readFirst.stdout);
  const writeFirst = run(file(dir(), 'b.js', 'const el = document.querySelector(".c");\nfunction f(){\n  el.style.left = "10px";\n  const r = el.getBoundingClientRect();\n  requestAnimationFrame(f);\n}\nrequestAnimationFrame(f);\n'));
  assert.match(writeFirst.stdout, /gpu-frame-allocation/, writeFirst.stdout);
  assert.match(writeFirst.stdout, /forces a synchronous layout/, writeFirst.stdout);
  // An allocation is reported wherever it sits, before or after a write.
  const alloc = run(file(dir(), 'c.js', 'function f(){\n  const p = new THREE.Vector3(1, 2, 3);\n  requestAnimationFrame(f);\n}\nrequestAnimationFrame(f);\n'));
  assert.match(alloc.stdout, /new THREE\.Vector3\(/, alloc.stdout);
});

// The same callback registered from two places is one loop, not two findings.
test('gpu-frame-allocation reports a named loop once, however many places register it', () => {
  const d = file(dir(), 'a.js', 'function tick(){\n  const p = new THREE.Vector3(1, 2, 3);\n  requestAnimationFrame(tick);\n}\nrequestAnimationFrame(tick);\nstart();\nfunction start(){ requestAnimationFrame(tick); }\n');
  const out = run(d).stdout.split('\n').filter((l) => l.includes('gpu-frame-allocation'));
  assert.equal(out.length, 1, out.join('\n'));
});

// The allow line is the documented exception, and it needs a reason: one page's accepted case is not another's.
test('gpu-resource-disposal takes an allow line with a reason, and ignores one without', () => {
  const body = 'const renderer = new THREE.WebGLRenderer();\nrenderer.render(scene, camera);\n';
  const bare = run(file(dir(), 'a.js', body));
  assert.match(bare.stdout, /gpu-resource-disposal/, bare.stdout);
  const withReason = run(file(dir(), 'b.js', '// gpu-check: allow gpu-resource-disposal - the viewer owns one context for the life of the tab and is never torn down\n' + body));
  assert.doesNotMatch(withReason.stdout, /gpu-resource-disposal/, withReason.stdout);
  const noReason = run(file(dir(), 'c.js', '// gpu-check: allow gpu-resource-disposal\n' + body));
  assert.match(noReason.stdout, /gpu-resource-disposal/, noReason.stdout);
});

// A page that ships no script has nothing for these rules to read, and the last line says so rather than passing quietly.
test('a folder with no JavaScript passes and prints the source count', () => {
  const r = run(file(dir(), 'a.css', 'body{color:#222}\n'));
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /gpu-check: PASS \(0 fail, 0 warn, 0 sources in 0 files, 3 rules\)/, r.stdout);
});

test('bad input exits 2 and says how to call it', () => {
  const r = run(join(tmpdir(), 'definitely-not-here-' + process.pid));
  assert.equal(r.status, 2);
  assert.match(r.stderr, /usage: node gpu-check\.mjs/, r.stderr);
});
